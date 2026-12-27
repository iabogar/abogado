import { isoFecha, parseFecha, sumarDias } from "./util";

// Calendario judicial colombiano para términos en días hábiles:
// - excluye sábados y domingos;
// - excluye festivos nacionales (Ley 51 de 1983 y festivos religiosos);
// - excluye la vacancia judicial del 20 de diciembre al 10 de enero, ambos inclusive
//   (Decreto 1660 de 1978, art. 107);
// - excluye lunes, martes y miércoles santos (Ley 270 de 1996, art. 146);
// - excluye el Día de la Rama Judicial (17 de diciembre, Decreto 2766 de 1980);
// - aplica las suspensiones nacionales de términos conocidas.

export interface Festivo {
  fecha: string;
  nombre: string;
}

const MESES_CORTOS = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];

function pascua(anio: number): string {
  const a = anio % 19;
  const b = Math.floor(anio / 100);
  const c = anio % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31);
  const dia = ((h + l - 7 * m + 114) % 31) + 1;
  return isoFecha(new Date(Date.UTC(anio, mes - 1, dia)));
}

function siguienteLunes(iso: string): string {
  const fecha = parseFecha(iso);
  if (!fecha) return iso;
  const dia = fecha.getUTCDay();
  if (dia === 1) return iso;
  const suma = dia === 0 ? 1 : 8 - dia;
  return sumarDias(iso, suma);
}

function festivoFijo(anio: number, mes: number, dia: number, nombre: string): Festivo {
  return { fecha: isoFecha(new Date(Date.UTC(anio, mes - 1, dia))), nombre };
}

function festivoEmiliani(anio: number, mes: number, dia: number, nombre: string): Festivo {
  const base = isoFecha(new Date(Date.UTC(anio, mes - 1, dia)));
  return { fecha: siguienteLunes(base), nombre };
}

export function festivosDeAnio(anio: number): Festivo[] {
  const p = pascua(anio);
  const festivos: Festivo[] = [
    festivoFijo(anio, 1, 1, "Año Nuevo"),
    festivoEmiliani(anio, 1, 6, "Reyes Magos"),
    festivoEmiliani(anio, 3, 19, "Día de San José"),
    { fecha: sumarDias(p, -3), nombre: "Jueves Santo" },
    { fecha: sumarDias(p, -2), nombre: "Viernes Santo" },
    festivoFijo(anio, 5, 1, "Día del Trabajo"),
    { fecha: sumarDias(p, 43), nombre: "Ascensión del Señor" },
    { fecha: sumarDias(p, 64), nombre: "Corpus Christi" },
    { fecha: sumarDias(p, 71), nombre: "Sagrado Corazón de Jesús" },
    festivoEmiliani(anio, 6, 29, "San Pedro y San Pablo"),
    festivoFijo(anio, 7, 20, "Día de la Independencia"),
    festivoFijo(anio, 8, 7, "Batalla de Boyacá"),
    festivoEmiliani(anio, 8, 15, "Asunción de la Virgen"),
    festivoEmiliani(anio, 10, 12, "Día de la Raza"),
    festivoEmiliani(anio, 11, 1, "Día de Todos los Santos"),
    festivoEmiliani(anio, 11, 11, "Independencia de Cartagena"),
    festivoFijo(anio, 12, 8, "Inmaculada Concepción"),
    festivoFijo(anio, 12, 25, "Navidad"),
  ];
  return festivos.sort((a, b) => (a.fecha < b.fecha ? -1 : 1));
}

export function semanaSanta(anio: number): { noAtiende: [string, string]; festivos: [string, string] } {
  const p = pascua(anio);
  return {
    noAtiende: [sumarDias(p, -6), sumarDias(p, -4)],
    festivos: [sumarDias(p, -3), sumarDias(p, -2)],
  };
}

export const SUSPENSIONES_NACIONALES: { desde: string; hasta: string; motivo: string }[] = [
  {
    desde: "2020-03-16",
    hasta: "2020-07-01",
    motivo: "Suspensión nacional por emergencia sanitaria COVID-19 (Acuerdos CSJ)",
  },
  {
    desde: "2026-11-13",
    hasta: "2026-11-17",
    motivo: "Suspensión nacional por la falla de Microsoft 365 (Acuerdo CSJ PCSJA26-12615)",
  },
];

