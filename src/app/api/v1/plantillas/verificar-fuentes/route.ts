import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/turso";
import { requireAuth } from "@/lib/middleware";
import { verificarFuentesPlantilla } from "@/lib/verificador-plantillas";

async function puedeCertificar(userId: string): Promise<boolean> {
  const res = await getDb().execute({
    sql: "SELECT tarjeta_verificada FROM abogados WHERE id = ?",
    args: [userId],
  });
  if (res.rows.length === 0) return false;
  return Number((res.rows[0] as any).tarjeta_verificada) === 1;
}

// POST: verificar todas las plantillas activas pendientes contra la base real.
// Solo certifica las que tienen todas sus fuentes respaldadas por normas/sentencias.
export async function POST(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;

    if (!(await puedeCertificar(auth.id))) {
      return NextResponse.json({ error: "FORBIDDEN", message: "Solo abogados con tarjeta verificada pueden certificar plantillas" }, { status: 403 });
    }

    const db = getDb();
    const pendientes = await db.execute(
      "SELECT id, nombre, contenido FROM plantillas WHERE activo = 1 AND verificado != 1 ORDER BY nombre ASC"
    );
    const ahora = new Date().toISOString();
    const resultados: any[] = [];
    let verificadas = 0;
    let sinCitas = 0;
    let noVerificadas = 0;

    for (const row of pendientes.rows as any[]) {
      const verificacion = await verificarFuentesPlantilla(String(row.contenido || ""));
      const estado = !verificacion.puedeVerificar
        ? "no_verificada"
        : verificacion.sinCitas
        ? "sin_citas"
        : "verificada";

      if (verificacion.puedeVerificar) {
        await db.execute({
          sql: "UPDATE plantillas SET fuentes_revisadas = 1, verificado = 1, verificado_por = ?, verificado_at = ? WHERE id = ?",
          args: [auth.id, ahora, row.id],
        });
      }
      if (estado === "verificada") verificadas++;
      else if (estado === "sin_citas") sinCitas++;
      else noVerificadas++;

      resultados.push({
        id: row.id,
        nombre: row.nombre,
        estado,
        motivo: verificacion.motivo,
        total: verificacion.total,
        verificadas: verificacion.verificadas,
        no_encontradas: verificacion.no_encontradas,
        no_verificables: verificacion.no_verificables,
        marcadores: verificacion.marcadores,
        alertas: verificacion.alertas,
        citas_sin_verificar: verificacion.citas
          .filter((c) => c.estado !== "verificada")
          .map((c) => ({
            tipo: c.tipo,
            referencia: c.referencia,
            estado: c.estado,
            detalle: c.detalle,
            url_fuente: c.url_fuente,
          })),
      });
    }

    return NextResponse.json({
      ok: true,
      resumen: {
        total: pendientes.rows.length,
        verificadas,
        sin_citas: sinCitas,
        no_verificadas: noVerificadas,
      },
      resultados,
    });
  } catch (error) {
    console.error("Error verificando fuentes de plantillas:", error);
    return NextResponse.json({ error: "INTERNAL", message: "Error al verificar las fuentes de las plantillas" }, { status: 500 });
  }
}
