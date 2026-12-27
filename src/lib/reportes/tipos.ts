// Tipos y metadatos compartidos por el centro de Reportes de IAbogados.

export const TIPOS_REPORTE = [
  {
    value: "procesos-quietos",
    label: "Procesos quietos",
    description: "Los que llevan meses sin moverse y hay que impulsar",
    icono: "TriangleAlert",
  },
  {
    value: "terminos",
    label: "Términos que corren",
    description: "Lo notificado por estado y desde cuándo corre",
    icono: "CalendarClock",
  },
  {
    value: "actividad",
    label: "Lo que se movió",
    description: "Actuaciones disponibles entre dos fechas",
    icono: "Activity",
  },
  {
    value: "cartera",
    label: "Mi cartera completa",
    description: "Inventario con despacho, actuaciones y última consulta",
    icono: "FileText",
  },
] as const;

export type TipoReporte = (typeof TIPOS_REPORTE)[number]["value"];

export interface ReporteResumenItem {
  label: string;
  value: string;
}

export interface ReporteGenerado {
  tipo: TipoReporte;
  titulo: string;
  descripcion: string;
  generatedAt: string;
  summary: ReporteResumenItem[];
  columns: string[];
  rows: string[][];
}

export type PrioridadSeguimiento = "alta" | "media" | "baja";
export type EstadoSeguimiento = "pendiente" | "en_curso" | "completado";

export interface Seguimiento {
  id: string;
  expediente_id: string;
  numero: string;
  cliente: string;
  titulo: string;
  detalle: string;
  prioridad: PrioridadSeguimiento;
  estado: EstadoSeguimiento;
  fecha_limite: string;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
}

export type TonoAviso = "urgente" | "atencion" | "info" | "exito";

export interface Aviso {
  id: string;
  kind: string;
  category: string;
  title: string;
  detail: string;
  createdAt: string;
  tone: TonoAviso;
  expedienteId?: string;
  numero?: string;
  actionLabel?: string;
  route?: string;
  leido: boolean;
}

export interface AvisosRespuesta {
  items: Aviso[];
  totalCount: number;
  unreadCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ResumenReportes {
  totalExpedientes: number;
  activos: number;
  cerrados: number;
  conRadicado: number;
  monitoreados: number;
  procesosQuietos: number;
  umbralDias: number;
  actuacionesRecientes: number;
  avisosSinLeer: number;
  avisosTotal: number;
  seguimientosPendientes: number;
  seguimientosVencidos: number;
  seguimientosTotal: number;
  actualizadoAt: string;
}

export const PRIORIDADES_SEGUIMIENTO: { value: PrioridadSeguimiento; label: string }[] = [
  { value: "alta", label: "Alta" },
  { value: "media", label: "Media" },
  { value: "baja", label: "Baja" },
];

export const ESTADOS_SEGUIMIENTO: { value: EstadoSeguimiento; label: string }[] = [
  { value: "pendiente", label: "Pendiente" },
  { value: "en_curso", label: "En curso" },
  { value: "completado", label: "Completado" },
];
