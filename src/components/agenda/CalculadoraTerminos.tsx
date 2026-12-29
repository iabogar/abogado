"use client";

import { useMemo, useState } from "react";
import { CalendarClock, Calculator, Info } from "lucide-react";
import {
  AgendaConfig,
  calcularVencimiento,
  formatearFecha,
  hoyColombia,
  opcionesDesdeConfig,
  TIPOS_DIAS,
  TipoDias,
} from "@/lib/agenda";

interface Props {
  config: AgendaConfig;
  onUsar?: (datos: {
    fechaNotificacion: string;
    dias: number;
    tipoDias: TipoDias;
    vencimiento: string;
    detalle: string;
  }) => void;
}

export default function CalculadoraTerminos({ config, onUsar }: Props) {
  const [fechaNotificacion, setFechaNotificacion] = useState(hoyColombia());
  const [dias, setDias] = useState(10);
  const [tipoDias, setTipoDias] = useState<TipoDias>("habiles_judiciales");

  const resultado = useMemo(
    () => calcularVencimiento(fechaNotificacion, dias, tipoDias, opcionesDesdeConfig(config)),
    [fechaNotificacion, dias, tipoDias, config]
  );

  return (
    <div className="rounded-2xl border border-[#DAA520]/30 bg-[#07182B]/80 p-5 backdrop-blur-xl">
      <div className="mb-4 flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#DAA520]/40 bg-[#DAA520]/15 text-[#F5E6C8]">
          <Calculator className="h-4 w-4" />
        </span>
        <div>
          <h3 className="font-serif text-lg font-bold text-[#F5E6C8]">Calculadora de términos</h3>
          <p className="text-xs text-[#E4D2A4]/70">
            Cuenta desde el día siguiente a la notificación o actuación.
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block">
          <span className="mb-1 block text-[10px] font-bold uppercase tracking-widest text-[#E4D2A4]/70">
            Fecha de notificación / inicio
          </span>
          <input
            type="date"
            value={fechaNotificacion}
            onChange={(e) => setFechaNotificacion(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-[#DAA520]/60"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-[10px] font-bold uppercase tracking-widest text-[#E4D2A4]/70">
            Días del término
          </span>
          <input
            type="number"
            min={0}
            max={10000}
            value={dias}
            onChange={(e) => setDias(Math.max(0, Number(e.target.value) || 0))}
            className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-[#DAA520]/60"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-[10px] font-bold uppercase tracking-widest text-[#E4D2A4]/70">
            Tipo de días
          </span>
          <select
            value={tipoDias}
            onChange={(e) => setTipoDias(e.target.value as TipoDias)}
            className="w-full rounded-xl border border-white/10 bg-[#0d2238] px-3 py-2 text-sm text-white outline-none focus:border-[#DAA520]/60"
          >
            {(Object.keys(TIPOS_DIAS) as TipoDias[]).map((t) => (
              <option key={t} value={t}>
                {TIPOS_DIAS[t].label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-relaxed text-[#E4D2A4]/65">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        {TIPOS_DIAS[tipoDias].ayuda}{" "}
        {config.vacancia_activa
          ? `Vacancia judicial configurada: ${config.vacancia_inicio} a ${config.vacancia_fin}.`
          : "Vacancia judicial desactivada en ajustes."}
      </p>

      {resultado && (
        <div className="mt-4 rounded-xl border border-[#22C55E]/35 bg-[#22C55E]/10 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <CalendarClock className="h-5 w-5 text-[#4ADE80]" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#4ADE80]/80">
                  Vencimiento
                </p>
                <p className="font-serif text-xl font-bold text-white">
                  {formatearFecha(resultado.fecha, {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>
            {onUsar && (
              <button
                type="button"
                onClick={() =>
                  onUsar({
                    fechaNotificacion,
                    dias,
                    tipoDias,
                    vencimiento: resultado.fecha,
                    detalle: resultado.detalle,
                  })
                }
                className="rounded-xl border border-[#DAA520]/50 bg-[#DAA520]/20 px-4 py-2 text-xs font-bold text-[#F5E6C8] transition-colors hover:bg-[#DAA520]/35"
              >
                Crear evento con este término
              </button>
            )}
          </div>
          <p className="mt-2 text-xs leading-relaxed text-white/75">{resultado.detalle}</p>
          {resultado.festivosEnRango.length > 0 && (
            <p className="mt-1 text-[11px] text-white/50">
              Festivos descontados: {resultado.festivosEnRango.map((f) => formatearFecha(f)).join(", ")}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
