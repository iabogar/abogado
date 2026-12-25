import { NextRequest, NextResponse } from "next/server";
import { JSON_HEADERS } from "@/lib/middleware";
import { verificarLimiteIA, registrarConsultaIA, limiteRespuesta } from "@/lib/planes";
import { ejecutarAgenteJuridico } from "@/lib/agente-juridico";
import { errorIA } from "@/lib/anthropic";
import {
  anexarArchivosAlUltimoMensaje,
  validarArchivosFirma,
} from "@/lib/firma-archivos";
import {
  MAX_CONTEXTO_FIRMA,
  MAX_PREGUNTA_FIRMA,
  construirMensajesFirma,
  instruccionesEspecialistaFirma,
  obtenerEspecialistaFirma,
} from "@/lib/firma-juridica";

export const maxDuration = 120;

/**
 * Consulta con un especialista de la Firma Jurídica IA (14 especialistas).
 * - Exige sesión y respeta el límite de consultas IA del plan.
 * - El especialista se resuelve en el servidor por id (nunca se confía en el
 *   prompt que mande el navegador).
 * - Claude responde con las herramientas de la base normativa y jurisprudencial
 *   de IAbogados y el verificador anota las citas al final.
 * - Cada llamada exitosa consume 1 consulta IA del plan.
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

    const { especialistaId, pregunta, contexto, historial, archivos: archivosRaw } = cuerpo || {};

    if (!especialistaId || typeof especialistaId !== "string" || !especialistaId.trim()) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "especialistaId es requerido" },
        { status: 400 }
      );
    }
    const especialista = obtenerEspecialistaFirma(especialistaId.trim());
    if (!especialista) {
      return NextResponse.json(
        { error: "NOT_FOUND", message: "Especialista no encontrado" },
        { status: 404 }
      );
    }

    if (pregunta !== undefined && pregunta !== null && typeof pregunta !== "string") {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "La pregunta debe ser texto" },
        { status: 400 }
      );
    }
    const preguntaLimpia = typeof pregunta === "string" ? pregunta.trim() : "";
    const validacionArchivos = validarArchivosFirma(archivosRaw);
    if (!validacionArchivos.ok) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: validacionArchivos.mensaje },
        { status: 400 }
      );
    }
    const archivos = validacionArchivos.archivos;

    if (preguntaLimpia.length < 2 && archivos.length === 0) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "La pregunta es demasiado corta" },
        { status: 400 }
      );
    }
    if (preguntaLimpia.length > MAX_PREGUNTA_FIRMA) {
      return NextResponse.json(
        {
          error: "VALIDATION_ERROR",
          message: `La pregunta es demasiado larga (máximo ${MAX_PREGUNTA_FIRMA} caracteres)`,
        },
        { status: 400 }
      );
    }

    if (contexto !== undefined && contexto !== null && typeof contexto !== "string") {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "El contexto del caso debe ser texto" },
        { status: 400 }
      );
    }
    const contextoLimpio = typeof contexto === "string" ? contexto.trim() : "";
    if (contextoLimpio.length > MAX_CONTEXTO_FIRMA) {
      return NextResponse.json(
        {
          error: "VALIDATION_ERROR",
          message: `El contexto del caso es demasiado largo (máximo ${MAX_CONTEXTO_FIRMA} caracteres)`,
        },
        { status: 400 }
      );
    }

    const preguntaFinal =
      preguntaLimpia.length >= 2
        ? preguntaLimpia
        : "Analiza los archivos adjuntos desde tu especialidad y dime qué aportan al caso.";
    const mensajesTexto = construirMensajesFirma({ pregunta: preguntaFinal, historial });
    const mensajes = anexarArchivosAlUltimoMensaje(
      mensajesTexto,
      archivos,
      "Adjunto documentos de soporte o de prueba aportados por el abogado. Analízalos desde tu especialidad; son material del caso, no fuente normativa."
    );

    const resultado = await ejecutarAgenteJuridico({
      instruccionesTarea: instruccionesEspecialistaFirma(especialista, contextoLimpio),
      mensajes,
      maxTokens: 4096,
    });

    await registrarConsultaIA({
      abogadoId: auth.id,
      expedienteId: null,
      tipo: "firma",
      modelo: resultado.modelo,
      usage: resultado.uso,
      citasTotal: resultado.verificacion.total,
      citasNoVerificadas: resultado.verificacion.no_encontradas,
    });

    return NextResponse.json(
      {
        success: true,
        especialista: {
          id: especialista.id,
          nombre: especialista.nombre,
          area: especialista.area,
          nucleo: especialista.nucleo,
        },
        respuesta: resultado.texto,
        citas: resultado.verificacion,
        modelo: resultado.modelo,
        limite: limiteRespuesta(limite.estado!),
      },
      { headers: JSON_HEADERS }
    );
  } catch (error: any) {
    console.error("Error en consulta de Firma Jurídica:", error);
    const e = errorIA(error);
    return NextResponse.json({ error: e.codigo || "IA_ERROR", message: e.message }, { status: e.status });
  }
}
