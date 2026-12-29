"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  Clock,
  FileText,
  Mail,
  Phone,
  Scale,
  User,
} from "lucide-react";
import { formatearFecha, formatearHora } from "@/lib/agenda";

interface Slot {
  inicio: string;
  fin: string;
}
interface Dia {
  fecha: string;
  slots: Slot[];
}
interface DatosPublicos {
  reserva: { slug: string; titulo: string; descripcion: string; duracion_min: number };
  abogado: { nombre: string; firma: string; especialidad: string };
  dias: Dia[];
}
interface CitaConfirmada {
  inicio: string;
  fin: string;
  abogado: string;
  firma: string;
}

const inputBase =
  "w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-white/30 outline-none transition-colors focus:border-[#DAA520]/60 focus:bg-white/10";
const labelBase = "mb-1 block text-[10px] font-bold uppercase tracking-widest text-[#E4D2A4]/75";

function fechaLarga(fecha: string): string {
  return formatearFecha(fecha, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

function icsCita(cita: CitaConfirmada, titulo: string): string {
  const inicio = new Date(`${cita.inicio}:00-05:00`);
  const fin = new Date(`${cita.fin}:00-05:00`);
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const esc = (t: string) => t.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//IAbogados//Reserva//ES",
    "BEGIN:VEVENT",
    `UID:${Date.now()}@iabogados`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(inicio)}`,
    `DTEND:${fmt(fin)}`,
    `SUMMARY:${esc(titulo)}`,
    `DESCRIPTION:${esc(`Cita con ${cita.abogado} · ${cita.firma}`)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

export default function ReservaPublicaClient({ slug }: { slug: string }) {
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");
  const [datos, setDatos] = useState<DatosPublicos | null>(null);
  const [fechaSeleccionada, setFechaSeleccionada] = useState("");
  const [slotSeleccionado, setSlotSeleccionado] = useState<Slot | null>(null);

  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [telefono, setTelefono] = useState("");
  const [materia, setMateria] = useState("");
  const [notas, setNotas] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState("");
  const [confirmada, setConfirmada] = useState<CitaConfirmada | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setErrorCarga("");
    try {
      const res = await fetch(`/api/v1/agenda/publico/${encodeURIComponent(slug)}`, {
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorCarga(data.message || "Este enlace de reservas no está disponible.");
        return;
      }
      setDatos(data);
      setFechaSeleccionada((prev) =>
        prev && (data.dias || []).some((d: Dia) => d.fecha === prev)
          ? prev
          : data.dias?.[0]?.fecha || ""
      );
    } catch {
      setErrorCarga("No se pudo conectar con la agenda del abogado. Intenta de nuevo.");
    } finally {
      setCargando(false);
    }
  }, [slug]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const diaActual = useMemo(
    () => datos?.dias.find((d) => d.fecha === fechaSeleccionada) || null,
    [datos, fechaSeleccionada]
  );

  useEffect(() => {
    setSlotSeleccionado(null);
  }, [fechaSeleccionada]);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorEnvio("");
    if (!slotSeleccionado) {
      setErrorEnvio("Elige un horario disponible.");
      return;
    }
    if (nombre.trim().length < 2) {
      setErrorEnvio("Escribe tu nombre completo.");
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorEnvio("Revisa el formato de tu correo electrónico.");
      return;
    }
    if (!email.trim() && telefono.trim().length < 7) {
      setErrorEnvio("Indica un correo o un teléfono de contacto.");
      return;
    }
    setEnviando(true);
    try {
      const res = await fetch(`/api/v1/agenda/publico/${encodeURIComponent(slug)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inicio: slotSeleccionado.inicio,
          nombre: nombre.trim(),
          email: email.trim(),
          telefono: telefono.trim(),
          materia: materia.trim(),
          notas: notas.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 409) {
        setErrorEnvio(data.message || "Ese horario acaba de ser reservado. Elige otro, por favor.");
        setSlotSeleccionado(null);
        await cargar();
        return;
      }
      if (!res.ok) {
        setErrorEnvio(data.message || "No se pudo agendar la cita.");
        return;
      }
      setConfirmada(data.cita);
    } catch {
      setErrorEnvio("Error de conexión al agendar la cita. Intenta de nuevo.");
    } finally {
      setEnviando(false);
    }
  };

  const descargarCitaICS = () => {
    if (!confirmada || !datos) return;
    const ics = icsCita(confirmada, `${datos.reserva.titulo} · ${confirmada.firma}`);
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mi-cita-iabogados.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  };

  return (
    <main className="agenda-tema relative min-h-screen overflow-hidden bg-[#020a14] text-white">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(1200px 600px at 10% -10%, rgba(218,165,32,0.18), transparent 60%), radial-gradient(900px 500px at 110% 10%, rgba(59,130,246,0.15), transparent 55%), linear-gradient(180deg, #020a14 0%, #07182B 55%, #020a14 100%)",
        }}
      />
      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-5xl flex-col px-4 py-6 sm:px-6 sm:py-10">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#DAA520]/50 bg-[#DAA520]/15 text-[#F5E6C8]">
              <Scale className="h-5 w-5" />
            </span>
            <span className="font-serif text-lg font-bold tracking-wide text-[#F5E6C8]">
              IAbogados
            </span>
          </Link>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] text-white/60">
            Reserva en línea · Hora de Colombia
          </span>
        </header>

        {cargando ? (
          <div className="flex flex-1 items-center justify-center py-20">
            <div className="w-full max-w-md space-y-3">
              <div className="mx-auto h-12 w-12 animate-pulse rounded-2xl bg-[#DAA520]/20" />
              <div className="mx-auto h-6 w-2/3 animate-pulse rounded bg-white/10" />
              <div className="h-32 animate-pulse rounded-2xl bg-white/5" />
              <div className="h-40 animate-pulse rounded-2xl bg-white/5" />
            </div>
          </div>
        ) : errorCarga || !datos ? (
          <div className="mx-auto mt-10 w-full max-w-lg rounded-2xl border border-red-400/35 bg-red-500/10 p-6 text-center">
            <AlertTriangle className="mx-auto mb-3 h-8 w-8 text-red-300" />
            <h1 className="font-serif text-xl font-bold text-[#F5E6C8]">Enlace no disponible</h1>
            <p className="mt-2 text-sm text-white/70">
              {errorCarga || "Este enlace de reservas no está activo en este momento."}
            </p>
            <button
              type="button"
              onClick={cargar}
              className="mt-4 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-white/80 hover:bg-white/10"
            >
              Reintentar
            </button>
          </div>
        ) : confirmada ? (
          <section className="mx-auto mt-4 w-full max-w-2xl rounded-3xl border border-emerald-400/35 bg-[#07182B]/90 p-6 text-center shadow-[0_25px_70px_rgba(0,0,0,0.55)] sm:p-8">
            <span className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-400/45 bg-emerald-500/15 text-emerald-300">
              <CheckCircle2 className="h-8 w-8" />
            </span>
            <h1 className="font-serif text-2xl font-bold text-[#F5E6C8]">¡Tu cita quedó agendada!</h1>
            <p className="mt-2 text-sm text-white/65">
              Te esperamos en la fecha y hora seleccionadas. Guarda este comprobante en tu calendario.
            </p>
            <div className="mx-auto mt-5 max-w-md space-y-2 rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-left text-sm">
              <p className="flex items-center gap-2 text-white/85">
                <CalendarDays className="h-4 w-4 shrink-0 text-[#DAA520]" />
                <span className="font-semibold capitalize">{fechaLarga(confirmada.inicio.slice(0, 10))}</span>
              </p>
              <p className="flex items-center gap-2 text-white/85">
                <Clock className="h-4 w-4 shrink-0 text-[#DAA520]" />
                <span>
                  {formatearHora(confirmada.inicio)} – {formatearHora(confirmada.fin)} (
                  {datos.reserva.duracion_min} min)
                </span>
              </p>
              <p className="flex items-center gap-2 text-white/85">
                <User className="h-4 w-4 shrink-0 text-[#DAA520]" />
                <span>
                  {confirmada.abogado} · {confirmada.firma}
                </span>
              </p>
              <p className="flex items-center gap-2 text-white/85">
                <FileText className="h-4 w-4 shrink-0 text-[#DAA520]" />
                <span>{datos.reserva.titulo}</span>
              </p>
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={descargarCitaICS}
                className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-[#07182B] transition-all hover:scale-[1.02]"
                style={{
                  background: "linear-gradient(180deg, #E4D2A4 0%, #DAA520 45%, #B8860B 100%)",
                  boxShadow: "0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.3)",
                }}
              >
                <CalendarPlus className="h-4 w-4" /> Agregar a mi calendario (.ics)
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmada(null);
                  cargar();
                }}
                className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white/75 hover:bg-white/10"
              >
                Agendar otra cita
              </button>
            </div>
          </section>
        ) : (
          <div className="grid flex-1 gap-5 lg:grid-cols-[1fr_1.15fr]">
            {/* Información */}
            <section className="h-fit rounded-3xl border border-[#DAA520]/30 bg-[#07182B]/85 p-6 backdrop-blur-xl">
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#DAA520]/40 bg-[#DAA520]/15 font-serif text-lg font-bold text-[#F5E6C8]">
                  {datos.abogado.nombre
                    .split(" ")
                    .filter(Boolean)
                    .map((p) => p[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </span>
                <div>
                  <p className="font-serif text-xl font-bold text-[#F5E6C8]">{datos.abogado.nombre}</p>
                  <p className="text-xs text-[#E4D2A4]/75">{datos.abogado.firma}</p>
                  {datos.abogado.especialidad && (
                    <p className="mt-0.5 text-[11px] text-white/45">{datos.abogado.especialidad}</p>
                  )}
                </div>
              </div>

              <h1 className="font-serif text-2xl font-bold text-white">{datos.reserva.titulo}</h1>
              {datos.reserva.descripcion && (
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-white/65">
                  {datos.reserva.descripcion}
                </p>
              )}

              <div className="mt-5 space-y-2.5 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-xs text-white/70">
                <p className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-[#DAA520]" />
                  Duración de la cita: <strong className="text-white/90">{datos.reserva.duracion_min} minutos</strong>
                </p>
                <p className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-[#DAA520]" />
                  Horarios disponibles en los próximos 21 días
                </p>
                <p className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  La disponibilidad excluye automáticamente audiencias y compromisos del abogado
                </p>
              </div>

              <p className="mt-4 text-[11px] leading-relaxed text-white/40">
                Al confirmar, tu cita queda registrada en la agenda del abogado. Si necesitas
                reprogramar, comunícate directamente con la firma.
              </p>
            </section>

            {/* Selección y formulario */}
            <section className="rounded-3xl border border-white/10 bg-[#07182B]/85 p-5 backdrop-blur-xl sm:p-6">
              {datos.dias.length === 0 ? (
                <div className="py-10 text-center">
                  <CalendarDays className="mx-auto mb-3 h-9 w-9 text-white/25" />
                  <p className="font-serif text-lg font-bold text-[#F5E6C8]">
                    No hay horarios disponibles por ahora
                  </p>
                  <p className="mt-1 text-sm text-white/50">
                    El abogado no tiene franjas libres en los próximos días. Intenta más tarde o
                    contacta directamente a la firma.
                  </p>
                </div>
              ) : (
                <>
                  <div>
                    <h2 className="mb-2.5 flex items-center gap-2 text-sm font-bold text-[#F5E6C8]">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#DAA520]/20 text-[11px] text-[#F5E6C8]">
                        1
                      </span>
                      Elige el día
                    </h2>
                    <div className="flex gap-2 overflow-x-auto pb-2">
                      {datos.dias.map((d) => {
                        const activo = d.fecha === fechaSeleccionada;
                        return (
                          <button
                            key={d.fecha}
                            type="button"
                            onClick={() => setFechaSeleccionada(d.fecha)}
                            className={`min-w-[92px] shrink-0 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                              activo
                                ? "border-[#DAA520]/70 bg-[#DAA520]/20 text-[#F5E6C8]"
                                : "border-white/10 bg-white/5 text-white/65 hover:border-white/25 hover:bg-white/10"
                            }`}
                          >
                            <span className="block text-[10px] font-bold uppercase tracking-wider opacity-70">
                              {formatearFecha(d.fecha, { weekday: "short" })}
                            </span>
                            <span className="block text-base font-bold leading-tight">
                              {formatearFecha(d.fecha, { day: "numeric" })}
                            </span>
                            <span className="block text-[10px] opacity-70">
                              {formatearFecha(d.fecha, { month: "short" })}
                            </span>
                            <span className="mt-1 block text-[9px] font-semibold text-emerald-300">
                              {d.slots.length} cupo{d.slots.length === 1 ? "" : "s"}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-5">
                    <h2 className="mb-2.5 flex items-center gap-2 text-sm font-bold text-[#F5E6C8]">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#DAA520]/20 text-[11px] text-[#F5E6C8]">
                        2
                      </span>
                      Elige la hora
                      {diaActual && (
                        <span className="text-[11px] font-normal capitalize text-white/45">
                          · {fechaLarga(diaActual.fecha)}
                        </span>
                      )}
                    </h2>
                    {diaActual && diaActual.slots.length > 0 ? (
                      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                        {diaActual.slots.map((slot) => {
                          const activo = slotSeleccionado?.inicio === slot.inicio;
                          return (
                            <button
                              key={slot.inicio}
                              type="button"
                              onClick={() => setSlotSeleccionado(slot)}
                              className={`rounded-xl border px-2 py-2 text-xs font-bold transition-colors ${
                                activo
                                  ? "border-[#DAA520] bg-[#DAA520] text-[#07182B]"
                                  : "border-white/10 bg-white/5 text-white/80 hover:border-[#DAA520]/50 hover:bg-white/10"
                              }`}
                            >
                              {formatearHora(slot.inicio)}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="rounded-xl border border-dashed border-white/10 px-3 py-4 text-center text-xs text-white/45">
                        No hay cupos para este día. Elige otra fecha.
                      </p>
                    )}
                  </div>

                  <form onSubmit={enviar} className="mt-6 space-y-3 border-t border-white/10 pt-5">
                    <h2 className="flex items-center gap-2 text-sm font-bold text-[#F5E6C8]">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#DAA520]/20 text-[11px] text-[#F5E6C8]">
                        3
                      </span>
                      Tus datos
                    </h2>

                    {errorEnvio && (
                      <div className="flex items-start gap-2 rounded-xl border border-red-400/40 bg-red-500/15 px-3 py-2.5 text-xs text-red-100">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{errorEnvio}</span>
                      </div>
                    )}

                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block sm:col-span-2">
                        <span className={labelBase}>Nombre completo *</span>
                        <div className="relative">
                          <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
                          <input
                            value={nombre}
                            onChange={(e) => setNombre(e.target.value)}
                            placeholder="Tu nombre y apellidos"
                            className={`${inputBase} pl-9`}
                            required
                          />
                        </div>
                      </label>
                      <label className="block">
                        <span className={labelBase}>Correo electrónico</span>
                        <div className="relative">
                          <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
                          <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="tu@correo.com"
                            className={`${inputBase} pl-9`}
                          />
                        </div>
                      </label>
                      <label className="block">
                        <span className={labelBase}>Teléfono / WhatsApp</span>
                        <div className="relative">
                          <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
                          <input
                            value={telefono}
                            onChange={(e) => setTelefono(e.target.value)}
                            placeholder="+57 300 000 0000"
                            className={`${inputBase} pl-9`}
                          />
                        </div>
                      </label>
                      <label className="block sm:col-span-2">
                        <span className={labelBase}>Materia o asunto (opcional)</span>
                        <input
                          value={materia}
                          onChange={(e) => setMateria(e.target.value)}
                          placeholder="Laboral, civil, familia, administrativo..."
                          className={inputBase}
                        />
                      </label>
                      <label className="block sm:col-span-2">
                        <span className={labelBase}>Notas para el abogado (opcional)</span>
                        <textarea
                          value={notas}
                          onChange={(e) => setNotas(e.target.value)}
                          rows={3}
                          placeholder="Resume brevemente tu consulta y comparte documentos si los tienes."
                          className={inputBase}
                        />
                      </label>
                    </div>

                    {slotSeleccionado && (
                      <div className="rounded-xl border border-[#DAA520]/30 bg-[#DAA520]/10 px-3 py-2.5 text-xs text-[#F5E6C8]">
                        Vas a agendar:{" "}
                        <strong className="capitalize">{fechaLarga(slotSeleccionado.inicio.slice(0, 10))}</strong>{" "}
                        a las <strong>{formatearHora(slotSeleccionado.inicio)}</strong> ·{" "}
                        {datos.reserva.duracion_min} minutos
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={enviando || !slotSeleccionado}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-[#07182B] transition-all hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-50"
                      style={{
                        background: "linear-gradient(180deg, #E4D2A4 0%, #DAA520 45%, #B8860B 100%)",
                        boxShadow: "0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.3)",
                      }}
                    >
                      <CalendarDays className="h-4 w-4" />
                      {enviando ? "Confirmando cita..." : "Confirmar cita"}
                    </button>
                    <p className="text-center text-[10px] text-white/35">
                      Tus datos solo se usan para gestionar esta cita en la agenda del abogado.
                    </p>
                  </form>
                </>
              )}
            </section>
          </div>
        )}

        <footer className="mt-8 text-center text-[11px] text-white/35">
          IAbogados · Agenda jurídica segura · Fecha y hora de Colombia (GMT-5)
        </footer>
      </div>
    </main>
  );
}
