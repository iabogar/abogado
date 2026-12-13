// Parser de las páginas de la "Base documental" de la Secretaría del Senado.
// Divide el texto en artículos y separa el texto LITERAL de la norma de las
// anotaciones editoriales.
//
// IMPORTANTE (derechos de autor): el sitio advierte que las notas de vigencia,
// concordancias y notas del editor son aportes protegidos de Avance Jurídico y
// que su aprovechamiento comercial está prohibido. Por eso aquí SOLO se guarda
// el texto de la norma (que es de libre publicación) y una etiqueta corta de
// vigencia calculada; las anotaciones NO se guardan. Para el detalle de la
// vigencia, el abogado debe consultar la fuente oficial (url_fuente) o
// SUIN-Juriscol.

export interface ArticuloParseado {
  articulo: string;
  titulo: string;
  contenido: string;
  notas: string; // siempre vacío: ver nota de derechos de autor
  vigencia: "vigente" | "modificado" | "derogado" | "inexequible" | "desconocida";
}

// Encabezados de bloques editoriales.
// - "Duros": lo que sigue es texto ANTERIOR de la norma o del proyecto → se descarta
//   el resto del artículo.
// - "Suaves": notas, concordancias y jurisprudencia que pueden aparecer en medio del
//   artículo (p. ej. después del numeral 1 y antes del numeral 2) → se saltan las
//   líneas editoriales y se sigue leyendo el texto de la norma.
// Nota: en el sitio del Senado estos bloques se despliegan con un clic, así que en el
// HTML el encabezado viene vacío y el texto de la norma CONTINÚA después (p. ej. el
// art. 57 sigue con los numerales 7 a 17 después de "Legislación Anterior"). Por eso
// ningún encabezado corta el artículo: solo se saltan las líneas editoriales.
const MARCADOR_DURO = /^\s*(Texto original del|Texto modificado por el)\b[^:]*:\s*$/i;
const MARCADOR_SUAVE =
  /^\s*(Notas? de Vigencia|Notas? del Editor|Jurisprudencia Vigencia|Jurisprudencia Concordante|Concordancias|Doctrina Concordante|Notas de la Relator[ií]a|Destacados|Resumen de Notas de Vigencia|Legislaci[oó]n Anterior|Texto del Proyecto de Ley Anterior|Anterior \| Siguiente)\s*:?\s*$/i;
// Líneas típicas de una nota editorial (no son texto de la ley)
const LINEA_EDITORIAL =
  /^\s*([-•·>]\s|Diario Oficial|Mediante Sentencia|Sentencia\s|Corte Constitucional|Consejo de Estado|Corte Suprema|Magistrad|Expediente|Aparte|Apartes|Fallo|Providencia|Art(?:ículo|\.)\s+\d+[^.]{0,80};|C[oó]digo [^;]{3,80};|Ley \d+ de \d{4}[;,]|Decreto \d+ de \d{4}[;,])/i;

/** Quita notas editoriales del cuerpo de un artículo, conservando todo el texto de la norma. */
function limpiarCuerpo(cuerpo: string): { texto: string; notas: string } {
  const lineas = cuerpo.split("\n");
  const texto: string[] = [];
  const notas: string[] = [];
  let enNota = false;
  for (const linea of lineas) {
    const l = linea.trim();
    if (MARCADOR_DURO.test(l)) {
      notas.push(l);
      break; // lo que sigue es texto anterior
    }
    if (MARCADOR_SUAVE.test(l)) {
      enNota = true;
      notas.push(l);
      continue;
    }
    if (enNota) {
      if (l === "" || LINEA_EDITORIAL.test(l)) {
        if (l) notas.push(l);
        continue;
      }
      enNota = false; // volvió el texto de la norma
    }
    texto.push(linea);
  }
  return { texto: texto.join("\n"), notas: notas.join("\n") };
}

// Inicio de artículo al comienzo de línea:
// "ARTÍCULO 64." | "ARTICULO 65A." | "Artículo 13 ." | "ARTÍCULO 1o." | "ARTÍCULO TRANSITORIO 1."
const INICIO_ARTICULO =
  /\n\s*<?\s*A\s?RT[ÍI]CULOS?\s+((?:TRANSITORIO\s+)?\d{1,4}(?:\s?-?\s?[A-Z](?![a-záéíóúñ]))?(?:-\d+)?(?:\s*(?:,|y|a|al)\s*\d{1,4})*)\s*[º°oO]?\s*[.\-:]/gi;

// Pie de página del sitio (firmas, sello editorial y aviso de derechos)
const PIE_PAGINA = /\n\s*(Disposiciones analizadas por Avance Jur[ií]dico|El Presidente del Honorable Senado de la Rep[uú]blica)/i;

