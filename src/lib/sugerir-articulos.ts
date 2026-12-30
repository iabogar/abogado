// Propone artículos concretos para una cita de norma completa (p. ej. "Ley 640 de 2001")
// a partir de los artículos vigentes o modificados que hay en la base de normas.
// Es solo una propuesta: la abogada revisa, acepta o descarta cada artículo.

const STOPWORDS = new Set([
  "solicitud", "contenido", "centro", "para", "sobre", "este", "esta", "estos", "estas",
  "documento", "presente", "segun", "trata", "parte", "partes", "debe", "deben", "cuando",
  "donde", "entre", "dentro", "desde", "hasta", "tambien", "plantilla", "modelo", "base",
]);

export interface ArticuloCandidato {
  articulo: string;
  titulo: string;
  extracto: string;
  puntaje: number;
}

export interface FilaArticulo {
  articulo: string;
  titulo: string;
  contenido: string;
}

export function normalizar(texto: string): string {
  return String(texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

/** Palabras clave de la plantilla (nombre y descripción), sin acentos y sin palabras vacías. */
export function palabrasClave(nombre: string, descripcion: string): string[] {
  const palabras = normalizar(`${nombre} ${descripcion}`).match(/[a-z]{5,}/g) || [];
  return [...new Set(palabras.filter((p) => !STOPWORDS.has(p)))];
}

/** Ordena los artículos por cuántas palabras clave contienen y devuelve los mejores. */
export function sugerirArticulos(
  filas: FilaArticulo[],
  claves: string[],
  limite = 8
): ArticuloCandidato[] {
  const candidatos: ArticuloCandidato[] = [];
  for (const f of filas) {
    const texto = normalizar(f.contenido);
    let puntaje = 0;
    for (const c of claves) {
      const apariciones = texto.split(c).length - 1;
      puntaje += Math.min(apariciones, 3);
    }
    if (puntaje > 0) {
      candidatos.push({
        articulo: f.articulo,
        titulo: f.titulo || "",
        extracto: String(f.contenido || "").replace(/\s+/g, " ").slice(0, 240),
        puntaje,
      });
    }
  }
  return candidatos.sort((a, b) => b.puntaje - a.puntaje).slice(0, limite);
}

/** Extrae tipo, número y año de una referencia como "Ley 640 de 2001". */
export function partesNorma(norma: string): { tipo: "ley" | "decreto"; numero: string; anio: string } | null {
  const m = String(norma || "").match(/^(ley|decreto)\s+(\d{1,5})\s+de\s+(\d{4})$/i);
  if (!m) return null;
  return { tipo: m[1].toLowerCase() === "ley" ? "ley" : "decreto", numero: m[2], anio: m[3] };
}

function escaparRegex(texto: string): string {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Sustituye en el contenido la línea que cita la norma completa por una línea por
 * cada artículo elegido, con la forma "Art. N de la Ley X de Y", que el verificador
 * reconoce. Devuelve null si no encuentra la línea.
 */
export function aplicarArticulos(contenido: string, norma: string, articulos: string[]): string | null {
  if (articulos.length === 0) return null;
  const prefijo = /^ley/i.test(norma) ? "de la" : "del";
  const reemplazo = articulos.map((a) => `- Art. ${a} ${prefijo} ${norma}`).join("\n");
  const re = new RegExp(`^[ \\t]*[-*•]?[ \\t]*${escaparRegex(norma)}[ \\t]*\\.?[ \\t]*$`, "im");
  if (!re.test(contenido)) return null;
  return contenido.replace(re, reemplazo);
}
