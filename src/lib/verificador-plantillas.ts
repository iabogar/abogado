// =====================================================================
// VERIFICADOR DE FUENTES DE PLANTILLAS
// Contrasta las citas legales de una plantilla contra la base de fuentes
// reales (tablas normas y sentencias, con texto y URL oficial).
// - Reutiliza el verificador de citas (sentencias y artículos).
// - Reconoce referencias a normas completas (Ley/Decreto/Código) aunque
//   no citen un artículo concreto.
// - Reconoce artículos con formatos habituales en plantillas
//   ("Artículos 422 y siguientes del CGP", "Código Civil (arts. 2001 y ss.)",
//   "art. 67 C.P.") y marcadores sin completar ("artículo [NÚMERO]").
// - Solo devuelve puedeVerificar=true cuando todas las fuentes citadas
//   existen en la base real. Si la plantilla no cita fuentes legales,
//   se informa sinCitas=true.
// =====================================================================
import { getDb } from "@/lib/turso";
import { verificarCitas, type Cita } from "@/lib/verificador-citas";
import { obtenerArticulo } from "@/lib/busqueda-legal";
import { buscarEnCatalogo, parsearNormaGenerica } from "@/lib/catalogo-normas";
import type { AlertaExactitud } from "@/lib/verificador-exactitud";
import { aplicarVigencia } from "@/lib/vigencia-fuentes";

export type EstadoFuente = "verificada" | "no_encontrada" | "no_verificable";

export interface CitaFuente {
  texto: string;
  tipo: Cita["tipo"] | "norma" | "marcador";
  referencia: string;
  estado: EstadoFuente;
  url_fuente?: string;
  vigencia?: string;
  vigencia_confirmada?: boolean;
  detalle?: string;
}

export interface ResultadoFuentes {
  citas: CitaFuente[];
  total: number;
  verificadas: number;
  no_encontradas: number;
  no_verificables: number;
  marcadores: number;
  alertas: AlertaExactitud[];
  sinCitas: boolean;
  puedeVerificar: boolean;
  motivo: string | null;
}

interface NormaResuelta {
  key: string;
  alias?: string;
  tipo?: "ley" | "decreto" | "codigo" | "constitucion";
  numero?: string;
  anio?: string;
  literal?: string;
  referencia: string;
}

interface MetaNorma {
  url_fuente: string;
  vigencia: string;
  vigencia_confirmada: boolean;
  nombre_norma: string;
}

function limpiar(s: string): string {
  return String(s || "")
    .replace(/\s+/g, " ")
    .replace(/^[\s,;:.-]+|[\s,;:.-]+$/g, "")
    .trim();
}

function recortarNorma(texto: string): string {
  return texto
    .replace(/\s+(?:y|e|o)\s+(?:el|la|los|las)\s.*$/i, "")
    .replace(/\s+(?:que|el\s+cual|la\s+cual|donde|cuando|según|en\s+cuanto|establece|dispone|señala|indica|consagra|prevé)\b.*$/i, "")
    .trim();
}

/** Resuelve un nombre o abreviatura de norma a una referencia verificable. */
function resolverNorma(textoCrudo: string): NormaResuelta | null {
  const texto = limpiar(recortarNorma(textoCrudo));
  if (!texto) return null;

  const abrev = texto.toUpperCase().replace(/[.\s]/g, "");
  const aliasAbrev: Record<string, string> = {
    CP: "CP", CC: "CC", CST: "CST", CGP: "CGP", CPACA: "CPACA", CPTSS: "CPTSS",
  };
  if (aliasAbrev[abrev]) {
    const cat = buscarEnCatalogo(aliasAbrev[abrev]);
    if (cat) return { key: cat.alias.toLowerCase(), alias: cat.alias, referencia: cat.alias };
  }

  const cat = buscarEnCatalogo(texto);
  if (cat) return { key: cat.alias.toLowerCase(), alias: cat.alias, referencia: cat.alias };

  const gen = parsearNormaGenerica(texto);
  if (gen) {
    const tipo = gen.tipo === "ley" ? "ley" : "decreto";
    const nombre = tipo === "ley" ? "Ley" : "Decreto";
    return {
      key: `${tipo}:${gen.numero}:${gen.anio}`,
      tipo, numero: gen.numero, anio: gen.anio,
      referencia: `${nombre} ${gen.numero} de ${gen.anio}`,
    };
  }

  const codigosConocidos = [
    "Código de Comercio",
    "Código de Familia",
    "Código General Disciplinario",
    "Código de la Infancia y la Adolescencia",
    "Código de Infancia y Adolescencia",
    "Código Procesal Penal",
    "Código de Procedimiento Penal",
    "Código Electoral",
    "Código Nacional de Policía",
    "Código Laboral",
  ];
  const norm = texto
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  for (const c of codigosConocidos) {
    const cn = c.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    if (norm.includes(cn)) {
      return { key: `literal:${cn}`, literal: c, referencia: c };
    }
  }
  return null;
}

