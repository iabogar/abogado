import { NextRequest, NextResponse } from "next/server";
import { requireAuth, JSON_HEADERS } from "@/lib/middleware";
import { verificarCitas } from "@/lib/verificador-citas";

// Verifica las citas de un escrito contra las fuentes oficiales.
// No usa IA, así que no consume el saldo ni el límite de consultas.
export async function POST(req: NextRequest) {
  const auth = requireAuth(req);
  if (auth instanceof NextResponse) return auth;

  try {
    const { texto } = await req.json();
    if (!texto || String(texto).trim().length < 20) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "El documento está vacío o es muy corto." },
        { status: 400, headers: JSON_HEADERS }
      );
    }

    const resultado = await verificarCitas(String(texto).slice(0, 40000));
    return NextResponse.json({ success: true, ...resultado }, { headers: JSON_HEADERS });
  } catch (error) {
    console.error("Error verificando citas:", error);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "No se pudieron verificar las citas." },
      { status: 500, headers: JSON_HEADERS }
    );
  }
}
