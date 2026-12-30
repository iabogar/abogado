import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/turso";
import { requireAuth } from "@/lib/middleware";
import { aplicarArticulos, partesNorma } from "@/lib/sugerir-articulos";

async function puedeCertificar(userId: string): Promise<boolean> {
  const res = await getDb().execute({
    sql: "SELECT tarjeta_verificada FROM abogados WHERE id = ?",
    args: [userId],
  });
  if (res.rows.length === 0) return false;
  return Number((res.rows[0] as any).tarjeta_verificada) === 1;
}

// POST: reemplaza la cita de la norma completa por los artículos que la abogada aceptó.
// Solo acepta artículos que existan y estén vigentes o modificados en la base.
// Cambiar el texto reinicia la verificación de fuentes.
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    if (!(await puedeCertificar(auth.id))) {
      return NextResponse.json({ error: "FORBIDDEN", message: "Solo abogados con tarjeta verificada pueden revisar plantillas" }, { status: 403 });
    }

    const { id } = await params;
    const body = await req.json().catch(() => null);
    const norma = String(body?.norma || "").trim();
    const crudos: unknown[] = Array.isArray(body?.articulos) ? body.articulos : [];
    const articulos: string[] = [
      ...new Set(crudos.map((a) => String(a).trim()).filter((a) => /^\d{1,4}[A-Za-z]?$/.test(a))),
    ];
    const partes = partesNorma(norma);
    if (!partes || articulos.length === 0) {
      return NextResponse.json({ error: "DATOS_INVALIDOS", message: "Indica la norma y al menos un artículo" }, { status: 400 });
    }

    const db = getDb();
    const pl = await db.execute({ sql: "SELECT contenido FROM plantillas WHERE id = ?", args: [id] });
    if (pl.rows.length === 0) {
      return NextResponse.json({ error: "NOT_FOUND", message: "Plantilla no encontrada" }, { status: 404 });
    }

    // Cada artículo elegido debe existir en la base, vigente o modificado
    for (const art of articulos) {
      const existe = await db.execute({
        sql: `SELECT 1 FROM normas WHERE tipo = ? AND numero = ? AND anio = ? AND articulo = ?
              AND vigencia IN ('vigente', 'modificado') LIMIT 1`,
        args: [partes.tipo, partes.numero, partes.anio, art],
      });
      if (existe.rows.length === 0) {
        return NextResponse.json({ error: "ARTICULO_NO_VALIDO", message: `El artículo ${art} no está disponible para ${norma}` }, { status: 422 });
      }
    }

    const original = String((pl.rows[0] as any).contenido || "");
    const nuevo = aplicarArticulos(original, norma, articulos);
    if (nuevo === null) {
      return NextResponse.json(
        { error: "CITA_NO_ENCONTRADA", message: `No encontré una línea que sea solo "${norma}" en la plantilla. Corrígela a mano.` },
        { status: 422 }
      );
    }

    await db.execute({
      sql: `UPDATE plantillas SET contenido = ?, fuentes_revisadas = 0, verificado = 0,
            verificado_por = NULL, verificado_at = NULL WHERE id = ?`,
      args: [nuevo, id],
    });

    return NextResponse.json({ ok: true, message: "Artículos aplicados. Vuelve a verificar las fuentes." });
  } catch (error) {
    console.error("Error aplicando artículos:", error);
    return NextResponse.json({ error: "INTERNAL", message: "Error al aplicar los artículos" }, { status: 500 });
  }
}
