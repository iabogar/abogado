// Indemnización moratoria — artículo 65 del CST (modificado por el art. 29 de la Ley 789 de 2002).
// Regla: un día de salario por cada día de retardo, durante los primeros 24 meses después de
// la terminación del contrato. A partir del mes 25 se causan intereses moratorios sobre el saldo.
// Para trabajadores que ganan hasta 1 SMMLV, el límite de 24 meses NO se aplica (pendiente de
// verificación: el texto vigente se fijó por jurisprudencia; la calculadora lo marca como nota).
// La indemnización puede no proceder si el empleador demuestra buena fe: el juez decide, no la calculadora.
import { valorDe } from "@/lib/parametros";

export interface EntradaMoratoria {
  salarioMensual: number;
  fechaTerminacion: string;
  /** Fecha en que se pagó el saldo, o fecha de corte si sigue sin pagarse (YYYY-MM-DD). */
  fechaPagoOCorte: string;
  /** Saldo de salarios y prestaciones adeudados al terminar (para calcular intereses del mes 25 en adelante). */
  saldoAdeudado?: number;
  /** Tasa anual de interés moratorio (decimal, p. ej. 0.30), certificada por la Superfinanciera. Opcional. */
  tasaInteresAnual?: number;
}

export interface ResultadoMoratoria {
  diasMora: number;
  diasConSalario: number;
  diasConIntereses: number;
  valorDia: number;
  indemnizacionDias: number;
  interesesMoratorios: number;
  total: number;
  aplicaTope24Meses: boolean;
  errores: string[];
  notas: string[];
}

function aFecha(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function aIso(f: Date): string {
  return f.toISOString().slice(0, 10);
}

function diasEntre(desde: string, hasta: string): number {
  return Math.round((aFecha(hasta).getTime() - aFecha(desde).getTime()) / 86400000);
}

function sumarMeses(iso: string, meses: number): string {
  const f = aFecha(iso);
  f.setUTCMonth(f.getUTCMonth() + meses);
  return aIso(f);
}

export function calcularMoratoriaArt65(e: EntradaMoratoria): ResultadoMoratoria {
  const errores: string[] = [];
  const notas: string[] = [];

  if (!e.fechaTerminacion || !e.fechaPagoOCorte) {
    errores.push("Faltan la fecha de terminación o la fecha de pago/corte.");
  }
  if (e.salarioMensual <= 0) errores.push("El salario debe ser mayor a cero.");
  if (errores.length > 0) {
    return { diasMora: 0, diasConSalario: 0, diasConIntereses: 0, valorDia: 0, indemnizacionDias: 0, interesesMoratorios: 0, total: 0, aplicaTope24Meses: false, errores, notas };
  }

  const diasMora = Math.max(0, diasEntre(e.fechaTerminacion, e.fechaPagoOCorte));
  const smmlv = valorDe("salarioMinimoMensual2026");
  const aplicaTope24Meses = e.salarioMensual > smmlv;

  if (!aplicaTope24Meses) {
    notas.push("Salario de hasta 1 SMMLV: el límite de 24 meses no se aplica. Verifica el texto vigente con tu asesor.");
  }

  const fechaLimite = sumarMeses(e.fechaTerminacion, 24);
  const diasHastaLimite = aplicaTope24Meses ? Math.max(0, diasEntre(e.fechaTerminacion, fechaLimite)) : diasMora;
  const diasConSalario = Math.min(diasMora, diasHastaLimite);

  const valorDia = e.salarioMensual / 30;
  const indemnizacionDias = Math.round(valorDia * diasConSalario);

  let diasConIntereses = 0;
  let interesesMoratorios = 0;
  if (aplicaTope24Meses && diasMora > diasHastaLimite) {
    diasConIntereses = diasMora - diasHastaLimite;
    if (e.tasaInteresAnual === undefined || e.saldoAdeudado === undefined) {
      notas.push("Pasaron 24 meses: faltan los intereses del mes 25. Ingresa el saldo y la tasa certificada para calcularlos.");
    } else {
      interesesMoratorios = Math.round(e.saldoAdeudado * e.tasaInteresAnual * diasConIntereses / 365);
    }
  }

  notas.push("Base: último salario mensual sin auxilio de transporte, dividido entre 30.");
  notas.push("El juez puede exonerar si el empleador demuestra buena fe; esta calculadora calcula el máximo.");

  return {
    diasMora,
    diasConSalario,
    diasConIntereses,
    valorDia: Math.round(valorDia),
    indemnizacionDias,
    interesesMoratorios,
    total: indemnizacionDias + interesesMoratorios,
    aplicaTope24Meses,
    errores,
    notas,
  };
}
