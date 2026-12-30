import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/turso";
import { requireAuth } from "@/lib/middleware";
import { aplicarCambiosIA, validarCambiosIA } from "@/lib/cambios-ia";

async function puedeCertificar(userId: string): Promise<boolean> {
  const res = await getDb().execute({
    sql: "SELECT tarjeta_verificada FROM abogados WHERE id = ?",
    args: [userId],
  });
  if (res.rows.length === 0) return false;
  return Number((res.rows[0] as any).tarjeta_verificada) === 1;
}

// POST: aplica los cambios que la abogada aprobó. Todo o nada: si alguno ya no
// es un reemplazo exacto y único, no se guarda nada. Cambiar el texto reinicia
// la verificación de fuentes.
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    if (!(await puedeCertificar(auth.id))) {
      return NextResponse.json({ error: "FORBIDDEN", message: "Solo abogados con tarjeta verificada pueden revisar plantillas" }, { status: 403 });
    }

    const { id } = await params;
    const body = await req.json().catch(() => null);
    const db = getDb();
    const pl = await db.execute({ sql: "SELECT contenido FROM plantillas WHERE id = ?", args: [id] });
    if (pl.rows.length === 0) {
      return NextResponse.json({ error: "NOT_FOUND", message: "Plantilla no encontrada" }, { status: 404 });
    }
    const contenido = String((pl.rows[0] as any).contenido || "");

    const { validos, rechazados } = validarCambiosIA(contenido, body?.cambios);
    if (validos.length === 0) {
      return NextResponse.json({ error: "SIN_CAMBIOS", message: "No hay cambios válidos para aplicar" }, { status: 422 });
    }
    if (rechazados.length > 0) {
      return NextResponse.json(
        { error: "CAMBIOS_NO_VALIDOS", message: "Algún cambio ya no coincide con la plantilla. Vuelve a pedir las sugerencias.", rechazados },
        { status: 422 }
      );
    }

    const { contenido: nuevo, fallidos } = aplicarCambiosIA(contenido, validos);
    if (fallidos.length > 0) {
      return NextResponse.json(
        { error: "CAMBIOS_NO_VALIDOS", message: "No se aplicó ningún cambio. Vuelve a pedir las sugerencias.", rechazados: fallidos },
        { status: 422 }
      );
    }

    await db.execute({
      sql: `UPDATE plantillas SET contenido = ?, fuentes_revisadas = 0, verificado = 0,
            verificado_por = NULL, verificado_at = NULL WHERE id = ?`,
      args: [nuevo, id],
    });

    return NextResponse.json({ ok: true, aplicados: validos.length, message: "Cambios aplicados. Vuelve a verificar las fuentes." });
  } catch (error) {
    console.error("Error aplicando cambios con IA:", error);
    return NextResponse.json({ error: "INTERNAL", message: "Error al aplicar los cambios" }, { status: 500 });
  }
}
