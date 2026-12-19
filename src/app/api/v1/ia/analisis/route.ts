import { NextRequest, NextResponse } from "next/server";
import { obtenerExpedientePropio, noEncontrado, JSON_HEADERS } from "@/lib/middleware";
import { verificarLimiteIA, registrarConsultaIA, limiteRespuesta } from "@/lib/planes";
import { ejecutarAgenteJuridico, contextoExpediente, terminosDelCaso } from "@/lib/agente-juridico";
import { cargarFases } from "@/lib/fases";
import { errorIA } from "@/lib/anthropic";
import { bloqueDocumentosIA } from "@/lib/documentos-expediente";

export const maxDuration = 120;

const INSTRUCCIONES_ANALISIS = `Generas un ANÁLISIS JURÍDICO estructurado del expediente, a partir de la fase de investigación.
Antes de escribir, busca en la base las normas y la jurisprudencia aplicables al asunto.

Estructura obligatoria:
### 1. ANÁLISIS DE PROCEDIBILIDAD
Legitimación en la causa, competencia, oportunidad (caducidad/prescripción/inmediatez según el medio) y subsidiariedad cuando aplique.
### 2. NORMAS APLICABLES
Cita cada artículo con su número exacto y la norma. Solo afirma su contenido si la base te devolvió el texto.
### 3. JURISPRUDENCIA APLICABLE
Solo sentencias que la base te devolvió; las demás, marcadas [NO VERIFICADA EN LA BASE].
### 4. ANÁLISIS DE FONDO
Derecho comprometido, argumentos a favor, argumentos probables de la contraparte, fortalezas y debilidades.
### 5. PRETENSIONES RECOMENDADAS
### 6. PRUEBAS RECOMENDADAS
### 7. RIESGOS Y RECOMENDACIONES
### 8. PUNTOS QUE EL ABOGADO DEBE VERIFICAR
Lista concreta de lo que no se pudo confirmar con la base.

Si el expediente incluye documentos del abogado, úsalos como hechos y pruebas del caso, y cita entre paréntesis el nombre del documento de donde sale cada dato. Un dato que no venga de un documento ni de la fase de investigación debe marcarse como supuesto.

Lenguaje jurídico profesional. Extensión: 800 a 1500 palabras.`;

export async function POST(req: NextRequest) {
  try {
    const limite = await verificarLimiteIA(req);
    if (!limite.ok) return limite.respuesta!;
    const auth = limite.auth!;

    const { expedienteId } = await req.json();
    if (!expedienteId) {
      return NextResponse.json({ error: "VALIDATION_ERROR", message: "expedienteId es requerido" }, { status: 400 });
    }

    const expediente = await obtenerExpedientePropio(expedienteId, auth.id);
    if (!expediente) return noEncontrado();

    const fases = await cargarFases(expedienteId);

    const documentos = await bloqueDocumentosIA(expedienteId);

    const resultado = await ejecutarAgenteJuridico({
      terminosCaso: await terminosDelCaso(expedienteId),
      instruccionesTarea: INSTRUCCIONES_ANALISIS,
      mensajes: [
        {
          role: "user",
          content: `${contextoExpediente(expediente, fases, ["investigacion"])}${documentos ? `\n\n${documentos}` : ""}\n\nGenera el análisis jurídico.`,
        },
      ],
      maxTokens: 4096,
    });

    await registrarConsultaIA({
      abogadoId: auth.id,
      expedienteId,
      tipo: "analisis",
      modelo: resultado.modelo,
      usage: resultado.uso,
      citasTotal: resultado.verificacion.total,
      citasNoVerificadas: resultado.verificacion.no_encontradas,
    });

    return NextResponse.json(
      {
        success: true,
        analisis: resultado.texto,
        citas: resultado.verificacion,
        modelo: resultado.modelo,
        tokens_usados: resultado.uso,
        limite: limiteRespuesta(limite.estado!),
      },
      { headers: JSON_HEADERS }
    );
  } catch (error: any) {
    console.error("Error en análisis IA:", error);
    const e = errorIA(error);
    return NextResponse.json({ error: "IA_ERROR", message: e.message }, { status: e.status });
  }
}
