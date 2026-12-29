"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AlertTriangle,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FileText,
  History,
  Link2,
  MapPin,
  Paperclip,
  Plus,
  RotateCcw,
  Scale,
  Timer,
  Trash2,
  Upload,
  Users,
  Video,
  X,
} from "lucide-react";
import {
  AgendaAdjunto,
  AgendaConfig,
  AgendaEnlace,
  AgendaEvento,
  COLORES_SEMAFORO,
  estadoSemaforo,
  etiquetaRecordatorio,
  formatearFecha,
  formatearFechaHora,
  hoyColombia,
  MiembroEquipo,
  ROLES_EQUIPO,
  TIPOS_EVENTO,
} from "@/lib/agenda";
import { generarICS } from "@/lib/agenda-ics";

interface Props {
  abierto: boolean;
  eventoId: string | null;
  token: string;
  usuario: { id: string; nombre: string; email?: string };
  config: AgendaConfig | null;
  equipo: MiembroEquipo[];
  datosOffline?: AgendaEvento | null;
  onClose: () => void;
  onRefresh: () => void;
  onEditar: (evento: AgendaEvento) => void;
  onEliminado: () => void;
}

interface DetalleRespuesta {
  evento: AgendaEvento;
  permiso: "editar" | "leer";
  actuaciones: { fecha: string; tipo: string; resumen: string }[];
  documentos: { id: string; nombre: string; tipo: string; tamano_bytes: number; created_at: string }[];
}

const inputBase =
  "w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/30 outline-none transition-colors focus:border-[#DAA520]/60 focus:bg-white/10";
const labelBase = "mb-1 block text-[10px] font-bold uppercase tracking-widest text-[#E4D2A4]/75";

function nombreArchivo(nombre: string): string {
  return nombre.length > 42 ? `${nombre.slice(0, 28)}…${nombre.slice(-10)}` : nombre;
}

