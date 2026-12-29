"use client";

import { useMemo } from "react";
import { AlertTriangle, CalendarClock, ChevronRight, ShieldAlert } from "lucide-react";
import CalculadoraTerminos from "./CalculadoraTerminos";
import {
  AgendaConfig,
  AgendaEvento,
  COLORES_SEMAFORO,
  estadoSemaforo,
  fechaObjetivoEvento,
  formatearFecha,
  formatearHora,
  NivelSemaforo,
  TIPOS_EVENTO,
  TipoDias,
} from "@/lib/agenda";

interface Props {
  eventos: AgendaEvento[];
  config: AgendaConfig | null;
  onAbrirEvento: (id: string) => void;
  onNuevoTermino: (datos: {
    fechaNotificacion: string;
    dias: number;
    tipoDias: TipoDias;
    vencimiento: string;
  }) => void;
}

const ORDEN_NIVEL: Record<NivelSemaforo, number> = { rojo: 0, amarillo: 1, verde: 2, cerrado: 3 };

export default function PanelTerminos({ eventos, config, onAbrirEvento, onNuevoTermino }: Props) {
  const activos = useMemo(() => {
    return eventos
      .filter((e) => e.estado !== "cumplido" && e.estado !== "cancelado")
      .map((e) => ({ evento: e, semaforo: estadoSemaforo(e) }))
      .filter(({ semaforo }) => semaforo.dias <= 30)
      .sort((a, b) => {
        const na = ORDEN_NIVEL[a.semaforo.nivel];
        const nb = ORDEN_NIVEL[b.semaforo.nivel];
        if (na !== nb) return na - nb;
        return fechaObjetivoEvento(a.evento).localeCompare(fechaObjetivoEvento(b.evento));
      });
  }, [eventos]);

  const conteo = useMemo(() => {
    const base: Record<NivelSemaforo, number> = { rojo: 0, amarillo: 0, verde: 0, cerrado: 0 };
    for (const { semaforo } of activos) base[semaforo.nivel]++;
    return base;
  }, [activos]);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 lg:grid-cols-2">
        {config ? (
          <CalculadoraTerminos config={config} onUsar={onNuevoTermino} />
        ) : (
          <div className="flex items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-sm text-white/50">
            Cargando calculadora de términos...
          </div>
        )}

        <div className="rounded-2xl border border-[#DAA520]/30 bg-[#07182B]/80 p-5 backdrop-blur-xl">
          <div className="mb-4 flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#DAA520]/40 bg-[#DAA520]/15 text-[#F5E6C8]">
              <ShieldAlert className="h-4 w-4" />
            </span>
            <div>
              <h3 className="font-serif text-lg font-bold text-[#F5E6C8]">Semáforo de vencimientos</h3>
              <p className="text-xs text-[#E4D2A4]/70">
                Control de plazos de los próximos 30 días
              </p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {(["rojo", "amarillo", "verde"] as NivelSemaforo[]).map((nivel) => {
              const c = COLORES_SEMAFORO[nivel];
              return (
                <div
                  key={nivel}
                  className="rounded-xl border p-3 text-center"
                  style={{ borderColor: `${c.color}55`, background: c.bg }}
                >
                  <p className="font-serif text-2xl font-bold" style={{ color: c.color }}>
                    {conteo[nivel]}
                  </p>
                  <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: c.color }}>
                    {c.label}
                  </p>
                </div>
              );
            })}
          </div>
          <ul className="mt-4 space-y-2 text-[11px] leading-relaxed text-white/65">
            <li className="flex items-start gap-2">
              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-red-500" />
              <span>
                <strong className="text-red-300">Rojo:</strong> vence hoy, ya venció o faltan 24 horas o menos.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-amber-400" />
              <span>
                <strong className="text-amber-300">Amarillo:</strong> faltan entre 2 y 3 días calendario.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
              <span>
                <strong className="text-emerald-300">Verde:</strong> más de 3 días de holgura.
              </span>
            </li>
          </ul>
          <p className="mt-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-[11px] text-white/55">
            El cálculo de términos descuenta fines de semana, festivos colombianos (Ley 51 de 1983)
            y la vacancia judicial configurada en Ajustes. Verifica siempre el cómputo según el
            proceso y la jurisdicción.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#07182B]/80 p-5 backdrop-blur-xl">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-[#F5E6C8]">
            <CalendarClock className="h-5 w-5 text-[#DAA520]" />
            Próximos vencimientos y audiencias
          </h3>
          <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-white/60">
            {activos.length} evento{activos.length === 1 ? "" : "s"} en 30 días
          </span>
        </div>

        {activos.length === 0 ? (
          <p className="rounded-xl border border-dashed border-white/15 px-4 py-8 text-center text-sm text-white/45">
            No hay términos, audiencias ni eventos próximos en los siguientes 30 días. Crea uno con
            la calculadora o desde el calendario.
          </p>
        ) : (
          <ul className="divide-y divide-white/5">
            {activos.map(({ evento, semaforo }) => {
              const c = COLORES_SEMAFORO[semaforo.nivel];
              const tipo = TIPOS_EVENTO[evento.tipo] || TIPOS_EVENTO.otro;
              const objetivo = fechaObjetivoEvento(evento);
              return (
                <li key={evento.id}>
                  <button
                    type="button"
                    onClick={() => onAbrirEvento(evento.id)}
                    className="flex w-full items-center gap-3 py-3 text-left transition-colors hover:bg-white/[0.03]"
                  >
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-[10px] font-bold"
                      style={{ borderColor: `${c.color}55`, background: c.bg, color: c.color }}
                      title={c.label}
                    >
                      {semaforo.nivel === "rojo" ? (
                        <AlertTriangle className="h-4 w-4" />
                      ) : (
                        <span className="flex h-2.5 w-2.5 rounded-full" style={{ background: c.color }} />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-sm font-semibold text-white/90">{evento.titulo}</span>
                        <span
                          className="rounded-md px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider"
                          style={{ color: tipo.color, background: tipo.bg }}
                        >
                          {tipo.label}
                        </span>
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] text-white/50">
                        {evento.tipo === "termino_perentorio"
                          ? `Vence ${formatearFecha(objetivo, {
                              weekday: "long",
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            })}`
                          : `${formatearFecha(objetivo, {
                              weekday: "short",
                              day: "numeric",
                              month: "short",
                            })} · ${formatearHora(evento.fecha_inicio)}`}
                        {evento.expediente_id ? " · Expediente vinculado" : ""}
                        {evento.responsable_nombre ? ` · ${evento.responsable_nombre}` : ""}
                      </span>
                    </span>
                    <span
                      className="shrink-0 rounded-lg border px-2 py-1 text-[11px] font-bold"
                      style={{ borderColor: `${c.color}55`, color: c.color, background: c.bg }}
                    >
                      {semaforo.etiqueta}
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-white/30" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
