import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/turso";
import { requireAuth, JSON_HEADERS } from "@/lib/middleware";

// GET: suscripciones del abogado autenticado.
// (El antiguo POST que activaba planes con un "pago simulado" se eliminó:
//  los planes SOLO se activan cuando Wompi confirma el pago en el webhook.)
export async function GET(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const db = getDb();
    const r = await db.execute({
      sql: `SELECT id, plan, precio_cents, estado, wompi_reference, fecha_inicio, fecha_fin, metodo_pago, created_at
            FROM suscripciones WHERE abogado_id = ? ORDER BY created_at DESC LIMIT 20`,
      args: [auth.id],
    });
    return NextResponse.json({ success: true, suscripciones: r.rows }, { headers: JSON_HEADERS });
  } catch (error) {
    console.error("Error en GET /suscripcion:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al consultar suscripciones" }, { status: 500 });
  }
}

export async function POST() {
  return NextResponse.json(
    { error: "GONE", message: "Usa /api/v1/suscripcion/crear para pagar con Wompi." },
    { status: 410 }
  );
}
