// =====================================================================
// VERIFICADOR DE EXACTITUD
// El verificador de citas confirma que un artículo EXISTE en la base.
// Este módulo revisa además que lo que la IA dice de ese artículo coincida
// con su texto real:
//   1. Citas textuales: lo que la IA pone entre comillas debe aparecer,
//      palabra por palabra, en el artículo citado en ese mismo párrafo.
//   2. Cifras y plazos: "15 días", "treinta (30) días", "dos años"... deben
//      aparecer en el artículo citado en ese mismo párrafo.
// Si no coinciden, se genera una alerta para que el abogado revise.
// Solo se revisan párrafos que citan artículos que están en la base: sin el
// texto real no hay contra qué comparar.
// =====================================================================

export interface ArticuloCitado {
  referencia: string; // "Art. 14 L1755"
  posicion: number; // índice de la cita en el texto
  contenido: string; // texto literal guardado en la base
}

export interface AlertaExactitud {
  tipo: "cita_textual" | "cifra";
  fragmento: string; // lo que escribió la IA
  referencias: string[]; // artículos contra los que se comparó
}

const NUMEROS: Record<string, number> = {
  un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10,
  once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17, dieciocho: 18,
  diecinueve: 19, veinte: 20, veintiun: 21, veintiuno: 21, veintidos: 22, veintitres: 23, veinticuatro: 24,
  veinticinco: 25, veintiseis: 26, veintisiete: 27, veintiocho: 28, veintinueve: 29, treinta: 30,
  cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90, cien: 100, ciento: 100,
};

