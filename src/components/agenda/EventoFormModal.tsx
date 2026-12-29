"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AlertTriangle,
  CalendarClock,
  Check,
  ChevronDown,
  Link2,
  MapPin,
  Paperclip,
  Plus,
  Trash2,
  Users,
  X,
} from "lucide-react";
import {
  AgendaConfig,
  AgendaEvento,
  calcularVencimiento,
  CANALES_ALERTA,
  CanalAlerta,
  etiquetaRecordatorio,
  formatearFechaHora,
  MiembroEquipo,
  normalizarFechaHora,
  opcionesDesdeConfig,
  parseFechaColombia,
  RECORDATORIOS_RAPIDOS,
  Recordatorio,
  ROLES_EQUIPO,
  TIPOS_DIAS,
  TIPOS_EVENTO,
  TipoDias,
  TipoEvento,
} from "@/lib/agenda";

export interface PresetEvento {
  fecha?: string;
  hora?: string;
  tipo?: TipoEvento;
  expedienteId?: string;
  termino?: {
    fechaNotificacion: string;
    dias: number;
    tipoDias: TipoDias;
    vencimiento: string;
  };
}

interface Props {
  abierto: boolean;
  onClose: () => void;
  token: string;
  usuario: { id: string; nombre: string; email?: string };
  firmaId?: string;
  evento?: AgendaEvento | null;
  preset?: PresetEvento | null;
  config: AgendaConfig;
  expedientes: any[];
  equipo: MiembroEquipo[];
  eventosExistentes: AgendaEvento[];
  onSaved: (evento: AgendaEvento) => void;
}

const inputBase =
  "w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/30 outline-none transition-colors focus:border-[#DAA520]/60 focus:bg-white/10";
const labelBase = "mb-1 block text-[10px] font-bold uppercase tracking-widest text-[#E4D2A4]/75";

function aInputFechaHora(valor: string): string {
  if (!valor) return "";
  return valor.slice(0, 16);
}
function aInputFecha(valor: string): string {
  if (!valor) return "";
  return valor.slice(0, 10);
}
function sumarMinutos(fechaHora: string, minutos: number): string {
  const d = parseFechaColombia(fechaHora);
  if (Number.isNaN(d.getTime())) return fechaHora;
  const nueva = new Date(d.getTime() + minutos * 60000);
  // Formato local Colombia YYYY-MM-DDTHH:mm
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Bogota",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(nueva);
  const v = (t: string) => partes.find((p) => p.type === t)?.value || "00";
  return `${v("year")}-${v("month")}-${v("day")}T${v("hour")}:${v("minute")}`;
}

