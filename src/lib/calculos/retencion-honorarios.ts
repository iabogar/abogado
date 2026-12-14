// Retención en la fuente por honorarios (art. 392 ET; Decreto 1625 de 2016, art. 1.2.4.3.1).
// La tarifa NO se fija automáticamente aquí: depende de si el beneficiario es persona natural
// declarante o no, y de si los pagos superan 3.300 UVT en el año. Las fuentes consultadas no
// coinciden en esta regla, por eso la tarifa es un dato que elige el usuario y debe
// confirmarse con un contador antes de usarla en un documento.

export const TARIFAS_HONORARIOS = {
  personaNatural10: 0.10,
  personaNatural11: 0.11,
  personaJuridica11: 0.11,
} as const;

export interface EntradaHonorarios {
  valorBruto: number;
  tarifa: number;
}

export interface ResultadoHonorarios {
  retencion: number;
  netoAPagar: number;
}

export function calcularRetencionHonorarios({ valorBruto, tarifa }: EntradaHonorarios): ResultadoHonorarios {
  if (valorBruto < 0) throw new Error("El valor del honorario no puede ser negativo.");
  if (tarifa < 0 || tarifa > 1) throw new Error("La tarifa debe estar entre 0 y 1.");
  const retencion = Math.round(valorBruto * tarifa);
  return { retencion, netoAPagar: valorBruto - retencion };
}
