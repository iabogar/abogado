import { NextRequest, NextResponse } from "next/server";
import { obtenerExpedientePropio, noEncontrado, JSON_HEADERS } from "@/lib/middleware";
import { verificarLimiteIA, registrarConsultaIA, limiteRespuesta } from "@/lib/planes";
import { ejecutarAgenteJuridico, contextoExpediente } from "@/lib/agente-juridico";
import { cargarFases } from "@/lib/fases";
import { bloqueDocumentosIA } from "@/lib/documentos-expediente";
import { verificarCitas } from "@/lib/verificador-citas";
import { CHECKLIST_REVISION } from "@/lib/checklist-revision";
import { errorIA } from "@/lib/anthropic";

export const maxDuration = 120;

const INSTRUCCIONES_REVISION = `Eres revisor senior. Revisas un documento jurídico y detectas errores, omisiones y mejoras.
Junto con el documento recibes el resultado del verificador automático de citas del propio documento: úsalo.

Informe con estas secciones:
### 1. ✅ ASPECTOS CORRECTOS
### 2. ⚠️ ERRORES DETECTADOS (ortográficos, jurídicos, de forma y de fondo; cita el párrafo)
### 3. 🔎 CITAS DEL DOCUMENTO
Para cada cita que el verificador marcó como no encontrada, indica que debe confirmarse en la fuente oficial antes de radicar. Si una norma citada está derogada o modificada según la base, señálalo.
### 4. 📋 OMISIONES IMPORTANTES (requisitos de forma del tipo de documento, pruebas, notificaciones)
### 5. 🔧 SUGERENCIAS DE MEJORA
### 6. 📊 CALIFICACIÓN GENERAL (1 a 10, justificada)
### 7. ✅ CHECKLIST ANTES DE RADICAR (10 ítems específicos)
### 8. 🧾 EVALUACIÓN DE LOS ÍTEMS DEL CHECKLIST
Evalúa cada ítem de la lista que recibes al final. Escribe UNA línea por ítem, con este formato exacto y sin nada más en la línea:
ITEM n | cumple | comentario breve (máximo 25 palabras)
En lugar de "cumple" puedes usar "parcial", "no cumple" o "no aplica".

### 9. 🔍 HECHOS SIN RESPALDO
Lista cada hecho del documento (con su número de párrafo) que NO aparezca en la investigación, en el análisis ni en los documentos del expediente. Si un hecho contradice esas fuentes, márcalo como contradicción. Si no hay hechos sin respaldo, dilo expresamente.

Al sugerir normas o sentencias nuevas, búscalas antes en la base.`;

export async function POST(req: NextRequest) {
  try {
    const limite = await verificarLimiteIA(req);
    if (!limite.ok) return limite.respuesta!;
    const auth = limite.auth!;

    const { expedienteId, documento, tipoDocumento } = await req.json();
    if (!expedienteId || !documento || String(documento).trim().length < 20) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "expedienteId y documento son requeridos" },
        { status: 400 }
      );
    }

    const expediente = await obtenerExpedientePropio(expedienteId, auth.id);
    if (!expediente) return noEncontrado();

    const doc = String(documento).slice(0, 40000);
    const citasDocumento = await verificarCitas(doc);
    const resumenCitas =
      citasDocumento.total === 0
        ? "El verificador no encontró citas identificables en el documento."
        : citasDocumento.citas.map((c) => `- ${c.referencia}: ${c.estado}${c.vigencia ? ` (vigencia: ${c.vigencia})` : ""}`).join("\n");

    const fases = await cargarFases(expedienteId);
    const documentos = await bloqueDocumentosIA(expedienteId);

    const resultado = await ejecutarAgenteJuridico({
      instruccionesTarea: INSTRUCCIONES_REVISION,
      mensajes: [
        {
          role: "user",
          content: `${contextoExpediente(expediente, fases, ["investigacion", "analisis"])}${documentos ? `\n\n${documentos}` : ""}

## TIPO DE DOCUMENTO
${tipoDocumento || "No especificado"}

## DOCUMENTO A REVISAR
<documento>
${doc}
</documento>

## RESULTADO DEL VERIFICADOR DE CITAS DEL DOCUMENTO
${resumenCitas}

## ÍTEMS DEL CHECKLIST A EVALUAR
${CHECKLIST_REVISION.map((i) => `ITEM ${i.id}: ${i.texto}`).join("\n")}

Genera el informe de revisión, incluida la sección 8 con una línea por cada ítem, y la sección 9 con los hechos sin respaldo.`,
        },
      ],
      maxTokens: 4096,
    });

    await registrarConsultaIA({
      abogadoId: auth.id,
      expedienteId,
      tipo: "revision",
      modelo: resultado.modelo,
      usage: resultado.uso,
      citasTotal: resultado.verificacion.total,
      citasNoVerificadas: resultado.verificacion.no_encontradas,
    });

    return NextResponse.json(
      {
        success: true,
        revision: resultado.texto,
        citas: resultado.verificacion,
        citas_documento: citasDocumento,
        modelo: resultado.modelo,
        tokens_usados: resultado.uso,
        limite: limiteRespuesta(limite.estado!),
      },
      { headers: JSON_HEADERS }
    );
  } catch (error: any) {
    console.error("Error en revisión IA:", error);
    const e = errorIA(error);
    return NextResponse.json({ error: "IA_ERROR", message: e.message }, { status: e.status });
  }
}