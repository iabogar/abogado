import { NextRequest, NextResponse } from "next/server";
import { requireAuth, JSON_HEADERS } from "@/lib/middleware";
import { obtenerEstadoPlan, abogadoPublico } from "@/lib/planes";

export async function GET(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;

    const estado = await obtenerEstadoPlan(auth.id);
    if (!estado) {
      return NextResponse.json({ error: "NOT_FOUND", message: "Usuario no encontrado" }, { status: 404 });
    }
    return NextResponse.json({ success: true, abogado: abogadoPublico(estado) }, { headers: JSON_HEADERS });
  } catch (error) {
    console.error("Error en /auth/me:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al obtener el usuario" }, { status: 500 });
  }
}