function tamanoLegible(bytes: number): string {
  if (!bytes) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function proveedorVirtual(url: string): string {
  const u = url.toLowerCase();
  if (u.includes("teams.microsoft") || u.includes("teams.live")) return "Microsoft Teams";
  if (u.includes("zoom.us")) return "Zoom";
  if (u.includes("lifesize")) return "Lifesize";
  if (u.includes("meet.google")) return "Google Meet";
  return "Sala virtual";
}

function iniciales(nombre: string): string {
  return (nombre || "?")
    .split(" ")
    .filter(Boolean)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function EventoDetalleModal({
  abierto,
  eventoId,
  token,
  usuario,
  config,
  equipo,
  datosOffline,
  onClose,
  onRefresh,
  onEditar,
  onEliminado,
}: Props) {
  const [montado, setMontado] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [detalle, setDetalle] = useState<DetalleRespuesta | null>(null);

  const [subiendo, setSubiendo] = useState(false);
  const [categoriaSubida, setCategoriaSubida] = useState<"adjunto" | "comprobante">("adjunto");
  const archivoRef = useRef<HTMLInputElement>(null);

  const [enlaceTitulo, setEnlaceTitulo] = useState("");
  const [enlaceUrl, setEnlaceUrl] = useState("");
  const [guardandoEnlace, setGuardandoEnlace] = useState(false);

  const [notaCierre, setNotaCierre] = useState("");
  const [comprobanteCierre, setComprobanteCierre] = useState<File | null>(null);
  const comprobanteRef = useRef<HTMLInputElement>(null);
  const [procesandoCierre, setProcesandoCierre] = useState(false);

  const [delegadoSel, setDelegadoSel] = useState("");
  const [guardandoDelegacion, setGuardandoDelegacion] = useState(false);

  const [minutosTiempo, setMinutosTiempo] = useState(60);
  const [tarifaTiempo, setTarifaTiempo] = useState(0);
  const [descripcionTiempo, setDescripcionTiempo] = useState("");
  const [guardandoTiempo, setGuardandoTiempo] = useState(false);

  useEffect(() => setMontado(true), []);

  const cargar = useCallback(async () => {
    if (!eventoId || !token) return;
    if (datosOffline) {
      setDetalle({
        evento: datosOffline,
        permiso: "leer",
        actuaciones: [],
        documentos: [],
      });
      setNotaCierre(datosOffline.nota_cierre || "");
      setDescripcionTiempo(datosOffline.titulo.slice(0, 120));
      setError("");
      setCargando(false);
      return;
    }
    setCargando(true);
    setError("");
    try {
      const res = await fetch(`/api/v1/agenda/eventos/${eventoId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "No se pudo cargar el evento.");
        return;
      }
      const d = data as DetalleRespuesta;
      setDetalle(d);
      setNotaCierre(d.evento.nota_cierre || "");
      setDelegadoSel(
        equipo.find((m) => m.nombre === d.evento.delegado_a)?.id || ""
      );
      setDescripcionTiempo(d.evento.titulo.slice(0, 120));
    } catch {
      setError("Error de conexión al cargar el evento.");
    } finally {
      setCargando(false);
    }
  }, [eventoId, token, equipo, datosOffline]);

  useEffect(() => {
    if (!abierto || !eventoId) return;
    setDetalle(null);
    setAviso("");
    setError("");
    setEnlaceTitulo("");
    setEnlaceUrl("");
    setComprobanteCierre(null);
    cargar();
  }, [abierto, eventoId, cargar]);

  useEffect(() => {
    if (!abierto) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [abierto, onClose]);

  const parchear = async (payload: Record<string, any>): Promise<AgendaEvento | null> => {
    if (!detalle) return null;
    const res = await fetch(`/api/v1/agenda/eventos/${detalle.evento.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || "No se pudo actualizar el evento.");
    }
    if (data.evento) {
      setDetalle((prev) =>
        prev
          ? {
              ...prev,
              evento: {
                ...prev.evento,
                ...data.evento,
                adjuntos: data.evento.adjuntos || prev.evento.adjuntos,
                enlaces: data.evento.enlaces || prev.evento.enlaces,
                expediente: data.evento.expediente ?? prev.evento.expediente,
              },
              actuaciones: data.actuaciones || prev.actuaciones,
              documentos: data.documentos || prev.documentos,
            }
          : prev
      );
    }
    onRefresh();
    return data.evento || null;
  };

  const descargarAdjunto = async (adj: AgendaAdjunto) => {
    try {
      const res = await fetch(`/api/v1/agenda/adjuntos/${adj.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        setError("No se pudo descargar el archivo.");
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = adj.nombre || "archivo";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch {
      setError("Error de conexión al descargar el archivo.");
    }
  };

  const subirArchivo = async (archivo: File, categoria: "adjunto" | "comprobante"): Promise<boolean> => {
    if (!detalle) return false;
    const form = new FormData();
    form.append("archivo", archivo);
    form.append("categoria", categoria);
    const res = await fetch(`/api/v1/agenda/eventos/${detalle.evento.id}/adjuntos`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.message || "No se pudo adjuntar el archivo.");
      return false;
    }
    return true;
  };

  const onSeleccionarArchivo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !detalle) return;
    setSubiendo(true);
    setError("");
    setAviso("");
    try {
      const ok = await subirArchivo(file, categoriaSubida);
      if (ok) {
        setAviso(`Archivo "${file.name}" adjuntado correctamente.`);
        await cargar();
        onRefresh();
      }
    } catch {
      setError("Error de conexión al adjuntar el archivo.");
    } finally {
      setSubiendo(false);
    }
  };

  const eliminarAdjunto = async (adj: AgendaAdjunto) => {
    if (!detalle) return;
    if (!window.confirm(`¿Eliminar el archivo "${adj.nombre}"?`)) return;
    try {
      const res = await fetch(
        `/api/v1/agenda/eventos/${detalle.evento.id}/adjuntos?adjuntoId=${encodeURIComponent(adj.id)}`,
        { method: "DELETE", headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "No se pudo eliminar el archivo.");
        return;
      }
      await cargar();
      onRefresh();
    } catch {
      setError("Error de conexión al eliminar el archivo.");
    }
  };

  const agregarEnlace = async () => {
    if (!detalle) return;
    if (!enlaceTitulo.trim() || !enlaceUrl.trim()) {
      setError("Escribe el título y la URL del enlace.");
      return;
    }
    setGuardandoEnlace(true);
    setError("");
    try {
      const res = await fetch(`/api/v1/agenda/eventos/${detalle.evento.id}/enlaces`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ titulo: enlaceTitulo.trim(), url: enlaceUrl.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "No se pudo agregar el enlace.");
        return;
      }
      setEnlaceTitulo("");
      setEnlaceUrl("");
      await cargar();
    } catch {
      setError("Error de conexión al agregar el enlace.");
    } finally {
      setGuardandoEnlace(false);
    }
  };

  const eliminarEnlace = async (enlace: AgendaEnlace) => {
    if (!detalle) return;
    try {
      const res = await fetch(
        `/api/v1/agenda/eventos/${detalle.evento.id}/enlaces?enlaceId=${encodeURIComponent(enlace.id)}`,
        { method: "DELETE", headers: { Authorization: `Bearer ${token}` } }
      );
      if (!res.ok) {
        setError("No se pudo eliminar el enlace.");
        return;
      }
      await cargar();
    } catch {
      setError("Error de conexión al eliminar el enlace.");
    }
  };

  const marcarCumplido = async () => {
    if (!detalle) return;
    setProcesandoCierre(true);
    setError("");
    setAviso("");
    try {
      let comprobanteId = detalle.evento.comprobante_adjunto_id || "";
      if (comprobanteCierre) {
        const ok = await subirArchivo(comprobanteCierre, "comprobante");
        if (!ok) return;
        const lista = await fetch(`/api/v1/agenda/eventos/${detalle.evento.id}/adjuntos`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const dataAdj = await lista.json().catch(() => ({}));
        const reciente = (dataAdj.adjuntos || []).find(
          (a: AgendaAdjunto) => a.categoria === "comprobante" && a.nombre === comprobanteCierre.name
        );
        if (reciente) comprobanteId = reciente.id;
      }
      await parchear({
        estado: "cumplido",
        nota_cierre: notaCierre,
        comprobante_adjunto_id: comprobanteId,
        completado_por: usuario.id,
      });
      setComprobanteCierre(null);
      if (comprobanteRef.current) comprobanteRef.current.value = "";
      setAviso("Evento marcado como cumplido. El equipo queda notificado en la agenda.");
      await cargar();
    } catch (e: any) {
      setError(e?.message || "No se pudo completar el evento.");
    } finally {
      setProcesandoCierre(false);
    }
  };

  const reabrir = async () => {
    if (!detalle) return;
    setProcesandoCierre(true);
    setError("");
    try {
      await parchear({ estado: "pendiente", completado_por: "" });
      setAviso("Evento reabierto como pendiente.");
      await cargar();
    } catch (e: any) {
      setError(e?.message || "No se pudo reabrir el evento.");
    } finally {
      setProcesandoCierre(false);
    }
  };

  const guardarDelegacion = async () => {
    if (!detalle) return;
    const miembro = equipo.find((m) => m.id === delegadoSel);
    setGuardandoDelegacion(true);
    setError("");
    try {
      await parchear({
        delegado_a: miembro?.nombre || "",
        delegado_email: miembro?.email || "",
      });
      setAviso(
        miembro
          ? `Tarea delegada a ${miembro.nombre}. Podrá marcarla como cumplida y adjuntar el comprobante.`
          : "Delegación retirada."
      );
    } catch (e: any) {
      setError(e?.message || "No se pudo guardar la delegación.");
    } finally {
      setGuardandoDelegacion(false);
    }
  };

  const registrarTiempo = async () => {
    if (!detalle) return;
    if (minutosTiempo < 1) {
      setError("Indica los minutos trabajados.");
      return;
    }
    setGuardandoTiempo(true);
    setError("");
    try {
      const res = await fetch("/api/v1/agenda/tiempo", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          firma_id: detalle.evento.abogado_id,
          evento_id: detalle.evento.id,
          expediente_id: detalle.evento.expediente_id || null,
          cliente: detalle.evento.expediente?.cliente || detalle.evento.contraparte || "",
          descripcion: descripcionTiempo || detalle.evento.titulo,
          fecha: hoyColombia(),
          minutos: minutosTiempo,
          tarifa_hora: tarifaTiempo,
          facturable: true,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "No se pudo registrar el tiempo.");
        return;
      }
      setAviso(
        `Tiempo registrado: ${minutosTiempo} min (${(minutosTiempo / 60).toFixed(2)} h) vinculado al cliente.`
      );
    } catch {
      setError("Error de conexión al registrar el tiempo.");
    } finally {
      setGuardandoTiempo(false);
    }
  };

  const eliminarEvento = async () => {
    if (!detalle) return;
    if (!window.confirm("¿Eliminar este evento de la agenda? Esta acción no se puede deshacer.")) return;
    try {
      const res = await fetch(`/api/v1/agenda/eventos/${detalle.evento.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        setError("No se pudo eliminar el evento.");
        return;
      }
      onEliminado();
      onClose();
    } catch {
      setError("Error de conexión al eliminar el evento.");
    }
  };

  const exportarICS = () => {
    if (!detalle) return;
    const ics = generarICS([detalle.evento], detalle.evento.titulo);
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `evento-${detalle.evento.id.slice(0, 8)}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  };

  const evento = detalle?.evento;
  const tipoInfo = evento ? TIPOS_EVENTO[evento.tipo] || TIPOS_EVENTO.otro : null;
  const semaforo = evento ? estadoSemaforo(evento) : null;
  const semaforoColor = semaforo ? COLORES_SEMAFORO[semaforo.nivel] : null;
  const puedeEditar = detalle?.permiso === "editar";

  const mapaUrl = useMemo(() => {
    if (!evento) return "";
    const consulta = [evento.direccion, evento.ubicacion].filter(Boolean).join(", ");
    return consulta ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(consulta)}` : "";
  }, [evento]);

  const registroTiempoSugerido = useMemo(() => {
    if (!evento) return 60;
    const inicio = new Date(evento.fecha_inicio).getTime();
    const fin = new Date(evento.fecha_fin).getTime();
    if (!Number.isFinite(inicio) || !Number.isFinite(fin) || fin <= inicio) return 60;
    return Math.max(15, Math.round((fin - inicio) / 60000));
  }, [evento]);

  if (!abierto || !montado) return null;

  const contenido = (
    <div
      className="agenda-tema fixed inset-0 z-[110] flex items-start justify-center overflow-y-auto bg-[#020a14]/85 p-3 backdrop-blur-md sm:p-6"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Detalle del evento"
        className="my-2 w-full max-w-4xl overflow-hidden rounded-2xl border border-[#DAA520]/35 bg-[#07182B] shadow-[0_25px_70px_rgba(0,0,0,0.7)]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/10 bg-[#102B4E] px-5 py-4 sm:px-6">
          <div className="min-w-0">
            {evento ? (
              <>
                <div className="mb-1.5 flex flex-wrap items-center gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                    style={{
                      color: tipoInfo?.color,
                      borderColor: tipoInfo?.borde,
                      background: tipoInfo?.bg,
                    }}
                  >
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: tipoInfo?.color }} />
                    {tipoInfo?.label}
                  </span>
                  {semaforo && semaforoColor && (
                    <span
                      className="inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                      style={{
                        color: semaforoColor.color,
                        borderColor: `${semaforoColor.color}66`,
                        background: semaforoColor.bg,
                      }}
                    >
                      <span className="h-1.5 w-1.5 rounded-full" style={{ background: semaforoColor.color }} />
                      {semaforo.etiqueta}
                    </span>
                  )}
                  {!puedeEditar && detalle && (
                    <span className="rounded-md border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white/60">
                      Solo lectura
                    </span>
                  )}
                </div>
                <h2 className="truncate font-serif text-xl font-bold text-[#F5E6C8] sm:text-2xl">
                  {evento.titulo}
                </h2>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#E4D2A4]/80">
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays className="h-3.5 w-3.5" />
                    {Number(evento.todo_el_dia) === 1
                      ? `${formatearFecha(evento.fecha_inicio, {
                          weekday: "long",
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })} · Todo el día`
                      : `${formatearFechaHora(evento.fecha_inicio)} – ${formatearFechaHora(evento.fecha_fin)}`}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    {evento.responsable_nombre || "Sin responsable"}
                  </span>
                </p>
              </>
            ) : (
              <h2 className="font-serif text-xl font-bold text-[#F5E6C8]">Detalle del evento</h2>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white/75 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Cerrar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[calc(100vh-150px)] space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
          {cargando && !detalle && (
            <div className="space-y-3">
              <div className="h-5 w-1/3 animate-pulse rounded bg-white/10" />
              <div className="h-24 animate-pulse rounded-xl bg-white/5" />
              <div className="h-24 animate-pulse rounded-xl bg-white/5" />
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-400/40 bg-red-500/15 px-3 py-2.5 text-sm text-red-100">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {aviso && (
            <div className="flex items-start gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3 py-2.5 text-sm text-emerald-50">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{aviso}</span>
            </div>
          )}

          {detalle && evento && (
            <>
              {/* Acciones principales */}
              <div className="flex flex-wrap gap-2">
                {evento.enlace_virtual && (
                  <a
                    href={evento.enlace_virtual}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-sky-400/50 bg-sky-500/20 px-3.5 py-2 text-xs font-bold text-sky-50 transition-colors hover:bg-sky-500/35"
                  >
                    <Video className="h-4 w-4" />
                    Entrar a {proveedorVirtual(evento.enlace_virtual)}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                {mapaUrl && (
                  <a
                    href={mapaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#DAA520]/40 bg-[#DAA520]/15 px-3.5 py-2 text-xs font-bold text-[#F5E6C8] transition-colors hover:bg-[#DAA520]/25"
                  >
                    <MapPin className="h-4 w-4" />
                    Ver ruta en el mapa
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={exportarICS}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-bold text-white/85 transition-colors hover:bg-white/10"
                >
                  <Download className="h-4 w-4" />
                  Exportar .ics
                </button>
                {puedeEditar && (
                  <>
                    <button
                      type="button"
                      onClick={() => onEditar(evento)}
                      className="inline-flex items-center gap-2 rounded-xl border border-[#DAA520]/40 bg-[#DAA520]/15 px-3.5 py-2 text-xs font-bold text-[#F5E6C8] transition-colors hover:bg-[#DAA520]/25"
                    >
                      <CalendarDays className="h-4 w-4" />
                      Editar evento
                    </button>
                    <button
                      type="button"
                      onClick={eliminarEvento}
                      className="inline-flex items-center gap-2 rounded-xl border border-red-400/35 bg-red-500/10 px-3.5 py-2 text-xs font-bold text-red-200 transition-colors hover:bg-red-500/20"
                    >
                      <Trash2 className="h-4 w-4" />
                      Eliminar
                    </button>
                  </>
                )}
              </div>

              {/* Resumen y cierre */}
              <div className="grid gap-4 lg:grid-cols-5">
                <div className="space-y-4 lg:col-span-3">
                  {evento.descripcion && (
                    <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                      <h3 className="mb-1.5 text-[10px] font-bold uppercase tracking-widest text-[#E4D2A4]/80">
                        Descripción
                      </h3>
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-white/85">
                        {evento.descripcion}
                      </p>
                    </section>
                  )}

                  {evento.tipo === "termino_perentorio" && (
                    <section className="rounded-2xl border border-red-400/30 bg-red-500/[0.07] p-4">
                      <h3 className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-100">
                        <Scale className="h-4 w-4 text-red-300" />
                        Término perentorio
                      </h3>
                      <dl className="grid gap-x-4 gap-y-2 text-xs sm:grid-cols-2">
                        <div>
                          <dt className="text-white/45">Notificación / actuación</dt>
                          <dd className="font-semibold text-white/90">
                            {evento.fecha_notificacion ? formatearFecha(evento.fecha_notificacion) : "—"}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-white/45">Término</dt>
                          <dd className="font-semibold text-white/90">
                            {evento.dias_termino ?? "—"} días ({evento.tipo_dias.replace(/_/g, " ")})
                          </dd>
                        </div>
                        <div>
                          <dt className="text-white/45">Vencimiento</dt>
                          <dd className="font-bold text-red-200">
                            {evento.vencimiento ? formatearFechaHora(evento.vencimiento) : "—"}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-white/45">Regla aplicada</dt>
                          <dd className="text-white/80">
                            {config
                              ? config.vacancia_activa
                                ? `Vacancia ${config.vacancia_inicio} a ${config.vacancia_fin}`
                                : "Vacancia desactivada"
                              : "Calendario Colombia"}
                          </dd>
                        </div>
                      </dl>
                    </section>
                  )}

                  {/* Expediente */}
                  {evento.expediente && (
                    <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                      <h3 className="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F5E6C8]">
                        <FileText className="h-4 w-4 text-[#DAA520]" />
                        Contexto del expediente
                      </h3>
                      <div className="grid gap-2 text-xs sm:grid-cols-2">
                        {evento.expediente.numero && (
                          <p>
                            <span className="text-white/45">Expediente: </span>
                            <span className="font-semibold text-white/90">{evento.expediente.numero}</span>
                          </p>
                        )}
                        {evento.expediente.cliente && (
                          <p>
                            <span className="text-white/45">Cliente: </span>
                            <span className="font-semibold text-white/90">{evento.expediente.cliente}</span>
                          </p>
                        )}
                        {evento.expediente.asunto && (
                          <p className="sm:col-span-2">
                            <span className="text-white/45">Asunto: </span>
                            <span className="text-white/85">{evento.expediente.asunto}</span>
                          </p>
                        )}
                        {(evento.juzgado || evento.expediente.juzgado) && (
                          <p>
                            <span className="text-white/45">Juzgado: </span>
                            <span className="text-white/85">{evento.juzgado || evento.expediente.juzgado}</span>
                          </p>
                        )}
                        {(evento.radicado || evento.expediente.radicado) && (
                          <p>
                            <span className="text-white/45">Radicado: </span>
                            <span className="text-white/85">{evento.radicado || evento.expediente.radicado}</span>
                          </p>
                        )}
                        {(evento.contraparte || evento.expediente.contraparte) && (
                          <p>
                            <span className="text-white/45">Contraparte: </span>
                            <span className="text-white/85">{evento.contraparte || evento.expediente.contraparte}</span>
                          </p>
                        )}
                        {evento.expediente.ciudad && (
                          <p>
                            <span className="text-white/45">Ciudad: </span>
                            <span className="text-white/85">{evento.expediente.ciudad}</span>
                          </p>
                        )}
                      </div>
                      <a
                        href={`/dashboard/expediente/${evento.expediente.id}`}
                        className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#DAA520] hover:text-[#F5E6C8]"
                      >
                        Abrir expediente completo <ExternalLink className="h-3 w-3" />
                      </a>

                      {detalle.actuaciones.length > 0 && (
                        <div className="mt-4 border-t border-white/10 pt-3">
                          <p className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-[#E4D2A4]/70">
                            <History className="h-3.5 w-3.5" /> Últimas actuaciones
                          </p>
                          <ul className="space-y-1.5">
                            {detalle.actuaciones.slice(0, 5).map((act, i) => (
                              <li key={i} className="rounded-lg bg-white/[0.04] px-2.5 py-1.5 text-[11px] text-white/75">
                                <span className="font-semibold text-white/90">
                                  {act.fecha ? formatearFecha(act.fecha) : "—"}
                                </span>
                                {act.tipo ? ` · ${act.tipo}` : ""}
                                {act.resumen ? ` — ${act.resumen.slice(0, 160)}` : ""}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {detalle.documentos.length > 0 && (
                        <div className="mt-3 border-t border-white/10 pt-3">
                          <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-[#E4D2A4]/70">
                            Documentos del expediente
                          </p>
                          <ul className="space-y-1">
                            {detalle.documentos.slice(0, 5).map((doc) => (
                              <li key={doc.id} className="flex items-center justify-between gap-2 text-[11px] text-white/75">
                                <span className="truncate">{doc.nombre}</span>
                                <span className="shrink-0 text-white/40">{tamanoLegible(Number(doc.tamano_bytes) || 0)}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </section>
                  )}

                  {/* Ubicación */}
                  {(evento.ubicacion || evento.direccion) && !evento.expediente && (
                    <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm text-white/80">
                      <h3 className="mb-1.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F5E6C8]">
                        <MapPin className="h-4 w-4 text-[#DAA520]" /> Lugar
                      </h3>
                      <p>{[evento.ubicacion, evento.direccion].filter(Boolean).join(" · ")}</p>
                    </section>
                  )}

                  {/* Adjuntos */}
                  <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F5E6C8]">
                        <Paperclip className="h-4 w-4 text-[#DAA520]" /> Adjuntos
                        <span className="rounded-full bg-white/10 px-1.5 text-[10px] text-white/60">
                          {(evento.adjuntos || []).length}
                        </span>
                      </h3>
                      {puedeEditar && (
                        <div className="flex items-center gap-2">
                          <select
                            value={categoriaSubida}
                            onChange={(e) => setCategoriaSubida(e.target.value as "adjunto" | "comprobante")}
                            className="rounded-lg border border-white/10 bg-[#0d2238] px-2 py-1.5 text-[11px] text-white outline-none"
                          >
                            <option value="adjunto">Adjunto</option>
                            <option value="comprobante">Comprobante</option>
                          </select>
                          <input
                            ref={archivoRef}
                            type="file"
                            className="hidden"
                            onChange={onSeleccionarArchivo}
                          />
                          <button
                            type="button"
                            disabled={subiendo}
                            onClick={() => archivoRef.current?.click()}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DAA520]/40 bg-[#DAA520]/15 px-2.5 py-1.5 text-[11px] font-bold text-[#F5E6C8] hover:bg-[#DAA520]/25 disabled:opacity-50"
                          >
                            <Upload className="h-3.5 w-3.5" />
                            {subiendo ? "Subiendo..." : "Adjuntar archivo"}
                          </button>
                        </div>
                      )}
                    </div>
                    {(evento.adjuntos || []).length === 0 ? (
                      <p className="text-xs text-white/45">
                        Sin archivos adjuntos. Puedes guardar poderes, memoriales, citaciones o comprobantes de cumplimiento.
                      </p>
                    ) : (
                      <ul className="space-y-2">
                        {(evento.adjuntos || []).map((adj) => (
                          <li
                            key={adj.id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/8 bg-white/[0.04] px-3 py-2"
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              <Paperclip className="h-4 w-4 shrink-0 text-[#DAA520]" />
                              <div className="min-w-0">
                                <p className="truncate text-xs font-semibold text-white/90" title={adj.nombre}>
                                  {nombreArchivo(adj.nombre)}
                                </p>
                                <p className="text-[10px] text-white/45">
                                  {tamanoLegible(Number(adj.tamano_bytes) || 0)}
                                  {adj.categoria === "comprobante" ? " · Comprobante de cumplimiento" : ""}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => descargarAdjunto(adj)}
                                className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-white/75 hover:bg-white/10 hover:text-white"
                                title="Descargar"
                                aria-label={`Descargar ${adj.nombre}`}
                              >
                                <Download className="h-3.5 w-3.5" />
                              </button>
                              {puedeEditar && (
                                <button
                                  type="button"
                                  onClick={() => eliminarAdjunto(adj)}
                                  className="rounded-lg border border-red-400/25 bg-red-500/10 p-1.5 text-red-200 hover:bg-red-500/20"
                                  title="Eliminar"
                                  aria-label={`Eliminar ${adj.nombre}`}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>

                  {/* Enlaces */}
                  <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                    <h3 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F5E6C8]">
                      <Link2 className="h-4 w-4 text-[#DAA520]" /> Enlaces y recursos
                    </h3>
                    {(evento.enlaces || []).length === 0 ? (
                      <p className="text-xs text-white/45">
                        Agrega enlaces a la sede electrónica, el expediente judicial, la grabación de la audiencia o documentos en la nube.
                      </p>
                    ) : (
                      <ul className="space-y-2">
                        {(evento.enlaces || []).map((enlace) => (
                          <li
                            key={enlace.id}
                            className="flex items-center justify-between gap-2 rounded-xl border border-white/8 bg-white/[0.04] px-3 py-2"
                          >
                            <a
                              href={enlace.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex min-w-0 items-center gap-2 text-xs font-semibold text-[#F5E6C8] hover:text-white"
                            >
                              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#DAA520]" />
                              <span className="truncate">{enlace.titulo}</span>
                            </a>
                            {puedeEditar && (
                              <button
                                type="button"
                                onClick={() => eliminarEnlace(enlace)}
                                className="rounded-lg border border-red-400/25 bg-red-500/10 p-1.5 text-red-200 hover:bg-red-500/20"
                                title="Eliminar enlace"
                                aria-label={`Eliminar enlace ${enlace.titulo}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                    {puedeEditar && (
                      <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_1.4fr_auto]">
                        <input
                          value={enlaceTitulo}
                          onChange={(e) => setEnlaceTitulo(e.target.value)}
                          placeholder="Título del enlace"
                          className={inputBase}
                        />
                        <input
                          value={enlaceUrl}
                          onChange={(e) => setEnlaceUrl(e.target.value)}
                          placeholder="https://..."
                          className={inputBase}
                        />
                        <button
                          type="button"
                          onClick={agregarEnlace}
                          disabled={guardandoEnlace}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DAA520]/40 bg-[#DAA520]/15 px-3 py-2 text-xs font-bold text-[#F5E6C8] hover:bg-[#DAA520]/25 disabled:opacity-50"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          {guardandoEnlace ? "..." : "Agregar"}
                        </button>
                      </div>
                    )}
                  </section>
                </div>

                {/* Columna lateral */}
                <div className="space-y-4 lg:col-span-2">
                  {/* Cumplimiento y delegación */}
                  <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                    <h3 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F5E6C8]">
                      <CheckCircle2 className="h-4 w-4 text-[#DAA520]" /> Cumplimiento
                    </h3>

                    {evento.estado === "cumplido" ? (
                      <div className="space-y-2.5">
                        <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-3 text-xs text-emerald-50">
                          <p className="flex items-center gap-1.5 font-bold">
                            <Check className="h-3.5 w-3.5" /> Evento cumplido
                          </p>
                          {evento.completado_en && (
                            <p className="mt-1 text-[11px] text-emerald-100/70">
                              Registrado el {formatearFechaHora(evento.completado_en.replace(" ", "T").slice(0, 16))}
                            </p>
                          )}
                        </div>
                        {evento.nota_cierre && (
                          <div>
                            <p className={labelBase}>Nota de cierre</p>
                            <p className="whitespace-pre-wrap rounded-xl bg-white/5 px-3 py-2 text-xs text-white/80">
                              {evento.nota_cierre}
                            </p>
                          </div>
                        )}
                        {(() => {
                          const comprobante = (evento.adjuntos || []).find(
                            (a) => a.id === evento.comprobante_adjunto_id || a.categoria === "comprobante"
                          );
                          return comprobante ? (
                            <button
                              type="button"
                              onClick={() => descargarAdjunto(comprobante)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-[11px] font-semibold text-white/80 hover:bg-white/10"
                            >
                              <Download className="h-3.5 w-3.5" /> Descargar comprobante
                            </button>
                          ) : null;
                        })()}
                        {puedeEditar && (
                          <button
                            type="button"
                            onClick={reabrir}
                            disabled={procesandoCierre}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/80 hover:bg-white/10 disabled:opacity-50"
                          >
                            <RotateCcw className="h-3.5 w-3.5" /> Reabrir evento
                          </button>
                        )}
                      </div>
                    ) : puedeEditar ? (
                      <div className="space-y-2.5">
                        <label className="block">
                          <span className={labelBase}>Nota de cierre / constancia</span>
                          <textarea
                            value={notaCierre}
                            onChange={(e) => setNotaCierre(e.target.value)}
                            rows={2}
                            placeholder="Ej. Audiencia celebrada; se presentó memorial..."
                            className={inputBase}
                          />
                        </label>
                        <label className="block">
                          <span className={labelBase}>Comprobante o acuse (opcional)</span>
                          <input
                            ref={comprobanteRef}
                            type="file"
                            onChange={(e) => setComprobanteCierre(e.target.files?.[0] || null)}
                            className="block w-full text-[11px] text-white/70 file:mr-2 file:rounded-lg file:border-0 file:bg-[#DAA520]/20 file:px-2.5 file:py-1.5 file:text-[11px] file:font-bold file:text-[#F5E6C8]"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={marcarCumplido}
                          disabled={procesandoCierre}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-400/45 bg-emerald-500/20 px-3 py-2 text-xs font-bold text-emerald-50 hover:bg-emerald-500/30 disabled:opacity-50"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          {procesandoCierre ? "Guardando..." : "Marcar como cumplido"}
                        </button>
                      </div>
                    ) : (
                      <p className="text-xs text-white/50">
                        Evento {evento.estado}. Tu permiso en esta agenda es de solo lectura.
                      </p>
                    )}

                    {puedeEditar && (
                      <div className="mt-4 border-t border-white/10 pt-3">
                        <p className={labelBase}>Delegar tarea</p>
                        <div className="flex gap-2">
                          <select
                            value={delegadoSel}
                            onChange={(e) => setDelegadoSel(e.target.value)}
                            className={`${inputBase} bg-[#0d2238]`}
                          >
                            <option value="">Sin delegación</option>
                            {equipo
                              .filter((m) => Number(m.activo) === 1)
                              .map((m) => (
                                <option key={m.id} value={m.id}>
                                  {m.nombre} · {ROLES_EQUIPO[m.rol] || m.rol}
                                </option>
                              ))}
                          </select>
                          <button
                            type="button"
                            onClick={guardarDelegacion}
                            disabled={guardandoDelegacion}
                            className="shrink-0 rounded-xl border border-[#DAA520]/40 bg-[#DAA520]/15 px-3 py-2 text-xs font-bold text-[#F5E6C8] hover:bg-[#DAA520]/25 disabled:opacity-50"
                          >
                            {guardandoDelegacion ? "..." : "Guardar"}
                          </button>
                        </div>
                        {evento.delegado_a && (
                          <p className="mt-1.5 text-[11px] text-white/55">
                            Delegado actual: <strong className="text-white/85">{evento.delegado_a}</strong>
                            {evento.delegado_email ? ` · ${evento.delegado_email}` : ""}
                          </p>
                        )}
                      </div>
                    )}
                  </section>

                  {/* Tiempo */}
                  {puedeEditar && (
                    <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                      <h3 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F5E6C8]">
                        <Timer className="h-4 w-4 text-[#DAA520]" /> Registrar tiempo facturable
                      </h3>
                      <p className="mb-2 text-[11px] text-white/55">
                        Cliente:{" "}
                        <strong className="text-white/85">
                          {evento.expediente?.cliente || evento.contraparte || "Sin cliente vinculado"}
                        </strong>
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        <label className="block">
                          <span className={labelBase}>Minutos</span>
                          <input
                            type="number"
                            min={1}
                            value={minutosTiempo}
                            onChange={(e) => setMinutosTiempo(Math.max(1, Number(e.target.value) || 1))}
                            className={inputBase}
                          />
                        </label>
                        <label className="block">
                          <span className={labelBase}>Tarifa / hora (COP)</span>
                          <input
                            type="number"
                            min={0}
                            value={tarifaTiempo}
                            onChange={(e) => setTarifaTiempo(Math.max(0, Number(e.target.value) || 0))}
                            className={inputBase}
                          />
                        </label>
                      </div>
                      <p className="mt-1 text-[10px] text-white/40">
                        Duración sugerida del evento: {registroTiempoSugerido} min
                      </p>
                      <label className="mt-2 block">
                        <span className={labelBase}>Descripción</span>
                        <input
                          value={descripcionTiempo}
                          onChange={(e) => setDescripcionTiempo(e.target.value)}
                          className={inputBase}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={registrarTiempo}
                        disabled={guardandoTiempo}
                        className="mt-2.5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#DAA520]/40 bg-[#DAA520]/15 px-3 py-2 text-xs font-bold text-[#F5E6C8] hover:bg-[#DAA520]/25 disabled:opacity-50"
                      >
                        <Clock className="h-4 w-4" />
                        {guardandoTiempo ? "Registrando..." : "Registrar tiempo"}
                      </button>
                    </section>
                  )}

                  {/* Alertas */}
                  <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                    <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#F5E6C8]">
                      Alertas configuradas
                    </h3>
                    {(evento.recordatorios || []).length === 0 ? (
                      <p className="text-xs text-white/45">Sin alertas para este evento.</p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {(evento.recordatorios || []).map((r) => (
                          <span
                            key={`${r.minutos_antes}-${r.canal}`}
                            className="rounded-md border border-[#DAA520]/25 bg-[#DAA520]/10 px-2 py-0.5 text-[10px] text-[#F5E6C8]"
                          >
                            {etiquetaRecordatorio(r.minutos_antes)} · {r.canal.toUpperCase()}
                          </span>
                        ))}
                      </div>
                    )}
                    <p className="mt-2 text-[10px] leading-relaxed text-white/40">
                      Las alertas push se muestran con la agenda abierta; correo, WhatsApp y SMS se
                      despachan desde el cron del servidor cuando están configurados.
                    </p>
                  </section>

                  {/* Datos adicionales */}
                  <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-[11px] text-white/55">
                    <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-[#F5E6C8]">
                      Datos del registro
                    </p>
                    <p>Origen: {evento.origen || "manual"}</p>
                    {evento.creado_en && <p>Creado: {evento.creado_en}</p>}
                    {evento.actualizado_en && <p>Actualizado: {evento.actualizado_en}</p>}
                    <p className="mt-1">
                      Responsable:{" "}
                      <span className="text-white/80">{evento.responsable_nombre || "—"}</span>
                    </p>
                  </section>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(contenido, document.body);
}
