// Utilidades comunes para las calculadoras jurídicas.
// Los cálculos usan fechas en UTC (YYYY-MM-DD) para evitar desfases por zona horaria.

export type ValorCampo = string | boolean | string[];
export type Valores = Record<string, ValorCampo>;

export function aNumero(valor: unknown): number {
  if (typeof valor === "number") return Number.isFinite(valor) ? valor : 0;
  const texto = String(valor ?? "").trim();
  if (!texto) return 0;
  let limpio = texto.replace(/\s/g, "").replace(/%/g, "").replace(/\$/g, "");
  if (limpio.includes(",")) {
    limpio = limpio.replace(/\./g, "").replace(",", ".");
  } else if (/^-?\d{1,3}(\.\d{3})+$/.test(limpio)) {
    limpio = limpio.replace(/\./g, "");
  }
  const n = Number(limpio);
  return Number.isFinite(n) ? n : 0;
}

export function aTexto(valor: unknown): string {
  return typeof valor === "string" ? valor.trim() : "";
}

export function aBooleano(valor: unknown): boolean {
  return valor === true || valor === "true" || valor === "1";
}

export function aLista(valor: unknown): string[] {
  if (Array.isArray(valor)) return valor.map((v) => String(v).trim()).filter(Boolean);
  if (typeof valor === "string") {
    return valor
      .split(/\r?\n|,/)
      .map((v) => v.trim())
      .filter(Boolean);
  }
  return [];
}

export function pesos(n: number): string {
  const valor = Number.isFinite(n) ? Math.round(n) : 0;
  return valor.toLocaleString("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  });
}

export function numeroConFormato(n: number, decimales = 2): string {
  if (!Number.isFinite(n)) return "0";
  return n.toLocaleString("es-CO", {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
  });
}

export function porcentaje(n: number, decimales = 2): string {
  if (!Number.isFinite(n)) return "0%";
  return `${numeroConFormato(n, decimales)}%`;
}

const MESES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

export function parseFecha(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const anio = Number(m[1]);
  const mes = Number(m[2]);
  const dia = Number(m[3]);
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  if (
    fecha.getUTCFullYear() !== anio ||
    fecha.getUTCMonth() !== mes - 1 ||
    fecha.getUTCDate() !== dia
  ) {
    return null;
  }
  return fecha;
}

export function isoFecha(fecha: Date): string {
  const y = fecha.getUTCFullYear();
  const m = String(fecha.getUTCMonth() + 1).padStart(2, "0");
  const d = String(fecha.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function hoyIso(): string {
  const d = new Date();
  return isoFecha(new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())));
}

export function sumarDias(iso: string, dias: number): string {
  const fecha = parseFecha(iso);
  if (!fecha) return "";
  fecha.setUTCDate(fecha.getUTCDate() + dias);
  return isoFecha(fecha);
}

export function ultimoDiaDelMes(anio: number, mes: number): number {
  return new Date(Date.UTC(anio, mes, 0)).getUTCDate();
}

export function sumarMeses(iso: string, meses: number): string {
  const fecha = parseFecha(iso);
  if (!fecha) return "";
  const anio = fecha.getUTCFullYear();
  const mes = fecha.getUTCMonth();
  const dia = fecha.getUTCDate();
  const destinoAnio = anio + Math.floor((mes + meses) / 12);
  const destinoMes = ((mes + meses) % 12 + 12) % 12;
  const diaAjustado = Math.min(dia, ultimoDiaDelMes(destinoAnio, destinoMes + 1));
  return isoFecha(new Date(Date.UTC(destinoAnio, destinoMes, diaAjustado)));
}

export function sumarAnios(iso: string, anios: number): string {
  return sumarMeses(iso, anios * 12);
}

export function diferenciaDias(desde: string, hasta: string): number {
  const a = parseFecha(desde);
  const b = parseFecha(hasta);
  if (!a || !b) return 0;
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}

export function diasPeriodo(desde: string, hasta: string): number {
  if (!parseFecha(desde) || !parseFecha(hasta) || hasta < desde) return 0;
  return diferenciaDias(desde, hasta) + 1;
}

export function fechaBonita(iso: string): string {
  const fecha = parseFecha(iso);
  if (!fecha) return iso || "—";
  return `${fecha.getUTCDate()} de ${MESES[fecha.getUTCMonth()]} de ${fecha.getUTCFullYear()}`;
}

export function fechaCortaBonita(iso: string): string {
  const fecha = parseFecha(iso);
  if (!fecha) return iso || "—";
  return `${String(fecha.getUTCDate()).padStart(2, "0")}/${String(fecha.getUTCMonth() + 1).padStart(2, "0")}/${fecha.getUTCFullYear()}`;
}

export function diaSemana(iso: string): string {
  const fecha = parseFecha(iso);
  if (!fecha) return "";
  return ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"][
    fecha.getUTCDay()
  ];
}

export function edadEnFecha(nacimiento: string, fecha: string): number {
  const n = parseFecha(nacimiento);
  const f = parseFecha(fecha);
  if (!n || !f) return 0;
  let edad = f.getUTCFullYear() - n.getUTCFullYear();
  const m = f.getUTCMonth() - n.getUTCMonth();
  if (m < 0 || (m === 0 && f.getUTCDate() < n.getUTCDate())) edad--;
  return Math.max(0, edad);
}

// Diferencia en meses con fracción (días / 30,4167), usada en cálculos actuariales.
export function mesesConFraccion(desde: string, hasta: string): number {
  return diferenciaDias(desde, hasta) / 30.4167;
}

// Días comerciales 30/360 (como en liquidaciones laborales y sanciones).
export function dias360(desde: string, hasta: string): number {
  const a = parseFecha(desde);
  const b = parseFecha(hasta);
  if (!a || !b || b < a) return 0;
  const d1 = Math.min(a.getUTCDate(), 30);
  const d2 = Math.min(b.getUTCDate(), 30);
  return (
    (b.getUTCFullYear() - a.getUTCFullYear()) * 360 +
    (b.getUTCMonth() - a.getUTCMonth()) * 30 +
    (d2 - d1)
  );
}

export function redondear(n: number): number {
  return Math.round(Number.isFinite(n) ? n : 0);
}

export function capitalizar(texto: string): string {
  if (!texto) return texto;
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function clip(texto: string, max = 80): string {
  const t = texto.trim();
  return t.length > max ? t.slice(0, max - 1).trimEnd() + "…" : t;
}
