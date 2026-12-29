// =====================================================================
// AGENDA JURÍDICA · utilidades compartidas cliente/servidor
// Fechas guardadas como hora local de Colombia (YYYY-MM-DDTHH:mm).
// Cálculo de términos con festivos colombianos (Ley 51 de 1983) y
// vacancia judicial configurable.
// =====================================================================

export const ZONA_HORARIA_AGENDA = "America/Bogota";

export type TipoEvento =
  | "termino_perentorio"
  | "audiencia"
  | "cita_cliente"
  | "diligencia_externa"
  | "tarea_interna"
  | "otro";

export type EstadoEvento = "pendiente" | "en_curso" | "cumplido" | "cancelado";
export type TipoDias = "habiles_judiciales" | "habiles" | "naturales";
export type CanalAlerta = "push" | "email" | "whatsapp" | "sms";

export interface Recordatorio {
  minutos_antes: number;
  canal: CanalAlerta;
}

export interface AgendaConfig {
  abogado_id: string;
  firma_nombre: string;
  jurisdiccion: string;
  horario_inicio: string;
  horario_fin: string;
  dias_laborables: number[];
  vacancia_activa: number;
  vacancia_inicio: string;
  vacancia_fin: string;
  festivos_extra: string[];
  canales: Record<CanalAlerta, boolean>;
  recordatorios_default: Recordatorio[];
  notificar_email: string;
  telefono_whatsapp: string;
  telefono_sms: string;
}

export interface AgendaEvento {
  id: string;
  abogado_id: string;
  expediente_id: string | null;
  creado_por: string;
  titulo: string;
  descripcion: string;
  tipo: TipoEvento;
  estado: EstadoEvento;
  fecha_inicio: string;
  fecha_fin: string;
  todo_el_dia: number;
  fecha_notificacion: string;
  dias_termino: number | null;
  tipo_dias: TipoDias;
  vencimiento: string;
  responsable_id: string;
  responsable_nombre: string;
  delegado_a: string;
  delegado_email: string;
  contraparte: string;
  juzgado: string;
  radicado: string;
  ubicacion: string;
  direccion: string;
  enlace_virtual: string;
  recordatorios: Recordatorio[];
  color: string;
  completado_por: string;
  completado_en: string;
  comprobante_adjunto_id: string;
  nota_cierre: string;
  origen: string;
  creado_en: string;
  actualizado_en: string;
  // Datos de contexto que agrega el API al consultar
  expediente?: {
    id: string;
    numero: string;
    cliente: string;
    asunto: string;
    juzgado: string;
    ciudad: string;
    radicado: string;
    contraparte?: string;
    estado: string;
    area?: string;
  } | null;
  adjuntos?: AgendaAdjunto[];
  enlaces?: AgendaEnlace[];
}

export interface AgendaAdjunto {
  id: string;
  evento_id: string;
  nombre: string;
  tipo_mime: string;
  tamano_bytes: number;
  categoria: string;
  subido_por?: string;
  creado_en?: string;
}

export interface AgendaEnlace {
  id: string;
  evento_id: string;
  titulo: string;
  url: string;
  creado_en?: string;
}

export interface MiembroEquipo {
  id: string;
  abogado_id: string;
  miembro_abogado_id: string | null;
  nombre: string;
  email: string;
  rol: string;
  permiso: string;
  activo: number;
  creado_en?: string;
}

export interface RegistroTiempo {
  id: string;
  abogado_id: string;
  evento_id: string | null;
  expediente_id: string | null;
  registrado_por: string;
  cliente: string;
  descripcion: string;
  fecha: string;
  minutos: number;
  tarifa_hora: number;
  facturable: number;
  facturado: number;
  creado_en?: string;
}

export interface ReservaConfig {
  id?: string;
  abogado_id?: string;
  slug: string;
  titulo: string;
  descripcion: string;
  duracion_min: number;
  buffer_min: number;
  dias_semana: number[];
  hora_inicio: string;
  hora_fin: string;
  activo: number;
}

