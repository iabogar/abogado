// Prescripción de la acción penal — Código Penal (Ley 599 de 2000).
// Art. 83 (modificado por Ley 2081 de 2021): tiempo igual al máximo de la pena privativa
// de la libertad, sin que sea inferior a 5 años ni superior a 20.
// Si la conducta no tiene pena privativa de la libertad: 5 años.
// Art. 86: si la prescripción se interrumpe (resolución de acusación ejecutoriada),
// vuelve a correr por la mitad del término ordinario, sin ser inferior a 5 ni superior a 10 años.
// NO cubre las conductas con reglas especiales (p. ej. delitos sexuales contra menores,
// imprescriptibles o con término desde la mayoría de edad): esas se marcan como excepción.

export const MINIMO_TERMINO_ORDINARIO = 5;
export const MAXIMO_TERMINO_ORDINARIO = 20;
export const MINIMO_TERMINO_INTERRUPCION = 5;
export const MAXIMO_TERMINO_INTERRUPCION = 10;

export interface EntradaPrescripcion {
  /** Máximo de la pena privativa de la libertad, en años. Use null si no tiene pena privativa. */
  maxPenaAnios: number | null;
  /** Fecha de la conducta punible (formato YYYY-MM-DD). */
  fechaConducta: string;
  /** Fecha de la resolución de acusación ejecutoriada que interrumpe, si existe (YYYY-MM-DD). */
  fechaInterrupcion?: string | null;
  /** Fecha de corte del cálculo (YYYY-MM-DD). */
  fechaCorte: string;
}

export interface ResultadoPrescripcion {
  terminoOrdinarioAnios: number;
  terminoAplicadoAnios: number;
  interrumpida: boolean;
  fechaInicioConteo: string;
  fechaPrescripcion: string;
  prescrita: boolean;
  diasRestantes: number;
  notas: string[];
}

function aFecha(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function aIso(f: Date): string {
  return f.toISOString().slice(0, 10);
}

function sumarAnios(iso: string, anios: number): string {
  const f = aFecha(iso);
  f.setUTCFullYear(f.getUTCFullYear() + anios);
  return aIso(f);
}

function acotar(valor: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, valor));
}

export function calcularPrescripcionPenal(e: EntradaPrescripcion): ResultadoPrescripcion {
  const ordinarioBruto = e.maxPenaAnios === null ? 5 : e.maxPenaAnios;
  const terminoOrdinario = e.maxPenaAnios === null
    ? 5
    : acotar(ordinarioBruto, MINIMO_TERMINO_ORDINARIO, MAXIMO_TERMINO_ORDINARIO);

  const notas: string[] = [];
  if (e.maxPenaAnios === null) {
    notas.push("Conducta sin pena privativa de la libertad: término de 5 años (art. 83).");
  }

  const interrumpida = !!e.fechaInterrupcion;
  let fechaInicioConteo = e.fechaConducta;
  let terminoAplicado = terminoOrdinario;

  if (interrumpida) {
    fechaInicioConteo = e.fechaInterrupcion as string;
    terminoAplicado = acotar(
      terminoOrdinario / 2,
      MINIMO_TERMINO_INTERRUPCION,
      MAXIMO_TERMINO_INTERRUPCION,
    );
    notas.push("Interrumpida: el término corre de nuevo por la mitad del ordinario, entre 5 y 10 años (art. 86).");
  }

  const fechaPrescripcion = sumarAnios(fechaInicioConteo, terminoAplicado);
  const corte = aFecha(e.fechaCorte);
  const prescripcion = aFecha(fechaPrescripcion);
  const diasRestantes = Math.max(
    0,
    Math.round((prescripcion.getTime() - corte.getTime()) / 86400000),
  );

  return {
    terminoOrdinarioAnios: terminoOrdinario,
    terminoAplicadoAnios: terminoAplicado,
    interrumpida,
    fechaInicioConteo,
    fechaPrescripcion,
    prescrita: corte >= prescripcion,
    diasRestantes,
    notas,
  };
}
