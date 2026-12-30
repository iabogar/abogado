// =====================================================================
// GLOSARIO DEL EXPEDIENTE: normaliza lo que llega al guardar términos.
// El origen lo decide la ruta, no el cliente:
//   - "propuestas": términos que la IA propuso. Quedan como "sistema" y sin
//     verificar, aunque el cliente envíe otro origen.
//   - "terminos" o un solo término: lo escribe la abogada y queda verificado.
// =====================================================================

export interface TerminoGuardar {
  termino: string;
  definicion: string;
  fuente: string;
}

export const MAX_TERMINOS_POR_LLAMADA = 50;

function limpiar(crudos: unknown[]): TerminoGuardar[] {
  return crudos
    .slice(0, MAX_TERMINOS_POR_LLAMADA)
    .map((t) => {
      const o = (t || {}) as Record<string, unknown>;
      return {
        termino: String(o.termino || "").trim().slice(0, 120),
        definicion: String(o.definicion || "").trim().slice(0, 2000),
        fuente: String(o.fuente || "").slice(0, 300),
      };
    })
    .filter((t) => t.termino && t.definicion);
}

export function normalizarEntrada(body: unknown): { origen: "sistema" | "abogado"; terminos: TerminoGuardar[] } {
  const b = (body || {}) as Record<string, unknown>;
  if (Array.isArray(b.propuestas)) {
    return { origen: "sistema", terminos: limpiar(b.propuestas) };
  }
  if (Array.isArray(b.terminos)) {
    return { origen: "abogado", terminos: limpiar(b.terminos) };
  }
  return { origen: "abogado", terminos: limpiar([b]) };
}
