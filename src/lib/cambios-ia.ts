// =====================================================================
// CAMBIOS SUGERIDOS POR IA PARA PLANTILLAS
// La IA solo PROPONE reemplazos de texto. Nada se guarda sin que la
// abogada los apruebe, y cada cita nueva sigue pasando por el verificador
// de fuentes. Aquí se valida que cada propuesta sea un reemplazo exacto y
// no ambiguo sobre el contenido actual de la plantilla.
// =====================================================================

export interface CambioIA {
  original: string; // texto exacto que existe hoy en la plantilla
  propuesto: string; // texto que lo reemplaza
  motivo: string; // explicación corta para la abogada
}

export interface CambioRechazado {
  original: string;
  razon: string;
}

const MAX_CAMBIOS = 10;
const MAX_ORIGINAL = 600;
const MAX_PROPUESTO = 800;
const MAX_MOTIVO = 300;

function contarOcurrencias(texto: string, buscado: string): number {
  if (buscado.length === 0) return 0;
  let n = 0;
  let pos = texto.indexOf(buscado);
  while (pos !== -1) {
    n++;
    pos = texto.indexOf(buscado, pos + buscado.length);
  }
  return n;
}

/** Separa las propuestas válidas de las que no se pueden aplicar con seguridad. */
export function validarCambiosIA(
  contenido: string,
  crudos: unknown
): { validos: CambioIA[]; rechazados: CambioRechazado[] } {
  const validos: CambioIA[] = [];
  const rechazados: CambioRechazado[] = [];
  const lista = Array.isArray(crudos) ? crudos : [];

  for (const crudo of lista) {
    const c = (crudo || {}) as Record<string, unknown>;
    const original = typeof c.original === "string" ? c.original : "";
    const propuesto = typeof c.propuesto === "string" ? c.propuesto : "";
    const motivo = typeof c.motivo === "string" ? c.motivo.trim().slice(0, MAX_MOTIVO) : "";

    if (validos.length + rechazados.length >= MAX_CAMBIOS) break;
    if (original.trim().length === 0) {
      rechazados.push({ original, razon: "No indica el texto a reemplazar" });
      continue;
    }
    if (original.length > MAX_ORIGINAL || propuesto.length > MAX_PROPUESTO) {
      rechazados.push({ original: original.slice(0, 80), razon: "El cambio es demasiado largo" });
      continue;
    }
    if (propuesto === original) {
      rechazados.push({ original: original.slice(0, 80), razon: "El texto propuesto es igual al actual" });
      continue;
    }
    const veces = contarOcurrencias(contenido, original);
    if (veces === 0) {
      rechazados.push({ original: original.slice(0, 80), razon: "El texto a reemplazar no existe en la plantilla" });
      continue;
    }
    if (veces > 1) {
      rechazados.push({ original: original.slice(0, 80), razon: "El texto a reemplazar aparece más de una vez" });
      continue;
    }
    validos.push({ original, propuesto, motivo });
  }

  return { validos, rechazados };
}

/**
 * Aplica los cambios en orden. Si alguno ya no es un reemplazo exacto y único
 * sobre el texto resultante, se reporta en `fallidos` y no se modifica nada.
 */
export function aplicarCambiosIA(
  contenido: string,
  cambios: { original: string; propuesto: string }[]
): { contenido: string; fallidos: CambioRechazado[] } {
  let actual = contenido;
  const fallidos: CambioRechazado[] = [];
  for (const c of cambios) {
    const veces = contarOcurrencias(actual, c.original);
    if (veces !== 1) {
      fallidos.push({
        original: c.original.slice(0, 80),
        razon: veces === 0 ? "El texto ya no existe en la plantilla" : "El texto aparece más de una vez",
      });
      continue;
    }
    actual = actual.replace(c.original, () => c.propuesto);
  }
  if (fallidos.length > 0) return { contenido, fallidos };
  return { contenido: actual, fallidos };
}

/** Saca el arreglo JSON de la respuesta de la IA, aunque venga con texto alrededor. */
export function extraerListaJson(texto: string): unknown[] | null {
  const ini = texto.indexOf("[");
  const fin = texto.lastIndexOf("]");
  if (ini === -1 || fin <= ini) return null;
  try {
    const datos = JSON.parse(texto.slice(ini, fin + 1));
    return Array.isArray(datos) ? datos : null;
  } catch {
    return null;
  }
}

export const INSTRUCCIONES_CAMBIOS_IA = `Eres asistente de una abogada colombiana que revisa una plantilla jurídica (Markdown).
Tu tarea es PROPONER cambios concretos para dejar la plantilla lista para verificación de fuentes.

Reglas estrictas:
- Responde SOLO con un arreglo JSON. Cada elemento: {"original": "...", "propuesto": "...", "motivo": "..."}.
- "original" debe copiarse EXACTAMENTE, carácter por carácter, de la plantilla, y debe aparecer una sola vez.
- Propón solo cambios que la abogada necesita: (a) cambiar una mención a una norma completa por una cita a artículos concretos, (b) completar marcadores de artículo como "[NÚMERO]" con el artículo que corresponde al derecho o norma mencionados, (c) quitar una referencia que no sustenta la plantilla.
- No inventes normas, números de artículo ni sentencias. Si no estás seguro de un artículo, no propongas cambio para esa parte.
- No cambies hechos, pretensiones ni plazos. Si ves un plazo que parece dudoso, señálalo en "motivo" sin cambiarlo.
- Máximo 10 cambios. Si no hay nada que cambiar, responde [].
- Tu propuesta NO certifica nada: la abogada aprueba cada cambio y las citas se verifican después contra la base oficial.`;
