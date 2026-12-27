// Datos del centro de Reportes de IAbogados: informes, seguimientos y avisos.
// Solo se ejecuta en el servidor. Todas las consultas se filtran por abogado_id.
import { getDb } from "@/lib/turso";
import type {
  Aviso,
  EstadoSeguimiento,
  PrioridadSeguimiento,
  ReporteGenerado,
  ResumenReportes,
  Seguimiento,
  TipoReporte,
} from "@/lib/reportes/tipos";

const SQL_TABLAS = `
CREATE TABLE IF NOT EXISTS reporte_seguimientos (
  id TEXT PRIMARY KEY,
  abogado_id TEXT NOT NULL,
  expediente_id TEXT NOT NULL,
  titulo TEXT NOT NULL,
  detalle TEXT DEFAULT '',
  prioridad TEXT NOT NULL DEFAULT 'media',
  estado TEXT NOT NULL DEFAULT 'pendiente',
  fecha_limite TEXT DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  completed_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_reporte_seguimientos_abogado
  ON reporte_seguimientos (abogado_id, estado, fecha_limite);
CREATE TABLE IF NOT EXISTS reporte_avisos_leidos (
  abogado_id TEXT NOT NULL,
  aviso_id TEXT NOT NULL,
  leido_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (abogado_id, aviso_id)
);
`;

let tablasListas: Promise<void> | null = null;

export function asegurarTablasReportes(): Promise<void> {
  if (!tablasListas) {
    tablasListas = getDb()
      .executeMultiple(SQL_TABLAS)
      .then(() => undefined)
      .catch((error) => {
        tablasListas = null;
        throw error;
      });
  }
  return tablasListas;
}

function texto(valor: unknown): string {
  return valor === null || valor === undefined ? "" : String(valor);
}

function numero(valor: unknown, porDefecto = 0): number {
  const n = Number(valor);
  return Number.isFinite(n) ? n : porDefecto;
}

function fmtNum(n: number): string {
  return n.toLocaleString("es-CO");
}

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

export function extraerFecha(valor: unknown): string {
  const m = texto(valor).match(/(\d{4}-\d{2}-\d{2})/);
  return m ? m[1] : "";
}

export function fechaValida(fecha: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false;
  const [anio, mes, dia] = fecha.split("-").map(Number);
  const d = new Date(Date.UTC(anio, mes - 1, dia));
  return (
    d.getUTCFullYear() === anio &&
    d.getUTCMonth() === mes - 1 &&
    d.getUTCDate() === dia
  );
}

export function parseFechaUTC(fecha: string): number | null {
  const f = extraerFecha(fecha);
  if (!f || !fechaValida(f)) return null;
  const [anio, mes, dia] = f.split("-").map(Number);
  return Date.UTC(anio, mes - 1, dia);
}

export function sumarDias(fecha: string, dias: number): string {
  const t = parseFechaUTC(fecha);
  if (t === null) return "";
  return new Date(t + dias * 86400000).toISOString().slice(0, 10);
}

export function diasDesde(fecha: string, hoy = hoyISO()): number | null {
  const a = parseFechaUTC(fecha);
  const b = parseFechaUTC(hoy);
  if (a === null || b === null) return null;
  return Math.floor((b - a) / 86400000);
}

function fechaUTC(valor: unknown): string {
  const s = texto(valor).trim();
  if (!s) return "";
  if (/^\d{4}-\d{2}-\d{2}T/.test(s)) return /[zZ]|[+-]\d{2}:?\d{2}$/.test(s) ? s : `${s}Z`;
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(s)) return `${s.replace(" ", "T")}Z`;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return `${s}T12:00:00Z`;
  return s;
}

function formatearFecha(fecha: string): string {
  const t = parseFechaUTC(fecha);
  if (t === null) return fecha || "—";
  return new Date(t)
    .toLocaleDateString("es-CO", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    })
    .replace(/\./g, "");
}

