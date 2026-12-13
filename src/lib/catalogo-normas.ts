// =====================================================================
// Catálogo de normas que la app reconoce y que los scripts saben cargar.
// - alias: forma corta con la que se guarda en la tabla normas
// - patrones: cómo aparece la norma en un texto (para el verificador)
// - url: página índice en la Secretaría del Senado (fuente oficial).
//   Si una URL deja de funcionar, se corrige SOLO aquí.
// Para agregar una norma nueva: añade una entrada y ejecuta
//   npm run cargar:normas -- --norma=<alias>
// =====================================================================

export interface NormaCatalogo {
  alias: string;
  nombre: string;
  tipo: "constitucion" | "ley" | "decreto" | "codigo";
  numero: string;
  anio: string;
  materia: string;
  url: string;
  patrones: RegExp[];
}

const SENADO = "http://www.secretariasenado.gov.co/senado/basedoc/";

export const CATALOGO_NORMAS: NormaCatalogo[] = [
  {
    alias: "CP",
    nombre: "Constitución Política de Colombia",
    tipo: "constitucion",
    numero: "1991",
    anio: "1991",
    materia: "constitucional",
    url: SENADO + "constitucion_politica_1991.html",
    patrones: [/constituci[oó]n\s+pol[ií]tica/i, /\bC\.?\s?P\.?(?=[\s,.;)])/, /\bconstituci[oó]n\b/i],
  },
  {
    alias: "CST",
    nombre: "Código Sustantivo del Trabajo",
    tipo: "codigo",
    numero: "2663",
    anio: "1950",
    materia: "laboral",
    url: SENADO + "codigo_sustantivo_trabajo.html",
    patrones: [/c[oó]digo\s+sustantivo\s+del\s+trabajo/i, /\bC\.?\s?S\.?\s?T\.?(?=[\s,.;)]|$)/],
  },
  {
    // El Decreto-Ley 2158 de 1948 fue derogado desde el 2 de abril de 2026 por el
    // art. 331 de la Ley 2452 de 2025, que expidió el nuevo Código Procesal del Trabajo
    // y de la Seguridad Social. Por eso se carga la Ley 2452 de 2025.
    alias: "CPTSS",
    nombre: "Código Procesal del Trabajo y de la Seguridad Social (Ley 2452 de 2025)",
    tipo: "ley",
    numero: "2452",
    anio: "2025",
    materia: "laboral",
    url: SENADO + "ley_2452_2025.html",
    patrones: [/c[oó]digo\s+procesal\s+del\s+trabajo/i, /\bC\.?\s?P\.?\s?T\.?\s?(?:y\s?)?S\.?\s?S\.?/i, /\bCPTSS\b/i, /\bCPL\b/, /ley\s+2452\s+de\s+2025/i],
  },
  {
    alias: "CPACA",
    nombre: "Código de Procedimiento Administrativo y de lo Contencioso Administrativo (Ley 1437 de 2011)",
    tipo: "ley",
    numero: "1437",
    anio: "2011",
    materia: "administrativo",
    url: SENADO + "ley_1437_2011.html",
    patrones: [/\bCPACA\b/i, /c[oó]digo\s+de\s+procedimiento\s+administrativo/i, /ley\s+1437\s+de\s+2011/i],
  },
  {
    alias: "D2591",
    nombre: "Decreto 2591 de 1991 (acción de tutela)",
    tipo: "decreto",
    numero: "2591",
    anio: "1991",
    materia: "constitucional",
    url: SENADO + "decreto_2591_1991.html",
    patrones: [/decreto\s+(?:ley\s+)?2591\s+de\s+1991/i, /decreto\s+2591/i],
  },
  {
    alias: "L1755",
    nombre: "Ley 1755 de 2015 (derecho de petición)",
    tipo: "ley",
    numero: "1755",
    anio: "2015",
    materia: "administrativo",
    url: SENADO + "ley_1755_2015.html",
    patrones: [/ley\s+1755\s+de\s+2015/i, /ley\s+1755/i],
  },
  {
    alias: "CC",
    nombre: "Código Civil",
    tipo: "codigo",
    numero: "84",
    anio: "1873",
    materia: "civil",
    url: SENADO + "codigo_civil.html",
    patrones: [/c[oó]digo\s+civil/i, /\bC\.\s?C\.(?=[\s,.;)]|$)/],
  },
  {
    alias: "CGP",
    nombre: "Código General del Proceso (Ley 1564 de 2012)",
    tipo: "ley",
    numero: "1564",
    anio: "2012",
    materia: "civil",
    url: SENADO + "ley_1564_2012.html",
    patrones: [/c[oó]digo\s+general\s+del\s+proceso/i, /\bC\.?\s?G\.?\s?P\.?(?=[\s,.;)]|$)/, /ley\s+1564\s+de\s+2012/i],
  },
  {
    // Dirección verificada en el navegador (la carpeta ley/2000/ da 404).
    alias: "CPEN",
    nombre: "Código Penal (Ley 599 de 2000)",
    tipo: "ley",
    numero: "599",
    anio: "2000",
    materia: "penal",
    url: SENADO + "ley_0599_2000.html",
    patrones: [/c[oó]digo\s+penal/i, /ley\s+599\s+de\s+2000/i],
  },
];

export function buscarEnCatalogo(texto: string): NormaCatalogo | null {
  const t = texto.trim();
  const porAlias = CATALOGO_NORMAS.find((n) => n.alias.toLowerCase() === t.toLowerCase());
  if (porAlias) return porAlias;
  return CATALOGO_NORMAS.find((n) => n.patrones.some((p) => p.test(t))) || null;
}

/** Identifica "Ley X de YYYY" o "Decreto X de YYYY" que no estén en el catálogo. */
export function parsearNormaGenerica(texto: string): { tipo: string; numero: string; anio: string } | null {
  const m = texto.match(/\b(ley|decreto(?:\s+ley)?|decreto-ley)\s+(\d{1,5})\s+de\s+(\d{4})/i);
  if (!m) return null;
  const tipo = m[1].toLowerCase().startsWith("ley") ? "ley" : "decreto";
  return { tipo, numero: m[2], anio: m[3] };
}
