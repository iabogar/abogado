import { NextRequest, NextResponse } from "next/server";
import { obtenerExpedientePropio, noEncontrado, JSON_HEADERS } from "@/lib/middleware";
import { verificarLimiteIA, registrarConsultaIA, limiteRespuesta } from "@/lib/planes";
import { ejecutarAgenteJuridico, contextoExpediente } from "@/lib/agente-juridico";
import { cargarFases } from "@/lib/fases";
import { errorIA } from "@/lib/anthropic";
import { nombresDocumentos } from "@/lib/documentos-expediente";

export const maxDuration = 120;

const TIPOS: Record<string, string> = {
  tutela: "ACCIÓN DE TUTELA",
  demanda: "DEMANDA",
  poder: "PODER",
  derecho_peticion: "DERECHO DE PETICIÓN",
  recurso: "RECURSO",
};

const INSTRUCCIONES_ANEXOS = `Sugieres los ANEXOS que debe acompañar el abogado al tipo de documento indicado.
Antes de responder, busca en la base los requisitos legales del tipo de documento (por ejemplo, los requisitos de la petición o de la demanda) y la jurisprudencia aplicable a los anexos.

Responde SOLO con un arreglo JSON, sin texto antes ni después, con esta forma exacta:
[
  {"nombre": "Copia de la cédula del peticionario", "obligatorio": true, "motivo": "frase corta", "fuente": "norma o sentencia devuelta por la base, o POR VERIFICAR"}
]

Reglas:
- "obligatorio" solo es true si la norma lo exige. Lo demás es recomendado (false).
- En "fuente" solo pon una norma si la base te devolvió su texto. Si no, escribe POR VERIFICAR.
- Incluye los anexos que el expediente ya tiene como sugerencias si aplican, pero no los omitas por eso.
- Máximo 10 anexos. Sin duplicados.`;

function extraerArreglo(texto: string): any[] {
  const ini = texto.indexOf("[");
  const fin = texto.lastIndexOf("]");
  if (ini === -1 || fin === -1 || fin < ini) return [];
  try {
    const arr = JSON.parse(texto.slice(ini, fin + 1));
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function yaEstaEnExpediente(nombreSugerido: string, documentos: string[]): boolean {
  const n = nombreSugerido.toLowerCase();
  return documentos.some((d) => {
    const doc = d.toLowerCase();
    return doc.includes(n.slice(0, 20)) || n.includes(doc.slice(0, 20));
  });
}

export async function POST(req: NextRequest) {
  try {
    const limite = await verificarLimiteIA(req);
    if (!limite.ok) return limite.respuesta!;
    const auth = limite.auth!;

    const { expedienteId, tipoDocumento } = await req.json();
    if (!expedienteId || !tipoDocumento) {
      return NextResponse.json({ error: "VALIDATION_ERROR", message: "expedienteId y tipoDocumento son requeridos" }, { status: 400 });
    }

    const expediente = await obtenerExpedientePropio(expedienteId, auth.id);
    if (!expediente) return noEncontrado();

    const fases = await cargarFases(expedienteId);
    const documentos = await nombresDocumentos(expedienteId);

    const resultado = await ejecutarAgenteJuridico({
      instruccionesTarea: INSTRUCCIONES_ANEXOS,
      mensajes: [
        {
          role: "user",
          content: `${contextoExpediente(expediente, fases, ["investigacion", "analisis"])}

## DOCUMENTO A PRESENTAR
- Tipo: ${TIPOS[tipoDocumento] || tipoDocumento}

## DOCUMENTOS QUE EL ABOGADO YA SUBIÓ AL EXPEDIENTE
${documentos.length ? documentos.map((d) => `- ${d}`).join("\n") : "Ninguno"}

Sugiere los anexos en formato JSON.`,
        },
      ],
      maxTokens: 2000,
      maxRondasHerramientas: 3,
    });

    await registrarConsultaIA({
      abogadoId: auth.id,
      expedienteId,
      tipo: "anexos",
      modelo: resultado.modelo,
      usage: resultado.uso,
      citasTotal: resultado.verificacion.total,
      citasNoVerificadas: resultado.verificacion.no_encontradas,
    });

    const crudos = extraerArreglo(resultado.textoOriginal);
    const anexos = crudos
      .filter((a) => a && typeof a.nombre === "string" && a.nombre.trim())
      .slice(0, 10)
      .map((a) => ({
        nombre: String(a.nombre).trim(),
        obligatorio: a.obligatorio === true,
        motivo: String(a.motivo || ""),
        fuente: String(a.fuente || "POR VERIFICAR"),
        yaEnExpediente: yaEstaEnExpediente(String(a.nombre), documentos),
      }));

    return NextResponse.json(
      { success: true, anexos, limite: limiteRespuesta(limite.estado!) },
      { headers: JSON_HEADERS }
    );
  } catch (error: any) {
    console.error("Error en sugerencia de anexos:", error);
    const e = errorIA(error);
    return NextResponse.json({ error: "IA_ERROR", message: e.message }, { status: e.status });
  }
}