export const UMBRAL_INACTIVIDAD = (() => {
  const v = process.env.DIAS_SIN_MOVIMIENTO;
  return v !== undefined && v.trim() !== "" && !Number.isNaN(Number(v))
    ? Math.max(1, Number(v))
    : 60;
})();

export interface FilaCartera {
  id: string;
  numero: string;
  cliente: string;
  asunto: string;
  juzgado: string;
  ciudad: string;
  radicado: string;
  area: string;
  estado: string;
  created_at: string;
  consentimiento_fecha: string;
  despacho: string;
  departamento: string;
  fecha_inicio: string;
  ultima_actuacion: string;
  total_actuaciones: number | null;
  consultado_at: string;
}

interface FilaActuacion {
  expediente_id: string;
  actuacion_externa_id: string;
  secuencia: number;
  fecha: string;
  tipo: string;
  resumen: string;
  numero: string;
  cliente: string;
  radicado: string;
  estado: string;
}

export async function obtenerCartera(abogadoId: string): Promise<FilaCartera[]> {
  const r = await getDb().execute({
    sql: `SELECT e.id, e.numero, e.cliente, e.asunto, e.juzgado, e.ciudad, e.radicado,
                 e.area, e.estado, e.created_at, e.consentimiento_fecha,
                 c.despacho, c.departamento, c.fecha_inicio, c.ultima_actuacion,
                 c.total_actuaciones, c.consultado_at
          FROM expedientes e
          LEFT JOIN monitoreo_consultas c ON c.expediente_id = e.id
            AND c.id = (
              SELECT c2.id FROM monitoreo_consultas c2
              WHERE c2.expediente_id = e.id
              ORDER BY c2.consultado_at DESC, c2.id DESC LIMIT 1
            )
          WHERE e.abogado_id = ?
          ORDER BY e.created_at DESC`,
    args: [abogadoId],
  });

  return (r.rows as any[]).map((f) => ({
    id: texto(f.id),
    numero: texto(f.numero),
    cliente: texto(f.cliente),
    asunto: texto(f.asunto),
    juzgado: texto(f.juzgado),
    ciudad: texto(f.ciudad),
    radicado: texto(f.radicado),
    area: texto(f.area),
    estado: texto(f.estado) || "activo",
    created_at: texto(f.created_at),
    consentimiento_fecha: texto(f.consentimiento_fecha),
    despacho: texto(f.despacho),
    departamento: texto(f.departamento),
    fecha_inicio: texto(f.fecha_inicio),
    ultima_actuacion: texto(f.ultima_actuacion),
    total_actuaciones:
      f.total_actuaciones === null || f.total_actuaciones === undefined
        ? null
        : numero(f.total_actuaciones),
    consultado_at: texto(f.consultado_at),
  }));
}

async function cargarActuaciones(abogadoId: string): Promise<FilaActuacion[]> {
  const r = await getDb().execute({
    sql: `SELECT a.expediente_id, a.actuacion_externa_id, a.secuencia, a.fecha,
                 a.tipo, a.resumen, e.numero, e.cliente, e.radicado, e.estado
          FROM monitoreo_actuaciones a
          JOIN expedientes e ON e.id = a.expediente_id
          WHERE e.abogado_id = ?
          ORDER BY a.fecha DESC, a.secuencia DESC`,
    args: [abogadoId],
  });
  return (r.rows as any[]).map((f) => ({
    expediente_id: texto(f.expediente_id),
    actuacion_externa_id: texto(f.actuacion_externa_id),
    secuencia: numero(f.secuencia),
    fecha: texto(f.fecha),
    tipo: texto(f.tipo),
    resumen: texto(f.resumen),
    numero: texto(f.numero),
    cliente: texto(f.cliente),
    radicado: texto(f.radicado),
    estado: texto(f.estado) || "activo",
  }));
}

function opcionesReporte(tipo: TipoReporte, titulo: string, descripcion: string, summary: ReporteGenerado["summary"], columns: string[], rows: string[][]): ReporteGenerado {
  return {
    tipo,
    titulo,
    descripcion,
    generatedAt: new Date().toISOString(),
    summary,
    columns,
    rows,
  };
}

