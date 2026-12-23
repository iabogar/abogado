import { NextRequest, NextResponse } from "next/server";
import { requireAuth, JSON_HEADERS } from "@/lib/middleware";
import { obtenerCatalogo } from "@/lib/croma/catalogo";

export const maxDuration = 30;

// GET: catálogo de servicios de Croma (público en Croma; aquí requiere sesión).
export async function GET(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;

    const catalogo = obtenerCatalogo();
    return NextResponse.json(
      { ok: true, ...catalogo },
      {
        headers: {
          ...JSON_HEADERS,
          "Cache-Control": "private, max-age=3600",
        },
      }
    );
  } catch (error) {
    console.error("Error al cargar el catálogo de Croma:", error instanceof Error ? error.message : error);
    return NextResponse.json(
      { ok: false, error: "INTERNAL_ERROR", message: "No se pudo cargar el catálogo de servicios." },
      { status: 500, headers: JSON_HEADERS }
    );
  }
}
