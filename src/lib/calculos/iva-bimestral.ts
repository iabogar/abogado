// IVA de un periodo: IVA generado en ventas menos IVA descontable en compras.
// Tarifas: 19% general (art. 468 ET), 5% (art. 468-1 ET) y 0% para bienes exentos.

export const TARIFAS_IVA = [
  { valor: 0.19, etiqueta: "19% — tarifa general (art. 468 ET)" },
  { valor: 0.05, etiqueta: "5% — bienes del art. 468-1 ET" },
  { valor: 0, etiqueta: "0% — bienes exentos" },
] as const;

export interface EntradaIVA {
  baseVentas: number;
  tarifa: number;
  ivaDescontable: number;
}

export interface ResultadoIVA {
  ivaGenerado: number;
  ivaDescontable: number;
  saldoPagar: number;
  saldoFavor: number;
}

export function calcularIVA({ baseVentas, tarifa, ivaDescontable }: EntradaIVA): ResultadoIVA {
  const ivaGenerado = Math.round(baseVentas * tarifa);
  const diferencia = ivaGenerado - ivaDescontable;
  return {
    ivaGenerado,
    ivaDescontable,
    saldoPagar: diferencia > 0 ? diferencia : 0,
    saldoFavor: diferencia < 0 ? -diferencia : 0,
  };
}
