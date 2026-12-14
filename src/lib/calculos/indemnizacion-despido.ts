import { diasPeriodo } from "@/lib/calculos/liquidacion-laboral";
import { valorDe } from "@/lib/parametros";

// Indemnización por terminación sin justa causa (art. 64 CST, modificado por el art. 28 de la Ley 789 de 2002).
// La Ley 2466 de 2025 no modificó este artículo.
// Base: salario mensual sin auxilio de transporte. Días comerciales (mes de 30, año de 360).

export interface EntradaDespido {
  tipo: "indefinido" | "fijo";
  salarioMensual: number;
  fechaInicio: string;
  fechaTerminacion: string;
  fechaVencimiento?: string; // solo para contrato a término fijo
}

export interface ResultadoDespido {
  errores: string[];
  diasTrabajados: number;
  diasIndemnizacion: number;
  valorDia: number;
  indemnizacion: number;
  notas: string[];
}

function siguienteDia(texto: string): string {
  const [anio, mes, dia] = texto.split("-").map(Number);
  const f = new Date(Date.UTC(anio, mes - 1, dia + 1));
  return `${f.getUTCFullYear()}-${String(f.getUTCMonth() + 1).padStart(2, "0")}-${String(f.getUTCDate()).padStart(2, "0")}`;
}

export function calcularIndemnizacionDespido(entrada: EntradaDespido): ResultadoDespido {
  const errores: string[] = [];
  const notas: string[] = [];
  const limiteAltoSalario = 10 * valorDe("salarioMinimoMensual2026");

  if (entrada.salarioMensual <= 0) errores.push("Ingrese un salario mensual mayor a cero.");
  if (entrada.fechaTerminacion < entrada.fechaInicio) errores.push("La fecha de terminación no puede ser anterior a la de inicio.");
  if (entrada.tipo === "fijo" && (!entrada.fechaVencimiento || entrada.fechaVencimiento < entrada.fechaTerminacion)) {
    errores.push("En contrato a término fijo, ingrese una fecha de vencimiento igual o posterior a la terminación.");
  }
  if (errores.length) {
    return { errores, diasTrabajados: 0, diasIndemnizacion: 0, valorDia: 0, indemnizacion: 0, notas };
  }

  const valorDia = entrada.salarioMensual / 30;
  const diasTrabajados = diasPeriodo(entrada.fechaInicio, entrada.fechaTerminacion);
  const anos = Math.floor(diasTrabajados / 360);
  const fraccion = (diasTrabajados % 360) / 360;

  let diasIndemnizacion = 0;

  if (entrada.tipo === "indefinido") {
    if (entrada.salarioMensual < limiteAltoSalario) {
      // Menos de 10 SMLMV: 30 días el primer año, 20 por cada año adicional y proporcional.
      diasIndemnizacion = anos === 0 ? 30 : 30 + 20 * (anos - 1) + 20 * fraccion;
    } else {
      // 10 SMLMV o más: 20 días el primer año, 15 por cada año adicional y proporcional.
      diasIndemnizacion = anos === 0 ? 20 : 20 + 15 * (anos - 1) + 15 * fraccion;
      notas.push("Salario de 10 SMLMV o más: el tramo de 20 y 15 días y la proporción de fracción de año deben confirmarse con el texto vigente del art. 64 antes de usarlo en un documento.");
    }
  } else {
    // Contrato a término fijo: salarios por el tiempo que faltaba para el vencimiento, mínimo 15 días.
    const faltan = entrada.fechaVencimiento! > entrada.fechaTerminacion
      ? diasPeriodo(siguienteDia(entrada.fechaTerminacion), entrada.fechaVencimiento!)
      : 0;
    diasIndemnizacion = Math.max(15, faltan);
    notas.push("Contrato a término fijo: se cobra el tiempo que faltaba para el vencimiento, con mínimo de 15 días. La otra alternativa del texto legal para este caso debe confirmarse antes de usarlo.");
  }

  notas.push("La indemnización se calcula sobre el salario, sin auxilio de transporte.");
  notas.push("No incluye la liquidación final de prestaciones; esa se calcula en la liquidación laboral final.");

  return {
    errores,
    diasTrabajados,
    diasIndemnizacion: Math.round(diasIndemnizacion * 100) / 100,
    valorDia,
    indemnizacion: Math.round(valorDia * diasIndemnizacion),
    notas,
  };
}