export interface OpcionesReporte {
  tipo: TipoReporte;
  dias?: number;
  desde?: string;
  hasta?: string;
}

export async function generarReporte(
  abogadoId: string,
  opciones: OpcionesReporte
): Promise<ReporteGenerado> {
  const { tipo } = opciones;
  const hoy = hoyISO();

  if (tipo === "procesos-quietos") {
    const dias = Math.min(3650, Math.max(1, Math.round(Number(opciones.dias) || 90)));
    const cartera = await obtenerCartera(abogadoId);
    const activos = cartera.filter((e) => e.estado === "activo");
    const calculados = activos
      .map((e) => {
        const fechaActuacion = extraerFecha(e.ultima_actuacion);
        const fechaInicio = extraerFecha(e.fecha_inicio);
        const fechaConsulta = extraerFecha(e.consultado_at);
        const fechaCreacion = extraerFecha(e.created_at);
        const referencia = fechaActuacion || fechaInicio || fechaConsulta || fechaCreacion;
        const etiquetaReferencia = fechaActuacion
          ? formatearFecha(fechaActuacion)
          : fechaInicio
            ? `Inicio: ${formatearFecha(fechaInicio)}`
            : fechaConsulta
              ? `Consulta: ${formatearFecha(fechaConsulta)}`
              : fechaCreacion
                ? `Creación: ${formatearFecha(fechaCreacion)}`
                : "Sin registro";
        const diasSinMovimiento = referencia ? diasDesde(referencia, hoy) : null;
        return { e, etiquetaReferencia, diasSinMovimiento };
      })
      .filter(
        (x): x is { e: FilaCartera; etiquetaReferencia: string; diasSinMovimiento: number } =>
          x.diasSinMovimiento !== null && x.diasSinMovimiento >= dias
      )
      .sort((a, b) => b.diasSinMovimiento - a.diasSinMovimiento);

    const filas = calculados.map(({ e, etiquetaReferencia, diasSinMovimiento }) => [
      e.numero,
      e.cliente,
      e.radicado || "—",
      e.despacho || e.juzgado || "—",
      etiquetaReferencia,
      String(diasSinMovimiento),
      e.consultado_at ? formatearFecha(e.consultado_at) : "Sin consulta",
    ]);

    const promedio =
      calculados.length > 0
        ? Math.round(
            calculados.reduce((total, x) => total + x.diasSinMovimiento, 0) /
              calculados.length
          )
        : 0;

    return opcionesReporte(
      tipo,
      "Procesos quietos",
      `Expedientes activos que llevan ${dias} días o más sin movimiento.`,
      [
        { label: "Procesos quietos", value: fmtNum(calculados.length) },
        { label: "Umbral", value: `${dias} días` },
        { label: "Con radicado", value: fmtNum(calculados.filter((x) => x.e.radicado).length) },
        { label: "Promedio de días", value: `${promedio} días` },
      ],
      [
        "Expediente",
        "Cliente",
        "Radicado",
        "Despacho",
        "Última actuación / referencia",
        "Días sin movimiento",
        "Última consulta",
      ],
      filas
    );
  }

  if (tipo === "terminos") {
    const dias = Math.min(365, Math.max(1, Math.round(Number(opciones.dias) || 30)));
    const corte = sumarDias(hoy, -(dias - 1));
    const actuaciones = await cargarActuaciones(abogadoId);
    const filtradas = actuaciones.filter((a) => {
      if (a.estado !== "activo") return false;
      const f = extraerFecha(a.fecha);
      return Boolean(f) && f >= corte && f <= hoy;
    });

    const porTipo = new Map<string, number>();
    const expedientes = new Set<string>();
    for (const a of filtradas) {
      expedientes.add(a.expediente_id);
      const clave = a.tipo || "Sin tipo";
      porTipo.set(clave, (porTipo.get(clave) || 0) + 1);
    }
    const tipoFrecuente = [...porTipo.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || "—";

    const filas = filtradas.map((a) => {
      const f = extraerFecha(a.fecha);
      return [
        a.numero,
        a.cliente,
        a.radicado || "—",
        f ? formatearFecha(f) : "—",
        a.tipo || "—",
        a.resumen || "—",
        String(diasDesde(f, hoy) ?? "—"),
      ];
    });

    return opcionesReporte(
      tipo,
      "Términos que corren",
      `Actuaciones notificadas por estado en los últimos ${dias} días, con su fecha y tipo.`,
      [
        { label: "Actuaciones", value: fmtNum(filtradas.length) },
        { label: "Expedientes con movimiento", value: fmtNum(expedientes.size) },
        { label: "Ventana", value: `${dias} días` },
        { label: "Tipo más frecuente", value: tipoFrecuente },
      ],
      [
        "Expediente",
        "Cliente",
        "Radicado",
        "Fecha",
        "Tipo",
        "Resumen",
        "Días desde la actuación",
      ],
      filas
    );
  }

  if (tipo === "actividad") {
    let desde = extraerFecha(opciones.desde);
    let hasta = extraerFecha(opciones.hasta);
    if (!desde || !fechaValida(desde)) desde = sumarDias(hoy, -29);
    if (!hasta || !fechaValida(hasta)) hasta = hoy;
    if (desde > hasta) {
      const tmp = desde;
      desde = hasta;
      hasta = tmp;
    }

    const actuaciones = await cargarActuaciones(abogadoId);
    const filtradas = actuaciones.filter((a) => {
      const f = extraerFecha(a.fecha);
      return Boolean(f) && f >= desde && f <= hasta;
    });

    const expedientes = new Set<string>();
    for (const a of filtradas) expedientes.add(a.expediente_id);
    const diasRango = Math.max(1, (diasDesde(desde, hasta) ?? 0) + 1);
    const promedio = filtradas.length > 0 ? (filtradas.length / diasRango).toFixed(1) : "0";

    const filas = filtradas.map((a) => [
      a.numero,
      a.cliente,
      a.radicado || "—",
      extraerFecha(a.fecha) ? formatearFecha(a.fecha) : "—",
      a.tipo || "—",
      a.resumen || "—",
    ]);

    return opcionesReporte(
      tipo,
      "Lo que se movió",
      `Actuaciones guardadas entre el ${formatearFecha(desde)} y el ${formatearFecha(hasta)}.`,
      [
        { label: "Actuaciones", value: fmtNum(filtradas.length) },
        { label: "Expedientes con actividad", value: fmtNum(expedientes.size) },
        { label: "Días del rango", value: fmtNum(diasRango) },
        { label: "Promedio diario", value: promedio },
      ],
      ["Expediente", "Cliente", "Radicado", "Fecha", "Tipo", "Resumen"],
      filas
    );
  }

  const cartera = await obtenerCartera(abogadoId);
  const activos = cartera.filter((e) => e.estado === "activo").length;
  const monitoreados = cartera.filter((e) => Boolean(e.consultado_at)).length;
  const filas = cartera.map((e) => [
    e.numero,
    e.cliente,
    e.estado || "—",
    e.radicado || "—",
    e.despacho || e.juzgado || "—",
    e.departamento || e.ciudad || "—",
    e.ultima_actuacion ? formatearFecha(e.ultima_actuacion) : "—",
    e.total_actuaciones === null ? "—" : String(e.total_actuaciones),
    e.consultado_at ? formatearFecha(e.consultado_at) : "Sin consulta",
  ]);

  return opcionesReporte(
    "cartera",
    "Mi cartera completa",
    "Inventario de todos tus expedientes con despacho, actuaciones y última consulta.",
    [
      { label: "Expedientes", value: fmtNum(cartera.length) },
      { label: "Activos", value: fmtNum(activos) },
      { label: "Cerrados / archivados", value: fmtNum(cartera.length - activos) },
      { label: "Con radicado", value: fmtNum(cartera.filter((e) => e.radicado).length) },
      { label: "Monitoreados", value: fmtNum(monitoreados) },
    ],
    [
      "Expediente",
      "Cliente",
      "Estado",
      "Radicado",
      "Despacho",
      "Departamento / ciudad",
      "Última actuación",
      "Actuaciones",
      "Última consulta",
    ],
    filas
  );
}

export async function listarSeguimientos(abogadoId: string): Promise<Seguimiento[]> {
  await asegurarTablasReportes();
  const r = await getDb().execute({
    sql: `SELECT s.id, s.expediente_id, s.titulo, s.detalle, s.prioridad, s.estado,
                 s.fecha_limite, s.created_at, s.updated_at, s.completed_at,
                 e.numero, e.cliente
          FROM reporte_seguimientos s
          LEFT JOIN expedientes e ON e.id = s.expediente_id
          WHERE s.abogado_id = ?
          ORDER BY
            CASE WHEN s.estado = 'completado' THEN 1 ELSE 0 END,
            CASE WHEN s.fecha_limite = '' THEN 1 ELSE 0 END,
            s.fecha_limite ASC,
            s.created_at DESC`,
    args: [abogadoId],
  });

  return (r.rows as any[]).map((f) => ({
    id: texto(f.id),
    expediente_id: texto(f.expediente_id),
    numero: texto(f.numero),
    cliente: texto(f.cliente),
    titulo: texto(f.titulo),
    detalle: texto(f.detalle),
    prioridad: (texto(f.prioridad) || "media") as PrioridadSeguimiento,
    estado: (texto(f.estado) || "pendiente") as EstadoSeguimiento,
    fecha_limite: texto(f.fecha_limite),
    created_at: texto(f.created_at),
    updated_at: texto(f.updated_at),
    completed_at: f.completed_at ? texto(f.completed_at) : null,
  }));
}

interface AuditoriaFallo {
  expediente_id: string;
  radicado: string;
  ultima: string;
  intentos: number;
}

interface AuditoriaReporte {
  dia: string;
  casos: number;
}

async function listarAvisosBase(abogadoId: string): Promise<Aviso[]> {
  await asegurarTablasReportes();
  const db = getDb();
  const hoy = hoyISO();
  const ahoraISO = new Date().toISOString();
  const hace30 = sumarDias(hoy, -30);
  const hace15 = sumarDias(hoy, -15);
  const corte15SQL = `${hace15} 00:00:00`;

  const cartera = await obtenerCartera(abogadoId);
  const activos = cartera.filter((e) => e.estado === "activo");
  const activosPorId = new Map(activos.map((e) => [e.id, e]));

  const [accionesRes, fallosRes, reportesRes, seguimientos, leidosRes] = await Promise.all([
    db.execute({
      sql: `SELECT a.expediente_id, a.actuacion_externa_id, a.secuencia, a.fecha,
                   a.tipo, a.resumen, e.numero, e.cliente, e.radicado
            FROM monitoreo_actuaciones a
            JOIN expedientes e ON e.id = a.expediente_id
            WHERE e.abogado_id = ? AND e.estado = 'activo'
            ORDER BY a.fecha DESC, a.secuencia DESC`,
      args: [abogadoId],
    }),
    db.execute({
      sql: `SELECT expediente_id, radicado, MAX(created_at) AS ultima, COUNT(*) AS intentos
            FROM monitoreo_auditoria
            WHERE abogado_id = ? AND accion = 'consulta_fallida' AND created_at >= ?
            GROUP BY expediente_id`,
      args: [abogadoId, corte15SQL],
    }),
    db.execute({
      sql: `SELECT substr(created_at, 1, 10) AS dia, COUNT(DISTINCT expediente_id) AS casos
            FROM monitoreo_auditoria
            WHERE abogado_id = ? AND accion = 'reporte_enviado' AND created_at >= ?
            GROUP BY substr(created_at, 1, 10)
            ORDER BY dia DESC`,
      args: [abogadoId, corte15SQL],
    }),
    listarSeguimientos(abogadoId),
    db.execute({
      sql: "SELECT aviso_id FROM reporte_avisos_leidos WHERE abogado_id = ?",
      args: [abogadoId],
    }),
  ]);

  const leidos = new Set<string>(
    (leidosRes.rows as any[]).map((f) => texto(f.aviso_id))
  );
  const avisos: Aviso[] = [];

  // 1. Actuaciones recientes: la última actuación de cada expediente en los últimos 30 días.
  const actuacionPorExpediente = new Map<string, any>();
  for (const raw of accionesRes.rows as any[]) {
    const expedienteId = texto(raw.expediente_id);
    if (!activosPorId.has(expedienteId) || actuacionPorExpediente.has(expedienteId)) continue;
    const f = extraerFecha(raw.fecha);
    if (!f || f < hace30 || f > hoy) continue;
    actuacionPorExpediente.set(expedienteId, raw);
  }
  for (const [expedienteId, raw] of actuacionPorExpediente) {
    const exp = activosPorId.get(expedienteId)!;
    const tipo = texto(raw.tipo) || "Actuación";
    const resumen = texto(raw.resumen);
    const fechaAct = extraerFecha(raw.fecha);
    const detalle = [formatearFecha(fechaAct), tipo, resumen].filter(Boolean).join(" · ");
    const id = `actuacion:${expedienteId}:${texto(raw.actuacion_externa_id) || fechaAct}`;
    avisos.push({
      id,
      kind: "actuacion",
      category: "Actuación",
      title: `Nueva actuación en ${exp.numero}`,
      detail: detalle || "Se registró una nueva actuación en el proceso.",
      createdAt: fechaUTC(raw.fecha) || ahoraISO,
      tone: "info",
      expedienteId,
      numero: exp.numero,
      actionLabel: "Ver expediente",
      route: `/dashboard/expediente/${expedienteId}`,
      leido: leidos.has(id),
    });
  }

  // 2. Expedientes activos sin movimiento.
  for (const exp of activos) {
    const fechaAct = extraerFecha(exp.ultima_actuacion);
    if (!fechaAct) continue;
    const dias = diasDesde(fechaAct, hoy);
    if (dias === null || dias < UMBRAL_INACTIVIDAD) continue;
    const id = `inactivo:${exp.id}:${fechaAct}`;
    avisos.push({
      id,
      kind: "inactividad",
      category: "Inactividad",
      title: `Proceso quieto: ${exp.numero}`,
      detail: `${dias} días sin actuaciones en ${exp.despacho || "el despacho"}. Última actuación: ${formatearFecha(fechaAct)}.`,
      createdAt: `${sumarDias(fechaAct, UMBRAL_INACTIVIDAD)}T12:00:00Z`,
      tone: "urgente",
      expedienteId: exp.id,
      numero: exp.numero,
      actionLabel: "Ver expediente",
      route: `/dashboard/expediente/${exp.id}`,
      leido: leidos.has(id),
    });
  }

  // 3. Expedientes activos a los que les falta algo para el monitoreo.
  for (const exp of activos) {
    if (!exp.radicado) {
      const id = `pendiente:${exp.id}:radicado`;
      avisos.push({
        id,
        kind: "pendiente",
        category: "Seguimiento",
        title: `Falta radicado en ${exp.numero}`,
        detail: "El expediente no tiene radicado registrado; no se puede consultar en la Rama Judicial.",
        createdAt: fechaUTC(exp.created_at) || ahoraISO,
        tone: "atencion",
        expedienteId: exp.id,
        numero: exp.numero,
        actionLabel: "Completar expediente",
        route: `/dashboard/expediente/${exp.id}`,
        leido: leidos.has(id),
      });
    } else if (!exp.consentimiento_fecha) {
      const id = `pendiente:${exp.id}:consentimiento`;
      avisos.push({
        id,
        kind: "pendiente",
        category: "Seguimiento",
        title: `Falta consentimiento en ${exp.numero}`,
        detail: "Registra la autorización del cliente para consultar sus procesos judiciales.",
        createdAt: fechaUTC(exp.created_at) || ahoraISO,
        tone: "atencion",
        expedienteId: exp.id,
        numero: exp.numero,
        actionLabel: "Completar expediente",
        route: `/dashboard/expediente/${exp.id}`,
        leido: leidos.has(id),
      });
    } else if (!exp.consultado_at) {
      const id = `pendiente:${exp.id}:sin-consulta`;
      avisos.push({
        id,
        kind: "pendiente",
        category: "Seguimiento",
        title: `Sin monitoreo en ${exp.numero}`,
        detail: "El expediente tiene radicado y consentimiento, pero aún no tiene consultas guardadas.",
        createdAt: fechaUTC(exp.created_at) || ahoraISO,
        tone: "info",
        expedienteId: exp.id,
        numero: exp.numero,
        actionLabel: "Ver expediente",
        route: `/dashboard/expediente/${exp.id}`,
        leido: leidos.has(id),
      });
    }
  }

  // 4. Consultas fallidas recientes, agrupadas por expediente.
  for (const raw of fallosRes.rows as any[]) {
    const fallo: AuditoriaFallo = {
      expediente_id: texto(raw.expediente_id),
      radicado: texto(raw.radicado),
      ultima: texto(raw.ultima),
      intentos: numero(raw.intentos, 1),
    };
    const exp = activosPorId.get(fallo.expediente_id);
    if (!exp) continue;
    const dia = extraerFecha(fallo.ultima);
    const id = `fallo:${fallo.expediente_id}:${dia || extraerFecha(ahoraISO)}`;
    avisos.push({
      id,
      kind: "fallo",
      category: "Consulta",
      title: `Consulta fallida en ${exp.numero}`,
      detail: `No se pudo consultar el radicado ${fallo.radicado || exp.radicado} en los últimos 15 días (${fallo.intentos} intento(s)). Revisa el radicado o inténtalo de nuevo.`,
      createdAt: fechaUTC(fallo.ultima) || ahoraISO,
      tone: "urgente",
      expedienteId: exp.id,
      numero: exp.numero,
      actionLabel: "Ver expediente",
      route: `/dashboard/expediente/${exp.id}`,
      leido: leidos.has(id),
    });
  }

  // 5. Reportes de monitoreo enviados por correo, uno por día.
  for (const raw of reportesRes.rows as any[]) {
    const rep: AuditoriaReporte = {
      dia: extraerFecha(raw.dia),
      casos: numero(raw.casos, 0),
    };
    if (!rep.dia) continue;
    const id = `reporte:${rep.dia}`;
    avisos.push({
      id,
      kind: "reporte",
      category: "Reporte",
      title: "Reporte de monitoreo enviado",
      detail: `Se envió por correo el reporte del ${formatearFecha(rep.dia)} con ${rep.casos} expediente(s) sin movimiento.`,
      createdAt: `${rep.dia}T12:00:00Z`,
      tone: "exito",
      leido: leidos.has(id),
    });
  }

  // 6. Seguimientos próximos a vencer o vencidos.
  for (const s of seguimientos) {
    if (s.estado === "completado" || !s.fecha_limite) continue;
    if (!fechaValida(s.fecha_limite)) continue;
    const restantes = diasDesde(hoy, s.fecha_limite);
    if (restantes === null || restantes > 3) continue;
    const id = `seguimiento:${s.id}:${s.fecha_limite}`;
    const vencido = restantes < 0;
    avisos.push({
      id,
      kind: "seguimiento",
      category: "Seguimiento",
      title: `${vencido ? "Seguimiento vencido" : restantes === 0 ? "Seguimiento vence hoy" : "Seguimiento próximo a vencer"}: ${s.titulo}`,
      detail: `${s.numero ? `Expediente ${s.numero}${s.cliente ? ` · ${s.cliente}` : ""} · ` : ""}Fecha límite: ${formatearFecha(s.fecha_limite)}${vencido ? ` (hace ${Math.abs(restantes)} día(s))` : restantes === 0 ? "" : ` (en ${restantes} día(s))`}.`,
      createdAt: ahoraISO,
      tone: vencido || restantes === 0 ? "urgente" : "atencion",
      expedienteId: s.expediente_id || undefined,
      numero: s.numero || undefined,
      actionLabel: "Abrir expediente",
      route: s.expediente_id ? `/dashboard/expediente/${s.expediente_id}` : undefined,
      leido: leidos.has(id),
    });
  }

  avisos.sort((a, b) => {
    const ta = new Date(a.createdAt).getTime() || 0;
    const tb = new Date(b.createdAt).getTime() || 0;
    return tb - ta || a.title.localeCompare(b.title, "es");
  });
  return avisos;
}

export async function listarAvisos(abogadoId: string): Promise<Aviso[]> {
  return listarAvisosBase(abogadoId);
}

export async function marcarAvisosLeidos(abogadoId: string, ids: string[]): Promise<number> {
  await asegurarTablasReportes();
  const unicos = [...new Set(ids.map((x) => String(x || "").trim()).filter((x) => x && x.length <= 220))];
  const db = getDb();
  for (const id of unicos) {
    await db.execute({
      sql: "INSERT OR IGNORE INTO reporte_avisos_leidos (abogado_id, aviso_id) VALUES (?, ?)",
      args: [abogadoId, id],
    });
  }
  return unicos.length;
}

export async function marcarTodosLosAvisosLeidos(abogadoId: string): Promise<number> {
  const avisos = await listarAvisosBase(abogadoId);
  const pendientes = avisos.filter((a) => !a.leido).map((a) => a.id);
  return marcarAvisosLeidos(abogadoId, pendientes);
}

export async function obtenerResumenReportes(abogadoId: string): Promise<ResumenReportes> {
  const hoy = hoyISO();
  const [cartera, actuaciones, avisos, seguimientos] = await Promise.all([
    obtenerCartera(abogadoId),
    cargarActuaciones(abogadoId),
    listarAvisos(abogadoId),
    listarSeguimientos(abogadoId),
  ]);

  const activos = cartera.filter((e) => e.estado === "activo");
  const procesosQuietos = activos.filter((e) => {
    const f = extraerFecha(e.ultima_actuacion);
    if (!f) return false;
    const dias = diasDesde(f, hoy);
    return dias !== null && dias >= UMBRAL_INACTIVIDAD;
  }).length;
  const hace30 = sumarDias(hoy, -29);
  const actuacionesRecientes = actuaciones.filter((a) => {
    const f = extraerFecha(a.fecha);
    return Boolean(f) && f >= hace30 && f <= hoy;
  }).length;
  const noCompletados = seguimientos.filter((s) => s.estado !== "completado");
  const vencidos = noCompletados.filter((s) => {
    if (!s.fecha_limite || !fechaValida(s.fecha_limite)) return false;
    const restantes = diasDesde(hoy, s.fecha_limite);
    return restantes !== null && restantes < 0;
  }).length;

  return {
    totalExpedientes: cartera.length,
    activos: activos.length,
    cerrados: cartera.length - activos.length,
    conRadicado: cartera.filter((e) => Boolean(e.radicado)).length,
    monitoreados: cartera.filter((e) => Boolean(e.consultado_at)).length,
    procesosQuietos,
    umbralDias: UMBRAL_INACTIVIDAD,
    actuacionesRecientes,
    avisosSinLeer: avisos.filter((a) => !a.leido).length,
    avisosTotal: avisos.length,
    seguimientosPendientes: noCompletados.length,
    seguimientosVencidos: vencidos,
    seguimientosTotal: seguimientos.length,
    actualizadoAt: new Date().toISOString(),
  };
}
