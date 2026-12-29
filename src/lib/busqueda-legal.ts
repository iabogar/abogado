// =====================================================================
// Búsqueda legal sobre la base propia (FTS5 con ranking BM25).
// Devuelve el texto COMPLETO del artículo y su URL de fuente, para que el
// modelo trabaje con la norma real y no con fragmentos.
// =====================================================================
import { getDb } from "@/lib/turso";
import { buscarEnCatalogo, parsearNormaGenerica } from "@/lib/catalogo-normas";

const STOPWORDS = new Set(
  (
    "de la el los las un una unos unas y o u a en por para con sin sobre entre que cual cuales como cuando donde " +
    "del al se su sus es son fue ser han hay este esta estos estas ese esa eso lo le les mi tu nos qué cuál cómo " +
    "más menos muy ya no si sí también pero porque debe deben puede pueden tiene tienen hacer cuanto cuánto"
  ).split(/\s+/)
);

/** Coincidencia por palabra completa; tolera plural ("tutela" ~ "tutelas"). */
function coincideEnPalabras(texto: string, t: string) {
  const palabras = new Set(texto.split(/[^a-z0-9]+/));
  return palabras.has(t) || palabras.has(t + "s") || palabras.has(t + "es");
}

function quitarTildes(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "");
}

/** Convierte una pregunta libre en una consulta FTS5 segura. */
export function construirConsultaFTS(texto: string, maxTerminos = 12): string | null {
  const terminos = quitarTildes(String(texto || "").toLowerCase())
    .replace(/[^a-z0-9ñ\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 3 && !STOPWORDS.has(t));
  const unicos = Array.from(new Set(terminos)).slice(0, maxTerminos);
  if (unicos.length === 0) return null;
  // prefijo (*) para cubrir plurales y conjugaciones simples
  return unicos.map((t) => `"${t}"*`).join(" OR ");
}

const MAX_CHARS_ARTICULO = 12000; // antes 3000: cortaba artículos largos (p. ej. Ley 50 art. 6) y el agente los veía incompletos

export interface NormaEncontrada {
  id: string;
  referencia: string; // ej: "Art. 64 CST"
  nombre_norma: string;
  alias: string;
  articulo: string;
  titulo: string;
  contenido: string;
  vigencia: string;
  notas_vigencia: string;
  vigencia_confirmada: boolean;
  url_fuente: string;
}

function mapNorma(r: any, completo = false): NormaEncontrada {
  const contenido = String(r.contenido || "");
  return {
    id: String(r.id),
    referencia: `Art. ${r.articulo} ${r.alias || r.nombre_norma}`,
    nombre_norma: String(r.nombre_norma || ""),
    alias: String(r.alias || ""),
    articulo: String(r.articulo || ""),
    titulo: String(r.titulo || ""),
    contenido: !completo && contenido.length > MAX_CHARS_ARTICULO ? contenido.slice(0, MAX_CHARS_ARTICULO) + " […]" : contenido,
    vigencia: String(r.vigencia || "desconocida"),
    notas_vigencia: String(r.notas_vigencia || "").slice(0, 600),
    vigencia_confirmada: Number(r.vigencia_confirmada) === 1,
    url_fuente: String(r.url_fuente || ""),
  };
}

export async function buscarNormas(
  consulta: string,
  opciones: { materia?: string; limite?: number } = {}
): Promise<NormaEncontrada[]> {
  const fts = construirConsultaFTS(consulta);
  if (!fts) return [];
  const db = getDb();
  const limite = Math.min(opciones.limite || 6, 15);
  const args: any[] = [fts];
  let filtro = "";
  if (opciones.materia) {
    filtro = " AND n.materia = ?";
    args.push(opciones.materia.toLowerCase());
  }
  args.push(limite);
  try {
    const r = await db.execute({
      // pesos bm25: nombre_norma, alias, articulo, titulo, contenido, materia
      sql: `SELECT n.* FROM normas_fts f JOIN normas n ON n.rowid = f.rowid
            WHERE normas_fts MATCH ?${filtro}
            ORDER BY bm25(normas_fts, 2.0, 2.0, 1.0, 4.0, 1.0, 0.5) LIMIT ?`,
      args,
    });
    return r.rows.map((x) => mapNorma(x));
  } catch (e) {
    console.error("Error en búsqueda de normas:", e);
    return [];
  }
}

/** Busca un artículo concreto de una norma: ("CST", "64"), ("Ley 1755 de 2015", "14"). */
export async function obtenerArticulo(norma: string, articulo: string, completo = false): Promise<NormaEncontrada | null> {
  const db = getDb();
  const art = String(articulo).replace(/^art(?:[íi]culo|\.)?\s*/i, "").replace(/[º°o]$/, "").trim();
  const cat = buscarEnCatalogo(norma);
  let r;
  if (cat) {
    r = await db.execute({
      sql: "SELECT * FROM normas WHERE alias = ? AND lower(articulo) = lower(?) LIMIT 1",
      args: [cat.alias, art],
    });
  } else {
    const g = parsearNormaGenerica(norma);
    if (!g) return null;
    r = await db.execute({
      sql: "SELECT * FROM normas WHERE tipo = ? AND numero = ? AND anio = ? AND lower(articulo) = lower(?) LIMIT 1",
      args: [g.tipo, g.numero, g.anio, art],
    });
  }
  return r.rows[0] ? mapNorma(r.rows[0], completo) : null;
}

// ---------------------------------------------------------------------
// Sentencias
// ---------------------------------------------------------------------

/**
 * Normaliza el número de una providencia:
 *  "T-760 de 2008" | "T-760/08" | "t 760-08"  → "T-760/08"
 *  "SU-111/97", "C-590 de 2005"               → "SU-111/97", "C-590/05"
 *  "SL1456-2018" | "SL 1456 de 2018"          → "SL1456-2018"
 */
export function normalizarNumeroSentencia(texto: string): string | null {
  const t = String(texto || "").trim().toUpperCase();
  const cc = t.match(/\b(SU|T|C|A)\s*-?\s*(\d{1,4})\s*(?:\/|-|DE(?:L)?\s+)\s*(\d{2}|\d{4})\b/);
  if (cc) {
    const anio = cc[3].length === 4 ? cc[3].slice(2) : cc[3];
    return `${cc[1]}-${String(Number(cc[2])).padStart(3, "0")}/${anio}`;
  }
  const csj = t.match(/\b(SL|SC|SP|STC|STL|STP|AL|AC|AP)\s*-?\s*(\d{1,5})\s*(?:-|DE(?:L)?\s+)\s*(\d{4})\b/);
  if (csj) return `${csj[1]}${Number(csj[2])}-${csj[3]}`;
  return null;
}

export interface SentenciaEncontrada {
  id: string;
  numero: string;
  corte: string;
  fecha: string;
  magistrado: string;
  asunto: string;
  extracto: string;
  decision: string;
  url_fuente: string;
}

function mapSentencia(r: any): SentenciaEncontrada {
  return {
    id: String(r.id),
    numero: String(r.numero),
    corte: String(r.corte || ""),
    fecha: String(r.fecha || ""),
    magistrado: String(r.magistrado || ""),
    asunto: String(r.asunto || "").slice(0, 800),
    extracto: String(r.extracto || "").slice(0, 2000),
    decision: String(r.decision || "").slice(0, 800),
    url_fuente: String(r.url_fuente || ""),
  };
}

export async function buscarSentencias(consulta: string, limite = 5): Promise<SentenciaEncontrada[]> {
  const fts = construirConsultaFTS(consulta);
  if (!fts) return [];
  const db = getDb();
  try {
    const r = await db.execute({
      sql: `SELECT s.* FROM sentencias_fts f JOIN sentencias s ON s.rowid = f.rowid
            WHERE sentencias_fts MATCH ?
            ORDER BY bm25(sentencias_fts, 3.0, 2.0, 1.0, 1.0, 1.0) LIMIT ?`,
      args: [fts, Math.min(limite, 10)],
    });
    return r.rows.map(mapSentencia);
  } catch (e) {
    console.error("Error en búsqueda de sentencias:", e);
    return [];
  }
}

export async function obtenerSentencia(numero: string): Promise<SentenciaEncontrada | null> {
  const n = normalizarNumeroSentencia(numero);
  if (!n) return null;
  const db = getDb();
  const r = await db.execute({ sql: "SELECT * FROM sentencias WHERE numero = ? LIMIT 1", args: [n] });
  return r.rows[0] ? mapSentencia(r.rows[0]) : null;
}

export async function buscarGlosario(consulta: string, limite = 5) {
  const terminos = (construirConsultaFTS(consulta, 6) || "")
    .split(" OR ")
    .map((t) => quitarTildes(t.replace(/["*]/g, "")))
    .filter(Boolean);
  if (terminos.length === 0) return [];
  const consultaNorm = terminos.join(" ");
  const db = getDb();
  try {
    // El glosario es pequeño: se trae lo verificado y se filtra en memoria para ignorar tildes.
    const r = await db.execute(
      "SELECT termino, definicion, area, sinonimos FROM glosario WHERE verificado = 1"
    );
    const puntuados = (r.rows as any[])
      .map((row) => {
        const term = quitarTildes(String(row.termino || "").toLowerCase());
        const sin = quitarTildes(String(row.sinonimos || "").toLowerCase());
        const aciertosTermino = terminos.filter((t) => coincideEnPalabras(term, t)).length;
        const aciertosSinonimos = terminos.filter((t) => coincideEnPalabras(sin, t)).length;
        const exacto = term === consultaNorm ? 100 : 0;
        const score = exacto + aciertosTermino * 2 + aciertosSinonimos;
        return { score, fila: { termino: row.termino, definicion: row.definicion, area: row.area } };
      })
      .filter((p) => p.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limite)
      .map((p) => p.fila);
    return puntuados;
  } catch (e) {
    console.error("Error en glosario:", e);
    return [];
  }
}
export async function totalesBase() {
  const db = getDb();
  const [n, s] = await Promise.all([
    db.execute("SELECT COUNT(*) AS c FROM normas"),
    db.execute("SELECT COUNT(*) AS c FROM sentencias"),
  ]);
  return { normas: Number(n.rows[0].c) || 0, sentencias: Number(s.rows[0].c) || 0 };
}
