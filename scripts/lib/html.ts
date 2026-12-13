// Utilidades para descargar y limpiar páginas oficiales sin dependencias externas.

const AGENTE = "IAbogados-Cargador/1.0 (carga de normas desde fuente oficial; contacto en el sitio)";

export async function descargar(url: string): Promise<string> {
  const res = await fetch(url, { headers: { "User-Agent": AGENTE, Accept: "text/html" } });
  if (!res.ok) throw new Error(`HTTP ${res.status} en ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const tipo = res.headers.get("content-type") || "";
  let charset = /charset=([\w-]+)/i.exec(tipo)?.[1];
  if (!charset) {
    const cabecera = buf.subarray(0, 3000).toString("latin1");
    charset = /<meta[^>]+charset=["']?([\w-]+)/i.exec(cabecera)?.[1];
  }
  charset = (charset || "utf-8").toLowerCase();
  if (charset === "iso-8859-1" || charset === "latin1") charset = "windows-1252";
  try {
    const texto = new TextDecoder(charset).decode(buf);
    if (charset === "utf-8" && (texto.match(/�/g) || []).length > 20) {
      return new TextDecoder("windows-1252").decode(buf);
    }
    return texto;
  } catch {
    return new TextDecoder("windows-1252").decode(buf);
  }
}

const ENTIDADES: Record<string, string> = {
  nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'",
  aacute: "á", eacute: "é", iacute: "í", oacute: "ó", uacute: "ú",
  Aacute: "Á", Eacute: "É", Iacute: "Í", Oacute: "Ó", Uacute: "Ú",
  ntilde: "ñ", Ntilde: "Ñ", uuml: "ü", Uuml: "Ü", ordm: "º", ordf: "ª", deg: "°",
  laquo: "«", raquo: "»", ldquo: "“", rdquo: "”", lsquo: "‘", rsquo: "’", hellip: "…", ndash: "–", mdash: "—",
};

export function decodificarEntidades(s: string): string {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-zA-Z]+);/g, (m, n) => ENTIDADES[n] ?? m);
}

/** Convierte HTML en texto plano conservando saltos de párrafo. */
export function htmlATexto(html: string): string {
  return decodificarEntidades(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<(br|\/p|\/div|\/h\d|\/li|\/tr|p|div|h\d|li|tr)\b[^>]*>/gi, "\n")
      .replace(/<[^>]+>/g, " ")
  )
    .replace(/[ \t ]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function enlaces(html: string, base: string): string[] {
  const out: string[] = [];
  for (const m of html.matchAll(/href\s*=\s*["']([^"'#]+)["']/gi)) {
    try {
      out.push(new URL(m[1], base).toString());
    } catch {}
  }
  return out;
}
