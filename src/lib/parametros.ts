// Parámetros legales que usan las calculadoras.
// Cada valor tiene su fuente. Cuando cambie un valor, se actualiza solo aquí.

export interface Parametro {
  valor: number;
  nombre: string;
  fuente: string;
  advertencia?: string;
}

export const PARAMETROS = {
  salarioMinimoMensual2026: {
    valor: 1750905,
    nombre: "Salario mínimo legal mensual vigente 2026",
    fuente: "Decreto del salario mínimo 2026, mantenido por el Decreto transitorio 0159 de 2026",
    advertencia:
      "El Consejo de Estado suspendió provisionalmente el decreto que lo fijó. El decreto transitorio mantiene el valor, pero verifica si hay una decisión posterior.",
  },
  auxilioTransporteMensual2026: {
    valor: 249095,
    nombre: "Auxilio de transporte mensual 2026",
    fuente: "Decreto 1470 de 2025, artículo 1",
    advertencia:
      "Aplica a quienes ganan hasta dos salarios mínimos. Sujeto a la misma suspensión provisional del decreto del salario mínimo.",
  },
  uvt2026: {
    valor: 52374,
    nombre: "Unidad de Valor Tributario (UVT) 2026",
    fuente: "Resolución DIAN 000238 de 2025, artículo 1.2.1",
  },
} satisfies Record<string, Parametro>;

// Devuelve el valor de un parámetro, para usarlo en las fórmulas
export function valorDe(clave: keyof typeof PARAMETROS): number {
  return PARAMETROS[clave].valor;
}