export function suspensionNacional(iso: string): string | null {
  const s = SUSPENSIONES_NACIONALES.find((x) => iso >= x.desde && iso <= x.hasta);
  return s ? s.motivo : null;
}

export function esFinDeSemana(iso: string): boolean {
  const f = parseFecha(iso);
  if (!f) return false;
  return f.getUTCDay() === 0 || f.getUTCDay() === 6;
}

export function esFestivoNacional(iso: string): boolean {
  const f = parseFecha(iso);
  if (!f) return false;
  const anio = f.getUTCFullYear();
  return festivosDeAnio(anio).some((x) => x.fecha === iso);
}

export function esVacanciaJudicial(iso: string): boolean {
  const f = parseFecha(iso);
  if (!f) return false;
  const mes = f.getUTCMonth() + 1;
  const dia = f.getUTCDate();
  if (mes === 12 && dia >= 20) return true;
  if (mes === 1 && dia <= 10) return true;
  return false;
}

export function esSemanaSantaInhabil(iso: string): boolean {
  const f = parseFecha(iso);
  if (!f) return false;
  const { noAtiende } = semanaSanta(f.getUTCFullYear());
  return iso >= noAtiende[0] && iso <= noAtiende[1];
}

export function esDiaRamaJudicial(iso: string): boolean {
  const f = parseFecha(iso);
  if (!f) return false;
  return f.getUTCMonth() + 1 === 12 && f.getUTCDate() === 17;
}

export function esInhabilJudicial(iso: string): boolean {
  return (
    esFinDeSemana(iso) ||
    esFestivoNacional(iso) ||
    esVacanciaJudicial(iso) ||
    esSemanaSantaInhabil(iso) ||
    esDiaRamaJudicial(iso) ||
    suspensionNacional(iso) !== null
  );
}

export function categoriaInhabil(iso: string): string | null {
  if (esVacanciaJudicial(iso)) return "vacancia";
  if (esFestivoNacional(iso)) return "festivo";
  if (esSemanaSantaInhabil(iso)) return "semana santa";
  if (esDiaRamaJudicial(iso)) return "día de la Rama Judicial";
  if (suspensionNacional(iso)) return "suspensión";
  if (esFinDeSemana(iso)) return "fin de semana";
  return null;
}

export function siguienteDiaHabil(iso: string): string {
  let actual = iso;
  let guardia = 0;
  while (esInhabilJudicial(actual) && guardia < 400) {
    actual = sumarDias(actual, 1);
    guardia++;
  }
  return actual;
}

export interface DetalleDiasHabiles {
  fecha: string;
  saltados: number;
  finDeSemana: number;
  festivos: number;
  vacancia: number;
  otros: number;
}

export function sumarDiasHabilesDetalle(
  desde: string,
  dias: number,
  direccion: "adelante" | "atras" = "adelante"
): DetalleDiasHabiles {
  const paso = direccion === "adelante" ? 1 : -1;
  const objetivo = Math.abs(Math.trunc(dias));
  const detalle: DetalleDiasHabiles = {
    fecha: desde,
    saltados: 0,
    finDeSemana: 0,
    festivos: 0,
    vacancia: 0,
    otros: 0,
  };
  if (!parseFecha(desde) || objetivo === 0) return detalle;
  let cursor = desde;
  let contados = 0;
  let guardia = 0;
  while (contados < objetivo && guardia < 5000) {
    cursor = sumarDias(cursor, paso);
    guardia++;
    const categoria = categoriaInhabil(cursor);
    if (categoria) {
      detalle.saltados++;
      if (categoria === "fin de semana") detalle.finDeSemana++;
      else if (categoria === "vacancia") detalle.vacancia++;
      else if (categoria === "festivo" || categoria === "semana santa" || categoria === "día de la Rama Judicial") detalle.festivos++;
      else detalle.otros++;
    } else {
      contados++;
    }
  }
  detalle.fecha = cursor;
  return detalle;
}

export function nombreFestivo(iso: string): string | null {
  const f = parseFecha(iso);
  if (!f) return null;
  const festivo = festivosDeAnio(f.getUTCFullYear()).find((x) => x.fecha === iso);
  return festivo ? festivo.nombre : null;
}

export function etiquetaCorta(iso: string): string {
  const f = parseFecha(iso);
  if (!f) return iso;
  return `${f.getUTCDate()} ${MESES_CORTOS[f.getUTCMonth()]} ${f.getUTCFullYear()}`;
}