async function buscarMetaNorma(n: NormaResuelta): Promise<MetaNorma | null> {
  const db = getDb();
  let r;
  if (n.alias) {
    r = await db.execute({
      sql: "SELECT url_fuente, vigencia, vigencia_confirmada, nombre_norma FROM normas WHERE alias = ? LIMIT 1",
      args: [n.alias],
    });
  } else if (n.tipo && n.numero && n.anio) {
    r = await db.execute({
      sql: "SELECT url_fuente, vigencia, vigencia_confirmada, nombre_norma FROM normas WHERE tipo = ? AND numero = ? AND anio = ? LIMIT 1",
      args: [n.tipo, n.numero, n.anio],
    });
  } else if (n.literal) {
    r = await db.execute({
      sql: "SELECT url_fuente, vigencia, vigencia_confirmada, nombre_norma FROM normas WHERE lower(nombre_norma) LIKE ? LIMIT 1",
      args: [`%${n.literal.toLowerCase()}%`],
    });
  } else {
    return null;
  }
  const row = r.rows[0] as any;
  if (!row) return null;
  return {
    url_fuente: String(row.url_fuente || ""),
    vigencia: String(row.vigencia || ""),
    vigencia_confirmada: Number(row.vigencia_confirmada) === 1,
    nombre_norma: String(row.nombre_norma || ""),
  };
}

async function verificarArticuloExtra(
  norma: NormaResuelta,
  articulo: string
): Promise<{ encontrado: boolean; url_fuente?: string; vigencia?: string; vigencia_confirmada?: boolean }> {
  if (norma.alias || (norma.tipo && norma.numero && norma.anio)) {
    const db = await obtenerArticulo(norma.alias || norma.referencia, articulo, true);
    if (db) return { encontrado: true, url_fuente: db.url_fuente, vigencia: db.vigencia, vigencia_confirmada: db.vigencia_confirmada };
    return { encontrado: false };
  }
  if (norma.literal) {
    const r = await getDb().execute({
      sql: "SELECT url_fuente, vigencia, vigencia_confirmada FROM normas WHERE lower(nombre_norma) LIKE ? AND lower(articulo) = lower(?) LIMIT 1",
      args: [`%${norma.literal.toLowerCase()}%`, articulo],
    });
    const row = r.rows[0] as any;
    if (row) return {
      encontrado: true,
      url_fuente: String(row.url_fuente || ""),
      vigencia: String(row.vigencia || ""),
      vigencia_confirmada: Number(row.vigencia_confirmada) === 1,
    };
  }
  return { encontrado: false };
}

function agregar(
  citas: CitaFuente[],
  vistas: Set<string>,
  cita: CitaFuente
) {
  const clave = `${cita.tipo}|${cita.referencia}`;
  if (vistas.has(clave)) return;
  vistas.add(clave);
  citas.push(cita);
}

function clavesNormaDeReferencia(referencia: string): NormaResuelta | null {
  // "Art. 6 Ley 25 de 1992" / "Art. 23 CP"
  const m = referencia.match(/^Art\.\s+\S+\s+(.+)$/i);
  if (!m) return null;
  return resolverNorma(m[1]);
}

