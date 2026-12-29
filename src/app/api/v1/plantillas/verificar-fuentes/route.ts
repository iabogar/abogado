import { NextResponse } from "next/server";

// Desactivado. La certificación en lote marcaba como verificadas las plantillas
// cuyas citas solo existían en la base, sin revisión legal. Cada plantilla debe
// certificarse por separado, en /api/v1/plantillas/{id}/verificar, después de
// que el abogado revise sus citas contra la fuente oficial.
export async function POST() {
  return NextResponse.json(
    {
      error: "DESHABILITADO",
      message: "La certificación en lote está desactivada. Certifica cada plantilla por separado tras revisarla.",
    },
    { status: 410 }
  );
}