function detectarVigencia(avisos: string, notas: string): ArticuloParseado["vigencia"] {
  const c = (avisos + "\n" + notas.slice(0, 600)).toLowerCase();
  if (/art[íi]culos?\s+derogad[oa]s?|derogad[oa]s?\s+por|<\s*derogad/.test(avisos.toLowerCase())) return "derogado";
  if (/declarad[oa]\s+inexequible|<\s*art[íi]culo\s+inexequible/.test(c) && !/condicionad|apartes?\s+subrayados?|exequible/.test(c.replace(/inexequible/g, "")))
    return "inexequible";
  if (/modificado\s+por|adicionado\s+por|subrogado\s+por|sustituido\s+por|el\s+nuevo\s+texto\s+es/.test(c)) return "modificado";
  if (/condicionalmente\s+exequible|exequible/.test(c)) return "vigente";
  if (avisos.trim() === "" && notas.trim() === "") return "vigente";
  return "desconocida";
}

/** "64" → ["64"]; "1o" → ["1"]; "97-A" → ["97a"]; "438 a 442" → 438…442; "209, 210 y 211" → 3 números */
function expandirNumeros(crudo: string): string[] {
  const t = crudo.toLowerCase().replace(/\s+/g, " ").trim();
  const rango = t.match(/^(\d{1,4}) (?:a|al) (\d{1,4})$/);
  if (rango) {
    const [a, b] = [Number(rango[1]), Number(rango[2])];
    if (b > a && b - a <= 50) return Array.from({ length: b - a + 1 }, (_, i) => String(a + i));
  }
  if (/^\d{1,4}(?:\s*(?:,|y)\s*\d{1,4})+$/.test(t)) return t.match(/\d{1,4}/g)!;
  return [t.replace(/\s?[oº°]$/, "").replace(/(\d)\s?-\s?([a-z])$/, "$1$2").replace(/(\d) ([a-z])$/, "$1$2")];
}

export function parsearArticulos(textoPagina: string): ArticuloParseado[] {
  let texto = "\n" + textoPagina.replace(/\r/g, "");
  const pie = texto.search(PIE_PAGINA);
  if (pie > 0) texto = texto.slice(0, pie);

  const posiciones: { idx: number; numero: string }[] = [];
  for (const m of texto.matchAll(INICIO_ARTICULO)) {
    posiciones.push({ idx: m.index!, numero: m[1].replace(/\s+/g, " ").trim() });
  }

  const resultado: ArticuloParseado[] = [];
  for (let i = 0; i < posiciones.length; i++) {
    const bloque = texto.slice(posiciones[i].idx, i + 1 < posiciones.length ? posiciones[i + 1].idx : undefined).trim();
    const sinEtiqueta = bloque.replace(/^<?\s*A\s?RT[ÍI]CULOS?\s+[^.:]+?[.:]\s*/i, "");

    // Título solo cuando está en MAYÚSCULAS (en minúsculas se deja dentro del texto)
    let titulo = "";
    const t = sinEtiqueta.match(/^([A-ZÁÉÍÓÚÑÜ0-9 ,;()\-–'"]{4,160})\.\s/);
    if (t) titulo = t[1].trim();
    let cuerpo = titulo ? sinEtiqueta.slice(t![0].length) : sinEtiqueta;

    // Quita los bloques editoriales sin perder el texto que sigue después de ellos
    const limpio = limpiarCuerpo(cuerpo);
    cuerpo = limpio.texto;
    const notas = limpio.notas;
    // Avisos editoriales entre < > (p. ej. "<Artículo modificado por ...>"): se usan
    // para calcular la vigencia y se quitan del texto
    const avisos = (cuerpo.match(/<[^<>]{3,600}>/g) || []).join(" ");
    cuerpo = cuerpo
      .replace(/<[^<>]{3,600}>/g, " ")
      // {empleador}: palabra actualizada por el editor según una norma posterior
      .replace(/\{([^{}]{1,80})\}/g, "$1")
      .replace(/[ \t]+/g, " ")
      .replace(/ *\n */g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();

    const vigencia = detectarVigencia(avisos, notas);
    if (cuerpo.length < 15) {
      // Artículos derogados o inexequibles suelen publicarse sin texto: se guardan
      // igual, para que la app sepa que existieron y que ya no rigen.
      if (vigencia === "derogado" || vigencia === "inexequible") {
        cuerpo = `[Sin texto vigente: la fuente oficial indica que este artículo fue ${vigencia === "derogado" ? "derogado" : "declarado inexequible"}. Consulte la fuente.]`;
      } else if (avisos.trim()) {
        cuerpo = "[Este artículo no tiene texto propio vigente (fue subrogado o remite a otro artículo). Consulte la fuente oficial.]";
      } else continue; // entradas de índice o vacías
    }
    for (const numero of expandirNumeros(posiciones[i].numero)) resultado.push({
      articulo: numero,
      titulo,
      contenido: cuerpo,
      notas: "",
      vigencia,
    });
  }

  // Si un número se repite (p. ej. texto anterior dentro de las notas), se conserva
  // la PRIMERA aparición, que es el texto vigente publicado.
  const porNumero = new Map<string, ArticuloParseado>();
  for (const a of resultado) if (!porNumero.has(a.articulo)) porNumero.set(a.articulo, a);
  return Array.from(porNumero.values());
}
