import { NextRequest, NextResponse } from "next/server";
import { JSON_HEADERS } from "@/lib/middleware";
import { verificarLimiteIA, registrarConsultaIA, limiteRespuesta } from "@/lib/planes";
import { ejecutarAgenteJuridico } from "@/lib/agente-juridico";
import { errorIA } from "@/lib/anthropic";
import { getDb } from "@/lib/turso";
import {
  CampoPrompt,
} from "@/lib/prompts/plantilla";
import {
  INSTRUCCIONES_ASISTENTE_PROMPT,
  MAX_PREGUNTA,
  construirMensajesPrompt,
  construirPromptFinal,
} from "@/lib/prompts/asistente";

export const maxDuration = 120;

/**
 * Ejecuta con Claude un prompt de la biblioteca de IAbogados.
 * - Primera llamada (sin `pregunta`): ejecuta el prompt diligenciado.
 * - Llamadas siguientes: preguntas de seguimiento con el historial reciente.
 * El prompt final se reconstruye en el servidor desde la base, nunca se confía
 * en el texto que mande el navegador. Cada llamada consume 1 consulta IA.
 */
export async function POST(req: NextRequest) {
  try {
    const limite = await verificarLimiteIA(req);
    if (!limite.ok) return limite.respuesta!;
    const auth = limite.auth!;

    let cuerpo: any;
    try {
      cuerpo = await req.json();
    } catch {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "Cuerpo JSON inválido" },
        { status: 400 }
      );
    }

    const { promptId, valores, pregunta, historial } = cuerpo || {};
    if (!promptId || typeof promptId !== "string" || !promptId.trim()) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "promptId es requerido" },
        { status: 400 }
      );
    }
    if (pregunta !== undefined && pregunta !== null && typeof pregunta !== "string") {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "La pregunta debe ser texto" },
        { status: 400 }
      );
    }
    const preguntaLimpia = typeof pregunta === "string" ? pregunta.trim() : "";
    if (preguntaLimpia.length > 0 && preguntaLimpia.length < 2) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "La pregunta es demasiado corta" },
        { status: 400 }
      );
    }
    if (preguntaLimpia.length > MAX_PREGUNTA) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: `La pregunta es demasiado larga (máximo ${MAX_PREGUNTA} caracteres)` },
        { status: 400 }
      );
    }

    const db = getDb();
    const r = await db.execute({
      sql: "SELECT id, titulo, campos, prompt_base FROM prompts WHERE id = ? AND activo = 1",
      args: [promptId],
    });
    if (r.rows.length === 0) {
      return NextResponse.json(
        { error: "NOT_FOUND", message: "Prompt no encontrado" },
        { status: 404 }
      );
    }
    const row = r.rows[0] as any;

    let campos: CampoPrompt[] = [];
    try {
      const parsed = JSON.parse(String(row.campos || "[]"));
      if (Array.isArray(parsed)) campos = parsed as CampoPrompt[];
    } catch {
      campos = [];
    }

    const armado = construirPromptFinal(
      { titulo: String(row.titulo || "Prompt"), prompt_base: String(row.prompt_base || ""), campos },
      valores
    );
    if (!armado.ok) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: armado.message },
        { status: 400 }
      );
    }

    const mensajes = construirMensajesPrompt(
      armado.promptFinal,
      preguntaLimpia ? historial : undefined,
      preguntaLimpia || undefined
    );

    const resultado = await ejecutarAgenteJuridico({
      instruccionesTarea: INSTRUCCIONES_ASISTENTE_PROMPT,
      mensajes,
      maxTokens: 4096,
    });

    await registrarConsultaIA({
      abogadoId: auth.id,
      expedienteId: null,
      tipo: "prompt",
      modelo: resultado.modelo,
      usage: resultado.uso,
      citasTotal: resultado.verificacion.total,
      citasNoVerificadas: resultado.verificacion.no_encontradas,
    });

    return NextResponse.json(
      {
        success: true,
        respuesta: resultado.texto,
        citas: resultado.verificacion,
        modelo: resultado.modelo,
        limite: limiteRespuesta(limite.estado!),
      },
      { headers: JSON_HEADERS }
    );
  } catch (error: any) {
    console.error("Error ejecutando prompt con IA:", error);
    const e = errorIA(error);
    return NextResponse.json({ error: e.codigo || "IA_ERROR", message: e.message }, { status: e.status });
  }
}
