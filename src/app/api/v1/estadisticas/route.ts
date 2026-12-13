import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/turso";
import { requireAuth } from "@/lib/middleware";

export async function GET(req: NextRequest) {
  console.log("\n🟢 === GET /api/v1/estadisticas ===");

  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) {
      console.log("❌ No autenticado");
      return auth;
    }

    console.log(`✅ Abogado autenticado: ${auth.id}`);

    const db = getDb();

    // 1. Total de expedientes por estado
    const porEstado = await db.execute({
      sql: `SELECT estado, COUNT(*) as total FROM expedientes WHERE abogado_id = ? GROUP BY estado`,
      args: [auth.id],
    });

    // 2. Total de expedientes por tipo de documento (de la fase redaccion)
    const porTipo = await db.execute({
      sql: `SELECT 
              json_extract(datos, '$.tipoDocumento') as tipo,
              COUNT(*) as total
            FROM expediente_fases 
            WHERE expediente_id IN (SELECT id FROM expedientes WHERE abogado_id = ?)
              AND fase = 'redaccion'
              AND json_extract(datos, '$.tipoDocumento') IS NOT NULL
            GROUP BY tipo`,
      args: [auth.id],
    });

    // 3. Tiempo promedio por fase (en días)
    const tiempoFases = await db.execute({
      sql: `SELECT 
              fase,
              AVG(julianday('now') - julianday(created_at)) as dias_promedio
            FROM expediente_fases 
            WHERE expediente_id IN (SELECT id FROM expedientes WHERE abogado_id = ?)
            GROUP BY fase`,
      args: [auth.id],
    });

    // 4. Total de fases completadas
    const fasesCompletadas = await db.execute({
      sql: `SELECT COUNT(*) as total FROM expediente_fases 
            WHERE expediente_id IN (SELECT id FROM expedientes WHERE abogado_id = ?)`,
      args: [auth.id],
    });

    // 5. Expedientes activos vs cerrados
    const activos = await db.execute({
      sql: `SELECT COUNT(*) as total FROM expedientes WHERE abogado_id = ? AND estado = 'activo'`,
      args: [auth.id],
    });

    const cerrados = await db.execute({
      sql: `SELECT COUNT(*) as total FROM expedientes WHERE abogado_id = ? AND estado = 'cerrado'`,
      args: [auth.id],
    });

    // 6. Ingresos estimados (asumiendo $500.000 COP por expediente cerrado)
    const VALOR_EXPEDIENTE = 500000;
    const ingresosEstimados = (cerrados.rows[0] as any).total * VALOR_EXPEDIENTE;

    // 7. Expedientes creados por mes (últimos 6 meses)
    const porMes = await db.execute({
      sql: `SELECT 
              strftime('%Y-%m', created_at) as mes,
              COUNT(*) as total
            FROM expedientes 
            WHERE abogado_id = ?
            AND created_at >= date('now', '-6 months')
            GROUP BY mes
            ORDER BY mes`,
      args: [auth.id],
    });

    console.log("📊 Estadísticas calculadas");

    return NextResponse.json(
      {
        success: true,
        estadisticas: {
          totalExpedientes: (activos.rows[0] as any).total + (cerrados.rows[0] as any).total,
          activos: (activos.rows[0] as any).total,
          cerrados: (cerrados.rows[0] as any).total,
          fasesCompletadas: (fasesCompletadas.rows[0] as any).total,
          ingresosEstimados,
          porEstado: porEstado.rows,
          porTipo: porTipo.rows,
          tiempoFases: tiempoFases.rows,
          porMes: porMes.rows,
        },
      },
      { headers: { "Content-Type": "application/json; charset=utf-8" } }
    );
  } catch (error: any) {
    console.error("\n❌ ERROR EN ESTADÍSTICAS:", error.message);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "Error al obtener estadísticas" },
      { status: 500 }
    );
  } finally {
    console.log("🔴 === FIN ESTADÍSTICAS ===\n");
  }
}