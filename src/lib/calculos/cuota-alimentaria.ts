// Cuota alimentaria a favor de menores — Ley 1098 de 2006 (Código de Infancia y Adolescencia).
// No existe una fórmula legal fija: el juez o las partes fijan el monto según necesidades y capacidad
// económica (art. 24 y 129). Esta calculadora NO elige un porcentaje: el usuario lo ingresa.
// - Si el obligado no tiene ingresos probados, se presume que devenga al menos un SMMLV (art. 129).
// - La cuota se reajusta cada año a partir del 1 de enero según el IPC (art. 129), salvo otra fórmula pactada.
import { valorDe } from "@/lib/parametros";

export interface EntradaCuota {
  /** Ingreso mensual del obligado, en COP. Si es 0 o no se conoce, se usa la presunción de SMMLV. */
  ingresoMensual: number;
  /** Porcentaje de ingresos fijado o pactado (decimal, p. ej. 0.40). */
  porcentaje: number;
  /** IPC anual para proyectar el reajuste (decimal, p. ej. 0.05). Opcional. */
  ipcAnual?: number;
}

export interface ResultadoCuota {
  baseCalculo: number;
  usaPresuncionSMMLV: boolean;
  cuotaMensual: number;
  cuotaAnualSiguiente: number | null;
  errores: string[];
  notas: string[];
}

export function calcularCuotaAlimentaria(e: EntradaCuota): ResultadoCuota {
  const errores: string[] = [];
  const notas: string[] = [];

  if (e.porcentaje <= 0 || e.porcentaje > 1) {
    errores.push("El porcentaje debe estar entre 0% y 100%.");
  }
  if (e.ingresoMensual < 0) errores.push("El ingreso no puede ser negativo.");
  if (errores.length > 0) {
    return { baseCalculo: 0, usaPresuncionSMMLV: false, cuotaMensual: 0, cuotaAnualSiguiente: null, errores, notas };
  }

  const smmlv = valorDe("salarioMinimoMensual2026");
  const usaPresuncionSMMLV = e.ingresoMensual <= 0;
  const baseCalculo = usaPresuncionSMMLV ? smmlv : e.ingresoMensual;

  if (usaPresuncionSMMLV) {
    notas.push("Sin ingresos probados: se aplica la presunción de un salario mínimo mensual (art. 129).");
  }
  notas.push("El porcentaje es una referencia: el monto final depende de la decisión del juez o del acuerdo.");

  const cuotaMensual = Math.round(baseCalculo * e.porcentaje);
  const cuotaAnualSiguiente = e.ipcAnual !== undefined
    ? Math.round(cuotaMensual * (1 + e.ipcAnual))
    : null;

  if (cuotaAnualSiguiente !== null) {
    notas.push("Cuota proyectada para el siguiente año con el IPC ingresado; el reajuste real lo fija la providencia o el acuerdo.");
  }

  return { baseCalculo, usaPresuncionSMMLV, cuotaMensual, cuotaAnualSiguiente, errores, notas };
}
