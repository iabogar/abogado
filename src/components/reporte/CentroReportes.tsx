"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Bell,
  BellOff,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  ClipboardList,
  Clock,
  Download,
  FileText,
  FolderOpen,
  Loader2,
  Moon,
  Plus,
  RefreshCw,
  Sun,
  Trash2,
  TriangleAlert,
  WifiOff,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import {
  PRIORIDADES_SEGUIMIENTO,
  TIPOS_REPORTE,
  type Aviso,
  type AvisosRespuesta,
  type EstadoSeguimiento,
  type PrioridadSeguimiento,
  type ReporteGenerado,
  type ResumenReportes,
  type Seguimiento,
  type TipoReporte,
} from "@/lib/reportes/tipos";
import styles from "./reporte.module.css";

type Pestana = "reportes" | "seguimientos" | "avisos";
type Tema = "oscuro" | "claro";
type FiltroAvisos = "no_leidos" | "todos";
type FiltroSeguimientos = "todos" | "pendientes" | "completados";

interface ExpedienteBasico {
  id: string;
  numero: string;
  cliente: string;
  estado?: string;
  radicado?: string;
}

interface FormSeguimiento {
  expediente_id: string;
  titulo: string;
  detalle: string;
  prioridad: PrioridadSeguimiento;
  fecha_limite: string;
}

const FORM_VACIO: FormSeguimiento = {
  expediente_id: "",
  titulo: "",
  detalle: "",
  prioridad: "media",
  fecha_limite: "",
};

const ICONOS_REPORTE: Record<string, LucideIcon> = {
  TriangleAlert,
  CalendarClock,
  Activity,
  FileText,
};

const CORTE_AVISO = 150;

class ApiError extends Error {
  status: number;
  constructor(mensaje: string, status: number) {
    super(mensaje);
    this.status = status;
  }
}

async function apiRequest<T>(url: string, init: RequestInit = {}): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("iabogar_token") : null;
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const res = await fetch(url, { ...init, headers, cache: "no-store" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(
      data?.message || data?.error || `No se pudo completar la solicitud (${res.status})`,
      res.status
    );
  }
  return data as T;
}

function mensajeError(error: unknown): string {
  return error instanceof Error ? error.message : "Error de conexión con el servidor.";
}

function dosDigitos(n: number): string {
  return String(n).padStart(2, "0");
}

function hoyLocalISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${dosDigitos(d.getMonth() + 1)}-${dosDigitos(d.getDate())}`;
}

function sumarDiasLocal(fecha: string, dias: number): string {
  const [a, m, d] = fecha.split("-").map(Number);
  if (!a || !m || !d) return fecha;
  const dt = new Date(Date.UTC(a, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + dias);
  return dt.toISOString().slice(0, 10);
}

function diferenciaDias(desde: string, hasta: string): number | null {
  const [a1, m1, d1] = desde.split("-").map(Number);
  const [a2, m2, d2] = hasta.split("-").map(Number);
  if (!a1 || !m1 || !d1 || !a2 || !m2 || !d2) return null;
  const t1 = Date.UTC(a1, m1 - 1, d1);
  const t2 = Date.UTC(a2, m2 - 1, d2);
  return Math.round((t2 - t1) / 86400000);
}

function formatearFechaCorta(fecha: string): string {
  const solo = (fecha || "").slice(0, 10);
  const [a, m, d] = solo.split("-").map(Number);
  if (!a || !m || !d) return fecha || "—";
  return new Date(Date.UTC(a, m - 1, d))
    .toLocaleDateString("es-CO", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" })
    .replace(/\./g, "");
}

function aFechaISO(fecha: string): string {
  const s = (fecha || "").trim();
  if (!s) return "";
  if (/^\d{4}-\d{2}-\d{2}T/.test(s)) return /[zZ]|[+-]\d{2}:?\d{2}$/.test(s) ? s : `${s}Z`;
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(s)) return `${s.replace(" ", "T")}Z`;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return `${s}T12:00:00Z`;
  return s;
}

function formatearFechaHora(fecha: string): string {
  const iso = aFechaISO(fecha);
  const d = new Date(iso);
  if (!iso || Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("es-CO", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatearCorte(fecha: string): string {
  const iso = aFechaISO(fecha);
  const d = new Date(iso);
  if (!iso || Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("es-CO", { day: "2-digit", month: "short", year: "numeric" }).replace(/\./g, "");
}

function formatearFechaRelativa(fecha: string): string {
  const iso = aFechaISO(fecha);
  const d = new Date(iso);
  if (!iso || Number.isNaN(d.getTime())) return "—";
  const diff = Date.now() - d.getTime();
  if (diff < 60000) return "Ahora";
  const min = Math.floor(diff / 60000);
  if (min < 60) return `Hace ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `Hace ${h}h`;
  const dias = Math.floor(h / 24);
  if (dias === 1) return "Ayer";
  if (dias < 7) return `Hace ${dias} días`;
  return d.toLocaleDateString("es-CO", { day: "2-digit", month: "short" }).replace(/\./g, "");
}

function vencimientoSeguimiento(fecha: string): { texto: string; clase: string } {
  const hoy = hoyLocalISO();
  const diff = diferenciaDias(hoy, fecha);
  if (diff === null) return { texto: formatearFechaCorta(fecha), clase: styles.vencNormal };
  if (diff < 0) return { texto: `Vencido hace ${Math.abs(diff)} día(s)`, clase: styles.vencVencido };
  if (diff === 0) return { texto: "Vence hoy", clase: styles.vencHoy };
  if (diff <= 3) return { texto: `Vence en ${diff} día(s)`, clase: styles.vencProximo };
  return { texto: `Vence ${formatearFechaCorta(fecha)}`, clase: styles.vencNormal };
}

function etiquetaPrioridad(p: PrioridadSeguimiento): string {
  return PRIORIDADES_SEGUIMIENTO.find((x) => x.value === p)?.label || p;
}

function etiquetaEstado(e: EstadoSeguimiento): string {
  if (e === "completado") return "Completado";
  if (e === "en_curso") return "En curso";
  return "Pendiente";
}

function clasePrioridad(p: PrioridadSeguimiento): string {
  if (p === "alta") return styles.prioridadAlta;
  if (p === "baja") return styles.prioridadBaja;
  return styles.prioridadMedia;
}

function claseTono(tono: Aviso["tone"]): string {
  if (tono === "urgente") return styles.tonoUrgente;
  if (tono === "atencion") return styles.tonoAtencion;
  if (tono === "exito") return styles.tonoExito;
  return styles.tonoInfo;
}

