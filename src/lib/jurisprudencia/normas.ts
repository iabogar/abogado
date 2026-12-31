// Lectura bajo demanda de los textos consolidados de las normas.
// Los documentos se obtienen del repositorio abierto legalize-co (un Markdown
// por norma, con frontmatter y texto completo) y se mantienen en caché de
// proceso para evitar descargas repetidas.

export interface DocumentoNorma {
  id: string;
  metadatos: Record<string, string>;
  cuerpo: string;
}

interface EntradaCache {
  expira: number;
  documento: DocumentoNorma;
}

const CACHE_TTL_MS = 1000 * 60 * 60 * 6;
const CACHE_MAX = 60;
const cacheDocumentos = new Map<string, EntradaCache>();

const PATRON_ID = /^[A-Za-z0-9][A-Za-z0-9() _-]{0,160}$/;

export function validarIdDocumento(id: string): string | null {
  const limpio = String(id ?? "").trim();
  if (!limpio || !PATRON_ID.test(limpio)) return null;
  if (limpio.includes("..")) return null;
  return limpio;
}

function desescaparCadenaYaml(valor: string): string {
  try {
    return JSON.parse(valor) as string;
  } catch {
    return valor
      .slice(1, -1)
      .replace(/\\"/g, '"')
      .replace(/\\\\/g, "\\")
      .replace(/\\n/g, "\n")
      .replace(/\\r/g, "\r")
      .replace(/\\t/g, "\t");
  }
}

function parsearValorYaml(valor: string): string {
  const limpio = valor.trim();
  if (!limpio) return "";
  if (limpio.startsWith('"') && limpio.endsWith('"') && limpio.length >= 2) {
    return desescaparCadenaYaml(limpio);
  }
  if (limpio.startsWith("'") && limpio.endsWith("'") && limpio.length >= 2) {
    return limpio.slice(1, -1).replace(/''/g, "'");
  }
  if (limpio === "null" || limpio === "~") return "";
  return limpio;
}

export function parsearDocumento(contenido: string): {
  metadatos: Record<string, string>;
  cuerpo: string;
} {
  const texto = contenido.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const lineas = texto.split("\n");
  const metadatos: Record<string, string> = {};

  if (lineas[0]?.trim() === "---") {
    const fin = lineas.findIndex((linea, indice) => indice > 0 && linea.trim() === "---");
    if (fin > 0) {
      const crudas = new Map<string, string>();
      let claveActual: string | null = null;
      for (const linea of lineas.slice(1, fin)) {
        const coincidencia = /^([A-Za-z0-9_]+):\s*(.*)$/.exec(linea);
        if (coincidencia) {
          claveActual = coincidencia[1];
          crudas.set(claveActual, coincidencia[2] ?? "");
        } else if (claveActual && linea.trim()) {
          crudas.set(claveActual, `${crudas.get(claveActual) ?? ""} ${linea.trim()}`);
        }
      }
      for (const [clave, valor] of crudas) {
        metadatos[clave] = parsearValorYaml(valor);
      }
      return {
        metadatos,
        cuerpo: lineas.slice(fin + 1).join("\n").trimStart(),
      };
    }
  }

  return { metadatos, cuerpo: texto.trimStart() };
}

async function descargarDocumento(id: string): Promise<DocumentoNorma> {
  const codificado = encodeURIComponent(id);
  const fuentes = [
    `https://raw.githubusercontent.com/legalize-dev/legalize-co/main/co/${codificado}.md`,
    `https://cdn.jsdelivr.net/gh/legalize-dev/legalize-co@main/co/${codificado}.md`,
    `https://raw.githack.com/legalize-dev/legalize-co/main/co/${codificado}.md`,
  ];

  let ultimoError = "sin respuesta";
  for (const url of fuentes) {
    try {
      const respuesta = await fetch(url, {
        headers: {
          "User-Agent": "IAbogados/1.0 (+https://iabogados.co)",
          Accept: "text/markdown,text/plain;q=0.9,*/*;q=0.5",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(20000),
      });
      if (!respuesta.ok) {
        ultimoError = `HTTP ${respuesta.status}`;
        continue;
      }
      const texto = await respuesta.text();
      const { metadatos, cuerpo } = parsearDocumento(texto);
      const identificador = (metadatos.identifier ?? "").trim();
      if (!cuerpo.trim()) {
        ultimoError = "documento vacío";
        continue;
      }
      if (identificador && identificador !== id) {
        ultimoError = "identificador no coincide";
        continue;
      }
      return { id, metadatos, cuerpo };
    } catch (error: unknown) {
      ultimoError = error instanceof Error ? error.message : "error de red";
    }
  }

  throw new Error(`No se pudo cargar el documento ${id}: ${ultimoError}`);
}

export async function obtenerDocumentoNorma(id: string): Promise<DocumentoNorma> {
  const valido = validarIdDocumento(id);
  if (!valido) throw new Error("Identificador de documento inválido.");

  const ahora = Date.now();
  const enCache = cacheDocumentos.get(valido);
  if (enCache && enCache.expira > ahora) return enCache.documento;

  const documento = await descargarDocumento(valido);
  cacheDocumentos.set(valido, { expira: ahora + CACHE_TTL_MS, documento });
  if (cacheDocumentos.size > CACHE_MAX) {
    const masAntiguo = cacheDocumentos.keys().next().value;
    if (masAntiguo && masAntiguo !== valido) cacheDocumentos.delete(masAntiguo);
  }
  return documento;
}