export async function verificarFuentesPlantilla(contenido: string): Promise<ResultadoFuentes> {
  const texto = String(contenido || "");
  const base = await verificarCitas(texto);

  const citas: CitaFuente[] = [];
  const vistas = new Set<string>();
  const normasConArticulo = new Set<string>();

  for (const c of base.citas) {
    agregar(citas, vistas, {
      texto: c.texto,
      tipo: c.tipo,
      referencia: c.referencia,
      estado: c.estado,
      url_fuente: c.url_fuente,
      vigencia: c.vigencia,
      vigencia_confirmada: c.vigencia_confirmada,
    });
    if (c.tipo === "articulo") {
      const n = clavesNormaDeReferencia(c.referencia);
      if (n) normasConArticulo.add(n.key);
    }
  }

  // --- Artículos con formatos que el verificador general no reconoce ---
  // 1) "art. 67 C.P.", "artículo 64 CST", "arts. 422 CGP"
  const reArticuloAbrev =
    /\bart(?:[íi]culos?|s?\.)?\s+(\d{1,4}[A-Za-z]?)\s+(C\.\s?P\.|C\.\s?C\.|C\.\s?S\.\s?T\.?|C\.\s?G\.\s?P\.?|CPACA|CPTSS|CST|CGP|CC)(?=[\s,.;)]|$)/gi;
  for (const m of texto.matchAll(reArticuloAbrev)) {
    const n = resolverNorma(m[2]);
    if (!n) continue;
    normasConArticulo.add(n.key);
    const art = m[1];
    const ref = `Art. ${art} ${n.referencia}`;
    const existe = await verificarArticuloExtra(n, art);
    agregar(citas, vistas, {
      texto: m[0],
      tipo: "articulo",
      referencia: ref,
      estado: existe.encontrado ? "verificada" : "no_encontrada",
      url_fuente: existe.url_fuente,
      vigencia: existe.vigencia,
      vigencia_confirmada: existe.vigencia_confirmada,
    });
  }

  // 2) "Artículos 422 y siguientes del CGP", "arts. 2001 y ss. del Código Civil"
  const reArticuloNorma =
    /\bart(?:[íi]culos?|s?\.)?\s+((?:\d{1,4}[A-Za-z]?)(?:\s*(?:,|y|e)\s*(?:\d{1,4}[A-Za-z]?|siguientes|ss?\.?))*)\s*(?:,?\s*(?:inciso|numeral|literal|par[áa]grafo)[^,;.]{0,25})?\s*(?:del?|de\s+la|de)\s+([^.,;:\n()]{2,90})/gi;
  for (const m of texto.matchAll(reArticuloNorma)) {
    const n = resolverNorma(m[2]);
    if (!n) continue;
    normasConArticulo.add(n.key);
    const numeros = (m[1].match(/\d{1,4}[A-Za-z]?/g) || []).slice(0, 8);
    for (const art of numeros) {
      const ref = `Art. ${art} ${n.referencia}`;
      const existe = await verificarArticuloExtra(n, art);
      agregar(citas, vistas, {
        texto: m[0],
        tipo: "articulo",
        referencia: ref,
        estado: existe.encontrado ? "verificada" : "no_encontrada",
        url_fuente: existe.url_fuente,
        vigencia: existe.vigencia,
        vigencia_confirmada: existe.vigencia_confirmada,
      });
    }
  }

  // 3) "Código Civil (arts. 2001 y ss.)", "CGP (arts. 422 y ss.)"
  const reNormaArticulo =
    /\b(C[oó]digo\s+[A-Za-zÁÉÍÓÚáéíóú]+(?:\s+(?:de(?:l)?\s+)?[A-Za-zÁÉÍÓÚáéíóú]+){0,3}|Ley\s+\d{1,5}\s+de\s+\d{4}|Decreto\s+\d{1,5}\s+de\s+\d{4}|CGP|CPACA|CPTSS|CST)\s*\(\s*arts?\.?\s*([^)]{1,80})\)/gi;
  for (const m of texto.matchAll(reNormaArticulo)) {
    const n = resolverNorma(m[1]);
    if (!n) continue;
    normasConArticulo.add(n.key);
    const numeros = (m[2].match(/\d{1,4}[A-Za-z]?/g) || []).slice(0, 8);
    for (const art of numeros) {
      const ref = `Art. ${art} ${n.referencia}`;
      const existe = await verificarArticuloExtra(n, art);
      agregar(citas, vistas, {
        texto: m[0],
        tipo: "articulo",
        referencia: ref,
        estado: existe.encontrado ? "verificada" : "no_encontrada",
        url_fuente: existe.url_fuente,
        vigencia: existe.vigencia,
        vigencia_confirmada: existe.vigencia_confirmada,
      });
    }
  }

  // --- Normas completas (Ley / Decreto / Código) sin artículo concreto ---
  const normasMencionadas = new Map<string, { norma: NormaResuelta; texto: string }>();
  const reLeyDecreto =
    /\b(Ley|Decreto(?:[-\s]+Ley)?)\s+(?:N[°º.]?\s*)?(\d{1,5})\s+de\s+(\d{4})\b/gi;
  for (const m of texto.matchAll(reLeyDecreto)) {
    const tipo = m[1].toLowerCase().startsWith("ley") ? "ley" : "decreto";
    const n: NormaResuelta = {
      key: `${tipo}:${m[2]}:${m[3]}`,
      tipo,
      numero: m[2],
      anio: m[3],
      referencia: `${tipo === "ley" ? "Ley" : "Decreto"} ${m[2]} de ${m[3]}`,
    };
    normasMencionadas.set(n.key, { norma: n, texto: m[0] });
  }
  const reCodigo =
    /\bC[oó]digo\s+(?:Civil|Penal|Sustantivo del Trabajo|General del Proceso|General Disciplinario|de Procedimiento Administrativo(?: y de lo Contencioso Administrativo)?|Procesal del Trabajo(?: y de la Seguridad Social)?|de Comercio|de Familia|de(?: la)? Infancia y (?:la )?Adolescencia|Procesal Penal|de Procedimiento Penal|Electoral|Nacional de Polic[ií]a|Laboral)\b/gi;
  for (const m of texto.matchAll(reCodigo)) {
    const n = resolverNorma(m[0]);
    if (n) normasMencionadas.set(n.key, { norma: n, texto: m[0] });
  }

  for (const { norma, texto: txt } of normasMencionadas.values()) {
    if (normasConArticulo.has(norma.key)) continue;
    const meta = await buscarMetaNorma(norma);
    agregar(citas, vistas, {
      texto: txt,
      tipo: "norma",
      referencia: norma.referencia,
      estado: meta ? "verificada" : "no_encontrada",
      url_fuente: meta?.url_fuente,
      vigencia: meta?.vigencia,
      vigencia_confirmada: meta?.vigencia_confirmada,
      detalle: meta ? undefined : "La norma no está cargada en la base de fuentes oficiales.",
    });
  }

  // --- Citas con marcadores sin completar ---
  const reMarcador =
    /\bart(?:[íi]culos?|s?\.)?\s*(\[[^\]]+\]|_{2,}|N[°º]?\s*\[?[^\s.,;]*\]?)\s*(?:(?:de\s+la|del|de)\s+([^.,;:\n()]{2,90}))?/gi;
  for (const m of texto.matchAll(reMarcador)) {
    const contienePlaceholder = /\[[^\]]+\]|_{2,}/.test(m[1]) || /\[[^\]]+\]/.test(m[0]);
    if (!contienePlaceholder) continue;
    const norma = m[2] ? resolverNorma(m[2]) : null;
    agregar(citas, vistas, {
      texto: m[0].trim(),
      tipo: "marcador",
      referencia: `${norma ? `Art. ${m[1]} ${norma.referencia}` : `Art. ${m[1]}`}`,
      estado: "no_verificable",
      detalle: "La cita tiene un marcador sin completar; no se puede verificar contra la fuente.",
    });
  }

  // Solo se certifica si la vigencia de cada norma citada está confirmada.
  aplicarVigencia(citas);

  const noEncontradas = citas.filter((c) => c.estado === "no_encontrada").length;
  // Los marcadores ([NÚMERO], [FECHA]…) son campos que el abogado completa al usar
  // la plantilla; se informan como advertencia, no impiden verificar las fuentes.
  const marcadores = citas.filter((c) => c.tipo === "marcador").length;
  const noVerificables = citas.filter((c) => c.estado === "no_verificable" && c.tipo !== "marcador").length;
  const sinCitas = citas.length === 0;
  const alertas = base.alertas;
  // Una advertencia de exactitud indica que lo afirmado no coincide con el
  // texto del artículo citado; no se certifica hasta que el abogado lo corrija.
  const puedeVerificar = noEncontradas === 0 && noVerificables === 0 && alertas.length === 0;

  let motivo: string | null = null;
  if (!puedeVerificar) {
    const partes: string[] = [];
    if (noEncontradas > 0) partes.push(`${noEncontradas} fuente(s) no están en la base de fuentes oficiales`);
    if (noVerificables > 0) partes.push(`${noVerificables} cita(s) no se pueden verificar`);
    if (alertas.length > 0) partes.push(`${alertas.length} advertencia(s) de exactitud: lo citado no coincide con el texto del artículo`);
    motivo = partes.join("; ") + ".";
  }

  return {
    citas,
    alertas,
    total: citas.length,
    verificadas: citas.filter((c) => c.estado === "verificada").length,
    no_encontradas: noEncontradas,
    no_verificables: noVerificables,
    marcadores,
    sinCitas,
    puedeVerificar,
    motivo,
  };
}
