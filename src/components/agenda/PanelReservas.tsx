"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  CalendarCheck,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Link2,
  RefreshCw,
  Save,
} from "lucide-react";
import { normalizarReserva, ReservaConfig } from "@/lib/agenda";

interface Props {
  token: string;
  usuario: { id: string; nombre: string };
}

const DIAS = [
  { valor: 0, label: "Dom" },
  { valor: 1, label: "Lun" },
  { valor: 2, label: "Mar" },
  { valor: 3, label: "Mié" },
  { valor: 4, label: "Jue" },
  { valor: 5, label: "Vie" },
  { valor: 6, label: "Sáb" },
];

const inputBase =
  "w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/30 outline-none transition-colors focus:border-[#DAA520]/60 focus:bg-white/10";
const labelBase = "mb-1 block text-[10px] font-bold uppercase tracking-widest text-[#E4D2A4]/75";

export default function PanelReservas({ token, usuario }: Props) {
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [reserva, setReserva] = useState<ReservaConfig | null>(null);
  const [copiado, setCopiado] = useState(false);
  const [origen, setOrigen] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") setOrigen(window.location.origin);
  }, []);

  const cargar = useCallback(async () => {
    if (!token) return;
    setCargando(true);
    setError("");
    try {
      const res = await fetch("/api/v1/agenda/reservas", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "No se pudo cargar la página de reservas.");
        return;
      }
      setReserva(normalizarReserva(data.reserva));
    } catch {
      setError("Error de conexión al cargar la página de reservas.");
    } finally {
      setCargando(false);
    }
  }, [token]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const actualizarCampo = <K extends keyof ReservaConfig>(campo: K, valor: ReservaConfig[K]) => {
    setReserva((prev) => (prev ? { ...prev, [campo]: valor } : prev));
  };

  const toggleDia = (dia: number) => {
    if (!reserva) return;
    const actuales = new Set(reserva.dias_semana || []);
    if (actuales.has(dia)) actuales.delete(dia);
    else actuales.add(dia);
    actualizarCampo("dias_semana", Array.from(actuales).sort((a, b) => a - b));
  };

  const guardar = async () => {
    if (!reserva) return;
    setError("");
    setAviso("");
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(reserva.slug)) {
      setError("El enlace solo admite letras minúsculas, números y guiones (sin tildes ni espacios).");
      return;
    }
    if (reserva.dias_semana.length === 0) {
      setError("Selecciona al menos un día de atención.");
      return;
    }
    if (reserva.hora_fin <= reserva.hora_inicio) {
      setError("La hora de fin debe ser posterior a la hora de inicio.");
      return;
    }
    setGuardando(true);
    try {
      const res = await fetch("/api/v1/agenda/reservas", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          slug: reserva.slug,
          titulo: reserva.titulo,
          descripcion: reserva.descripcion,
          duracion_min: reserva.duracion_min,
          buffer_min: reserva.buffer_min,
          dias_semana: reserva.dias_semana,
          hora_inicio: reserva.hora_inicio,
          hora_fin: reserva.hora_fin,
          activo: Number(reserva.activo) === 1,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "No se pudo guardar la página de reservas.");
        return;
      }
      setReserva(normalizarReserva(data.reserva));
      setAviso("Página de reservas actualizada. El enlace ya está listo para compartir.");
    } catch {
      setError("Error de conexión al guardar.");
    } finally {
      setGuardando(false);
    }
  };

  const urlPublica = reserva && origen ? `${origen}/reservar/${reserva.slug}` : "";

  const copiarEnlace = async () => {
    if (!urlPublica) return;
    try {
      await navigator.clipboard.writeText(urlPublica);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2200);
    } catch {
      setError("No se pudo copiar al portapapeles. Copia el enlace manualmente.");
    }
  };

  const alternarActivo = async () => {
    if (!reserva) return;
    const nuevo = Number(reserva.activo) === 1 ? 0 : 1;
    actualizarCampo("activo", nuevo);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#DAA520]/30 bg-gradient-to-br from-[#102B4E]/80 to-[#07182B]/90 p-5 backdrop-blur-xl">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#DAA520]/40 bg-[#DAA520]/15 text-[#F5E6C8]">
              <CalendarCheck className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-serif text-lg font-bold text-[#F5E6C8]">
                Enlace público de reservas (estilo Calendly)
              </h3>
              <p className="mt-0.5 max-w-2xl text-xs leading-relaxed text-[#E4D2A4]/75">
                Tus clientes eligen un horario disponible según tu agenda real. La disponibilidad
                excluye automáticamente audiencias, diligencias y bloqueos, y aplica un margen entre
                citas para evitar choques.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={cargar}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/75 hover:bg-white/10"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${cargando ? "animate-spin" : ""}`} /> Actualizar
          </button>
        </div>

        {reserva && (
          <div className="mt-4 rounded-xl border border-white/10 bg-black/20 p-3">
            <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-[#E4D2A4]/65">
              Enlace para compartir con clientes
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <code className="min-w-0 flex-1 truncate rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-[#F5E6C8]">
                {urlPublica || "Generando enlace..."}
              </code>
              <button
                type="button"
                onClick={copiarEnlace}
                disabled={!urlPublica}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DAA520]/40 bg-[#DAA520]/15 px-3 py-2 text-xs font-bold text-[#F5E6C8] hover:bg-[#DAA520]/25 disabled:opacity-50"
              >
                {copiado ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiado ? "Copiado" : "Copiar"}
              </button>
              <a
                href={`/reservar/${reserva.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-bold text-white/85 hover:bg-white/10"
              >
                <ExternalLink className="h-3.5 w-3.5" /> Abrir
              </a>
            </div>
            <p className="mt-2 text-[11px] text-white/45">
              Estado actual:{" "}
              <strong className={Number(reserva.activo) === 1 ? "text-emerald-300" : "text-white/60"}>
                {Number(reserva.activo) === 1 ? "Activo · recibiendo reservas" : "Inactivo · enlace no disponible"}
              </strong>
            </p>
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-400/40 bg-red-500/15 px-3 py-2.5 text-sm text-red-100">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {aviso && (
        <div className="flex items-start gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3 py-2.5 text-sm text-emerald-50">
          <Check className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{aviso}</span>
        </div>
      )}

      {cargando && !reserva ? (
        <div className="space-y-3 rounded-2xl border border-white/10 bg-[#07182B]/80 p-5">
          <div className="h-10 animate-pulse rounded-xl bg-white/5" />
          <div className="h-24 animate-pulse rounded-xl bg-white/5" />
        </div>
      ) : reserva ? (
        <div className="rounded-2xl border border-white/10 bg-[#07182B]/80 p-5 backdrop-blur-xl">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-[#F5E6C8]">
            <Link2 className="h-4 w-4 text-[#DAA520]" /> Configuración de tu página pública
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className={labelBase}>Enlace personalizado *</span>
              <div className="flex items-center overflow-hidden rounded-xl border border-white/10 bg-white/5 focus-within:border-[#DAA520]/60">
                <span className="hidden shrink-0 border-r border-white/10 px-3 py-2 text-xs text-white/40 sm:block">
                  /reservar/
                </span>
                <input
                  value={reserva.slug}
                  onChange={(e) =>
                    actualizarCampo(
                      "slug",
                      e.target.value
                        .toLowerCase()
                        .normalize("NFD")
                        .replace(/[\u0300-\u036f]/g, "")
                        .replace(/[^a-z0-9-]+/g, "-")
                        .replace(/-+/g, "-")
                        .slice(0, 60)
                    )
                  }
                  placeholder={`${usuario.nombre.split(" ")[0].toLowerCase()}-consulta`}
                  className="w-full bg-transparent px-3 py-2 text-sm text-white outline-none"
                />
              </div>
              <span className="mt-1 block text-[10px] text-white/40">
                Solo minúsculas, números y guiones. Debe ser único en la plataforma.
              </span>
            </label>

            <label className="block">
              <span className={labelBase}>Título de la cita *</span>
              <input
                value={reserva.titulo}
                onChange={(e) => actualizarCampo("titulo", e.target.value)}
                placeholder="Consulta jurídica inicial"
                className={inputBase}
              />
            </label>

            <label className="block sm:col-span-2">
              <span className={labelBase}>Descripción para el cliente</span>
              <textarea
                value={reserva.descripcion}
                onChange={(e) => actualizarCampo("descripcion", e.target.value)}
                rows={2}
                placeholder="Explica brevemente cómo será la consulta y qué debe preparar el cliente."
                className={inputBase}
              />
            </label>

            <label className="block">
              <span className={labelBase}>Duración de la cita (minutos)</span>
              <select
                value={reserva.duracion_min}
                onChange={(e) => actualizarCampo("duracion_min", Number(e.target.value))}
                className={`${inputBase} bg-[#0d2238]`}
              >
                {[15, 20, 30, 45, 60, 90, 120].map((m) => (
                  <option key={m} value={m}>
                    {m} minutos
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className={labelBase}>Margen entre citas (minutos)</span>
              <select
                value={reserva.buffer_min}
                onChange={(e) => actualizarCampo("buffer_min", Number(e.target.value))}
                className={`${inputBase} bg-[#0d2238]`}
              >
                {[0, 5, 10, 15, 20, 30, 45, 60].map((m) => (
                  <option key={m} value={m}>
                    {m === 0 ? "Sin margen" : `${m} minutos`}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className={labelBase}>Hora de inicio de atención</span>
              <input
                type="time"
                value={reserva.hora_inicio}
                onChange={(e) => actualizarCampo("hora_inicio", e.target.value)}
                className={`${inputBase} [color-scheme:dark]`}
              />
            </label>

            <label className="block">
              <span className={labelBase}>Hora de fin de atención</span>
              <input
                type="time"
                value={reserva.hora_fin}
                onChange={(e) => actualizarCampo("hora_fin", e.target.value)}
                className={`${inputBase} [color-scheme:dark]`}
              />
            </label>

            <div className="sm:col-span-2">
              <span className={labelBase}>Días de atención</span>
              <div className="flex flex-wrap gap-2">
                {DIAS.map((d) => {
                  const activo = reserva.dias_semana.includes(d.valor);
                  return (
                    <button
                      key={d.valor}
                      type="button"
                      onClick={() => toggleDia(d.valor)}
                      className={`rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                        activo
                          ? "border-[#DAA520]/60 bg-[#DAA520]/20 text-[#F5E6C8]"
                          : "border-white/10 bg-white/5 text-white/45 hover:bg-white/10"
                      }`}
                    >
                      {d.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="sm:col-span-2">
              <span className={labelBase}>Estado del enlace</span>
              <button
                type="button"
                onClick={alternarActivo}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold transition-colors ${
                  Number(reserva.activo) === 1
                    ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-100 hover:bg-emerald-500/25"
                    : "border-white/15 bg-white/5 text-white/60 hover:bg-white/10"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    Number(reserva.activo) === 1 ? "bg-emerald-400" : "bg-white/35"
                  }`}
                />
                {Number(reserva.activo) === 1
                  ? "Activo: los clientes pueden reservar"
                  : "Inactivo: el enlace no muestra horarios"}
              </button>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
            <p className="flex items-center gap-1.5 text-[11px] text-white/45">
              <Clock className="h-3.5 w-3.5" />
              Franjas de {reserva.duracion_min} min · margen {reserva.buffer_min} min · hora Colombia
            </p>
            <button
              type="button"
              onClick={guardar}
              disabled={guardando}
              className="inline-flex items-center gap-2 rounded-xl px-5 py-2 text-sm font-bold text-[#07182B] transition-all hover:scale-[1.02] disabled:opacity-50"
              style={{
                background: "linear-gradient(180deg, #E4D2A4 0%, #DAA520 45%, #B8860B 100%)",
                boxShadow: "0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.3)",
              }}
            >
              <Save className="h-4 w-4" />
              {guardando ? "Guardando..." : "Guardar configuración"}
            </button>
          </div>
        </div>
      ) : null}

      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-[11px] leading-relaxed text-white/55">
        <p className="mb-1 font-bold uppercase tracking-widest text-[#E4D2A4]/70">
          Cómo funciona la disponibilidad
        </p>
        <ul className="list-inside list-disc space-y-1">
          <li>La página pública consulta tu agenda en tiempo real y oculta los horarios ocupados.</li>
          <li>Se excluyen automáticamente audiencias, diligencias, citas y eventos no cancelados.</li>
          <li>Cada reserva confirmada crea una cita en tu agenda y envía tus alertas configuradas.</li>
          <li>Antes de confirmar se revalida el horario para evitar reservas dobles simultáneas.</li>
          <li>El enlace solo funciona mientras esté activo; puedes desactivarlo cuando quieras.</li>
        </ul>
      </div>
    </div>
  );
}
