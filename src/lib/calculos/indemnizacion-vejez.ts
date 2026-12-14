import { diasPeriodo } from "@/lib/calculos/liquidacion-laboral";

// Indemnización sustitutiva de la pensión de vejez (art. 37 Ley 100 de 1993; art. 3 Decreto 1730 de 2001).
// I = SBC x SC x PPC
//   SBC: salario base de liquidación promedio semanal = (IBL mensual / 30) x 7, promediado por semanas.
//   SC:  semanas cotizadas (días / 7, sumando todos los periodos).
//   PPC: promedio ponderado de los porcentajes de cotización (por semanas).
// Pendiente: actualización del SBC con la variación del IPC (DANE). Se usa un factor manual (por defecto 1).

export interface PeriodoCotizacion {
  desde: string; // "YYYY-MM-DD"
  hasta: string; // "YYYY-MM-DD"
  ibl: number; // ingreso base de liquidación mensual del periodo
  porcentaje: number; // porcentaje de cotización a vejez, por ejemplo 16
}

export interface LineaCotizacion {
  desde: string;
  hasta: string;
  ibl: number;
  porcentaje: number;
  dias: number;
  semanas: number;
  sbcSemanal: number;
}

export interface ResultadoVejez {
  errores: string[];
  lineas: LineaCotizacion[];
  semanasCotizadas: number;
  sbcPromedioSemanal: number;
  ppc: number; // en porcentaje, por ejemplo 16
  indemnizacion: number;
  notas: string[];
}

function siguienteDia(texto: string): string {
  const [anio, mes, dia] = texto.split("-").map(Number);
  const f = new Date(Date.UTC(anio, mes - 1, dia + 1));
  return `${f.getUTCFullYear()}-${String(f.getUTCMonth() + 1).padStart(2, "0")}-${String(f.getUTCDate()).padStart(2, "0")}`;
}

export function calcularIndemnizacionVejez(periodos: PeriodoCotizacion[], factorIPC = 1): ResultadoVejez {
  const errores: string[] = [];
  const notas: string[] = [];
  const ordenados = [...periodos].sort((x, y) => (x.desde < y.desde ? -1 : 1));

  if (!ordenados.length) errores.push("Agregue al menos un periodo de cotización.");
  for (let i = 0; i < ordenados.length; i++) {
    const p = ordenados[i];
    if (p.hasta < p.desde) errores.push(`El periodo ${p.desde} a ${p.hasta} tiene la fecha final antes de la inicial.`);
    if (p.ibl <= 0) errores.push(`El periodo ${p.desde} a ${p.hasta} necesita un IBL mayor a cero.`);
    if (p.porcentaje <= 0 || p.porcentaje > 100) errores.push(`El periodo ${p.desde} a ${p.hasta} necesita un porcentaje entre 0 y 100.`);
    if (i > 0 && p.desde !== siguienteDia(ordenados[i - 1].hasta)) errores.push(`Hay un hueco o cruce entre el periodo que termina el ${ordenados[i - 1].hasta} y el que empieza el ${p.desde}.`);
  }
  if (errores.length) {
    return { errores, lineas: [], semanasCotizadas: 0, sbcPromedioSemanal: 0, ppc: 0, indemnizacion: 0, notas };
  }

  const lineas: LineaCotizacion[] = ordenados.map((p) => {
    const dias = diasPeriodo(p.desde, p.hasta);
    const semanas = dias / 7;
    return {
      desde: p.desde,
      hasta: p.hasta,
      ibl: p.ibl,
      porcentaje: p.porcentaje,
      dias,
      semanas,
      sbcSemanal: ((p.ibl / 30) * 7) * factorIPC,
    };
  });

  const semanasCotizadas = lineas.reduce((s, l) => s + l.semanas, 0);
  const sumaSbc = lineas.reduce((s, l) => s + l.sbcSemanal * l.semanas, 0);
  const sumaPpc = lineas.reduce((s, l) => s + l.porcentaje * l.semanas, 0);
  const sbcPromedioSemanal = sumaSbc / semanasCotizadas;
  const ppc = sumaPpc / semanasCotizadas;
  const indemnizacion = Math.round(sbcPromedioSemanal * semanasCotizadas * (ppc / 100));

  notas.push("Requisito: haber cumplido la edad de pensión de vejez y no tener las semanas mínimas, con declaración de imposibilidad de seguir cotizando (art. 37 Ley 100 de 1993).");
  notas.push("Pendiente: actualizar el SBC con el IPC anual del DANE. Por ahora se usa el factor IPC indicado (1 = sin actualizar).");
  notas.push("Pendiente: confirmar que el PPC se pondera por semanas, como lo hace este cálculo.");

  return { errores, lineas, semanasCotizadas, sbcPromedioSemanal, ppc, indemnizacion, notas };
}
