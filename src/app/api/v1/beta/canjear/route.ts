import { NextRequest, NextResponse } from "next/server";
import { requireAuth, JSON_HEADERS } from "@/lib/middleware";
import { canjearCodigoBeta } from "@/lib/beta";
import { obtenerEstadoPlan, abogadoPublico } from "@/lib/planes";
import { limitarPorIP } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  try {
    const limitado = limitarPorIP(req, "beta", 10, 60 * 60);
    if (limitado) return limitado;

    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;

    const { codigo } = await req.json();
    const r = await canjearCodigoBeta(String(codigo || ""), auth.id);
    if (!r.ok) {
      return NextResponse.json({ error: "INVALID_CODE", message: r.mensaje }, { status: 400 });
    }
    const estado = await obtenerEstadoPlan(auth.id);
    return NextResponse.json(
      { success: true, message: r.mensaje, abogado: abogadoPublico(estado!) },
      { headers: JSON_HEADERS }
    );
  } catch (error) {
    console.error("Error canjeando código beta:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al canjear el código" }, { status: 500 });
  }
}
