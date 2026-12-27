// Valores y tablas de referencia usados por las herramientas.

export interface ValorAnual {
  anio: number;
  smlmv: number;
  auxilioTransporte: number;
  uvt?: number;
}

export const VALORES_ANUALES: ValorAnual[] = [
  { anio: 2010, smlmv: 515000, auxilioTransporte: 61000 },
  { anio: 2011, smlmv: 535600, auxilioTransporte: 63600 },
  { anio: 2012, smlmv: 566700, auxilioTransporte: 67800 },
  { anio: 2013, smlmv: 589500, auxilioTransporte: 70500 },
  { anio: 2014, smlmv: 616000, auxilioTransporte: 74000 },
  { anio: 2015, smlmv: 644350, auxilioTransporte: 74900 },
  { anio: 2016, smlmv: 689455, auxilioTransporte: 83140 },
  { anio: 2017, smlmv: 737717, auxilioTransporte: 83140 },
  { anio: 2018, smlmv: 781242, auxilioTransporte: 88211, uvt: 33034 },
  { anio: 2019, smlmv: 828116, auxilioTransporte: 97032, uvt: 34270 },
  { anio: 2020, smlmv: 877803, auxilioTransporte: 102854, uvt: 35607 },
  { anio: 2021, smlmv: 908526, auxilioTransporte: 106454, uvt: 36308 },
  { anio: 2022, smlmv: 1000000, auxilioTransporte: 117172, uvt: 38004 },
  { anio: 2023, smlmv: 1160000, auxilioTransporte: 140606, uvt: 42412 },
  { anio: 2024, smlmv: 1300000, auxilioTransporte: 162000, uvt: 47065 },
  { anio: 2025, smlmv: 1423500, auxilioTransporte: 200000, uvt: 49799 },
  { anio: 2026, smlmv: 1750905, auxilioTransporte: 249095, uvt: 52374 },
];

export const ANIO_ACTUAL = 2026;

export function valorAnual(anio: number): ValorAnual & { publicado: boolean } {
  const encontrado = VALORES_ANUALES.find((x) => x.anio === anio);
  if (encontrado) return { ...encontrado, publicado: true };
  const ultimo = VALORES_ANUALES[VALORES_ANUALES.length - 1];
  return { ...ultimo, anio, publicado: false };
}

export function smlmvDe(anio = ANIO_ACTUAL): number {
  return valorAnual(anio).smlmv;
}

export function auxilioDe(anio = ANIO_ACTUAL): number {
  return valorAnual(anio).auxilioTransporte;
}

export function uvtDe(anio = ANIO_ACTUAL): number {
  const v = valorAnual(anio);
  return v.uvt ?? v.uvt ?? 52374;
}

export const UVT_2026 = 52374;
export const SMLMV_2026 = 1750905;
export const AUXILIO_TRANSPORTE_2026 = 249095;

// Interés técnico puro mensual del 6 % efectivo anual usado en lucro cesante.
export function tasaInteresPuroMensual(): number {
  return Math.pow(1.06, 1 / 12) - 1;
}

// Tabla de vida probable restante (años) RV08 - Resolución 1555 de 2010,
// indexada desde los 15 años, tal como se usa en la liquidación actuarial.
// Se conserva el comportamiento de la tabla oficial: edades inferiores a 15
// toman el primer valor y superiores a 114 el último.
const VIDA_PROBABLE_HOMBRE = [
  64.8, 63.9, 62.9, 61.9, 60.9, 60, 59, 58, 57.1, 56.1, 55.1, 54.2, 53.2, 52.3, 51.3,
  50.3, 49.4, 48.4, 47.5, 46.5, 45.6, 44.6, 43.7, 42.7, 41.8, 40.8, 39.9, 39, 38, 37.1,
  36.2, 35.3, 34.4, 33.4, 32.5, 31.6, 30.7, 29.9, 29, 28.1, 27.2, 26.4, 25.5, 24.6, 23.8,
  23, 22.1, 21.3, 20.5, 19.7, 19, 18.2, 17.4, 16.7, 16, 15.3, 14.6, 14, 13.3, 12.7, 12.1,
  11.5, 10.9, 10.4, 9.8, 9.3, 8.8, 8.3, 7.8, 7.4, 7, 6.6, 6.2, 5.8, 5.4, 5.1, 4.8, 4.5,
  4.2, 3.9, 3.6, 3.3, 3.1, 2.9, 2.6, 2.4, 2.2, 2.1, 1.9, 1.7, 1.6, 1.4, 1.3, 1.1, 0.9,
  0.5,
];

const VIDA_PROBABLE_MUJER = [
  70, 69.1, 68.1, 67.1, 66.1, 65.1, 64.2, 63.2, 62.2, 61.2, 60.2, 59.3, 58.3, 57.3, 56.3,
  55.4, 54.4, 53.4, 52.4, 51.5, 50.5, 49.5, 48.6, 47.6, 46.6, 45.7, 44.7, 43.7, 42.8, 41.8,
  40.9, 39.9, 39, 38, 37.1, 36.2, 35.2, 34.3, 33.4, 32.5, 31.6, 30.6, 29.7, 28.8, 27.9, 27,
  26.2, 25.3, 24.4, 23.5, 22.7, 21.8, 21, 20.2, 19.4, 18.6, 17.8, 17, 16.2, 15.5, 14.7,
  14, 13.3, 12.6, 11.9, 11.3, 10.6, 10, 9.4, 8.9, 8.3, 7.8, 7.3, 6.8, 6.3, 5.8, 5.4, 5,
  4.6, 4.2, 3.9, 3.5, 3.2, 3, 2.7, 2.5, 2.3, 2.1, 1.9, 1.7, 1.6, 1.4, 1.3, 1.1, 0.9, 0.5,
];

export function vidaProbableRestante(edad: number, sexo: "M" | "F"): number {
  const tabla = sexo === "M" ? VIDA_PROBABLE_HOMBRE : VIDA_PROBABLE_MUJER;
  const indice = Math.round(edad) - 15;
  if (indice < 0) return tabla[0];
  if (indice >= tabla.length) return tabla[tabla.length - 1];
  return tabla[indice];
}

export const MESES_ANIO = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

export const OPCIONES_MES = MESES_ANIO.map((nombre, i) => ({
  valor: String(i + 1),
  texto: nombre,
}));

export const OPCIONES_ANIO_IPC = Array.from({ length: 2026 - 2000 + 1 }, (_, i) => {
  const anio = 2026 - i;
  return { valor: String(anio), texto: String(anio) };
});

// Años de corte para la tabla de privación injusta (salario mínimo del año
// de la sentencia). Se ofrecen los años recientes con valor publicado.
export const OPCIONES_ANIO_SENTENCIA = Array.from({ length: 2026 - 2010 + 1 }, (_, i) => {
  const anio = 2026 - i;
  return { valor: String(anio), texto: String(anio) };
});
