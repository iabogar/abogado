import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/turso";
import { requireAuth, JSON_HEADERS } from "@/lib/middleware";
import { DIAS_SIN_MOVIMIENTO } from "@/lib/reporte-monitoreo";

export const dynamic = "force-dynamic";

function diasDesde(fecha: string): number {
  const inicio = new Date(fecha + "T00:00:00Z").getTime();
  return Math.floor((Date.now() - inicio) / 86400000);
}

// GET: expedientes activos del abogado con radicado y su última consulta guardada.
// No llama a Croma: solo lee lo que ya está en la base de datos.
export async function GET(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;

    const r = await getDb().execute({
      sql: `SELECT e.id, e.numero, e.cliente, e.radicado,
              c.despacho, c.ultima_actuacion, c.consultado_at
            FROM expedientes e
            LEFT JOIN monitoreo_consultas c ON c.expediente_id = e.id
              AND c.id = (
                SELECT c2.id FROM monitoreo_consultas c2
                WHERE c2.expediente_id = e.id
                ORDER BY c2.consultado_at DESC LIMIT 1
              )
            WHERE e.abogado_id = ? AND e.estado = 'activo' AND e.radicado != ''`,
      args: [auth.id],
    });

    const expedientes = (r.rows as any[])
      .map((f) => ({
        id: String(f.id),
        numero: String(f.numero ?? ""),
        cliente: String(f.cliente ?? ""),
        radicado: String(f.radicado ?? ""),
        despacho: String(f.despacho ?? ""),
        ultimaActuacion: String(f.ultima_actuacion ?? ""),
        consultadoAt: String(f.consultado_at ?? ""),
        dias: f.ultima_actuacion ? diasDesde(String(f.ultima_actuacion)) : null,
      }))
      .sort((a, b) => (b.dias ?? -1) - (a.dias ?? -1));

    const sinMovimiento = expedientes.filter((e) => e.dias !== null && e.dias >= DIAS_SIN_MOVIMIENTO).length;

    return NextResponse.json(
      { umbral: DIAS_SIN_MOVIMIENTO, sinMovimiento, expedientes },
      { headers: JSON_HEADERS }
    );
  } catch (error: any) {
    console.error("Error leyendo resumen de monitoreo:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "No se pudo leer el monitoreo" }, { status: 500 });
  }
}