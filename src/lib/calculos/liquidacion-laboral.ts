import { valorDe } from "@/lib/parametros";

// Liquidación laboral final por periodos de salario.
// Días comerciales: mes de 30 días, año de 360 (día 31 cuenta como 30).
// Auxilio de transporte: se paga solo si el salario del periodo no supera 2 SMLMV,
// y se incorpora a la base de cesantías y prima (Ley 1 de 1963, art. 7).

export interface PeriodoSalario {
  desde: string; // "YYYY-MM-DD"
  hasta: string; // "YYYY-MM-DD"
  salario: number; // salario mensual del periodo
}

export interface EntradaLiquidacion {
  fechaInicio: string;
  fechaFin: string;
  periodos: PeriodoSalario[];
}

export interface LineaPeriodo {
  desde: string;
  hasta: string;
  salario: number;
  dias: number;
  auxilioMensual: number;
  aplicaAuxilio: boolean;
  auxilioPagado: number;
}

export interface ResultadoLiquidacion {
  errores: string[];
  diasTrabajados: number;
  lineas: LineaPeriodo[];
  auxilioTransporte: number;
  cesantias: number;
  interesesCesantias: number;
  prima: number;
  vacaciones: number;
  total: number;
  notas: string[];
}

function partes(texto: string) {
  const [anio, mes, dia] = texto.split("-").map(Number);
  return { anio, mes, dia };
}

// Días comerciales entre dos fechas, sin contar el último día (diferencia 30/360).
export function dias360(desde: string, hasta: string): number {
  const a = partes(desde);
  const b = partes(hasta);
  const d1 = a.dia === 31 ? 30 : a.dia;
  const d2 = b.dia === 31 ? 30 : b.dia;
  return (b.anio - a.anio) * 360 + (b.mes - a.mes) * 30 + (d2 - d1);
}

// Días trabajados incluyendo el primero y el último día.
export function diasPeriodo(desde: string, hasta: string): number {
  return dias360(desde, hasta) + 1;
}

function siguienteDia(texto: string): string {
  const { anio, mes, dia } = partes(texto);
  const f = new Date(Date.UTC(anio, mes - 1, dia + 1));
  return `${f.getUTCFullYear()}-${String(f.getUTCMonth() + 1).padStart(2, "0")}-${String(f.getUTCDate()).padStart(2, "0")}`;
}

export function calcularLiquidacion(entrada: EntradaLiquidacion): ResultadoLiquidacion {
  const errores: string[] = [];
  const notas: string[] = [];
  const periodos = [...entrada.periodos].sort((x, y) => (x.desde < y.desde ? -1 : 1));
  const limiteAuxilio = 2 * valorDe("salarioMinimoMensual2026");
  const auxilioMes = valorDe("auxilioTransporteMensual2026");

  if (!periodos.length) errores.push("Agregue al menos un periodo de salario.");
  if (periodos.length) {
    if (periodos[0].desde !== entrada.fechaInicio) errores.push("El primer periodo debe empezar en la fecha de inicio del contrato.");
    if (periodos[periodos.length - 1].hasta !== entrada.fechaFin) errores.push("El último periodo debe terminar en la fecha de fin del contrato.");
    for (let i = 0; i < periodos.length; i++) {
      const p = periodos[i];
      if (p.hasta < p.desde) errores.push(`El periodo ${p.desde} a ${p.hasta} tiene la fecha final antes de la inicial.`);
      if (p.salario <= 0) errores.push(`El periodo ${p.desde} a ${p.hasta} necesita un salario mayor a cero.`);
      if (i > 0 && p.desde !== siguienteDia(periodos[i - 1].hasta)) errores.push(`Hay un hueco o cruce entre el periodo que termina el ${periodos[i - 1].hasta} y el que empieza el ${p.desde}.`);
    }
  }
  if (errores.length) {
    return { errores, diasTrabajados: 0, lineas: [], auxilioTransporte: 0, cesantias: 0, interesesCesantias: 0, prima: 0, vacaciones: 0, total: 0, notas };
  }

  const lineas: LineaPeriodo[] = periodos.map((p) => {
    const dias = diasPeriodo(p.desde, p.hasta);
    const aplicaAuxilio = p.salario <= limiteAuxilio;
    const auxilioMensual = aplicaAuxilio ? auxilioMes : 0;
    return {
      desde: p.desde,
      hasta: p.hasta,
      salario: p.salario,
      dias,
      auxilioMensual,
      aplicaAuxilio,
      auxilioPagado: Math.round((auxilioMensual / 30) * dias),
    };
  });

  const diasTrabajados = lineas.reduce((s, l) => s + l.dias, 0);
  const auxilioTransporte = lineas.reduce((s, l) => s + l.auxilioPagado, 0);
  // Base de cesantías y prima: salario más auxilio, ponderado por días (promedio del periodo).
  const sumaBase = lineas.reduce((s, l) => s + (l.salario + l.auxilioMensual) * l.dias, 0);
  const sumaSalario = lineas.reduce((s, l) => s + l.salario * l.dias, 0);

  const cesantias = Math.round(sumaBase / 360);
  // Intereses solo sobre las cesantías del año de terminación, proporcionales a los días de ese año.
  // Los intereses de años anteriores se pagan al cierre de cada año (Ley 52 de 1975, Decreto 116 de 1976).
  const anioFinal = entrada.fechaFin.slice(0, 4);
  const inicioAnio = `${anioFinal}-01-01`;
  const sumaBaseAnio = lineas.reduce((s, l) => {
    if (l.hasta < inicioAnio) return s;
    const desdeAnio = l.desde > inicioAnio ? l.desde : inicioAnio;
    return s + (l.salario + l.auxilioMensual) * diasPeriodo(desdeAnio, l.hasta);
  }, 0);
  const cesantiasAnio = sumaBaseAnio / 360;
  const diasAnio = diasPeriodo(inicioAnio, entrada.fechaFin);
  const interesesCesantias = Math.round((cesantiasAnio * 0.12 * diasAnio) / 360);
  const prima = Math.round(sumaBase / 360);
  // Vacaciones: 15 días hábiles por año de servicio, sobre salario ordinario (sin auxilio).
  const vacaciones = Math.round(sumaSalario / 720);

  notas.push("Vacaciones: 15 días de salario por año, sin auxilio de transporte. En la compensación se cuentan 15 días hábiles, que equivalen a más días calendario; el valor a pagar no cambia.");
  notas.push("Intereses de cesantías: 12% anual sobre las cesantías del año de terminación, proporcional a los días de ese año. No incluye intereses de años anteriores, que deben estar pagados; si no se pagaron, deben liquidarse aparte.");
  notas.push("Solo usa los valores del año 2026 del archivo de parámetros; para contratos de otros años hay que cargar sus parámetros.");

  return {
    errores,
    diasTrabajados,
    lineas,
    auxilioTransporte,
    cesantias,
    interesesCesantias,
    prima,
    vacaciones,
    total: auxilioTransporte + cesantias + interesesCesantias + prima + vacaciones,
    notas,
  };
}