function limpiarCelda(valor: string): string {
  const s = String(valor ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
  return /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
}

function escaparCSV(valor: string): string {
  const s = limpiarCelda(valor);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function escaparXML(valor: string): string {
  return limpiarCelda(valor)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function descargarArchivo(nombre: string, contenido: string, tipo: string) {
  const blob = new Blob([contenido], { type: tipo });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = nombre;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function nombreArchivoReporte(reporte: ReporteGenerado, extension: string): string {
  const fecha = (reporte.generatedAt || new Date().toISOString()).slice(0, 10);
  const tipo = reporte.tipo.replace(/[^a-z0-9-]/gi, "-");
  return `IAbogados_Reporte_${tipo}_${fecha}.${extension}`;
}

function exportarCSV(reporte: ReporteGenerado) {
  const lineas = [
    reporte.columns.map(escaparCSV).join(","),
    ...reporte.rows.map((fila) => fila.map(escaparCSV).join(",")),
  ];
  if (reporte.rows.length === 0) {
    lineas.push(`"${escaparCSV("Sin filas para este reporte.")}"`);
  }
  descargarArchivo(
    nombreArchivoReporte(reporte, "csv"),
    "\uFEFF" + lineas.join("\r\n"),
    "text/csv;charset=utf-8;"
  );
}

function exportarExcel(reporte: ReporteGenerado) {
  const celda = (valor: string, estilo?: string) =>
    `<Cell${estilo ? ` ss:StyleID="${estilo}"` : ""}><Data ss:Type="String">${escaparXML(valor)}</Data></Cell>`;
  const fila = (valores: string[], estilos?: string[]) =>
    `<Row>${valores.map((v, i) => celda(v, estilos?.[i])).join("")}</Row>`;

  const filas: string[] = [];
  filas.push(fila([reporte.titulo], ["Titulo"]));
  filas.push(fila(["Generado", formatearFechaHora(reporte.generatedAt)], ["Etiqueta", "Normal"]));
  filas.push("<Row/>");
  for (const s of reporte.summary) {
    filas.push(fila([s.label, s.value], ["Etiqueta", "Valor"]));
  }
  filas.push("<Row/>");
  filas.push(fila(reporte.columns, reporte.columns.map(() => "Encabezado")));
  if (reporte.rows.length > 0) {
    for (const row of reporte.rows) {
      filas.push(fila(row, row.map(() => "Normal")));
    }
  } else {
    filas.push(fila(["Sin filas para este reporte."], ["Normal"]));
  }

  const xml = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Styles>
  <Style ss:ID="Default" ss:Name="Normal">
   <Alignment ss:Vertical="Top" ss:WrapText="1"/>
   <Font ss:FontName="Calibri" ss:Size="11" ss:Color="#231A08"/>
  </Style>
  <Style ss:ID="Titulo">
   <Font ss:FontName="Calibri" ss:Size="15" ss:Bold="1" ss:Color="#7A5200"/>
  </Style>
  <Style ss:ID="Etiqueta">
   <Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#7A5200"/>
  </Style>
  <Style ss:ID="Valor">
   <Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#231A08"/>
  </Style>
  <Style ss:ID="Encabezado">
   <Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#231A08"/>
   <Interior ss:Color="#F3D46A" ss:Pattern="Solid"/>
   <Alignment ss:Vertical="Center" ss:WrapText="1"/>
  </Style>
 </Styles>
 <Worksheet ss:Name="Reporte">
  <Table>
   ${filas.join("\n   ")}
  </Table>
 </Worksheet>
</Workbook>`;

  descargarArchivo(
    nombreArchivoReporte(reporte, "xls"),
    xml,
    "application/vnd.ms-excel;charset=utf-8;"
  );
}

export default function CentroReportes() {
  const router = useRouter();
  const [listo, setListo] = useState(false);
  const [tema, setTema] = useState<Tema>("oscuro");
  const [pestana, setPestana] = useState<Pestana>("reportes");

  const [resumen, setResumen] = useState<ResumenReportes | null>(null);
  const [cargandoResumen, setCargandoResumen] = useState(true);
  const [errorResumen, setErrorResumen] = useState("");
  const [recargando, setRecargando] = useState(false);

  // Reportes
  const [tipoSeleccionado, setTipoSeleccionado] = useState<TipoReporte | null>(null);
  const [reporte, setReporte] = useState<ReporteGenerado | null>(null);
  const [generando, setGenerando] = useState(false);
  const [errorReporte, setErrorReporte] = useState("");
  const [inactividadDias, setInactividadDias] = useState(90);
  const [terminosDias, setTerminosDias] = useState(30);
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");

  // Seguimientos
  const [expedientes, setExpedientes] = useState<ExpedienteBasico[]>([]);
  const [seguimientos, setSeguimientos] = useState<Seguimiento[]>([]);
  const [cargandoSeguimientos, setCargandoSeguimientos] = useState(true);
  const [errorSeguimientos, setErrorSeguimientos] = useState("");
  const [filtroSeguimientos, setFiltroSeguimientos] = useState<FiltroSeguimientos>("todos");
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [formSeguimiento, setFormSeguimiento] = useState<FormSeguimiento>(FORM_VACIO);
  const [guardandoSeguimiento, setGuardandoSeguimiento] = useState(false);
  const [errorFormulario, setErrorFormulario] = useState("");
  const [mensajeSeguimiento, setMensajeSeguimiento] = useState("");
  const [procesandoSeguimiento, setProcesandoSeguimiento] = useState<string | null>(null);

  // Avisos
  const [avisos, setAvisos] = useState<AvisosRespuesta | null>(null);
  const [cargandoAvisos, setCargandoAvisos] = useState(false);
  const [errorAvisos, setErrorAvisos] = useState("");
  const [filtroAvisos, setFiltroAvisos] = useState<FiltroAvisos>("no_leidos");
  const [paginaAvisos, setPaginaAvisos] = useState(1);
  const [versionAvisos, setVersionAvisos] = useState(0);
  const [agruparPorCaso, setAgruparPorCaso] = useState(false);
  const [expandidos, setExpandidos] = useState<Set<string>>(new Set());
  const [procesandoAviso, setProcesandoAviso] = useState(false);

  useEffect(() => {
    try {
      const guardado = localStorage.getItem("iabogar_reporte_tema");
      if (guardado === "claro" || guardado === "oscuro") setTema(guardado);
    } catch {
      // Si el navegador bloquea el almacenamiento, se queda el tema oscuro.
    }
  }, []);

  useEffect(() => {
    const hoy = hoyLocalISO();
    setHasta(hoy);
    setDesde(sumarDiasLocal(hoy, -29));
  }, []);

  const manejarErrorSesion = useCallback(
    (error: unknown) => {
      if (error instanceof ApiError && error.status === 401) {
        router.push("/login");
        return true;
      }
      return false;
    },
    [router]
  );

  const cargarResumen = useCallback(async () => {
    setCargandoResumen(true);
    try {
      const data = await apiRequest<ResumenReportes>("/api/v1/reportes/resumen");
      setResumen(data);
      setErrorResumen("");
    } catch (error) {
      if (manejarErrorSesion(error)) return;
      setErrorResumen(mensajeError(error));
    } finally {
      setCargandoResumen(false);
    }
  }, [manejarErrorSesion]);

  const cargarExpedientes = useCallback(async () => {
    try {
      const data = await apiRequest<{ expedientes?: ExpedienteBasico[] }>("/api/v1/expedientes");
      setExpedientes(Array.isArray(data.expedientes) ? data.expedientes : []);
    } catch (error) {
      manejarErrorSesion(error);
    }
  }, [manejarErrorSesion]);

  const cargarSeguimientos = useCallback(async () => {
    setCargandoSeguimientos(true);
    try {
      const data = await apiRequest<{ seguimientos?: Seguimiento[] }>(
        "/api/v1/reportes/seguimientos"
      );
      setSeguimientos(Array.isArray(data.seguimientos) ? data.seguimientos : []);
      setErrorSeguimientos("");
    } catch (error) {
      if (manejarErrorSesion(error)) return;
      setErrorSeguimientos(mensajeError(error));
    } finally {
      setCargandoSeguimientos(false);
    }
  }, [manejarErrorSesion]);

  useEffect(() => {
    const token = localStorage.getItem("iabogar_token");
    if (!token) {
      router.push("/login");
      return;
    }
    setListo(true);
    void Promise.all([cargarResumen(), cargarSeguimientos(), cargarExpedientes()]);
  }, [router, cargarResumen, cargarSeguimientos, cargarExpedientes]);

  // Avisos: se cargan al abrir la pestaña y cada vez que cambia el filtro, la página o la versión.
  useEffect(() => {
    if (!listo || pestana !== "avisos") return;
    let activo = true;
    setCargandoAvisos(true);
    setErrorAvisos("");
    const soloNoLeidos = filtroAvisos === "no_leidos" ? "1" : "0";
    apiRequest<AvisosRespuesta>(
      `/api/v1/reportes/avisos?page=${paginaAvisos}&pageSize=20&soloNoLeidos=${soloNoLeidos}`
    )
      .then((data) => {
        if (!activo) return;
        setAvisos(data);
        if (data.page !== paginaAvisos) setPaginaAvisos(data.page);
      })
      .catch((error) => {
        if (!activo) return;
        if (manejarErrorSesion(error)) return;
        setErrorAvisos(mensajeError(error));
      })
      .finally(() => {
        if (activo) setCargandoAvisos(false);
      });
    return () => {
      activo = false;
    };
  }, [listo, pestana, filtroAvisos, paginaAvisos, versionAvisos, manejarErrorSesion]);

  const cambiarTema = () => {
    setTema((prev) => {
      const nuevo: Tema = prev === "oscuro" ? "claro" : "oscuro";
      try {
        localStorage.setItem("iabogar_reporte_tema", nuevo);
      } catch {
        // Sin almacenamiento disponible, el cambio aplica solo a esta visita.
      }
      return nuevo;
    });
  };

  const recargarTodo = async () => {
    setRecargando(true);
    try {
      await Promise.all([
        cargarResumen(),
        cargarSeguimientos(),
        cargarExpedientes(),
      ]);
      if (pestana === "avisos") setVersionAvisos((v) => v + 1);
    } finally {
      setRecargando(false);
    }
  };

  // ---------- Reportes ----------
  const metaSeleccionada = TIPOS_REPORTE.find((t) => t.value === tipoSeleccionado) || null;
  const rangoInvalido = Boolean(
    tipoSeleccionado === "actividad" && desde && hasta && desde > hasta
  );

  const seleccionarTipo = (tipo: TipoReporte) => {
    setTipoSeleccionado(tipo);
    setReporte(null);
    setErrorReporte("");
  };

  const volverTipos = () => {
    setTipoSeleccionado(null);
    setReporte(null);
    setErrorReporte("");
  };

  const generar = async () => {
    if (!tipoSeleccionado || generando || rangoInvalido) return;
    setGenerando(true);
    setErrorReporte("");
    try {
      const qs = new URLSearchParams({ tipo: tipoSeleccionado });
      if (tipoSeleccionado === "procesos-quietos") qs.set("dias", String(inactividadDias));
      if (tipoSeleccionado === "terminos") qs.set("dias", String(terminosDias));
      if (tipoSeleccionado === "actividad") {
        qs.set("desde", desde);
        qs.set("hasta", hasta);
      }
      const data = await apiRequest<ReporteGenerado>(`/api/v1/reportes?${qs.toString()}`);
      setReporte(data);
    } catch (error) {
      if (manejarErrorSesion(error)) return;
      setErrorReporte(mensajeError(error));
    } finally {
      setGenerando(false);
    }
  };

  const aplicarPreset = (dias: number) => {
    const hoy = hoyLocalISO();
    setHasta(hoy);
    setDesde(sumarDiasLocal(hoy, -(dias - 1)));
  };

  // ---------- Seguimientos ----------
  const crearSeguimiento = async (e: React.FormEvent) => {
    e.preventDefault();
    if (guardandoSeguimiento) return;
    const titulo = formSeguimiento.titulo.trim();
    if (!formSeguimiento.expediente_id) {
      setErrorFormulario("Selecciona el expediente al que pertenece el seguimiento.");
      return;
    }
    if (titulo.length < 2) {
      setErrorFormulario("Escribe un título de al menos 2 caracteres.");
      return;
    }
    setGuardandoSeguimiento(true);
    setErrorFormulario("");
    try {
      await apiRequest("/api/v1/reportes/seguimientos", {
        method: "POST",
        body: JSON.stringify({
          expediente_id: formSeguimiento.expediente_id,
          titulo,
          detalle: formSeguimiento.detalle.trim(),
          prioridad: formSeguimiento.prioridad,
          fecha_limite: formSeguimiento.fecha_limite,
        }),
      });
      setFormSeguimiento(FORM_VACIO);
      setMostrarFormulario(false);
      setMensajeSeguimiento("Seguimiento creado.");
      await Promise.all([cargarSeguimientos(), cargarResumen()]);
    } catch (error) {
      if (manejarErrorSesion(error)) return;
      setErrorFormulario(mensajeError(error));
    } finally {
      setGuardandoSeguimiento(false);
    }
  };

  const alternarSeguimiento = async (s: Seguimiento) => {
    if (procesandoSeguimiento) return;
    const nuevoEstado: EstadoSeguimiento = s.estado === "completado" ? "pendiente" : "completado";
    setProcesandoSeguimiento(s.id);
    try {
      await apiRequest(`/api/v1/reportes/seguimientos/${encodeURIComponent(s.id)}`, {
        method: "PATCH",
        body: JSON.stringify({ estado: nuevoEstado }),
      });
      setMensajeSeguimiento(
        nuevoEstado === "completado"
          ? "Seguimiento marcado como completado."
          : "Seguimiento reabierto."
      );
      await Promise.all([cargarSeguimientos(), cargarResumen()]);
    } catch (error) {
      if (manejarErrorSesion(error)) return;
      setErrorSeguimientos(mensajeError(error));
    } finally {
      setProcesandoSeguimiento(null);
    }
  };

  const eliminarSeguimiento = async (s: Seguimiento) => {
    if (procesandoSeguimiento) return;
    const confirmar = window.confirm(`¿Eliminar el seguimiento "${s.titulo}"?`);
    if (!confirmar) return;
    setProcesandoSeguimiento(s.id);
    try {
      await apiRequest(`/api/v1/reportes/seguimientos/${encodeURIComponent(s.id)}`, {
        method: "DELETE",
      });
      setMensajeSeguimiento("Seguimiento eliminado.");
      await Promise.all([cargarSeguimientos(), cargarResumen()]);
    } catch (error) {
      if (manejarErrorSesion(error)) return;
      setErrorSeguimientos(mensajeError(error));
    } finally {
      setProcesandoSeguimiento(null);
    }
  };

  const seguimientosVisibles = useMemo(() => {
    if (filtroSeguimientos === "pendientes") {
      return seguimientos.filter((s) => s.estado !== "completado");
    }
    if (filtroSeguimientos === "completados") {
      return seguimientos.filter((s) => s.estado === "completado");
    }
    return seguimientos;
  }, [seguimientos, filtroSeguimientos]);

  const conteoSeguimientos = useMemo(() => {
    const pendientes = seguimientos.filter((s) => s.estado !== "completado");
    const vencidos = pendientes.filter((s) => {
      if (!s.fecha_limite) return false;
      const diff = diferenciaDias(hoyLocalISO(), s.fecha_limite);
      return diff !== null && diff < 0;
    }).length;
    return {
      total: seguimientos.length,
      pendientes: pendientes.length,
      vencidos,
      completados: seguimientos.length - pendientes.length,
    };
  }, [seguimientos]);

  // ---------- Avisos ----------
  const itemsAvisos = avisos?.items || [];
  const unreadCount = avisos?.unreadCount ?? resumen?.avisosSinLeer ?? 0;
  const hayGrupos = useMemo(() => {
    const vistos = new Set<string>();
    for (const a of itemsAvisos) {
      if (!a.expedienteId) continue;
      if (vistos.has(a.expedienteId)) return true;
      vistos.add(a.expedienteId);
    }
    return false;
  }, [itemsAvisos]);

  const gruposAvisos = useMemo(() => {
    if (!agruparPorCaso) return null;
    const mapa = new Map<string, { clave: string; numero: string; items: Aviso[] }>();
    for (const a of itemsAvisos) {
      const clave = a.expedienteId ? `caso:${a.expedienteId}` : `aviso:${a.id}`;
      let grupo = mapa.get(clave);
      if (!grupo) {
        grupo = { clave, numero: a.numero || "", items: [] };
        mapa.set(clave, grupo);
      }
      grupo.items.push(a);
    }
    return [...mapa.values()];
  }, [itemsAvisos, agruparPorCaso]);

  const cambiarFiltroAvisos = (filtro: FiltroAvisos) => {
    setFiltroAvisos(filtro);
    setPaginaAvisos(1);
    setExpandidos(new Set());
  };

  const cambiarPaginaAvisos = (pagina: number) => {
    setPaginaAvisos(pagina);
    setExpandidos(new Set());
  };

  const alternarExpandido = (id: string) => {
    setExpandidos((prev) => {
      const nuevo = new Set(prev);
      if (nuevo.has(id)) nuevo.delete(id);
      else nuevo.add(id);
      return nuevo;
    });
  };

  const marcarAviso = async (id: string) => {
    if (procesandoAviso) return;
    setProcesandoAviso(true);
    try {
      const data = await apiRequest<{ unreadCount?: number }>("/api/v1/reportes/avisos", {
        method: "POST",
        body: JSON.stringify({ accion: "marcar", id }),
      });
      const restantes = typeof data.unreadCount === "number" ? data.unreadCount : null;
      if (restantes !== null) {
        setResumen((prev) => (prev ? { ...prev, avisosSinLeer: restantes } : prev));
      }
      setVersionAvisos((v) => v + 1);
    } catch (error) {
      if (manejarErrorSesion(error)) return;
      setErrorAvisos(mensajeError(error));
    } finally {
      setProcesandoAviso(false);
    }
  };

  const marcarTodas = async () => {
    if (procesandoAviso) return;
    setProcesandoAviso(true);
    try {
      const data = await apiRequest<{ unreadCount?: number }>("/api/v1/reportes/avisos", {
        method: "POST",
        body: JSON.stringify({ accion: "marcar-todas" }),
      });
      const restantes = typeof data.unreadCount === "number" ? data.unreadCount : 0;
      setResumen((prev) => (prev ? { ...prev, avisosSinLeer: restantes } : prev));
      setPaginaAvisos(1);
      setVersionAvisos((v) => v + 1);
    } catch (error) {
      if (manejarErrorSesion(error)) return;
      setErrorAvisos(mensajeError(error));
    } finally {
      setProcesandoAviso(false);
    }
  };

  const abrirAviso = (aviso: Aviso) => {
    if (!aviso.leido) void marcarAviso(aviso.id);
    if (aviso.route) router.push(aviso.route);
  };

  const renderAviso = (aviso: Aviso) => {
    const esLargo = aviso.detail.length > CORTE_AVISO;
    const abierto = expandidos.has(aviso.id);
    const detalleVisible =
      abierto || !esLargo
        ? aviso.detail
        : `${aviso.detail.slice(0, CORTE_AVISO).trimEnd()}…`;
    return (
      <article
        key={aviso.id}
        className={`${styles.aviso} ${!aviso.leido ? styles.avisoNoLeido : ""}`}
        role={aviso.route ? "button" : undefined}
        tabIndex={aviso.route ? 0 : undefined}
        onClick={() => abrirAviso(aviso)}
        onKeyDown={(e) => {
          if (e.key !== "Enter" && e.key !== " ") return;
          if ((e.target as HTMLElement).closest("button, a")) return;
          e.preventDefault();
          abrirAviso(aviso);
        }}
      >
        <span
          className={`${styles.avisoPunto} ${!aviso.leido ? styles.avisoPuntoNoLeido : ""}`}
          aria-hidden="true"
        />
        <div className={styles.avisoCuerpo}>
          <div className={styles.avisoCabecera}>
            <span className={styles.avisoTitulo}>{aviso.title}</span>
            <span className={`${styles.avisoCategoria} ${claseTono(aviso.tone)}`}>
              {aviso.category}
            </span>
            <span className={styles.avisoTiempo}>{formatearFechaRelativa(aviso.createdAt)}</span>
          </div>
          <p className={styles.avisoTexto}>{detalleVisible}</p>
          {esLargo && (
            <button
              type="button"
              className={styles.avisoMas}
              onClick={(e) => {
                e.stopPropagation();
                alternarExpandido(aviso.id);
              }}
              aria-expanded={abierto}
            >
              {abierto ? "Ver menos" : "Ver más"}
            </button>
          )}
          {aviso.route && aviso.actionLabel && (
            <button
              type="button"
              className={styles.avisoCta}
              onClick={(e) => {
                e.stopPropagation();
                abrirAviso(aviso);
              }}
            >
              {aviso.actionLabel}
            </button>
          )}
        </div>
        {!aviso.leido && (
          <div className={styles.avisoAcciones} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className={styles.avisoLeidoBtn}
              onClick={(e) => {
                e.stopPropagation();
                void marcarAviso(aviso.id);
              }}
              aria-label="Marcar como leída"
              title="Marcar como leída"
              disabled={procesandoAviso}
            >
              <Check size={15} />
            </button>
          </div>
        )}
      </article>
    );
  };

  if (!listo) {
    return (
      <main className={styles.pagina} data-tema={tema}>
        <div className={styles.pantallaCarga}>
          <div className={styles.cargador} />
          <p>Preparando tu centro de reportes…</p>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.pagina} data-tema={tema}>
      <div className={styles.contenedor}>
        <header className={styles.encabezado}>
          <div>
            <p className={styles.saludo}>IAbogados · Centro de reportes</p>
            <h1 className={styles.titulo}>Reporte</h1>
            <p className={styles.subtitulo}>
              Informes de tu cartera, seguimientos programados y avisos de tus procesos en un solo lugar.
            </p>
          </div>
          <div className={styles.botones}>
            <Link
              href="/dashboard"
              className={styles.botonRedondo}
              aria-label="Volver al dashboard"
              title="Volver al dashboard"
            >
              <ArrowLeft size={17} />
            </Link>
            <button
              type="button"
              onClick={cambiarTema}
              className={`${styles.botonRedondo} ${styles.botonTema}`}
              aria-label={tema === "oscuro" ? "Cambiar a modo día" : "Cambiar a modo noche"}
              title={tema === "oscuro" ? "Cambiar a modo día" : "Cambiar a modo noche"}
            >
              {tema === "oscuro" ? <Sun size={16} /> : <Moon size={16} />}
              <span>{tema === "oscuro" ? "Día" : "Noche"}</span>
            </button>
            <button
              type="button"
              onClick={() => void recargarTodo()}
              className={`${styles.botonRedondo} ${styles.botonAcento}`}
              aria-label="Actualizar reportes"
              title="Actualizar reportes"
              disabled={recargando}
            >
              <RefreshCw size={16} className={recargando ? styles.girando : ""} />
            </button>
          </div>
        </header>

        <section className={styles.heroe} aria-label="Resumen del centro de reportes">
          <div className={styles.heroeLiquido} style={{ height: "58%" }} aria-hidden="true" />
          <div className={styles.heroeContenido}>
            <div className={styles.heroeFila}>
              <span className={styles.heroeEtiqueta}>
                <ClipboardList size={15} aria-hidden="true" />
                Resumen de Reporte
              </span>
              <span className={styles.heroeRayo} aria-hidden="true">
                <Zap size={15} />
              </span>
            </div>
            <div className={styles.heroeCentro}>
              <p className={styles.heroeNumero}>
                {resumen ? resumen.totalExpedientes.toLocaleString("es-CO") : "—"}
                <small>expedientes</small>
              </p>
              <div className={styles.heroeLado}>
                <span>Corte</span>
                <strong>{resumen ? formatearCorte(resumen.actualizadoAt) : "—"}</strong>
              </div>
            </div>
            <div className={styles.heroePie}>
              <span>
                <strong>{resumen ? resumen.activos : "—"}</strong> activos
              </span>
              <span>
                <strong>{resumen ? resumen.procesosQuietos : "—"}</strong> procesos quietos
              </span>
              <span>
                <strong>{resumen ? resumen.avisosSinLeer : "—"}</strong> avisos sin leer
              </span>
              <span>
                <strong>{resumen ? resumen.seguimientosPendientes : "—"}</strong> seguimientos abiertos
              </span>
            </div>
          </div>
        </section>

        {errorResumen && (
          <div className={styles.alertaError} role="alert">
            <AlertTriangle size={16} aria-hidden="true" />
            <span className={styles.alertaErrorTexto}>{errorResumen}</span>
            <button
              type="button"
              className={styles.alertaErrorCerrar}
              onClick={() => void cargarResumen()}
              aria-label="Reintentar resumen"
              title="Reintentar"
            >
              <RefreshCw size={14} />
            </button>
          </div>
        )}

        <nav className={styles.pestanas} aria-label="Secciones de Reporte">
          <button
            type="button"
            className={`${styles.pestana} ${pestana === "reportes" ? styles.pestanaActiva : ""}`}
            onClick={() => setPestana("reportes")}
            aria-pressed={pestana === "reportes"}
          >
            <FileText size={16} aria-hidden="true" />
            Reportes
          </button>
          <button
            type="button"
            className={`${styles.pestana} ${pestana === "seguimientos" ? styles.pestanaActiva : ""}`}
            onClick={() => setPestana("seguimientos")}
            aria-pressed={pestana === "seguimientos"}
          >
            <ClipboardList size={16} aria-hidden="true" />
            Seguimientos
            {conteoSeguimientos.pendientes > 0 && (
              <span className={styles.pestanaCuenta}>{conteoSeguimientos.pendientes}</span>
            )}
          </button>
          <button
            type="button"
            className={`${styles.pestana} ${pestana === "avisos" ? styles.pestanaActiva : ""}`}
            onClick={() => setPestana("avisos")}
            aria-pressed={pestana === "avisos"}
          >
            <Bell size={16} aria-hidden="true" />
            Avisos
            {unreadCount > 0 && (
              <span className={`${styles.pestanaCuenta} ${styles.pestanaCuentaAlerta}`}>
                {unreadCount}
              </span>
            )}
          </button>
        </nav>

        {pestana === "reportes" && (
          <section aria-label="Reportes">
            {!tipoSeleccionado ? (
              <div className={styles.tarjeta}>
                <div className={styles.graficaCabecera}>
                  <span className={styles.graficaIcono}>
                    <FileText size={15} aria-hidden="true" />
                  </span>
                  <div>
                    <h2>Elige un reporte</h2>
                    <p>Genera informes de tu cartera con los datos de monitoreo guardados en IAbogados.</p>
                  </div>
                </div>
                <div className={styles.tiposGrid}>
                  {TIPOS_REPORTE.map((tipo) => {
                    const Icono = ICONOS_REPORTE[tipo.icono] || FileText;
                    return (
                      <button
                        key={tipo.value}
                        type="button"
                        className={styles.tipoReporte}
                        onClick={() => seleccionarTipo(tipo.value)}
                      >
                        <span className={styles.tipoIcono}>
                          <Icono size={22} aria-hidden="true" />
                        </span>
                        <h3>{tipo.label}</h3>
                        <p>{tipo.description}</p>
                        <span className={styles.tipoFlecha} aria-hidden="true">
                          <ChevronRight size={16} />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className={`${styles.tarjeta} ${styles.reportePanel}`}>
                <div className={styles.reporteCabecera}>
                  <button type="button" className={styles.botonVolver} onClick={volverTipos}>
                    <ChevronLeft size={16} aria-hidden="true" />
                    Volver
                  </button>
                  <h2>{metaSeleccionada?.label}</h2>
                </div>

                {errorReporte && (
                  <div className={styles.alertaError} role="alert">
                    <AlertTriangle size={16} aria-hidden="true" />
                    <span className={styles.alertaErrorTexto}>{errorReporte}</span>
                    <button
                      type="button"
                      className={styles.alertaErrorCerrar}
                      onClick={() => setErrorReporte("")}
                      aria-label="Cerrar alerta"
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}

                {reporte ? (
                  <>
                    <div className={styles.reporteMeta}>
                      <span>Generado: {formatearFechaHora(reporte.generatedAt)}</span>
                      <div className={styles.reporteAcciones}>
                        <button
                          type="button"
                          className={styles.botonOro}
                          onClick={() => exportarExcel(reporte)}
                        >
                          <Download size={14} aria-hidden="true" />
                          Descargar Excel
                        </button>
                        <button
                          type="button"
                          className={styles.botonSecundario}
                          onClick={() => exportarCSV(reporte)}
                        >
                          <Download size={14} aria-hidden="true" />
                          Exportar CSV
                        </button>
                      </div>
                    </div>

                    {reporte.summary.length > 0 && (
                      <div className={styles.reporteResumen}>
                        {reporte.summary.map((item) => (
                          <div key={item.label} className={styles.resumenItem}>
                            <span className={styles.resumenLabel}>{item.label}</span>
                            <strong className={styles.resumenValor}>{item.value}</strong>
                          </div>
                        ))}
                      </div>
                    )}

                    <div
                      className={styles.tablaWrap}
                      tabIndex={0}
                      role="region"
                      aria-label={reporte.titulo}
                    >
                      <table className={styles.tabla}>
                        <thead>
                          <tr>
                            {reporte.columns.map((columna) => (
                              <th key={columna}>{columna}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {reporte.rows.length === 0 ? (
                            <tr>
                              <td colSpan={reporte.columns.length} className={styles.tablaVacia}>
                                El informe no devolvió filas. Puedes volver y revisar las opciones antes de generar otro.
                              </td>
                            </tr>
                          ) : (
                            reporte.rows.map((fila, indice) => (
                              <tr key={`${reporte.tipo}-${indice}`}>
                                {fila.map((valor, i) => (
                                  <td key={i}>{valor || "—"}</td>
                                ))}
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>

                    <div className={styles.reportePie}>
                      {tipoSeleccionado !== "cartera" && (
                        <button
                          type="button"
                          className={styles.botonSecundario}
                          onClick={() => setReporte(null)}
                          disabled={generando}
                        >
                          Cambiar período
                        </button>
                      )}
                      <button
                        type="button"
                        className={styles.botonOro}
                        onClick={() => void generar()}
                        disabled={generando}
                      >
                        {generando ? (
                          <Loader2 size={14} className={styles.girando} aria-hidden="true" />
                        ) : (
                          <RefreshCw size={14} aria-hidden="true" />
                        )}
                        {generando ? "Generando…" : "Regenerar"}
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <p className={styles.configDescripcion}>{metaSeleccionada?.description}</p>

                    {tipoSeleccionado === "procesos-quietos" && (
                      <div className={styles.controles}>
                        <label className={styles.campo}>
                          <span className={styles.campoEtiqueta}>Sin moverse desde hace</span>
                          <div className={styles.selectConIcono}>
                            <select
                              value={inactividadDias}
                              onChange={(e) => setInactividadDias(Number(e.target.value))}
                              disabled={generando}
                            >
                              <option value={60}>2 meses</option>
                              <option value={90}>3 meses</option>
                              <option value={180}>6 meses</option>
                              <option value={365}>1 año</option>
                            </select>
                            <ChevronDown size={16} aria-hidden="true" />
                          </div>
                        </label>
                      </div>
                    )}

                    {tipoSeleccionado === "terminos" && (
                      <div className={styles.controles}>
                        <label className={styles.campo}>
                          <span className={styles.campoEtiqueta}>Estados de los últimos</span>
                          <div className={styles.selectConIcono}>
                            <select
                              value={terminosDias}
                              onChange={(e) => setTerminosDias(Number(e.target.value))}
                              disabled={generando}
                            >
                              <option value={7}>7 días</option>
                              <option value={15}>15 días</option>
                              <option value={30}>30 días</option>
                              <option value={90}>90 días</option>
                            </select>
                            <ChevronDown size={16} aria-hidden="true" />
                          </div>
                        </label>
                      </div>
                    )}

                    {tipoSeleccionado === "actividad" && (
                      <>
                        <p className={styles.configDescripcion}>
                          Este informe usa las actuaciones disponibles en tu cartera entre dos fechas.
                        </p>
                        <div className={styles.presets} role="group" aria-label="Períodos hasta hoy">
                          {[7, 15, 30].map((dias) => (
                            <button
                              key={dias}
                              type="button"
                              className={styles.botonPreset}
                              onClick={() => aplicarPreset(dias)}
                              disabled={generando}
                            >
                              Últimos {dias} días
                            </button>
                          ))}
                        </div>
                        <div className={styles.controles}>
                          <label className={styles.campo}>
                            <span className={styles.campoEtiqueta}>Desde</span>
                            <input
                              type="date"
                              value={desde}
                              onChange={(e) => setDesde(e.target.value)}
                              disabled={generando}
                              aria-invalid={rangoInvalido}
                            />
                          </label>
                          <label className={styles.campo}>
                            <span className={styles.campoEtiqueta}>Hasta</span>
                            <input
                              type="date"
                              value={hasta}
                              onChange={(e) => setHasta(e.target.value)}
                              disabled={generando}
                              aria-invalid={rangoInvalido}
                            />
                          </label>
                        </div>
                        {rangoInvalido && (
                          <p className={styles.errorRango} role="alert">
                            La fecha inicial debe ser anterior o igual a la fecha final.
                          </p>
                        )}
                      </>
                    )}

                    {tipoSeleccionado === "cartera" && (
                      <p className={styles.configDescripcion}>
                        Incluye todos tus expedientes, activos y cerrados, con despacho, actuaciones y última consulta.
                      </p>
                    )}

                    <div className={styles.reporteAcciones}>
                      <button
                        type="button"
                        className={styles.botonOro}
                        onClick={() => void generar()}
                        disabled={generando || rangoInvalido}
                      >
                        {generando ? (
                          <Loader2 size={15} className={styles.girando} aria-hidden="true" />
                        ) : (
                          <FileText size={15} aria-hidden="true" />
                        )}
                        {generando ? "Generando…" : "Generar informe"}
                      </button>
                    </div>

                    {generando && (
                      <div className={styles.esqueleto} aria-hidden="true">
                        <div className={styles.esqueletoLinea} />
                        <div className={styles.esqueletoLinea} />
                        <div className={styles.esqueletoLinea} />
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </section>
        )}

        {pestana === "seguimientos" && (
          <section className={styles.seccion} aria-label="Seguimientos">
            <div className={styles.seccionCabecera}>
              <div className={styles.graficaCabecera}>
                <span className={styles.graficaIcono}>
                  <ClipboardList size={15} aria-hidden="true" />
                </span>
                <div>
                  <h2>Seguimientos</h2>
                  <p>Organiza las tareas de impulso, control y contacto de tus expedientes.</p>
                </div>
              </div>
              <button
                type="button"
                className={styles.botonOro}
                onClick={() => {
                  setMostrarFormulario((v) => !v);
                  setErrorFormulario("");
                  setMensajeSeguimiento("");
                }}
              >
                {mostrarFormulario ? (
                  <X size={15} aria-hidden="true" />
                ) : (
                  <Plus size={15} aria-hidden="true" />
                )}
                {mostrarFormulario ? "Cerrar" : "Nuevo seguimiento"}
              </button>
            </div>

            {mensajeSeguimiento && (
              <div className={styles.alertaOk} role="status">
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>{mensajeSeguimiento}</span>
                <button
                  type="button"
                  className={styles.alertaErrorCerrar}
                  onClick={() => setMensajeSeguimiento("")}
                  aria-label="Cerrar mensaje"
                >
                  <X size={14} />
                </button>
              </div>
            )}

            {mostrarFormulario && (
              <form className={styles.formSeguimiento} onSubmit={crearSeguimiento}>
                <div className={styles.formGrid}>
                  <label className={styles.campo}>
                    <span className={styles.campoEtiqueta}>Expediente *</span>
                    <div className={styles.selectConIcono}>
                      <select
                        value={formSeguimiento.expediente_id}
                        onChange={(e) =>
                          setFormSeguimiento({ ...formSeguimiento, expediente_id: e.target.value })
                        }
                        disabled={guardandoSeguimiento || expedientes.length === 0}
                        required
                      >
                        <option value="">
                          {expedientes.length === 0 ? "Sin expedientes disponibles" : "Selecciona un expediente"}
                        </option>
                        {expedientes.map((exp) => (
                          <option key={exp.id} value={exp.id}>
                            {exp.numero} · {exp.cliente}
                          </option>
                        ))}
                      </select>
                      <ChevronDown size={16} aria-hidden="true" />
                    </div>
                  </label>

                  <label className={styles.campo}>
                    <span className={styles.campoEtiqueta}>Prioridad</span>
                    <div className={styles.selectConIcono}>
                      <select
                        value={formSeguimiento.prioridad}
                        onChange={(e) =>
                          setFormSeguimiento({
                            ...formSeguimiento,
                            prioridad: e.target.value as PrioridadSeguimiento,
                          })
                        }
                        disabled={guardandoSeguimiento}
                      >
                        {PRIORIDADES_SEGUIMIENTO.map((p) => (
                          <option key={p.value} value={p.value}>
                            {p.label}
                          </option>
                        ))}
                      </select>
                      <ChevronDown size={16} aria-hidden="true" />
                    </div>
                  </label>

                  <label className={styles.campo}>
                    <span className={styles.campoEtiqueta}>Título *</span>
                    <input
                      type="text"
                      value={formSeguimiento.titulo}
                      onChange={(e) =>
                        setFormSeguimiento({ ...formSeguimiento, titulo: e.target.value })
                      }
                      placeholder="Ej: Impulsar proceso, revisar término, llamar al cliente"
                      maxLength={160}
                      disabled={guardandoSeguimiento}
                      required
                    />
                  </label>

                  <label className={styles.campo}>
                    <span className={styles.campoEtiqueta}>Fecha límite</span>
                    <input
                      type="date"
                      value={formSeguimiento.fecha_limite}
                      onChange={(e) =>
                        setFormSeguimiento({ ...formSeguimiento, fecha_limite: e.target.value })
                      }
                      disabled={guardandoSeguimiento}
                    />
                  </label>

                  <label className={`${styles.campo} ${styles.campoAncho}`}>
                    <span className={styles.campoEtiqueta}>Detalle</span>
                    <textarea
                      rows={3}
                      value={formSeguimiento.detalle}
                      onChange={(e) =>
                        setFormSeguimiento({ ...formSeguimiento, detalle: e.target.value })
                      }
                      placeholder="Notas, gestiones o recordatorios para este seguimiento"
                      maxLength={2000}
                      disabled={guardandoSeguimiento}
                    />
                  </label>
                </div>

                {expedientes.length === 0 && (
                  <p className={styles.formNota}>
                    Aún no tienes expedientes.{" "}
                    <Link href="/dashboard#expedientes">Crea uno en el dashboard</Link> para programar seguimientos.
                  </p>
                )}

                {errorFormulario && (
                  <div className={styles.alertaError} role="alert">
                    <AlertTriangle size={16} aria-hidden="true" />
                    <span className={styles.alertaErrorTexto}>{errorFormulario}</span>
                  </div>
                )}

                <div className={styles.formAcciones}>
                  <button
                    type="button"
                    className={styles.botonSecundario}
                    onClick={() => {
                      setMostrarFormulario(false);
                      setErrorFormulario("");
                    }}
                    disabled={guardandoSeguimiento}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className={styles.botonOro}
                    disabled={guardandoSeguimiento || expedientes.length === 0}
                  >
                    {guardandoSeguimiento ? (
                      <Loader2 size={14} className={styles.girando} aria-hidden="true" />
                    ) : (
                      <Plus size={14} aria-hidden="true" />
                    )}
                    {guardandoSeguimiento ? "Guardando…" : "Guardar seguimiento"}
                  </button>
                </div>
              </form>
            )}

            <div className={styles.metricas}>
              <div className={styles.metrica}>
                <span className={styles.metricaLabel}>Abiertos</span>
                <strong className={styles.metricaValor}>{conteoSeguimientos.pendientes}</strong>
              </div>
              <div className={`${styles.metrica} ${conteoSeguimientos.vencidos > 0 ? styles.metricaAlerta : ""}`}>
                <span className={styles.metricaLabel}>Vencidos</span>
                <strong className={styles.metricaValor}>{conteoSeguimientos.vencidos}</strong>
              </div>
              <div className={styles.metrica}>
                <span className={styles.metricaLabel}>Completados</span>
                <strong className={styles.metricaValor}>{conteoSeguimientos.completados}</strong>
              </div>
            </div>

            <div className={styles.filtrosFila}>
              <div className={styles.chips} role="group" aria-label="Filtrar seguimientos">
                {(
                  [
                    { id: "todos", label: `Todos (${conteoSeguimientos.total})` },
                    { id: "pendientes", label: `Pendientes (${conteoSeguimientos.pendientes})` },
                    { id: "completados", label: `Completados (${conteoSeguimientos.completados})` },
                  ] as { id: FiltroSeguimientos; label: string }[]
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    className={`${styles.chip} ${filtroSeguimientos === f.id ? styles.chipActivo : ""}`}
                    onClick={() => setFiltroSeguimientos(f.id)}
                    aria-pressed={filtroSeguimientos === f.id}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {cargandoSeguimientos && seguimientos.length === 0 ? (
              <div className={`${styles.tarjeta} ${styles.estadoCaja}`}>
                <div className={styles.cargador} />
                <p className={styles.estadoTexto}>Cargando seguimientos…</p>
              </div>
            ) : errorSeguimientos && seguimientos.length === 0 ? (
              <div className={`${styles.tarjeta} ${styles.estadoCaja}`}>
                <span className={styles.estadoIcono}>
                  <WifiOff size={22} aria-hidden="true" />
                </span>
                <h3>No pudimos cargar tus seguimientos</h3>
                <p className={styles.estadoTexto}>{errorSeguimientos}</p>
                <button
                  type="button"
                  className={styles.botonReintentar}
                  onClick={() => void cargarSeguimientos()}
                >
                  Reintentar
                </button>
              </div>
            ) : seguimientosVisibles.length === 0 ? (
              <div className={`${styles.tarjeta} ${styles.estadoCaja}`}>
                <span className={styles.estadoIcono}>
                  <ClipboardList size={22} aria-hidden="true" />
                </span>
                <h3>
                  {seguimientos.length === 0
                    ? "Aún no tienes seguimientos"
                    : "No hay seguimientos en este filtro"}
                </h3>
                <p className={styles.estadoTexto}>
                  {seguimientos.length === 0
                    ? "Programa una tarea para impulsar un proceso, vigilar un término o hacer seguimiento a tu cliente."
                    : "Cambia el filtro para ver los seguimientos de los otros estados."}
                </p>
                {seguimientos.length === 0 && (
                  <button
                    type="button"
                    className={styles.botonOro}
                    onClick={() => setMostrarFormulario(true)}
                  >
                    <Plus size={15} aria-hidden="true" />
                    Nuevo seguimiento
                  </button>
                )}
              </div>
            ) : (
              <div className={styles.listaSeguimientos}>
                {seguimientosVisibles.map((s) => {
                  const venc = s.fecha_limite ? vencimientoSeguimiento(s.fecha_limite) : null;
                  const completado = s.estado === "completado";
                  const ocupado = procesandoSeguimiento === s.id;
                  return (
                    <article
                      key={s.id}
                      className={`${styles.seguimiento} ${completado ? styles.seguimientoCompletado : ""}`}
                    >
                      <button
                        type="button"
                        className={`${styles.checkSeguimiento} ${completado ? styles.checkSeguimientoActivo : ""}`}
                        onClick={() => void alternarSeguimiento(s)}
                        disabled={Boolean(procesandoSeguimiento)}
                        aria-label={completado ? "Reabrir seguimiento" : "Marcar como completado"}
                        title={completado ? "Reabrir seguimiento" : "Marcar como completado"}
                      >
                        {ocupado ? (
                          <Loader2 size={14} className={styles.girando} aria-hidden="true" />
                        ) : completado ? (
                          <Check size={15} aria-hidden="true" />
                        ) : null}
                      </button>

                      <div className={styles.seguimientoCuerpo}>
                        <div className={styles.seguimientoTop}>
                          <h3 className={styles.seguimientoTitulo}>{s.titulo}</h3>
                          <div className={styles.seguimientoEtiquetas}>
                            <span className={`${styles.prioridad} ${clasePrioridad(s.prioridad)}`}>
                              {etiquetaPrioridad(s.prioridad)}
                            </span>
                            {venc && !completado && (
                              <span className={`${styles.vencimiento} ${venc.clase}`}>
                                <Clock size={12} aria-hidden="true" />
                                {venc.texto}
                              </span>
                            )}
                          </div>
                        </div>

                        {s.detalle && <p className={styles.seguimientoDetalle}>{s.detalle}</p>}

                        <div className={styles.seguimientoPie}>
                          <span className={styles.seguimientoExpediente}>
                            <FolderOpen size={13} aria-hidden="true" />
                            {s.numero ? (
                              <Link href={`/dashboard/expediente/${s.expediente_id}`}>
                                {s.numero} · {s.cliente}
                              </Link>
                            ) : (
                              "Expediente"
                            )}
                          </span>
                          <span className={styles.seguimientoEstado}>
                            {etiquetaEstado(s.estado)}
                            {completado && s.completed_at
                              ? ` · ${formatearFechaCorta(s.completed_at)}`
                              : ""}
                          </span>
                        </div>
                      </div>

                      <div className={styles.seguimientoAcciones}>
                        {s.numero && (
                          <Link
                            href={`/dashboard/expediente/${s.expediente_id}`}
                            className={styles.botonIcono}
                            title="Abrir expediente"
                            aria-label="Abrir expediente"
                          >
                            <FolderOpen size={16} aria-hidden="true" />
                          </Link>
                        )}
                        <button
                          type="button"
                          className={`${styles.botonIcono} ${styles.botonIconoPeligro}`}
                          onClick={() => void eliminarSeguimiento(s)}
                          disabled={Boolean(procesandoSeguimiento)}
                          title="Eliminar seguimiento"
                          aria-label="Eliminar seguimiento"
                        >
                          <Trash2 size={16} aria-hidden="true" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {pestana === "avisos" && (
          <section className={styles.seccion} aria-label="Avisos">
            <div className={styles.seccionCabecera}>
              <div className={styles.graficaCabecera}>
                <span className={styles.graficaIcono}>
                  <Bell size={15} aria-hidden="true" />
                </span>
                <div>
                  <h2>Avisos de IAbogados</h2>
                  <p>Novedades de tus procesos, consultas, reportes y seguimientos.</p>
                </div>
              </div>
              <div className={styles.avisosAcciones}>
                <div className={styles.segmentado} role="group" aria-label="Filtrar avisos">
                  <button
                    type="button"
                    className={filtroAvisos === "no_leidos" ? styles.segmentoActivo : ""}
                    onClick={() => cambiarFiltroAvisos("no_leidos")}
                    aria-pressed={filtroAvisos === "no_leidos"}
                  >
                    Sin leer
                  </button>
                  <button
                    type="button"
                    className={filtroAvisos === "todos" ? styles.segmentoActivo : ""}
                    onClick={() => cambiarFiltroAvisos("todos")}
                    aria-pressed={filtroAvisos === "todos"}
                  >
                    Todos
                  </button>
                </div>
                <button
                  type="button"
                  className={styles.botonSecundario}
                  onClick={() => void marcarTodas()}
                  disabled={procesandoAviso || unreadCount === 0}
                >
                  <Check size={14} aria-hidden="true" />
                  Marcar todas como leídas
                </button>
              </div>
            </div>

            <div className={styles.avisosBarra}>
              <span className={styles.insignia}>
                <Bell size={13} aria-hidden="true" />
                {unreadCount} sin leer
              </span>
              {(hayGrupos || agruparPorCaso) && (
                <button
                  type="button"
                  className={styles.botonSecundario}
                  onClick={() => setAgruparPorCaso((v) => !v)}
                  aria-pressed={agruparPorCaso}
                >
                  {agruparPorCaso ? "Ver en orden de llegada" : "Agrupar por caso"}
                </button>
              )}
            </div>

            {cargandoAvisos && !avisos ? (
              <div className={`${styles.tarjeta} ${styles.estadoCaja}`}>
                <div className={styles.cargador} />
                <p className={styles.estadoTexto}>Cargando avisos…</p>
              </div>
            ) : errorAvisos && itemsAvisos.length === 0 ? (
              <div className={`${styles.tarjeta} ${styles.estadoCaja}`}>
                <span className={styles.estadoIcono}>
                  <WifiOff size={22} aria-hidden="true" />
                </span>
                <h3>No pudimos cargar tus avisos</h3>
                <p className={styles.estadoTexto}>
                  Tus avisos siguen guardados. Es un problema para mostrarlos, no que no haya novedades.
                </p>
                <button
                  type="button"
                  className={styles.botonReintentar}
                  onClick={() => setVersionAvisos((v) => v + 1)}
                >
                  Reintentar
                </button>
              </div>
            ) : itemsAvisos.length === 0 ? (
              <div className={`${styles.tarjeta} ${styles.estadoCaja}`}>
                <span className={styles.estadoIcono}>
                  {filtroAvisos === "no_leidos" ? (
                    <CircleCheck size={22} aria-hidden="true" />
                  ) : (
                    <BellOff size={22} aria-hidden="true" />
                  )}
                </span>
                <h3>{filtroAvisos === "no_leidos" ? "Estás al día" : "Aún no tienes avisos"}</h3>
                <p className={styles.estadoTexto}>
                  {filtroAvisos === "no_leidos"
                    ? "Aquí te avisamos cuando haya novedades en tus expedientes."
                    : "Cuando tus procesos tengan movimiento o pendientes, aparecerán aquí."}
                </p>
              </div>
            ) : (
              <>
                <div className={`${styles.listaAvisos} ${cargandoAvisos ? styles.listaCargando : ""}`}>
                  {agruparPorCaso && gruposAvisos
                    ? gruposAvisos.map((grupo) => (
                        <div key={grupo.clave} className={styles.grupoAvisos}>
                          {grupo.items.length > 1 && (
                            <h3 className={styles.grupoTitulo}>
                              <FolderOpen size={14} aria-hidden="true" />
                              {grupo.numero || "Expediente"}
                              <span>· {grupo.items.length} avisos</span>
                            </h3>
                          )}
                          {grupo.items.map((aviso) => renderAviso(aviso))}
                        </div>
                      ))
                    : itemsAvisos.map((aviso) => renderAviso(aviso))}
                </div>

                {avisos && avisos.totalPages > 1 && (
                  <div className={styles.paginacion}>
                    <button
                      type="button"
                      className={styles.botonPagina}
                      onClick={() => cambiarPaginaAvisos(Math.max(1, avisos.page - 1))}
                      disabled={avisos.page <= 1 || cargandoAvisos}
                    >
                      <ChevronLeft size={15} aria-hidden="true" />
                      Anterior
                    </button>
                    <span className={styles.paginaInfo}>
                      Página {avisos.page} de {avisos.totalPages}
                    </span>
                    <button
                      type="button"
                      className={styles.botonPagina}
                      onClick={() => cambiarPaginaAvisos(Math.min(avisos.totalPages, avisos.page + 1))}
                      disabled={avisos.page >= avisos.totalPages || cargandoAvisos}
                    >
                      Siguiente
                      <ChevronRight size={15} aria-hidden="true" />
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        )}

        <p className={styles.avisoLegal}>
          IAbogados · Los informes y avisos se calculan con la información guardada en tus expedientes y
          las últimas consultas de monitoreo. Revisa cada proceso antes de actuar.
        </p>
      </div>
    </main>
  );
}