export const TIPOS_EVENTO: Record<
  TipoEvento,
  { label: string; color: string; bg: string; borde: string }
> = {
  termino_perentorio: {
    label: "Término perentorio",
    color: "#EF4444",
    bg: "rgba(239,68,68,0.16)",
    borde: "rgba(239,68,68,0.55)",
  },
  audiencia: {
    label: "Audiencia",
    color: "#3B82F6",
    bg: "rgba(59,130,246,0.16)",
    borde: "rgba(59,130,246,0.55)",
  },
  cita_cliente: {
    label: "Cita con cliente",
    color: "#10B981",
    bg: "rgba(16,185,129,0.16)",
    borde: "rgba(16,185,129,0.55)",
  },
  diligencia_externa: {
    label: "Diligencia externa",
    color: "#DAA520",
    bg: "rgba(218,165,32,0.16)",
    borde: "rgba(218,165,32,0.55)",
  },
  tarea_interna: {
    label: "Tarea interna",
    color: "#8B5CF6",
    bg: "rgba(139,92,246,0.16)",
    borde: "rgba(139,92,246,0.55)",
  },
  otro: {
    label: "Otro",
    color: "#94A3B8",
    bg: "rgba(148,163,184,0.16)",
    borde: "rgba(148,163,184,0.55)",
  },
};

export const ESTADOS_EVENTO: Record<EstadoEvento, { label: string; color: string }> = {
  pendiente: { label: "Pendiente", color: "#F59E0B" },
  en_curso: { label: "En curso", color: "#3B82F6" },
  cumplido: { label: "Cumplido", color: "#22C55E" },
  cancelado: { label: "Cancelado", color: "#94A3B8" },
};

export const TIPOS_DIAS: Record<TipoDias, { label: string; ayuda: string }> = {
  habiles_judiciales: {
    label: "Días hábiles judiciales",
    ayuda: "Descuenta fines de semana, festivos y vacancia judicial.",
  },
  habiles: {
    label: "Días hábiles administrativos",
    ayuda: "Descuenta fines de semana y festivos, sin vacancia judicial.",
  },
  naturales: {
    label: "Días naturales (calendario)",
    ayuda: "Cuenta todos los días corridos, incluidos festivos.",
  },
};

export const ROLES_EQUIPO: Record<string, string> = {
  socio: "Socio",
  abogado: "Abogado",
  asistente: "Asistente",
  dependiente_judicial: "Dependiente judicial",
};

export const CANALES_ALERTA: Record<CanalAlerta, string> = {
  push: "Notificación push",
  email: "Correo electrónico",
  whatsapp: "WhatsApp",
  sms: "SMS",
};

export const RECORDATORIOS_RAPIDOS: { minutos_antes: number; label: string }[] = [
  { minutos_antes: 10080, label: "7 días antes" },
  { minutos_antes: 4320, label: "3 días antes" },
  { minutos_antes: 2880, label: "2 días antes" },
  { minutos_antes: 1440, label: "24 horas antes" },
  { minutos_antes: 720, label: "12 horas antes" },
  { minutos_antes: 180, label: "3 horas antes" },
  { minutos_antes: 60, label: "1 hora antes" },
  { minutos_antes: 30, label: "30 minutos antes" },
];

// ---------------------------------------------------------------------
// Fechas y zona horaria de Colombia
// ---------------------------------------------------------------------

function partesEnColombia(fecha: Date) {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: ZONA_HORARIA_AGENDA,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(fecha);
  const valor = (tipo: string) => partes.find((p) => p.type === tipo)?.value || "00";
  return {
    year: valor("year"),
    month: valor("month"),
    day: valor("day"),
    hour: valor("hour"),
    minute: valor("minute"),
  };
}

/** Fecha de hoy en Colombia: YYYY-MM-DD */
export function hoyColombia(ahora: Date = new Date()): string {
  const p = partesEnColombia(ahora);
  return `${p.year}-${p.month}-${p.day}`;
}

