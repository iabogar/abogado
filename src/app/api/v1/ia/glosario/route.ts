import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/turso";
import { obtenerExpedientePropio, noEncontrado, JSON_HEADERS } from "@/lib/middleware";
import { verificarLimiteIA, registrarConsultaIA, limiteRespuesta } from "@/lib/planes";
import { ejecutarAgenteJuridico, contextoExpediente } from "@/lib/agente-juridico";
import { cargarFases } from "@/lib/fases";
import { bloqueDocumentosIA } from "@/lib/documentos-expediente";
import { errorIA } from "@/lib/anthropic";

export const maxDuration = 120;

const MAX_TERMINOS = 15;

const INSTRUCCIONES_GLOSARIO = `Propones el GLOSARIO de este expediente: los términos jurídicos, procesales o técnicos que el abogado necesita tener claros para este caso concreto (figuras, normas, actos, plazos y conceptos que aparecen en la investigación, el análisis o los documentos).
Antes de responder, busca en la base las definiciones y normas de los términos cuando sea posible.

Responde SOLO con un arreglo JSON, sin texto antes ni después, con esta forma exacta:
[
  {"termino": "Indemnización moratoria", "definicion": "explicación clara en una a tres frases", "fuente": "norma o sentencia devuelta por la base, o POR VERIFICAR"}
]

Reglas:
- Máximo ${MAX_TERMINOS} términos. Sin duplicados. Prioriza los que el caso necesita.
- Las definiciones son generales. No inventes hechos del caso dentro de ellas.
- En "fuente" solo pon una norma o sentencia si la base te devolvió su texto. Si no, escribe POR VERIFICAR.`;

interface PropuestaGlosario {
  termino: string;
  definicion: string;
  fuente: string;
  enGeneral: boolean;
  yaExiste: boolean;
}

function normalizar(texto: string): string {
  return texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
}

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

    const db = getDb();
    const fases = await cargarFases(expedienteId);
    const documentos = await bloqueDocumentosIA(expedienteId);

    const resultado = await ejecutarAgenteJuridico({
      instruccionesTarea: INSTRUCCIONES_GLOSARIO,
      mensajes: [
        {
          role: "user",
          content: `${contextoExpediente(expediente, fases, ["investigacion", "analisis"])}${documentos ? `\n\n${documentos}` : ""}

Propón el glosario del expediente en formato JSON.`,
        },
      ],
      maxTokens: 2500,
      maxRondasHerramientas: 3,
    });

    await registrarConsultaIA({
      abogadoId: auth.id,
      expedienteId,
      tipo: "glosario",
      modelo: resultado.modelo,
      usage: resultado.uso,
      citasTotal: resultado.verificacion.total,
      citasNoVerificadas: resultado.verificacion.no_encontradas,
    });

    // Glosario general: si un término ya está ahí, se usa su definición verificada.
    const generales = await db.execute("SELECT termino, definicion FROM glosario WHERE verificado = 1");
    const mapaGeneral = new Map<string, string>();
    for (const g of generales.rows) {
      mapaGeneral.set(normalizar(String(g.termino)), String(g.definicion));
    }

    const existentes = await db.execute({
      sql: "SELECT termino FROM glosario_expediente WHERE expediente_id = ?",
      args: [expedienteId],
    });
    const yaEnExpediente = new Set(existentes.rows.map((r) => normalizar(String(r.termino))));

    const propuestas: PropuestaGlosario[] = [];
    const vistos = new Set<string>();
    for (const c of extraerArreglo(resultado.textoOriginal)) {
      if (!c || typeof c.termino !== "string" || !c.termino.trim()) continue;
      const termino = c.termino.trim().slice(0, 120);
      const clave = normalizar(termino);
      if (vistos.has(clave)) continue;
      vistos.add(clave);

      const general = mapaGeneral.get(clave);
      propuestas.push({
        termino,
        definicion: general ?? String(c.definicion || "").trim().slice(0, 2000),
        fuente: general !== undefined ? "Glosario general de IAbogados" : String(c.fuente || "POR VERIFICAR"),
        enGeneral: general !== undefined,
        yaExiste: yaEnExpediente.has(clave),
      });
      if (propuestas.length >= MAX_TERMINOS) break;
    }

    return NextResponse.json(
      { success: true, propuestas, limite: limiteRespuesta(limite.estado!) },
      { headers: JSON_HEADERS }
    );
  } catch (error: any) {
    console.error("Error proponiendo glosario:", error);
    const e = errorIA(error);
    return NextResponse.json({ error: "IA_ERROR", message: e.message }, { status: e.status });
  }
}