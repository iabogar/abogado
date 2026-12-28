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
  {
    alias: "CComercio",
    nombre: "Código de Comercio (Decreto 410 de 1971)",
    tipo: "codigo",
    numero: "410",
    anio: "1971",
    materia: "civil",
    url: SENADO + "codigo_comercio.html",
    patrones: [/c[oó]digo\s+de\s+comercio/i],
  },
  {
    alias: "L906",
    nombre: "Código de Procedimiento Penal (Ley 906 de 2004)",
    tipo: "ley",
    numero: "906",
    anio: "2004",
    materia: "penal",
    url: SENADO + "ley_0906_2004.html",
    patrones: [/ley\s+906\s+de\s+2004/i, /c[oó]digo\s+de\s+procedimiento\s+penal/i, /c[oó]digo\s+procesal\s+penal/i],
  },
  {
    alias: "L1098",
    nombre: "Código de la Infancia y la Adolescencia (Ley 1098 de 2006)",
    tipo: "ley",
    numero: "1098",
    anio: "2006",
    materia: "civil",
    url: SENADO + "ley_1098_2006.html",
    patrones: [/ley\s+1098\s+de\s+2006/i, /c[oó]digo\s+de\s+(?:la\s+)?infancia\s+y\s+(?:la\s+)?adolescencia/i],
  },
  {
    alias: "L1952",
    nombre: "Código General Disciplinario (Ley 1952 de 2019)",
    tipo: "ley",
    numero: "1952",
    anio: "2019",
    materia: "administrativo",
    url: SENADO + "ley_1952_2019.html",
    patrones: [/ley\s+1952\s+de\s+2019/i, /c[oó]digo\s+general\s+disciplinario/i, /\bCGD\b/i],
  },
  {
    alias: "L2094",
    nombre: "Ley 2094 de 2021",
    tipo: "ley",
    numero: "2094",
    anio: "2021",
    materia: "administrativo",
    url: SENADO + "ley_2094_2021.html",
    patrones: [/ley\s+2094\s+de\s+2021/i],
  },
  {
    alias: "L820",
    nombre: "Ley 820 de 2003 (arrendamiento de vivienda urbana)",
    tipo: "ley",
    numero: "820",
    anio: "2003",
    materia: "civil",
    url: SENADO + "ley_0820_2003.html",
    patrones: [/ley\s+820\s+de\s+2003/i],
  },
  {
    alias: "L100",
    nombre: "Ley 100 de 1993 (Sistema de Seguridad Social Integral)",
    tipo: "ley",
    numero: "100",
    anio: "1993",
    materia: "laboral",
    url: SENADO + "ley_0100_1993.html",
    patrones: [/ley\s+100\s+de\s+1993/i],
  },
  {
    alias: "D1250",
    nombre: "Decreto 1250 de 1970 (estatuto del registro de instrumentos públicos)",
    tipo: "decreto",
    numero: "1250",
    anio: "1970",
    materia: "civil",
    url: SENADO + "decreto_1250_1970.html",
    patrones: [/decreto\s+1250\s+de\s+1970/i],
  },
  {
    alias: "L1712",
    nombre: "Ley 1712 de 2014 (transparencia y acceso a la información pública)",
    tipo: "ley",
    numero: "1712",
    anio: "2014",
    materia: "administrativo",
    url: SENADO + "ley_1712_2014.html",
    patrones: [/ley\s+1712\s+de\s+2014/i],
  },
  {
    alias: "L270",
    nombre: "Ley 270 de 1996 (Estatutaria de la Administración de Justicia)",
    tipo: "ley",
    numero: "270",
    anio: "1996",
    materia: "administrativo",
    url: SENADO + "ley_0270_1996.html",
    patrones: [/ley\s+270\s+de\s+1996/i],
  },
  {
    alias: "L115",
    nombre: "Ley 115 de 1994 (Ley General de Educación)",
    tipo: "ley",
    numero: "115",
    anio: "1994",
    materia: "administrativo",
    url: SENADO + "ley_0115_1994.html",
    patrones: [/ley\s+115\s+de\s+1994/i],
  },
  {
    alias: "D1278",
    nombre: "Decreto 1278 de 2002 (Estatuto de Profesionalización Docente)",
    tipo: "decreto",
    numero: "1278",
    anio: "2002",
    materia: "administrativo",
    url: SENADO + "decreto_1278_2002.html",
    patrones: [/decreto\s+1278\s+de\s+2002/i],
  },
  {
    alias: "L393",
    nombre: "Ley 393 de 1997 (acción de cumplimiento)",
    tipo: "ley",
    numero: "393",
    anio: "1997",
    materia: "administrativo",
    url: SENADO + "ley_0393_1997.html",
    patrones: [/ley\s+393\s+de\s+1997/i],
  },
  {
    alias: "L25",
    nombre: "Ley 25 de 1992",
    tipo: "ley",
    numero: "25",
    anio: "1992",
    materia: "civil",
    url: SENADO + "ley_0025_1992.html",
    patrones: [/ley\s+25\s+de\s+1992/i],
  },
  {
    alias: "L721",
    nombre: "Ley 721 de 2001 (prueba de paternidad)",
    tipo: "ley",
    numero: "721",
    anio: "2001",
    materia: "civil",
    url: SENADO + "ley_0721_2001.html",
    patrones: [/ley\s+721\s+de\s+2001/i],
  },
  {
    alias: "L1010",
    nombre: "Ley 1010 de 2006 (acoso laboral)",
    tipo: "ley",
    numero: "1010",
    anio: "2006",
    materia: "laboral",
    url: SENADO + "ley_1010_2006.html",
    patrones: [/ley\s+1010\s+de\s+2006/i],
  },
  {
    alias: "L1562",
    nombre: "Ley 1562 de 2012 (Sistema de Riesgos Laborales)",
    tipo: "ley",
    numero: "1562",
    anio: "2012",
    materia: "laboral",
    url: SENADO + "ley_1562_2012.html",
    patrones: [/ley\s+1562\s+de\s+2012/i],
  },
  {
    alias: "D1295",
    nombre: "Decreto 1295 de 1994 (Sistema General de Riesgos Profesionales)",
    tipo: "decreto",
    numero: "1295",
    anio: "1994",
    materia: "laboral",
    url: SENADO + "decreto_1295_1994.html",
    patrones: [/decreto\s+1295\s+de\s+1994/i],
  },
  {
    alias: "L640",
    nombre: "Ley 640 de 2001 (conciliación extrajudicial)",
    tipo: "ley",
    numero: "640",
    anio: "2001",
    materia: "civil",
    url: SENADO + "ley_0640_2001.html",
    patrones: [/ley\s+640\s+de\s+2001/i],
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