export default function EventoFormModal({
  abierto,
  onClose,
  token,
  usuario,
  firmaId,
  evento,
  preset,
  config,
  expedientes,
  equipo,
  eventosExistentes,
  onSaved,
}: Props) {
  const esEdicion = Boolean(evento);
  const tituloRef = useRef<HTMLInputElement>(null);
  const [montado, setMontado] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [conflictosLocales, setConflictosLocales] = useState<AgendaEvento[]>([]);
  const [necesitaForzar, setNecesitaForzar] = useState(false);

  const [titulo, setTitulo] = useState("");
  const [tipo, setTipo] = useState<TipoEvento>("audiencia");
  const [estado, setEstado] = useState("pendiente");
  const [descripcion, setDescripcion] = useState("");
  const [todoElDia, setTodoElDia] = useState(false);
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");

  const [expedienteId, setExpedienteId] = useState("");
  const [contraparte, setContraparte] = useState("");
  const [juzgado, setJuzgado] = useState("");
  const [radicado, setRadicado] = useState("");
  const [ubicacion, setUbicacion] = useState("");
  const [direccion, setDireccion] = useState("");
  const [enlaceVirtual, setEnlaceVirtual] = useState("");

  const [responsableId, setResponsableId] = useState("");
  const [delegadoA, setDelegadoA] = useState("");
  const [delegadoEmail, setDelegadoEmail] = useState("");

  const [fechaNotificacion, setFechaNotificacion] = useState("");
  const [diasTermino, setDiasTermino] = useState(10);
  const [tipoDias, setTipoDias] = useState<TipoDias>("habiles_judiciales");
  const [vencimiento, setVencimiento] = useState("");
  const [detalleCalculo, setDetalleCalculo] = useState("");
  const [calculoVisible, setCalculoVisible] = useState(false);

  const [recordatorios, setRecordatorios] = useState<Recordatorio[]>([]);
  const [nuevoMinutos, setNuevoMinutos] = useState(1440);
  const [nuevoCanal, setNuevoCanal] = useState<CanalAlerta>("push");

  useEffect(() => setMontado(true), []);

  useEffect(() => {
    if (!abierto) return;
    setError("");
    setNecesitaForzar(false);
    setConflictosLocales([]);

    if (evento) {
      setTitulo(evento.titulo || "");
      setTipo(evento.tipo || "audiencia");
      setEstado(evento.estado || "pendiente");
      setDescripcion(evento.descripcion || "");
      setTodoElDia(Number(evento.todo_el_dia) === 1);
      setFechaInicio(aInputFechaHora(evento.fecha_inicio));
      setFechaFin(aInputFechaHora(evento.fecha_fin));
      setExpedienteId(evento.expediente_id || "");
      setContraparte(evento.contraparte || "");
      setJuzgado(evento.juzgado || "");
      setRadicado(evento.radicado || "");
      setUbicacion(evento.ubicacion || "");
      setDireccion(evento.direccion || "");
      setEnlaceVirtual(evento.enlace_virtual || "");
      setResponsableId(evento.responsable_id || usuario.id);
      setDelegadoA(evento.delegado_a || "");
      setDelegadoEmail(evento.delegado_email || "");
      setFechaNotificacion(aInputFecha(evento.fecha_notificacion || ""));
      setDiasTermino(evento.dias_termino ?? 10);
      setTipoDias((evento.tipo_dias as TipoDias) || "habiles_judiciales");
      setVencimiento(aInputFecha(evento.vencimiento || ""));
      setDetalleCalculo("");
      setCalculoVisible(evento.tipo === "termino_perentorio");
      setRecordatorios(Array.isArray(evento.recordatorios) ? evento.recordatorios : []);
    } else {
      const fecha = preset?.fecha || "";
      const hora = preset?.hora || "09:00";
      const inicio = fecha ? `${fecha}T${hora}` : "";
      const fin = inicio ? sumarMinutos(inicio, 60) : "";
      setTitulo("");
      setTipo(preset?.tipo || "audiencia");
      setEstado("pendiente");
      setDescripcion("");
      setTodoElDia(false);
      setFechaInicio(inicio);
      setFechaFin(fin);
      setExpedienteId(preset?.expedienteId || "");
      const exp = expedientes.find((e: any) => e.id === preset?.expedienteId);
      setContraparte(exp?.contraparte || "");
      setJuzgado(exp?.juzgado || "");
      setRadicado(exp?.radicado || "");
      setUbicacion("");
      setDireccion("");
      setEnlaceVirtual("");
      setResponsableId(usuario.id);
      setDelegadoA("");
      setDelegadoEmail("");
      setDetalleCalculo("");
      if (preset?.termino) {
        setFechaNotificacion(preset.termino.fechaNotificacion);
        setDiasTermino(preset.termino.dias);
        setTipoDias(preset.termino.tipoDias);
        setVencimiento(preset.termino.vencimiento);
        setFechaInicio(`${preset.termino.vencimiento}T08:00`);
        setFechaFin(`${preset.termino.vencimiento}T09:00`);
        setCalculoVisible(true);
        setTipo("termino_perentorio");
        setTitulo((prev) => prev || "Término procesal");
      } else {
        setFechaNotificacion("");
        setDiasTermino(10);
        setTipoDias("habiles_judiciales");
        setVencimiento("");
        setCalculoVisible(false);
      }
      setRecordatorios(Array.isArray(config.recordatorios_default) ? config.recordatorios_default : []);
    }

    setTimeout(() => tituloRef.current?.focus(), 80);
  }, [abierto, evento, preset, config, expedientes, usuario.id]);

  useEffect(() => {
    if (!abierto) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !guardando) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [abierto, guardando, onClose]);

  const responsableOpciones = useMemo(() => {
    const lista = [{ id: usuario.id, nombre: `${usuario.nombre} (titular)` }];
    for (const m of equipo) {
      if (Number(m.activo) !== 1) continue;
      lista.push({ id: m.id, nombre: `${m.nombre} · ${ROLES_EQUIPO[m.rol] || m.rol}` });
    }
    if (evento?.responsable_id && !lista.some((x) => x.id === evento.responsable_id)) {
      lista.push({ id: evento.responsable_id, nombre: evento.responsable_nombre || "Responsable" });
    }
    return lista;
  }, [equipo, usuario, evento]);

  const delegables = useMemo(() => equipo.filter((m) => Number(m.activo) === 1), [equipo]);

  const inicioNormalizado = useMemo(() => {
    if (!fechaInicio) return "";
    return todoElDia ? `${fechaInicio.slice(0, 10)}T00:00` : normalizarFechaHora(fechaInicio);
  }, [fechaInicio, todoElDia]);

  const finNormalizado = useMemo(() => {
    if (!fechaFin) return "";
    return todoElDia ? `${fechaFin.slice(0, 10)}T23:59` : normalizarFechaHora(fechaFin);
  }, [fechaFin, todoElDia]);

  const conflictos = useMemo(() => {
    if (!inicioNormalizado || !finNormalizado || finNormalizado <= inicioNormalizado) return [];
    if (estado === "cumplido" || estado === "cancelado") return [];
    const propietario = evento?.abogado_id || usuario.id;
    return eventosExistentes.filter(
      (ev) =>
        ev.id !== evento?.id &&
        ev.abogado_id === propietario &&
        ev.responsable_id === responsableId &&
        ev.estado !== "cancelado" &&
        ev.fecha_inicio < finNormalizado &&
        ev.fecha_fin > inicioNormalizado
    );
  }, [inicioNormalizado, finNormalizado, eventosExistentes, evento, responsableId, usuario.id, estado]);

  const calcular = () => {
    const res = calcularVencimiento(fechaNotificacion, diasTermino, tipoDias, opcionesDesdeConfig(config));
    if (!res) {
      setError("Indica una fecha de notificación válida y el número de días.");
      return;
    }
    setError("");
    setVencimiento(res.fecha);
    setDetalleCalculo(res.detalle);
    setFechaInicio(`${res.fecha}T08:00`);
    setFechaFin(`${res.fecha}T09:00`);
    setTodoElDia(false);
    setCalculoVisible(true);
  };

  const agregarRecordatorio = () => {
    if (recordatorios.some((r) => r.minutos_antes === nuevoMinutos)) {
      setError("Ese tiempo de aviso ya está agregado. Puedes cambiar el canal.");
      return;
    }
    setRecordatorios((prev) =>
      [...prev, { minutos_antes: nuevoMinutos, canal: nuevoCanal }].sort((a, b) => b.minutos_antes - a.minutos_antes)
    );
  };

  const quitarRecordatorio = (minutos: number) => {
    setRecordatorios((prev) => prev.filter((r) => r.minutos_antes !== minutos));
  };

  const guardar = async (forzar: boolean) => {
    setError("");
    if (!titulo.trim()) {
      setError("Escribe el título del evento.");
      return;
    }
    if (!inicioNormalizado || !finNormalizado) {
      setError("Indica la fecha y hora de inicio y fin.");
      return;
    }
    if (finNormalizado <= inicioNormalizado) {
      setError("La fecha de fin debe ser posterior a la fecha de inicio.");
      return;
    }
    if (conflictos.length > 0 && !forzar && !necesitaForzar) {
      setNecesitaForzar(true);
      setConflictosLocales(conflictos);
      return;
    }
    setGuardando(true);
    try {
      const payload: any = {
        firma_id: firmaId || usuario.id,
        titulo: titulo.trim(),
        descripcion,
        tipo,
        estado,
        fecha_inicio: inicioNormalizado,
        fecha_fin: finNormalizado,
        todo_el_dia: todoElDia,
        expediente_id: expedienteId || null,
        fecha_notificacion: fechaNotificacion,
        dias_termino: tipo === "termino_perentorio" ? diasTermino : null,
        tipo_dias: tipoDias,
        vencimiento: tipo === "termino_perentorio" ? vencimiento : "",
        responsable_id: responsableId,
        delegado_a: delegadoA,
        delegado_email: delegadoEmail,
        contraparte,
        juzgado,
        radicado,
        ubicacion,
        direccion,
        enlace_virtual: enlaceVirtual,
        recordatorios,
        forzar_conflicto: forzar,
      };
      const res = await fetch(
        esEdicion && evento ? `/api/v1/agenda/eventos/${evento.id}` : "/api/v1/agenda/eventos",
        {
          method: esEdicion ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (res.status === 409 && data.error === "CONFLICTO_HORARIO") {
        setConflictosLocales(
          (data.conflictos || []).map((c: any) => ({
            id: c.id,
            titulo: c.titulo,
            fecha_inicio: c.fecha_inicio,
            fecha_fin: c.fecha_fin,
            responsable_nombre: c.responsable_nombre,
          })) as AgendaEvento[]
        );
        setNecesitaForzar(true);
        return;
      }
      if (!res.ok) {
        setError(data.message || "No se pudo guardar el evento.");
        return;
      }
      const eventoGuardado: AgendaEvento = data.evento || data;
      onSaved(eventoGuardado);
      onClose();
    } catch {
      setError("Error de conexión al guardar el evento.");
    } finally {
      setGuardando(false);
    }
  };

  const conflictosMostrar = necesitaForzar ? conflictosLocales : conflictos;

  if (!abierto || !montado) return null;

  const contenido = (
    <div
      className="agenda-tema fixed inset-0 z-[120] flex items-start justify-center overflow-y-auto bg-[#020a14]/85 p-3 backdrop-blur-md sm:p-6"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !guardando) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={esEdicion ? "Editar evento" : "Nuevo evento"}
        className="my-2 w-full max-w-3xl overflow-hidden rounded-2xl border border-[#DAA520]/35 bg-[#07182B] shadow-[0_25px_70px_rgba(0,0,0,0.7)]"
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/10 bg-[#102B4E] px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#F5E6C8]">
              {esEdicion ? "Editar evento" : "Nuevo evento"}
            </h2>
            <p className="mt-0.5 text-xs text-[#E4D2A4]/75">
              Fechas en hora de Colombia · los términos se calculan automáticamente
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={guardando}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white/75 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Cerrar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[calc(100vh-170px)] space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-400/40 bg-red-500/15 px-3 py-2.5 text-sm text-red-100">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {conflictosMostrar.length > 0 && (
            <div className="rounded-xl border border-amber-400/45 bg-amber-500/15 px-4 py-3 text-sm text-amber-50">
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <div>
                  <p className="font-bold">Aviso de conflicto de horario</p>
                  <p className="mt-0.5 text-xs text-amber-100/85">
                    {necesitaForzar
                      ? "Este evento se cruza con otro(s) del mismo responsable:"
                      : "El responsable ya tiene otro evento en ese horario:"}
                  </p>
                  <ul className="mt-1.5 space-y-1 text-xs">
                    {conflictosMostrar.map((c) => (
                      <li key={c.id} className="rounded-lg bg-black/20 px-2 py-1">
                        <strong>{c.titulo}</strong> · {formatearFechaHora(c.fecha_inicio)} – {formatearFechaHora(c.fecha_fin)}
                      </li>
                    ))}
                  </ul>
                  {necesitaForzar && (
                    <button
                      type="button"
                      onClick={() => guardar(true)}
                      disabled={guardando}
                      className="mt-2 rounded-lg border border-amber-300/50 bg-amber-400/20 px-3 py-1.5 text-xs font-bold text-amber-50 hover:bg-amber-400/30"
                    >
                      Guardar de todas formas
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* General */}
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block sm:col-span-2">
              <span className={labelBase}>Título *</span>
              <input
                ref={tituloRef}
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ej. Audiencia inicial de conciliación"
                className={inputBase}
              />
            </label>
            <label className="block">
              <span className={labelBase}>Tipo de evento</span>
              <div className="relative">
                <select
                  value={tipo}
                  onChange={(e) => {
                    const nuevo = e.target.value as TipoEvento;
                    setTipo(nuevo);
                    if (nuevo === "termino_perentorio") setCalculoVisible(true);
                  }}
                  className={`${inputBase} appearance-none bg-[#0d2238] pr-8`}
                >
                  {(Object.keys(TIPOS_EVENTO) as TipoEvento[]).map((t) => (
                    <option key={t} value={t} style={{ background: "#0d2238" }}>
                      {TIPOS_EVENTO[t].label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/50" />
              </div>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {esEdicion && (
              <label className="flex items-center gap-2 text-xs text-[#E4D2A4]">
                <span className="font-semibold uppercase tracking-wider">Estado:</span>
                <select
                  value={estado}
                  onChange={(e) => setEstado(e.target.value)}
                  className="rounded-lg border border-white/10 bg-[#0d2238] px-2 py-1.5 text-xs text-white outline-none"
                >
                  <option value="pendiente">Pendiente</option>
                  <option value="en_curso">En curso</option>
                  <option value="cumplido">Cumplido</option>
                  <option value="cancelado">Cancelado</option>
                </select>
              </label>
            )}
            {["termino_perentorio"].includes(tipo) && (
              <span
                className="inline-flex items-center gap-2 rounded-lg border px-2.5 py-1 text-[11px] font-bold"
                style={{
                  color: TIPOS_EVENTO[tipo].color,
                  borderColor: TIPOS_EVENTO[tipo].borde,
                  background: TIPOS_EVENTO[tipo].bg,
                }}
              >
                Término perentorio
              </span>
            )}
          </div>

          <label className="block">
            <span className={labelBase}>Descripción</span>
            <textarea
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              rows={2}
              placeholder="Detalles del evento, actuación o instrucciones para el equipo..."
              className={inputBase}
            />
          </label>

          {/* Fechas */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-bold text-[#F5E6C8]">
                <CalendarClock className="h-4 w-4 text-[#DAA520]" /> Fecha y hora
              </h3>
              <label className="flex cursor-pointer items-center gap-2 text-xs text-white/75">
                <input
                  type="checkbox"
                  checked={todoElDia}
                  onChange={(e) => {
                    setTodoElDia(e.target.checked);
                    if (e.target.checked) {
                      setFechaInicio((v) => v.slice(0, 10));
                      setFechaFin((v) => v.slice(0, 10));
                    } else {
                      if (fechaInicio && !fechaInicio.includes("T")) setFechaInicio(`${fechaInicio}T09:00`);
                      if (fechaFin && !fechaFin.includes("T")) setFechaFin(`${fechaFin}T10:00`);
                    }
                  }}
                  className="accent-[#DAA520]"
                />
                Todo el día
              </label>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className={labelBase}>{todoElDia ? "Fecha inicio *" : "Inicio *"}</span>
                <input
                  type={todoElDia ? "date" : "datetime-local"}
                  value={todoElDia ? fechaInicio.slice(0, 10) : fechaInicio}
                  onChange={(e) => {
                    setFechaInicio(e.target.value);
                    if (!esEdicion && !fechaFin && e.target.value) {
                      setFechaFin(todoElDia ? e.target.value : sumarMinutos(e.target.value, 60));
                    }
                  }}
                  className={`${inputBase} [color-scheme:dark]`}
                />
              </label>
              <label className="block">
                <span className={labelBase}>{todoElDia ? "Fecha fin *" : "Fin *"}</span>
                <input
                  type={todoElDia ? "date" : "datetime-local"}
                  value={todoElDia ? fechaFin.slice(0, 10) : fechaFin}
                  onChange={(e) => setFechaFin(e.target.value)}
                  className={`${inputBase} [color-scheme:dark]`}
                />
              </label>
            </div>

            {tipo === "termino_perentorio" && (
              <div className="mt-4 rounded-xl border border-red-400/25 bg-red-500/[0.07] p-3.5">
                <button
                  type="button"
                  onClick={() => setCalculoVisible((v) => !v)}
                  className="flex w-full items-center justify-between gap-2 text-left text-xs font-bold text-red-100"
                >
                  <span className="flex items-center gap-2">
                    <CalendarClock className="h-4 w-4 text-red-300" /> Cálculo automático de término procesal
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${calculoVisible ? "rotate-180" : ""}`}
                  />
                </button>
                {calculoVisible && (
                  <div className="mt-3 space-y-3">
                    <div className="grid gap-3 sm:grid-cols-3">
                      <label className="block">
                        <span className={labelBase}>Notificación / actuación</span>
                        <input
                          type="date"
                          value={fechaNotificacion}
                          onChange={(e) => setFechaNotificacion(e.target.value)}
                          className={`${inputBase} [color-scheme:dark]`}
                        />
                      </label>
                      <label className="block">
                        <span className={labelBase}>Días del término</span>
                        <input
                          type="number"
                          min={0}
                          max={10000}
                          value={diasTermino}
                          onChange={(e) => setDiasTermino(Math.max(0, Number(e.target.value) || 0))}
                          className={inputBase}
                        />
                      </label>
                      <label className="block">
                        <span className={labelBase}>Tipo de días</span>
                        <select
                          value={tipoDias}
                          onChange={(e) => setTipoDias(e.target.value as TipoDias)}
                          className={`${inputBase} bg-[#0d2238]`}
                        >
                          {(Object.keys(TIPOS_DIAS) as TipoDias[]).map((t) => (
                            <option key={t} value={t}>
                              {TIPOS_DIAS[t].label}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={calcular}
                        className="rounded-lg border border-red-300/40 bg-red-400/15 px-3 py-1.5 text-xs font-bold text-red-50 hover:bg-red-400/25"
                      >
                        Calcular vencimiento
                      </button>
                      {vencimiento && (
                        <span className="text-xs text-white/85">
                          Vence el <strong className="text-red-200">{formatearFechaHora(vencimiento)}</strong>
                          <button
                            type="button"
                            onClick={() => setVencimiento("")}
                            className="ml-2 text-[10px] text-white/45 underline"
                          >
                            editar fecha
                          </button>
                        </span>
                      )}
                    </div>
                    {detalleCalculo && <p className="text-[11px] leading-relaxed text-white/60">{detalleCalculo}</p>}
                    {vencimiento && (
                      <label className="block max-w-xs">
                        <span className={labelBase}>Vencimiento guardado</span>
                        <input
                          type="date"
                          value={vencimiento}
                          onChange={(e) => {
                            setVencimiento(e.target.value);
                            if (e.target.value) {
                              setFechaInicio(`${e.target.value}T08:00`);
                              setFechaFin(`${e.target.value}T09:00`);
                            }
                          }}
                          className={`${inputBase} [color-scheme:dark]`}
                        />
                      </label>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Expediente y contexto */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#F5E6C8]">
              <Paperclip className="h-4 w-4 text-[#DAA520]" /> Expediente y contexto del caso
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className={labelBase}>Vincular expediente</span>
                <select
                  value={expedienteId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setExpedienteId(id);
                    const exp = expedientes.find((x: any) => x.id === id);
                    if (exp) {
                      setJuzgado((v) => v || exp.juzgado || "");
                      setRadicado((v) => v || exp.radicado || "");
                      setContraparte((v) => v || exp.contraparte || "");
                    }
                  }}
                  className={`${inputBase} bg-[#0d2238]`}
                >
                  <option value="">Sin expediente vinculado</option>
                  {expedientes.map((exp: any) => (
                    <option key={exp.id} value={exp.id}>
                      {exp.numero} · {exp.cliente} · {exp.asunto}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className={labelBase}>Contraparte</span>
                <input value={contraparte} onChange={(e) => setContraparte(e.target.value)} className={inputBase} />
              </label>
              <label className="block">
                <span className={labelBase}>Juzgado / tribunal</span>
                <input value={juzgado} onChange={(e) => setJuzgado(e.target.value)} className={inputBase} />
              </label>
              <label className="block">
                <span className={labelBase}>Radicado</span>
                <input value={radicado} onChange={(e) => setRadicado(e.target.value)} className={inputBase} placeholder="23 dígitos" />
              </label>
              <label className="block">
                <span className={labelBase}>Enlace audiencia virtual</span>
                <div className="relative">
                  <Link2 className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/40" />
                  <input
                    value={enlaceVirtual}
                    onChange={(e) => setEnlaceVirtual(e.target.value)}
                    placeholder="Teams, Zoom o Lifesize"
                    className={`${inputBase} pl-8`}
                  />
                </div>
              </label>
              <label className="block">
                <span className={labelBase}>Lugar / sede</span>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/40" />
                  <input
                    value={ubicacion}
                    onChange={(e) => setUbicacion(e.target.value)}
                    placeholder="Juzgado, centro de arbitraje, oficina..."
                    className={`${inputBase} pl-8`}
                  />
                </div>
              </label>
              <label className="block sm:col-span-2">
                <span className={labelBase}>Dirección (para mapa y desplazamiento)</span>
                <input value={direccion} onChange={(e) => setDireccion(e.target.value)} className={inputBase} placeholder="Dirección exacta" />
              </label>
            </div>
          </div>

          {/* Equipo */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#F5E6C8]">
              <Users className="h-4 w-4 text-[#DAA520]" /> Responsable y delegación
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className={labelBase}>Responsable</span>
                <select
                  value={responsableId}
                  onChange={(e) => setResponsableId(e.target.value)}
                  className={`${inputBase} bg-[#0d2238]`}
                >
                  {responsableOpciones.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.nombre}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className={labelBase}>Delegar a</span>
                <select
                  value=""
                  onChange={(e) => {
                    const m = delegables.find((x) => x.id === e.target.value);
                    if (m) {
                      setDelegadoA(m.nombre);
                      setDelegadoEmail(m.email || "");
                    }
                  }}
                  className={`${inputBase} bg-[#0d2238]`}
                >
                  <option value="">Elegir integrante del equipo...</option>
                  {delegables.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.nombre} · {ROLES_EQUIPO[m.rol] || m.rol}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className={labelBase}>Nombre de quien ejecuta</span>
                <input value={delegadoA} onChange={(e) => setDelegadoA(e.target.value)} className={inputBase} />
              </label>
              <label className="block">
                <span className={labelBase}>Correo de quien ejecuta</span>
                <input value={delegadoEmail} onChange={(e) => setDelegadoEmail(e.target.value)} className={inputBase} />
              </label>
            </div>
            <p className="mt-2 text-[11px] text-white/45">
              Al delegar, la persona podrá marcar la tarea como cumplida y adjuntar el comprobante o acuse de recibo.
            </p>
          </div>

          {/* Recordatorios */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <h3 className="mb-3 text-sm font-bold text-[#F5E6C8]">Alertas escalonadas de este evento</h3>
            <div className="flex flex-wrap gap-2">
              {recordatorios.length === 0 && (
                <span className="text-xs text-white/45">Sin alertas. Agrega una para no perder el vencimiento.</span>
              )}
              {recordatorios.map((r) => (
                <span
                  key={`${r.minutos_antes}-${r.canal}`}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#DAA520]/30 bg-[#DAA520]/10 px-2.5 py-1 text-xs text-[#F5E6C8]"
                >
                  {etiquetaRecordatorio(r.minutos_antes)} · {CANALES_ALERTA[r.canal]}
                  <button
                    type="button"
                    onClick={() => quitarRecordatorio(r.minutos_antes)}
                    className="text-white/50 hover:text-red-300"
                    aria-label="Quitar alerta"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap items-end gap-2">
              <label className="block min-w-[150px] flex-1">
                <span className={labelBase}>Antelación</span>
                <select
                  value={nuevoMinutos}
                  onChange={(e) => setNuevoMinutos(Number(e.target.value))}
                  className={`${inputBase} bg-[#0d2238]`}
                >
                  {RECORDATORIOS_RAPIDOS.map((r) => (
                    <option key={r.minutos_antes} value={r.minutos_antes}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block min-w-[140px] flex-1">
                <span className={labelBase}>Canal</span>
                <select
                  value={nuevoCanal}
                  onChange={(e) => setNuevoCanal(e.target.value as CanalAlerta)}
                  className={`${inputBase} bg-[#0d2238]`}
                >
                  {(Object.keys(CANALES_ALERTA) as CanalAlerta[]).map((c) => (
                    <option key={c} value={c}>
                      {CANALES_ALERTA[c]}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                onClick={agregarRecordatorio}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#DAA520]/40 bg-[#DAA520]/15 px-3 py-2 text-xs font-bold text-[#F5E6C8] hover:bg-[#DAA520]/25"
              >
                <Plus className="h-3.5 w-3.5" /> Agregar
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-white/10 bg-[#061426] px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            disabled={guardando}
            className="rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold text-white/75 hover:bg-white/5"
          >
            Cancelar
          </button>
          {necesitaForzar ? (
            <button
              type="button"
              onClick={() => guardar(true)}
              disabled={guardando}
              className="inline-flex items-center gap-2 rounded-xl border border-amber-300/50 bg-amber-500/25 px-5 py-2 text-sm font-bold text-amber-50 hover:bg-amber-500/35 disabled:opacity-50"
            >
              <AlertTriangle className="h-4 w-4" /> Guardar con conflicto
            </button>
          ) : (
            <button
              type="button"
              onClick={() => guardar(false)}
              disabled={guardando}
              className="inline-flex items-center gap-2 rounded-xl px-5 py-2 text-sm font-bold text-[#07182B] transition-all hover:scale-[1.02] disabled:opacity-50"
              style={{
                background: "linear-gradient(180deg, #E4D2A4 0%, #DAA520 45%, #B8860B 100%)",
                boxShadow: "0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.35)",
              }}
            >
              {guardando ? "Guardando..." : esEdicion ? "Guardar cambios" : "Crear evento"}
              {!guardando && <Check className="h-4 w-4" />}
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(contenido, document.body);
}
