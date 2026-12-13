"use client";

import { useState, useEffect } from "react";

interface Termino {
  id: string;
  nombre: string;
  descripcion: string;
  dias: number;
  tipo_dias: string;
  norma_base: string;
  area: string;
  aplicable_a: string;
  consecuencia: string;
}

interface RecordatoriosProps {
  expedienteId: string;
  tipoProceso: string;
  fechaRadicacion?: string;
  fechaNotificacion?: string;
}

interface TerminoCalculado extends Termino {
  fechaInicio: string;
  fechaVencimiento: string;
  diasRestantes: number;
  estado: "verde" | "amarillo" | "rojo" | "vencido";
  porcentaje: number;
}

export default function Recordatorios({
  expedienteId,
  tipoProceso,
  fechaRadicacion,
  fechaNotificacion,
}: RecordatoriosProps) {
  const [terminos, setTerminos] = useState<TerminoCalculado[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarTerminos();
  }, [tipoProceso, fechaRadicacion, fechaNotificacion]);

  const cargarTerminos = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/v1/terminos?tipo=${tipoProceso}`);
      const data = await res.json();
      if (res.ok && data.terminos) {
        const calculados = calcularFechas(data.terminos);
        setTerminos(calculados);
      }
    } catch (err) {
      console.error("Error cargando términos:", err);
    } finally {
      setLoading(false);
    }
  };

  const calcularFechas = (lista: Termino[]): TerminoCalculado[] => {
    const hoy = new Date();
    const fechaBase = fechaNotificacion
      ? new Date(fechaNotificacion)
      : fechaRadicacion
      ? new Date(fechaRadicacion)
      : hoy;

    return lista.map((t) => {
      const fechaVenc = new Date(fechaBase);

      if (t.tipo_dias === "habiles") {
        // Sumar días hábiles (lunes a viernes)
        let diasAgregados = 0;
        while (diasAgregados < t.dias) {
          fechaVenc.setDate(fechaVenc.getDate() + 1);
          const diaSemana = fechaVenc.getDay();
          if (diaSemana !== 0 && diaSemana !== 6) {
            diasAgregados++;
          }
        }
      } else {
        // Días calendario
        fechaVenc.setDate(fechaVenc.getDate() + t.dias);
      }

      const diffTime = fechaVenc.getTime() - hoy.getTime();
      const diasRestantes = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      let estado: TerminoCalculado["estado"] = "verde";
      if (diasRestantes < 0) estado = "vencido";
      else if (diasRestantes <= 3) estado = "rojo";
      else if (diasRestantes <= 7) estado = "amarillo";

      const porcentaje = Math.max(0, Math.min(100, ((t.dias - diasRestantes) / t.dias) * 100));

      return {
        ...t,
        fechaInicio: fechaBase.toISOString().split("T")[0],
        fechaVencimiento: fechaVenc.toISOString().split("T")[0],
        diasRestantes,
        estado,
        porcentaje,
      };
    });
  };

  const colores = {
    verde: { bg: "rgba(16,185,129,0.15)", border: "rgba(16,185,129,0.5)", text: "#A7F3D0", barra: "#10B981" },
    amarillo: { bg: "rgba(245,158,11,0.15)", border: "rgba(245,158,11,0.5)", text: "#FDE68A", barra: "#F59E0B" },
    rojo: { bg: "rgba(239,68,68,0.15)", border: "rgba(239,68,68,0.5)", text: "#FCA5A5", barra: "#EF4444" },
    vencido: { bg: "rgba(239,68,68,0.25)", border: "rgba(239,68,68,0.7)", text: "#FCA5A5", barra: "#EF4444" },
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-white/20 p-6 text-center text-white/60" style={{ background: "rgba(255,255,255,0.05)" }}>
        ⏳ Cargando términos procesales...
      </div>
    );
  }

  if (terminos.length === 0) {
    return (
      <div className="rounded-2xl border border-white/20 p-6 text-center" style={{ background: "rgba(255,255,255,0.05)" }}>
        <div className="text-4xl mb-2">📋</div>
        <p className="text-white/60">No hay términos procesales verificados para este tipo de proceso todavía.</p>
        <p className="text-white/40 text-xs mt-1">Verifica cada plazo directamente en la norma vigente.</p>
      </div>
    );
  }

  const vencidos = terminos.filter((t) => t.estado === "vencido").length;
  const urgentes = terminos.filter((t) => t.estado === "rojo").length;

  return (
    <div className="space-y-4">
      {/* Header con resumen */}
      <div className="rounded-2xl border border-white/20 p-4" style={{ background: "rgba(255,255,255,0.05)" }}>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            ⏰ Recordatorios de Términos
          </h3>
          <div className="flex gap-2">
            {vencidos > 0 && (
              <span className="px-2 py-1 rounded-lg text-xs font-bold bg-red-500/20 text-red-300 border border-red-500/40">
                🚨 {vencidos} vencido{vencidos > 1 ? "s" : ""}
              </span>
            )}
            {urgentes > 0 && (
              <span className="px-2 py-1 rounded-lg text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                ⚠️ {urgentes} urgente{urgentes > 1 ? "s" : ""}
              </span>
            )}
          </div>
        </div>
        <p className="text-xs text-white/50">
          Fecha base: {fechaNotificacion || fechaRadicacion || "No definida"} • Tipo: {tipoProceso}
        </p>
      </div>

      {/* Lista de términos */}
      <div className="space-y-3">
        {terminos.map((t) => {
          const color = colores[t.estado];
          return (
            <div
              key={t.id}
              className="rounded-xl border p-4 transition-all hover:scale-[1.01]"
              style={{
                background: color.bg,
                borderColor: color.border,
              }}
            >
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex-1">
                  <h4 className="font-bold text-white text-sm">{t.nombre}</h4>
                  <p className="text-xs text-white/60 mt-1">{t.descripcion}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  {t.estado === "vencido" ? (
                    <div className="text-red-400 font-bold text-sm">⛔ VENCIDO</div>
                  ) : (
                    <div className="font-bold text-sm" style={{ color: color.text }}>
                      {t.diasRestantes} {t.diasRestantes === 1 ? "día" : "días"}
                    </div>
                  )}
                  <div className="text-xs text-white/50">
                    Vence: {new Date(t.fechaVencimiento).toLocaleDateString("es-CO")}
                  </div>
                </div>
              </div>

              {/* Barra de progreso */}
              <div className="w-full bg-white/10 rounded-full h-2 mt-2">
                <div
                  className="h-2 rounded-full transition-all"
                  style={{
                    width: `${t.porcentaje}%`,
                    background: color.barra,
                  }}
                />
              </div>

              {/* Detalles */}
              <div className="grid grid-cols-2 gap-2 mt-3 text-xs">
                <div>
                  <span className="text-white/50">📜 Norma:</span>
                  <span className="text-white/80 ml-1">{t.norma_base}</span>
                </div>
                <div>
                  <span className="text-white/50">👤 Aplica a:</span>
                  <span className="text-white/80 ml-1">{t.aplicable_a}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-white/50">⚠️ Consecuencia:</span>
                  <span className="text-white/80 ml-1">{t.consecuencia}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}