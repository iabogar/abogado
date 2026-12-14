// Intereses moratorios civiles: interés legal del 6% anual (art. 1617 del Código Civil).
// Interés simple: no se liquidan intereses sobre intereses (art. 1617, regla 3.ª).
// Base de conteo: días calendario / 365.

export const TASA_LEGAL_CIVIL_ANUAL = 0.06;

export interface EntradaMoratorios {
  capital: number;
  fechaVencimiento: string; // "YYYY-MM-DD"
  fechaCorte: string; // "YYYY-MM-DD"
}

export interface ResultadoMoratorios {
  dias: number;
  tasaAnual: number;
  interes: number;
  total: number;
}

function aFechaUTC(texto: string): number {
  const [anio, mes, dia] = texto.split("-").map(Number);
  return Date.UTC(anio, mes - 1, dia);
}

// Los intereses se causan desde el día siguiente al vencimiento hasta la fecha de corte.
export function diasDeMora(fechaVencimiento: string, fechaCorte: string): number {
  const diferencia = aFechaUTC(fechaCorte) - aFechaUTC(fechaVencimiento);
  return Math.max(0, Math.round(diferencia / 86400000));
}

export function calcularInteresesMoratorios({ capital, fechaVencimiento, fechaCorte }: EntradaMoratorios): ResultadoMoratorios {
  const dias = diasDeMora(fechaVencimiento, fechaCorte);
  const interes = Math.round(capital * TASA_LEGAL_CIVIL_ANUAL * (dias / 365));
  return {
    dias,
    tasaAnual: TASA_LEGAL_CIVIL_ANUAL,
    interes,
    total: capital + interes,
  };
}
