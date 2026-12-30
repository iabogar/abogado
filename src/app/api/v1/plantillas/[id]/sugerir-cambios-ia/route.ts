import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/turso";
import { requireAuth } from "@/lib/middleware";
import { getAnthropic, MODELO_PRINCIPAL, sistemaConCache, esErrorSaldoIA } from "@/lib/anthropic";
import { extraerListaJson, INSTRUCCIONES_CAMBIOS_IA, validarCambiosIA } from "@/lib/cambios-ia";

async function puedeCertificar(userId: string): Promise<boolean> {
  const res = await getDb().execute({
    sql: "SELECT tarjeta_verificada FROM abogados WHERE id = ?",
    args: [userId],
  });
  if (res.rows.length === 0) return false;
  return Number((res.rows[0] as any).tarjeta_verificada) === 1;
}

// POST: pide a la IA cambios sugeridos para la plantilla. No guarda nada:
// la abogada revisa cada cambio y luego los aplica con aplicar-cambios-ia.
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    if (!(await puedeCertificar(auth.id))) {
      return NextResponse.json({ error: "FORBIDDEN", message: "Solo abogados con tarjeta verificada pueden revisar plantillas" }, { status: 403 });
    }

    const { id } = await params;
    const pl = await getDb().execute({ sql: "SELECT contenido FROM plantillas WHERE id = ?", args: [id] });
    if (pl.rows.length === 0) {
      return NextResponse.json({ error: "NOT_FOUND", message: "Plantilla no encontrada" }, { status: 404 });
    }
    const contenido = String((pl.rows[0] as any).contenido || "");

    const respuesta: any = await getAnthropic().messages.create({
      model: MODELO_PRINCIPAL,
      max_tokens: 3000,
      system: sistemaConCache(INSTRUCCIONES_CAMBIOS_IA),
      messages: [{ role: "user", content: `Plantilla:\n\n${contenido}` }],
    } as any);

    const texto = (respuesta.content as any[])
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("\n");
    const crudos = extraerListaJson(texto);
    if (crudos === null) {
      return NextResponse.json(
        { error: "RESPUESTA_IA_INVALIDA", message: "La IA no devolvió cambios en el formato esperado. Intenta de nuevo." },
        { status: 502 }
      );
    }

    const { validos, rechazados } = validarCambiosIA(contenido, crudos);
    return NextResponse.json({ cambios: validos, rechazados });
  } catch (error: any) {
    if (esErrorSaldoIA(error)) {
      return NextResponse.json({ error: "SIN_SALDO_IA", message: "No hay saldo disponible para la IA en este momento." }, { status: 503 });
    }
    console.error("Error sugiriendo cambios con IA:", error);
    return NextResponse.json({ error: "INTERNAL", message: "Error al pedir cambios a la IA" }, { status: 500 });
  }
}
