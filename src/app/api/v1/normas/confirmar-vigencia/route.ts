import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/turso";
import { requireAuth } from "@/lib/middleware";

// Solo abogados con tarjeta profesional verificada pueden confirmar vigencias
async function puedeCertificar(userId: string): Promise<boolean> {
  const res = await getDb().execute({
    sql: "SELECT tarjeta_verificada FROM abogados WHERE id = ?",
    args: [userId],
  });
  if (res.rows.length === 0) return false;
  return Number((res.rows[0] as any).tarjeta_verificada) === 1;
}

// POST: el abogado confirma que la vigencia de un artículo fue revisada contra la
// fuente oficial. La referencia tiene la forma "Art. 318 CGP", tal como la muestra
// la verificación de plantillas. Solo cambia filas vigentes o modificadas: una norma
// derogada o inexequible no se puede confirmar como vigente.
export async function POST(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;

    if (!(await puedeCertificar(auth.id))) {
      return NextResponse.json({ error: "FORBIDDEN", message: "Solo abogados con tarjeta verificada pueden confirmar vigencias" }, { status: 403 });
    }

    const body = await req.json().catch(() => null);
    const referencia = String(body?.referencia || "").trim();
    const m = referencia.match(/^Art\.\s+(\S+)\s+(.+)$/i);
    if (!m) {
      return NextResponse.json({ error: "REFERENCIA_INVALIDA", message: "La referencia del artículo no es válida" }, { status: 400 });
    }
    const articulo = m[1];
    const alias = m[2].trim();

    const res = await getDb().execute({
      sql: `UPDATE normas
            SET vigencia_confirmada = 1,
                vigencia_confirmada_por = ?,
                vigencia_confirmada_at = ?,
                updated_at = datetime('now')
            WHERE alias = ? AND articulo = ? AND vigencia IN ('vigente', 'modificado')`,
      args: [auth.id, new Date().toISOString(), alias, articulo],
    });

    if (res.rowsAffected === 0) {
      return NextResponse.json(
        { error: "NO_CONFIRMABLE", message: "No hay un artículo vigente o modificado con esa referencia en la base de normas" },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true, referencia });
  } catch (error) {
    console.error("Error confirmando vigencia:", error);
    return NextResponse.json({ error: "INTERNAL", message: "Error al confirmar la vigencia" }, { status: 500 });
  }
}
