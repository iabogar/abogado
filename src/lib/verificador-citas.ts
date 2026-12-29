// =====================================================================
// VERIFICADOR DE CITAS
// Extrae de un texto generado por IA todas las citas de sentencias y
// artículos, y comprueba cada una contra la base propia.
// - verificada:     existe en la base (se adjunta la URL oficial)
// - no_encontrada:  formato válido pero NO está en la base → el abogado
//                   debe verificarla antes de usarla
// - no_verificable: tipo de cita que la base aún no cubre (p. ej. radicados
//                   del Consejo de Estado)
// =====================================================================
import { obtenerArticulo, obtenerSentencia, normalizarNumeroSentencia } from "@/lib/busqueda-legal";
import { buscarEnCatalogo, parsearNormaGenerica } from "@/lib/catalogo-normas";
import { verificarExactitud, AlertaExactitud, ArticuloCitado } from "@/lib/verificador-exactitud";

export type EstadoCita = "verificada" | "no_encontrada" | "no_verificable";

export interface Cita {
  texto: string;
  tipo: "sentencia" | "articulo" | "radicado";
  referencia: string;
  estado: EstadoCita;
  url_fuente?: string;
  vigencia?: string;
  vigencia_confirmada?: boolean;
}

export interface ResultadoVerificacion {
  citas: Cita[];
  total: number;
  verificadas: number;
  no_encontradas: number;
  no_verificables: number;
  alertas: AlertaExactitud[];
}

const RE_SENT_CC = /\b(?:sentencias?\s+)?(SU|T|C|A)\s?-\s?\d{1,4}\s?(?:\/|de\s+|del\s+)\s?(?:\d{4}|\d{2})\b/gi;
const RE_SENT_CC_SIN_GUION = /\bsentencias?\s+(SU|T|C)\s+\d{1,4}\s+de\s+\d{4}\b/gi;
const RE_SENT_CSJ = /\b(SL|SC|SP|STC|STL|STP|AL|AC|AP)\s?-?\s?\d{2,5}\s?(?:-|de\s+)\s?\d{4}\b/g;
const RE_RADICADO = /\b\d{5}-\d{2}-\d{2}-\d{3}-\d{4}-\d{5}-\d{2}\b/g;
// "artículo 64 del CST", "arts. 13, 48 y 49 de la Constitución Política", "art. 14 de la Ley 1755 de 2015"
// Se ubica el ancla ("artículo N de/del") y la norma se lee hasta la siguiente ancla.
const RE_ANCLA_ARTICULO =
  /\b(art[íi]culos?|arts?\.)\s*((?:\d{1,4}[A-Za-z]?(?:\s*[º°o])?(?:\s*(?:,|y|e|al|-)\s*)?)+)\s*(?:,?\s*(?:inciso|numeral|literal|par[áa]grafo)[^,;.]{0,25})?\s*(?:del?|de\s+la)\s+/gi;

function unicos<T>(arr: T[], key: (x: T) => string) {
  const vistos = new Set<string>();
  return arr.filter((x) => {
    const k = key(x);
    if (vistos.has(k)) return false;
    vistos.add(k);
    return true;
  });
}

function recortarNorma(texto: string): string {
  // Corta la descripción de la norma en la primera palabra que ya no le pertenece
  return texto
    .replace(/\s+(?:y|e|o)\s+(?:el|la|los|las)\s.*$/i, "")
    .replace(/\s+(?:que|el\s+cual|la\s+cual|donde|cuando|según|en\s+cuanto|establece|dispone|señala|indica|consagra|prevé)\b.*$/i, "")
    .trim();
}