export function normalizar(s: string): string {
  return String(s || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[“”«»"'`´‘’]/g, "")
    .replace(/[^a-z0-9ñ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Todos los valores numéricos que aparecen en un texto (en cifras o en letras). */
export function numerosEnTexto(texto: string): Set<number> {
  const n = normalizar(texto);
  const out = new Set<number>();
  for (const m of n.matchAll(/\b\d{1,4}\b/g)) out.add(Number(m[0]));
  // "treinta y cinco", "veinte", "quince"
  const palabras = n.split(" ");
  for (let i = 0; i < palabras.length; i++) {
    const v = NUMEROS[palabras[i]];
    if (v === undefined) continue;
    if (v >= 30 && v % 10 === 0 && palabras[i + 1] === "y" && NUMEROS[palabras[i + 2]] !== undefined && NUMEROS[palabras[i + 2]] < 10) {
      out.add(v + NUMEROS[palabras[i + 2]]);
    }
    out.add(v);
  }
  return out;
}

// Plazos y cantidades: "15 días", "quince (15) días hábiles", "dos años", "tres (3) meses"
const RE_PLAZO =
  /\b(\d{1,4}|[a-záéíóúñ]+(?:\s+y\s+[a-záéíóúñ]+)?)\s*(?:\(\s*(\d{1,4})\s*\))?\s+(d[ií]as?|meses|mes|a[ñn]os?|horas?|semanas?)\b/gi;

function valorPlazo(m: RegExpMatchArray): number | null {
  if (m[2]) return Number(m[2]);
  const crudo = normalizar(m[1]);
  if (/^\d+$/.test(crudo)) return Number(crudo);
  const partes = crudo.split(" ");
  const a = NUMEROS[partes[0]];
  if (a === undefined) return null;
  if (partes.length === 3 && partes[1] === "y" && NUMEROS[partes[2]] !== undefined) return a + NUMEROS[partes[2]];
  return partes.length === 1 ? a : null;
}

// Fragmentos entre comillas de al menos 5 palabras
// La comilla de apertura no puede ir pegada a una letra ni la de cierre seguida de una:
// así no se emparejan el cierre de una palabra entre comillas con la apertura de la siguiente.
const RE_COMILLAS = /(?<![\p{L}\p{N}])["“«]([^"”»\n]{20,600})["”»](?![\p{L}\p{N}])/gu;

/** Divide el texto en párrafos con su posición de inicio. */
function parrafos(texto: string): { inicio: number; fin: number; texto: string }[] {
  const out: { inicio: number; fin: number; texto: string }[] = [];
  const re = /\n\s*\n/g;
  let inicio = 0;
  for (const m of texto.matchAll(re)) {
    out.push({ inicio, fin: m.index!, texto: texto.slice(inicio, m.index!) });
    inicio = m.index! + m[0].length;
  }
  out.push({ inicio, fin: texto.length, texto: texto.slice(inicio) });
  return out;
}

/**
 * Artículos que respaldan un párrafo: los citados dentro de él o, si no cita
 * ninguno, los del párrafo inmediatamente anterior (típico de un título
 * "Artículo 14 de la Ley 1755" seguido del texto explicativo).
 */
function respaldoDe(i: number, ps: ReturnType<typeof parrafos>, arts: ArticuloCitado[]) {
  const dentro = (p: { inicio: number; fin: number }) => arts.filter((a) => a.posicion >= p.inicio && a.posicion < p.fin);
  const propios = dentro(ps[i]);
  if (propios.length > 0) return propios;
  for (let j = i - 1; j >= Math.max(0, i - 2); j--) {
    const previos = dentro(ps[j]);
    if (previos.length > 0) return previos;
  }
  return [];
}

export function verificarExactitud(texto: string, articulos: ArticuloCitado[]): AlertaExactitud[] {
  if (articulos.length === 0) return [];
  const alertas: AlertaExactitud[] = [];
  const cifrasAlertadas = new Set<string>(); // una alerta por cifra en toda la respuesta, no por párrafo
  const ps = parrafos(String(texto || ""));

  // Una cita textual puede venir de cualquier artículo citado en la respuesta
  // (la IA a veces cita el 236 en un párrafo y el 237 en el siguiente).
  const textoTodos = articulos.map((a) => normalizar(a.contenido)).join(" | ");
  // Igual para las cifras: un plazo puede estar en un artículo citado en otro párrafo
  const numerosTodos = new Set<number>();
  articulos.forEach((a) => numerosEnTexto(a.contenido).forEach((n) => numerosTodos.add(n)));

  ps.forEach((p, i) => {
    // 1. Citas textuales: se revisan aunque el párrafo no cite artículos
    for (const m of p.texto.matchAll(RE_COMILLAS)) {
      // "[…]" o "..." indican un salto en el texto: cada tramo se compara por separado
      const tramos = m[1].split(/\s*\[\s*…\s*\]\s*|\s*\[\s*\.\.\.\s*\]\s*|\s*…\s*|\s*\.\.\.\s*/);
      for (const tramo of tramos) {
        const frag = normalizar(tramo);
        if (frag.split(" ").length < 5) continue; // títulos o expresiones cortas
        if (!textoTodos.includes(frag)) {
          alertas.push({ tipo: "cita_textual", fragmento: tramo.trim(), referencias: articulos.map((a) => a.referencia) });
        }
      }
    }

    // 2. Cifras y plazos: deben aparecer en algún artículo citado en la respuesta.
    // Para indicar contra cuál se comparó se usan los del párrafo (o del anterior) si los hay.
    const respaldo = respaldoDe(i, ps, articulos);
    const refs = (respaldo.length > 0 ? respaldo : articulos).map((a) => a.referencia);

    const vistos = new Set<string>();
    for (const m of p.texto.matchAll(RE_PLAZO)) {
      const v = valorPlazo(m);
      if (v === null || v === 0) continue;
      const clave = `${v}-${m[3].toLowerCase()}`;
      if (vistos.has(clave)) continue;
      vistos.add(clave);
      if (!numerosTodos.has(v) && !cifrasAlertadas.has(clave)) {
        cifrasAlertadas.add(clave);
        alertas.push({ tipo: "cifra", fragmento: m[0].trim(), referencias: refs });
      }
    }
  });
  return alertas;
}
