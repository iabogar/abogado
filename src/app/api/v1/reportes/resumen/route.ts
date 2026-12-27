import { NextRequest, NextResponse } from "next/server";
import { requireAuth, JSON_HEADERS } from "@/lib/middleware";
import { obtenerResumenReportes } from "@/lib/reportes/datos";

export const dynamic = "force-dynamic";

// GET /api/v1/reportes/resumen: tarjetas del héroe y contadores del centro de Reportes.
export async function GET(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;

    const resumen = await obtenerResumenReportes(auth.id);
    return NextResponse.json(resumen, { headers: JSON_HEADERS });
  } catch (error: any) {
    console.error("Error leyendo resumen de reportes:", error);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "No se pudo cargar el resumen de reportes" },
      { status: 500, headers: JSON_HEADERS }
    );
  }
}
