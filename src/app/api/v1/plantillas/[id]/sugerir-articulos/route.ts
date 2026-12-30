import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/turso";
import { requireAuth } from "@/lib/middleware";
import { palabrasClave, partesNorma, sugerirArticulos } from "@/lib/sugerir-articulos";

async function puedeCertificar(userId: string): Promise<boolean> {
  const res = await getDb().execute({
    sql: "SELECT tarjeta_verificada FROM abogados WHERE id = ?",
    args: [userId],
  });
  if (res.rows.length === 0) return false;
  return Number((res.rows[0] as any).tarjeta_verificada) === 1;
}

// POST: propone los artículos vigentes de una norma completa que tratan el tema de la plantilla.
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
    const partes = partesNorma(norma);
    if (!partes) {
      return NextResponse.json({ error: "NORMA_INVALIDA", message: "Indica la norma así: Ley 640 de 2001" }, { status: 400 });
    }

    const db = getDb();
    const pl = await db.execute({ sql: "SELECT nombre, descripcion FROM plantillas WHERE id = ?", args: [id] });
    if (pl.rows.length === 0) {
      return NextResponse.json({ error: "NOT_FOUND", message: "Plantilla no encontrada" }, { status: 404 });
    }
    const plantilla = pl.rows[0] as any;

    const filas = await db.execute({
      sql: `SELECT articulo, titulo, contenido FROM normas
            WHERE tipo = ? AND numero = ? AND anio = ? AND vigencia IN ('vigente', 'modificado')`,
      args: [partes.tipo, partes.numero, partes.anio],
    });

    const claves = palabrasClave(String(plantilla.nombre || ""), String(plantilla.descripcion || ""));
    const articulos = sugerirArticulos(
      filas.rows.map((r: any) => ({ articulo: String(r.articulo), titulo: String(r.titulo || ""), contenido: String(r.contenido || "") })),
      claves
    );

    return NextResponse.json({ norma, claves, articulos });
  } catch (error) {
    console.error("Error sugiriendo artículos:", error);
    return NextResponse.json({ error: "INTERNAL", message: "Error al sugerir artículos" }, { status: 500 });
  }
}
