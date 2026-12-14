import { valorDe } from "@/lib/parametros";

export interface EntradaAuxilio {
  salarioMensual: number;
  diasTrabajados: number;
}

export interface ResultadoAuxilio {
  tieneDerecho: boolean;
  auxilio: number;
  limiteSalario: number;
  motivo: string;
}

// Auxilio de transporte proporcional a los días trabajados (base de 30 días).
// Aplica solo a quienes ganan hasta dos salarios mínimos mensuales vigentes.
export function calcularAuxilioTransporte({ salarioMensual, diasTrabajados }: EntradaAuxilio): ResultadoAuxilio {
  const limiteSalario = 2 * valorDe("salarioMinimoMensual2026");
  const auxilioMes = valorDe("auxilioTransporteMensual2026");
  const dias = Math.min(30, Math.max(0, Math.floor(diasTrabajados)));

  if (salarioMensual > limiteSalario) {
    return {
      tieneDerecho: false,
      auxilio: 0,
      limiteSalario,
      motivo: "El salario supera dos salarios mínimos mensuales, así que no hay auxilio de transporte.",
    };
  }

  return {
    tieneDerecho: true,
    auxilio: Math.round((auxilioMes / 30) * dias),
    limiteSalario,
    motivo: `Tiene derecho: el salario no supera ${limiteSalario.toLocaleString("es-CO")} (dos salarios mínimos).`,
  };
}
