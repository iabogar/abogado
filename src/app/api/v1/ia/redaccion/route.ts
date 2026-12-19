import { NextRequest, NextResponse } from "next/server";
import { obtenerExpedientePropio, noEncontrado, JSON_HEADERS } from "@/lib/middleware";
import { verificarLimiteIA, registrarConsultaIA, limiteRespuesta } from "@/lib/planes";
import { ejecutarAgenteJuridico, contextoExpediente, terminosDelCaso } from "@/lib/agente-juridico";
import { cargarFases } from "@/lib/fases";
import { errorIA } from "@/lib/anthropic";
import { bloqueDocumentosIA, nombresDocumentos } from "@/lib/documentos-expediente";

export const maxDuration = 120;

const TIPOS: Record<string, string> = {
  tutela: "ACCIÓN DE TUTELA",
  demanda: "DEMANDA",
  poder: "PODER",
  derecho_peticion: "DERECHO DE PETICIÓN",
  recurso: "RECURSO",
};

function instrucciones(tipo: string) {
  return `Redactas un documento jurídico completo y profesional: ${TIPOS[tipo] || tipo}.
Antes de redactar, busca en la base los requisitos legales del documento y las normas y sentencias aplicables.

Incluye la estructura propia del tipo de documento: encabezado y destinatario, identificación de las partes, hechos numerados, pretensiones, fundamentos de derecho, pruebas y anexos, notificaciones y firma.
- En fundamentos de derecho cita solo normas y sentencias que la base te devolvió.
- Donde haga falta una cita que no pudiste confirmar, deja el marcador: [NORMA/SENTENCIA POR VERIFICAR].
- Deja entre corchetes los datos que falten: [CÉDULA], [DIRECCIÓN], [CORREO DE NOTIFICACIONES].
- Si el abogado ya escribió parte del cuerpo, intégralo y mejóralo.
- Si el expediente incluye documentos del abogado, los hechos que vengan de ellos deben citarse entre paréntesis con el nombre del documento.
- No inventes hechos. Un hecho que no venga de la investigación, del análisis ni de un documento se marca [HECHO POR CONFIRMAR].
- Lenguaje jurídico formal, párrafos claros, extensión acorde al documento.`;
}

export async function POST(req: NextRequest) {
  try {
    const limite = await verificarLimiteIA(req);
    if (!limite.ok) return limite.respuesta!;
    const auth = limite.auth!;

    const { expedienteId, tipoDocumento, titulo, cuerpo, anexos } = await req.json();
    if (!expedienteId || !tipoDocumento) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "expedienteId y tipoDocumento son requeridos" },
        { status: 400 }
      );
    }

    const expediente = await obtenerExpedientePropio(expedienteId, auth.id);
    if (!expediente) return noEncontrado();

    const fases = await cargarFases(expedienteId);
    const nombresDocs = await nombresDocumentos(expedienteId);
    const anexosSolicitados: string[] = Array.isArray(anexos) ? anexos : [];
    const todosLosAnexos = [...anexosSolicitados, ...nombresDocs.filter((n) => !anexosSolicitados.includes(n))];
    const listaAnexos =
      todosLosAnexos.length > 0 ? todosLosAnexos.map((a: string, i: number) => `${i + 1}. ${a}`).join("\n") : "Sin anexos";
    const documentos = await bloqueDocumentosIA(expedienteId);

    const contenido = `${contextoExpediente(expediente, fases, ["investigacion", "analisis"])}
${documentos ? `\n${documentos}\n` : ""}
## DOCUMENTO SOLICITADO
- Tipo: ${TIPOS[tipoDocumento] || tipoDocumento}
- Título: ${titulo || "Sin título"}

## ANEXOS DISPONIBLES
${listaAnexos}

## BORRADOR DEL ABOGADO (puede estar vacío)
<borrador>
${String(cuerpo || "").slice(0, 15000)}
</borrador>

Redacta el documento completo.`;

    const resultado = await ejecutarAgenteJuridico({
      terminosCaso: await terminosDelCaso(expedienteId),
      instruccionesTarea: instrucciones(tipoDocumento),
      mensajes: [{ role: "user", content: contenido }],
      maxTokens: 6000,
    });

    await registrarConsultaIA({
      abogadoId: auth.id,
      expedienteId,
      tipo: "redaccion",
      modelo: resultado.modelo,
      usage: resultado.uso,
      citasTotal: resultado.verificacion.total,
      citasNoVerificadas: resultado.verificacion.no_encontradas,
    });

    return NextResponse.json(
      {
        success: true,
        documento: resultado.texto,
        citas: resultado.verificacion,
        modelo: resultado.modelo,
        tokens_usados: resultado.uso,
        limite: limiteRespuesta(limite.estado!),
      },
      { headers: JSON_HEADERS }
    );
  } catch (error: any) {
    console.error("Error en redacción IA:", error);
    const e = errorIA(error);
    return NextResponse.json({ error: "IA_ERROR", message: e.message }, { status: e.status });
  }
}
