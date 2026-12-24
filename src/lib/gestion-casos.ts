// Constantes y tipos compartidos por la atención inicial y el cierre de casos
// de «Gestión de Casos». Sin dependencias de servidor: lo usan rutas API y páginas.

export const MATERIAS_IDS = [
  "laboral",
  "civil",
  "administrativo",
  "penal",
  "familia",
  "constitucional",
  "comercial",
  "otro",
] as const;

export type MateriaAtencion = (typeof MATERIAS_IDS)[number];

export const MATERIAS_ATENCION: { id: MateriaAtencion; label: string }[] = [
  { id: "laboral", label: "Laboral" },
  { id: "civil", label: "Civil" },
  { id: "administrativo", label: "Administrativo" },
  { id: "penal", label: "Penal" },
  { id: "familia", label: "Familia" },
  { id: "constitucional", label: "Constitucional" },
  { id: "comercial", label: "Comercial" },
  { id: "otro", label: "Otro" },
];

export const DECISIONES_ATENCION = ["pendiente", "aceptada", "rechazada"] as const;
export type DecisionAtencion = (typeof DECISIONES_ATENCION)[number];

export const RESULTADOS_CIERRE_IDS = [
  "sentencia_favorable",
  "sentencia_desfavorable",
  "conciliacion",
  "transaccion",
  "desistimiento",
  "archivo",
  "otro",
] as const;

export type ResultadoCierre = (typeof RESULTADOS_CIERRE_IDS)[number];

export const RESULTADOS_CIERRE: { id: ResultadoCierre; label: string }[] = [
  { id: "sentencia_favorable", label: "Sentencia favorable" },
  { id: "sentencia_desfavorable", label: "Sentencia desfavorable" },
  { id: "conciliacion", label: "Conciliación" },
  { id: "transaccion", label: "Transacción" },
  { id: "desistimiento", label: "Desistimiento" },
  { id: "archivo", label: "Archivo del proceso" },
  { id: "otro", label: "Otro" },
];

export interface AtencionInicial {
  id: string;
  abogado_id: string;
  cliente: string;
  cedula: string;
  telefono: string;
  email: string;
  materia: string;
  asunto: string;
  hechos: string;
  conflicto_interes: number;
  detalle_conflicto: string;
  revision_terminos: string;
  honorarios: string;
  decision: DecisionAtencion;
  motivo_decision: string;
  expediente_id: string;
  numero_expediente: string;
  created_at: string;
  updated_at: string;
}

export interface CierreExpediente {
  expediente_id: string;
  abogado_id: string;
  fecha_cierre: string;
  resultado: ResultadoCierre | string;
  observaciones: string;
  created_at: string;
  updated_at: string;
}

export interface CierreConExpediente extends CierreExpediente {
  numero: string;
  cliente: string;
  asunto: string;
  radicado: string;
  estado: string;
}

export function etiquetaMateria(id: string): string {
  return MATERIAS_ATENCION.find((m) => m.id === id)?.label || (id ? id : "Sin materia");
}

export function etiquetaDecision(id: string): string {
  if (id === "aceptada") return "Aceptada";
  if (id === "rechazada") return "Rechazada";
  return "Pendiente";
}

export function etiquetaResultadoCierre(id: string): string {
  return RESULTADOS_CIERRE.find((r) => r.id === id)?.label || id || "—";
}

/** Fecha de hoy en Colombia (YYYY-MM-DD), para precargar fechas de cierre. */
export function hoyISO(): string {
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Bogota",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const valor = (tipo: string) => partes.find((p) => p.type === tipo)?.value || "";
  return `${valor("year")}-${valor("month")}-${valor("day")}`;
}

/** Formatea una fecha YYYY-MM-DD (o datetime de SQLite) para mostrar en español. */
export function formatearFechaCorta(fecha: string): string {
  if (!fecha) return "—";
  const soloFecha = fecha.slice(0, 10);
  const [anio, mes, dia] = soloFecha.split("-").map(Number);
  if (!anio || !mes || !dia) return fecha;
  return new Date(Date.UTC(anio, mes - 1, dia)).toLocaleDateString("es-CO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
