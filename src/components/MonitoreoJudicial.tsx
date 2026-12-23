"use client";

import { useCallback, useEffect, useState } from "react";

interface Props {
  expedienteId: string;
  radicado?: string;
  consentimientoFecha?: string;
}

interface ConsultaMonitoreo {
  radicado: string;
  despacho: string;
  departamento: string;
  fecha_inicio: string;
  ultima_actuacion: string;
  partes: string;
  total_actuaciones: number;
  consultado_at: string;
}

interface ActuacionMonitoreo {
  secuencia: number;
  fecha: string;
  tipo: string;
  resumen: string;
}

function formatearFechaUTC(fecha: string): string {
  if (!fecha) return "—";
  return new Date(fecha.replace(" ", "T") + "Z").toLocaleString("es-CO");
}

export default function MonitoreoJudicial({ expedienteId, radicado, consentimientoFecha }: Props) {
  const [consulta, setConsulta] = useState<ConsultaMonitoreo | null>(null);
  const [actuaciones, setActuaciones] = useState<ActuacionMonitoreo[]>([]);
  const [cargando, setCargando] = useState(true);
  const [consultando, setConsultando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  const cargar = useCallback(async () => {
    try {
      const token = localStorage.getItem("iabogar_token");
      const res = await fetch(`/api/v1/expedientes/${expedienteId}/monitoreo`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setConsulta(data.consulta || null);
        setActuaciones(data.actuaciones || []);
      }
    } catch {
      // Si falla la lectura se muestra el estado vacío.
    } finally {
      setCargando(false);
    }
  }, [expedienteId]);

  useEffect(() => {
    void (async () => {
      await cargar();
    })();
  }, [cargar]);

  const consultar = async () => {
    setError("");
    setMensaje("");
    setConsultando(true);
    try {
      const token = localStorage.getItem("iabogar_token");
      const res = await fetch(`/api/v1/expedientes/${expedienteId}/monitoreo`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "No se pudo consultar.");
        return;
      }
      setMensaje(data.encontrado ? "Consulta guardada." : "No se encontraron procesos públicos con ese radicado.");
      await cargar();
    } catch {
      setError("Error de conexión con el servidor.");
    } finally {
      setConsultando(false);
    }
  };

  const puedeConsultar = !!radicado && !!consentimientoFecha;

  return (
    <div className="rounded-2xl border border-white/20 backdrop-blur-md p-6 mb-6" style={{ background: "rgba(255, 255, 255, 0.05)" }}>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h3 className="text-white font-semibold">Monitoreo judicial</h3>
        <button
          onClick={consultar}
          disabled={!puedeConsultar || consultando}
          className="px-4 py-2 rounded-xl text-sm text-white bg-white/20 border border-white/30 hover:bg-white/30 disabled:opacity-50"
        >
          {consultando ? "Consultando..." : "Consultar ahora"}
        </button>
      </div>

      {!radicado && <p className="text-sm text-amber-300 mb-3">Registra el radicado del proceso para poder consultarlo.</p>}
      {radicado && !consentimientoFecha && (
        <p className="text-sm text-amber-300 mb-3">Falta el consentimiento del cliente para consultar sus procesos.</p>
      )}
      {mensaje && <p className="text-sm text-emerald-300 mb-3">{mensaje}</p>}
      {error && <p className="text-sm text-red-300 mb-3">{error}</p>}

      {cargando ? (
        <p className="text-sm text-white/60">Cargando monitoreo...</p>
      ) : !consulta ? (
        <p className="text-sm text-white/60">Todavía no hay consultas guardadas para este expediente.</p>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm mb-4">
            <div><span className="text-white/50">Última consulta:</span> <span className="text-white">{formatearFechaUTC(consulta.consultado_at)}</span></div>
            <div><span className="text-white/50">Juzgado:</span> <span className="text-white">{consulta.despacho || "—"}</span></div>
            <div><span className="text-white/50">Departamento:</span> <span className="text-white">{consulta.departamento || "—"}</span></div>
            <div><span className="text-white/50">Inicio del proceso:</span> <span className="text-white">{consulta.fecha_inicio || "—"}</span></div>
            <div><span className="text-white/50">Última actuación:</span> <span className="text-white">{consulta.ultima_actuacion || "—"}</span></div>
            <div><span className="text-white/50">Total de actuaciones:</span> <span className="text-white">{consulta.total_actuaciones}</span></div>
          </div>
          {consulta.partes && <p className="text-xs text-white/60 mb-4">Partes: {consulta.partes}</p>}

          <div className="max-h-96 overflow-y-auto divide-y divide-white/10">
            {actuaciones.length === 0 && <p className="text-sm text-white/60">Sin actuaciones guardadas.</p>}
            {actuaciones.map((a) => (
              <div key={`${a.secuencia}-${a.fecha}-${a.tipo}`} className="py-2 text-sm">
                <span className="text-white/50 mr-2">{a.fecha || "—"}</span>
                <span className="text-white">{a.resumen}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}