/** Fecha y hora actual en Colombia: YYYY-MM-DDTHH:mm */
export function ahoraColombia(ahora: Date = new Date()): string {
  const p = partesEnColombia(ahora);
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

/** Normaliza una fecha/hora local de Colombia a YYYY-MM-DDTHH:mm */
export function normalizarFechaHora(valor: string): string {
  if (!valor) return "";
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(valor)) return valor;
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(valor)) return valor.slice(0, 16);
  if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) return `${valor}T08:00`;
  const d = new Date(valor);
  if (Number.isNaN(d.getTime())) return "";
  return ahoraColombia(d);
}

/** Convierte fecha local de Colombia (YYYY-MM-DD o YYYY-MM-DDTHH:mm) a Date real. */
export function parseFechaColombia(valor: string): Date {
  if (!valor) return new Date(NaN);
  if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) return new Date(`${valor}T00:00:00-05:00`);
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(valor)) return new Date(`${valor}:00-05:00`);
  return new Date(valor);
}

export function sumarDias(fecha: string, dias: number): string {
  const base = fecha.slice(0, 10);
  const [y, m, d] = base.split("-").map(Number);
  const ms = Date.UTC(y, m - 1, d) + dias * 86400000;
  const fechaUtc = new Date(ms);
  const yy = fechaUtc.getUTCFullYear();
  const mm = String(fechaUtc.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(fechaUtc.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

export function diaSemana(fecha: string): number {
  const [y, m, d] = fecha.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0 domingo ... 6 sábado
}

export function diasEntreFechas(desde: string, hasta: string): number {
  const [y1, m1, d1] = desde.slice(0, 10).split("-").map(Number);
  const [y2, m2, d2] = hasta.slice(0, 10).split("-").map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
}

function domingoPascua(anio: number): string {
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
  return `${anio}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
}

function siguienteLunes(fecha: string): string {
  const dow = diaSemana(fecha);
  if (dow === 1) return fecha;
  const delta = dow === 0 ? 1 : 8 - dow;
  return sumarDias(fecha, delta);
}

const cacheFestivos = new Map<number, Set<string>>();

/** Festivos nacionales de Colombia para un año (Ley 51 de 1983 / Emiliani). */
export function festivosColombia(anio: number): Set<string> {
  const enCache = cacheFestivos.get(anio);
  if (enCache) return enCache;
  const festivos = new Set<string>();
  const agregar = (fecha: string) => festivos.add(fecha);
  // Fijos
  ["01-01", "05-01", "07-20", "08-07", "12-08", "12-25"].forEach((md) =>
    agregar(`${anio}-${md}`)
  );
  // Trasladables al lunes (Ley Emiliani)
  ["01-06", "03-19", "06-29", "08-15", "10-12", "11-01", "11-11"].forEach((md) =>
    agregar(siguienteLunes(`${anio}-${md}`))
  );
  // Semana Santa y fiestas movibles
  const pascua = domingoPascua(anio);
  agregar(sumarDias(pascua, -3)); // Jueves Santo
  agregar(sumarDias(pascua, -2)); // Viernes Santo
  agregar(sumarDias(pascua, 43)); // Ascensión del Señor (lunes)
  agregar(sumarDias(pascua, 64)); // Corpus Christi (lunes)
  agregar(sumarDias(pascua, 71)); // Sagrado Corazón (lunes)
  cacheFestivos.set(anio, festivos);
  return festivos;
}

export function esFinDeSemana(fecha: string): boolean {
  const dow = diaSemana(fecha);
  return dow === 0 || dow === 6;
}

export function esFestivoColombia(fecha: string, extra: string[] = []): boolean {
  const dia = fecha.slice(0, 10);
  if (extra.includes(dia)) return true;
  const anio = Number(dia.slice(0, 4));
  return festivosColombia(anio).has(dia);
}

export function estaEnVacanciaJudicial(
  fecha: string,
  inicioMD = "12-20",
  finMD = "01-10",
  activa = true
): boolean {
  if (!activa) return false;
  const md = fecha.slice(5, 10);
  if (!/^\d{2}-\d{2}$/.test(inicioMD) || !/^\d{2}-\d{2}$/.test(finMD)) return false;
  if (inicioMD <= finMD) return md >= inicioMD && md <= finMD;
  return md >= inicioMD || md <= finMD;
}

export interface OpcionesHabiles {
  vacanciaActiva?: boolean;
  vacanciaInicio?: string;
  vacanciaFin?: string;
  festivosExtra?: string[];
}

export function opcionesDesdeConfig(config?: Partial<AgendaConfig> | null): OpcionesHabiles {
  return {
    vacanciaActiva: config?.vacancia_activa === undefined ? true : Number(config.vacancia_activa) === 1,
    vacanciaInicio: config?.vacancia_inicio || "12-20",
    vacanciaFin: config?.vacancia_fin || "01-10",
    festivosExtra: Array.isArray(config?.festivos_extra) ? config!.festivos_extra : [],
  };
}

export function esDiaHabil(
  fecha: string,
  tipoDias: TipoDias = "habiles_judiciales",
  opciones: OpcionesHabiles = {}
): boolean {
  if (tipoDias === "naturales") return true;
  const dia = fecha.slice(0, 10);
  if (esFinDeSemana(dia)) return false;
  if (esFestivoColombia(dia, opciones.festivosExtra || [])) return false;
  if (
    tipoDias === "habiles_judiciales" &&
    estaEnVacanciaJudicial(
      dia,
      opciones.vacanciaInicio,
      opciones.vacanciaFin,
      opciones.vacanciaActiva !== false
    )
  ) {
    return false;
  }
  return true;
}

export interface ResultadoTermino {
  fecha: string;
  detalle: string;
  diasContados: number;
  diasDescontados: number;
  festivosEnRango: string[];
}

/**
 * Calcula el vencimiento contando a partir del día siguiente a la fecha base.
 * Para términos en días hábiles se descuentan fines de semana, festivos y,
 * si corresponde, la vacancia judicial.
 */
export function calcularVencimiento(
  fechaBase: string,
  dias: number,
  tipoDias: TipoDias = "habiles_judiciales",
  opciones: OpcionesHabiles = {}
): ResultadoTermino | null {
  const base = fechaBase?.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(base) || !Number.isFinite(dias) || dias < 0) return null;
  if (dias === 0) {
    return {
      fecha: base,
      detalle: "El término vence el mismo día de la actuación.",
      diasContados: 0,
      diasDescontados: 0,
      festivosEnRango: [],
    };
  }
  if (tipoDias === "naturales") {
    const fecha = sumarDias(base, dias);
    return {
      fecha,
      detalle: `${dias} día${dias === 1 ? "" : "s"} calendario desde ${base}.`,
      diasContados: dias,
      diasDescontados: 0,
      festivosEnRango: [],
    };
  }

  let cursor = base;
  let contados = 0;
  let descontados = 0;
  let vueltas = 0;
  const festivosEnRango: string[] = [];
  while (contados < dias && vueltas < 3650) {
    cursor = sumarDias(cursor, 1);
    vueltas++;
    if (esDiaHabil(cursor, tipoDias, opciones)) {
      contados++;
    } else {
      descontados++;
      if (esFestivoColombia(cursor, opciones.festivosExtra || [])) festivosEnRango.push(cursor);
    }
  }
  const esJudicial = tipoDias === "habiles_judiciales";
  const detalle = `${dias} día${dias === 1 ? "" : "s"} ${
    esJudicial ? "hábiles judiciales" : "hábiles administrativos"
  } contados desde el día siguiente a ${base}; se descontaron ${descontados} día${
    descontados === 1 ? "" : "s"
  } no hábil${descontados === 1 ? "" : "es"}${
    esJudicial ? " (incluida vacancia judicial si aplica)" : ""
  }.`;
  return { fecha: cursor, detalle, diasContados: contados, diasDescontados: descontados, festivosEnRango };
}

// ---------------------------------------------------------------------
// Semáforo de vencimientos
// ---------------------------------------------------------------------

export type NivelSemaforo = "rojo" | "amarillo" | "verde" | "cerrado";

export const COLORES_SEMAFORO: Record<NivelSemaforo, { color: string; bg: string; label: string }> = {
  rojo: { color: "#EF4444", bg: "rgba(239,68,68,0.18)", label: "Urgente" },
  amarillo: { color: "#F59E0B", bg: "rgba(245,158,11,0.18)", label: "Próximo" },
  verde: { color: "#22C55E", bg: "rgba(34,197,94,0.18)", label: "Con holgura" },
  cerrado: { color: "#64748B", bg: "rgba(100,116,139,0.18)", label: "Cerrado" },
};

export interface EstadoSemaforo {
  nivel: NivelSemaforo;
  etiqueta: string;
  dias: number;
  fechaObjetivo: string;
}

export function fechaObjetivoEvento(evento: Pick<AgendaEvento, "tipo" | "vencimiento" | "fecha_inicio">): string {
  if (evento.tipo === "termino_perentorio" && evento.vencimiento) return evento.vencimiento.slice(0, 10);
  return evento.fecha_inicio;
}

export function estadoSemaforo(
  evento: Pick<AgendaEvento, "tipo" | "estado" | "vencimiento" | "fecha_inicio" | "fecha_fin" | "todo_el_dia">,
  ahora: Date = new Date()
): EstadoSemaforo {
  if (evento.estado === "cumplido" || evento.estado === "cancelado") {
    return { nivel: "cerrado", etiqueta: ESTADOS_EVENTO[evento.estado].label, dias: 0, fechaObjetivo: evento.fecha_inicio };
  }
  const hoy = hoyColombia(ahora);
  const esTermino = evento.tipo === "termino_perentorio" && Boolean(evento.vencimiento);
  if (esTermino) {
    const fecha = evento.vencimiento.slice(0, 10);
    const dias = diasEntreFechas(hoy, fecha);
    if (dias < 0) return { nivel: "rojo", etiqueta: `Vencido hace ${Math.abs(dias)} d`, dias, fechaObjetivo: fecha };
    if (dias === 0) return { nivel: "rojo", etiqueta: "Vence hoy", dias, fechaObjetivo: fecha };
    if (dias <= 3) return { nivel: "amarillo", etiqueta: `Faltan ${dias} d`, dias, fechaObjetivo: fecha };
    return { nivel: "verde", etiqueta: `Faltan ${dias} d`, dias, fechaObjetivo: fecha };
  }
  const objetivo = parseFechaColombia(evento.fecha_inicio);
  const diffMs = objetivo.getTime() - ahora.getTime();
  const dias = diasEntreFechas(hoy, evento.fecha_inicio.slice(0, 10));
  if (diffMs <= 0) {
    return { nivel: "rojo", etiqueta: dias < 0 ? `Vencido hace ${Math.abs(dias)} d` : "En curso / vencido", dias, fechaObjetivo: evento.fecha_inicio };
  }
  if (dias <= 0 || diffMs <= 24 * 3600 * 1000) {
    return { nivel: "rojo", etiqueta: dias <= 0 ? "Hoy" : "En menos de 24 h", dias, fechaObjetivo: evento.fecha_inicio };
  }
  if (dias <= 3) return { nivel: "amarillo", etiqueta: `En ${dias} d`, dias, fechaObjetivo: evento.fecha_inicio };
  return { nivel: "verde", etiqueta: `En ${dias} d`, dias, fechaObjetivo: evento.fecha_inicio };
}

// ---------------------------------------------------------------------
// Formato de fechas para mostrar
// ---------------------------------------------------------------------

export function formatearFecha(
  valor: string,
  opciones: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }
): string {
  if (!valor) return "—";
  const d = parseFechaColombia(valor);
  if (Number.isNaN(d.getTime())) return valor;
  return new Intl.DateTimeFormat("es-CO", { timeZone: ZONA_HORARIA_AGENDA, ...opciones }).format(d);
}

export function formatearHora(valor: string): string {
  if (!valor) return "";
  const d = parseFechaColombia(valor);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: ZONA_HORARIA_AGENDA,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(d);
}

export function formatearFechaHora(valor: string): string {
  if (!valor) return "—";
  const fecha = formatearFecha(valor);
  const esSoloFecha = /^\d{4}-\d{2}-\d{2}$/.test(valor);
  return esSoloFecha ? fecha : `${fecha} · ${formatearHora(valor)}`;
}

export function etiquetaRecordatorio(minutos: number): string {
  const r = RECORDATORIOS_RAPIDOS.find((x) => x.minutos_antes === minutos);
  if (r) return r.label;
  if (minutos % 1440 === 0) return `${minutos / 1440} día${minutos === 1440 ? "" : "s"} antes`;
  if (minutos % 60 === 0) return `${minutos / 60} hora${minutos === 60 ? "" : "s"} antes`;
  return `${minutos} minutos antes`;
}

export function parseJSONSeguro<T>(valor: unknown, respaldo: T): T {
  if (valor === null || valor === undefined || valor === "") return respaldo;
  if (typeof valor !== "string") return valor as T;
  try {
    return JSON.parse(valor) as T;
  } catch {
    return respaldo;
  }
}

export function normalizarEvento(fila: any): AgendaEvento {
  return {
    ...fila,
    todo_el_dia: Number(fila.todo_el_dia) || 0,
    dias_termino: fila.dias_termino === null || fila.dias_termino === undefined ? null : Number(fila.dias_termino),
    recordatorios: parseJSONSeguro<Recordatorio[]>(fila.recordatorios, []),
  };
}

export function normalizarConfig(fila: any, abogadoId: string): AgendaConfig {
  return {
    abogado_id: fila?.abogado_id || abogadoId,
    firma_nombre: fila?.firma_nombre || "",
    jurisdiccion: fila?.jurisdiccion || "Colombia",
    horario_inicio: fila?.horario_inicio || "08:00",
    horario_fin: fila?.horario_fin || "18:00",
    dias_laborables: parseJSONSeguro<number[]>(fila?.dias_laborables, [1, 2, 3, 4, 5]),
    vacancia_activa: fila?.vacancia_activa === undefined ? 1 : Number(fila.vacancia_activa),
    vacancia_inicio: fila?.vacancia_inicio || "12-20",
    vacancia_fin: fila?.vacancia_fin || "01-10",
    festivos_extra: parseJSONSeguro<string[]>(fila?.festivos_extra, []),
    canales: parseJSONSeguro<Record<CanalAlerta, boolean>>(fila?.canales, {
      push: true,
      email: false,
      whatsapp: false,
      sms: false,
    }),
    recordatorios_default: parseJSONSeguro<Recordatorio[]>(fila?.recordatorios_default, [
      { minutos_antes: 1440, canal: "push" },
      { minutos_antes: 180, canal: "push" },
    ]),
    notificar_email: fila?.notificar_email || "",
    telefono_whatsapp: fila?.telefono_whatsapp || "",
    telefono_sms: fila?.telefono_sms || "",
  };
}

export function normalizarReserva(fila: any): ReservaConfig {
  return {
    id: fila?.id,
    abogado_id: fila?.abogado_id,
    slug: fila?.slug || "",
    titulo: fila?.titulo || "Consulta jurídica",
    descripcion: fila?.descripcion || "",
    duracion_min: Number(fila?.duracion_min) || 30,
    buffer_min: Number(fila?.buffer_min) || 10,
    dias_semana: parseJSONSeguro<number[]>(fila?.dias_semana, [1, 2, 3, 4, 5]),
    hora_inicio: fila?.hora_inicio || "08:00",
    hora_fin: fila?.hora_fin || "17:00",
    activo: fila?.activo === undefined ? 1 : Number(fila.activo),
  };
}