export async function verificarCitas(texto: string): Promise<ResultadoVerificacion> {
  const citas: Cita[] = [];
  const t = String(texto || "");

  // --- Sentencias ---
  const encontradas: { texto: string; numero: string }[] = [];
  for (const re of [RE_SENT_CC, RE_SENT_CC_SIN_GUION, RE_SENT_CSJ]) {
    for (const m of t.matchAll(re)) {
      const numero = normalizarNumeroSentencia(m[0].replace(/^sentencias?\s+/i, ""));
      if (numero) encontradas.push({ texto: m[0].replace(/^sentencias?\s+/i, ""), numero });
    }
  }
  for (const s of unicos(encontradas, (x) => x.numero)) {
    const db = await obtenerSentencia(s.numero);
    citas.push({
      texto: s.texto,
      tipo: "sentencia",
      referencia: s.numero,
      estado: db ? "verificada" : "no_encontrada",
      url_fuente: db?.url_fuente,
    });
  }

  // --- Radicados (aún no verificables contra la base) ---
  for (const m of unicos(Array.from(t.matchAll(RE_RADICADO)), (x) => x[0])) {
    const db = await obtenerSentencia(m[0]);
    citas.push({
      texto: m[0],
      tipo: "radicado",
      referencia: m[0],
      estado: db ? "verificada" : "no_verificable",
      url_fuente: db?.url_fuente,
    });
  }

  // --- Artículos ---
  const arts: { texto: string; norma: string; articulo: string; refNorma: string; posicion: number }[] = [];
  const anclas = Array.from(t.matchAll(RE_ANCLA_ARTICULO));
  for (let i = 0; i < anclas.length; i++) {
    const m = anclas[i];
    const inicioNorma = m.index! + m[0].length;
    const fin = Math.min(i + 1 < anclas.length ? anclas[i + 1].index! : t.length, inicioNorma + 90);
    const normaTxt = recortarNorma(t.slice(inicioNorma, fin).split(/[.;:\n()]/)[0]);
    if (!normaTxt) continue;
    const cat = buscarEnCatalogo(normaTxt);
    const gen = cat ? null : parsearNormaGenerica(normaTxt);
    if (!cat && !gen) continue; // no se reconoce la norma: no se puede verificar con certeza
    const refNorma = cat ? cat.alias : `${gen!.tipo === "ley" ? "Ley" : "Decreto"} ${gen!.numero} de ${gen!.anio}`;
    const numeros = (m[2].match(/\d{1,4}[A-Za-z]?/g) || []).slice(0, 8);
    for (const n of numeros) {
      arts.push({ texto: (m[0] + normaTxt).trim(), norma: cat ? cat.alias : normaTxt, articulo: n, refNorma, posicion: m.index! });
    }
  }
  const textos = new Map<string, string>(); // referencia → texto literal (para el verificador de exactitud)
  for (const a of unicos(arts, (x) => `${x.refNorma}|${x.articulo}`)) {
    const db = await obtenerArticulo(a.norma, a.articulo, true);
    if (db) textos.set(`Art. ${a.articulo} ${a.refNorma}`, db.contenido);
    citas.push({
      texto: a.texto,
      tipo: "articulo",
      referencia: `Art. ${a.articulo} ${a.refNorma}`,
      estado: db ? "verificada" : "no_encontrada",
      url_fuente: db?.url_fuente,
      vigencia: db?.vigencia,
      vigencia_confirmada: db?.vigencia_confirmada,
    });
  }

  // Cada aparición de un artículo verificado, con su posición en el texto
  const citados: ArticuloCitado[] = arts
    .map((a) => ({ referencia: `Art. ${a.articulo} ${a.refNorma}`, posicion: a.posicion, contenido: textos.get(`Art. ${a.articulo} ${a.refNorma}`) || "" }))
    .filter((a) => a.contenido);
  const alertas = verificarExactitud(t, citados);

  return {
    citas,
    alertas,
    total: citas.length,
    verificadas: citas.filter((c) => c.estado === "verificada").length,
    no_encontradas: citas.filter((c) => c.estado === "no_encontrada").length,
    no_verificables: citas.filter((c) => c.estado === "no_verificable").length,
  };
}

/**
 * Marca en el texto las citas no encontradas y agrega al final una sección
 * de verificación. Así cualquier vista que muestre el markdown la incluye.
 */
export function anotarTexto(texto: string, v: ResultadoVerificacion): string {
  let salida = String(texto || "");
  const marcadas = new Set<string>();
  for (const c of v.citas) {
    if (c.estado !== "no_encontrada" || c.tipo === "articulo") continue;
    if (marcadas.has(c.texto)) continue;
    marcadas.add(c.texto);
    const idx = salida.indexOf(c.texto);
    if (idx >= 0) {
      salida = salida.slice(0, idx + c.texto.length) + " ⚠️*[no verificada]*" + salida.slice(idx + c.texto.length);
    }
  }

  if (v.total === 0) {
    return (
      salida +
      "\n\n---\n### 🔎 Verificación automática de citas\nEsta respuesta no contiene citas de sentencias ni artículos identificables. Recuerda que el contenido es de apoyo y debe ser revisado por el abogado."
    );
  }

  const linea = (c: Cita) => {
    const icono = c.estado === "verificada" ? "✅" : c.estado === "no_encontrada" ? "⚠️" : "❔";
    const estado =
      c.estado === "verificada"
        ? `en la base de datos${c.vigencia && c.vigencia !== "desconocida" ? ` (vigencia: ${c.vigencia})` : ""}`
        : c.estado === "no_encontrada"
        ? "NO está en la base de datos: verifícala en la fuente oficial antes de usarla"
        : "no se puede verificar automáticamente todavía";
    const fuente = c.url_fuente ? ` — [fuente oficial](${c.url_fuente})` : "";
    return `- ${icono} **${c.referencia}**: ${estado}${fuente}`;
  };

  const seccionAlertas =
    v.alertas && v.alertas.length > 0
      ? `\n\n**⚠️ Alertas de exactitud (${v.alertas.length})**: lo siguiente NO coincide con el texto del artículo citado. Revísalo antes de usarlo.\n` +
        v.alertas
          .slice(0, 12)
          .map((a) =>
            a.tipo === "cita_textual"
              ? `- 📝 La cita textual "${a.fragmento.slice(0, 160)}${a.fragmento.length > 160 ? "…" : ""}" no aparece en ${a.referencias.join(", ")}.`
              : `- 🔢 La cifra "${a.fragmento}" no aparece en ${a.referencias.join(", ")}.`
          )
          .join("\n")
      : "";

  return (
    salida +
    `\n\n---\n### 🔎 Verificación automática de citas\n` +
    `${v.verificadas} de ${v.total} citas están en la base de datos de IAbogados.` +
    (v.no_encontradas > 0 ? ` **${v.no_encontradas} requieren verificación manual.**` : "") +
    `\n\n${v.citas.map(linea).join("\n")}` +
    seccionAlertas +
    `\n\n` +
    `_Herramienta de apoyo: el abogado es responsable de verificar toda cita antes de radicar._`
  );
}
