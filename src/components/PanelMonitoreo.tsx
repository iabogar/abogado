"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Activity, AlertTriangle, RefreshCw } from "lucide-react";

interface ExpedienteMonitoreo {
  id: string;
  numero: string;
  cliente: string;
  radicado: string;
  despacho: string;
  ultimaActuacion: string;
  consultadoAt: string;
  dias: number | null;
}

interface ResumenMonitoreo {
  umbral: number;
  sinMovimiento: number;
  expedientes: ExpedienteMonitoreo[];
}

interface ResultadoLote {
  total: number;
  consultados: number;
  guardados: number;
  errores: number;
  sinConsentimiento: number;
  actuacionesNuevas: number;
}

function formatearFechaUTC(fecha: string): string {
  if (!fecha) return "Sin consulta";
  return new Date(fecha.replace(" ", "T") + "Z").toLocaleString("es-CO");
}

export default function PanelMonitoreo() {
  const [datos, setDatos] = useState<ResumenMonitoreo | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [consultando, setConsultando] = useState(false);
  const [mensajeLote, setMensajeLote] = useState("");

  const cargar = useCallback(async () => {
    try {
      const token = localStorage.getItem("iabogar_token");
      const res = await fetch("/api/v1/monitoreo/resumen", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.message || "No se pudo cargar el monitoreo.");
        return;
      }
      setError("");
      setDatos(json);
    } catch {
      setError("Error de conexión con el servidor.");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void (async () => {
      await cargar();
    })();
  }, [cargar]);

  const consultarTodos = async () => {
    if (!datos) return;
    const cantidad = datos.expedientes.length;
    const confirmar = window.confirm(
      `Se van a consultar ${cantidad} expediente(s) en la Rama Judicial. Cada radicado puede consumir cuota. ¿Continuar?`
    );
    if (!confirmar) return;

    setConsultando(true);
    setMensajeLote("");
    try {
      const token = localStorage.getItem("iabogar_token");
      const res = await fetch("/api/v1/monitoreo/consultar-todos", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!res.ok) {
        setMensajeLote(json.message || "No se pudo completar la consulta en lote.");
        return;
      }
      const r = json as ResultadoLote;
      setMensajeLote(
        `Consultados: ${r.consultados}. Guardados: ${r.guardados}. Errores: ${r.errores}. ` +
          `Sin consentimiento (omitidos): ${r.sinConsentimiento}. Actuaciones nuevas: ${r.actuacionesNuevas}.`
      );
      await cargar();
    } catch {
      setMensajeLote("Error de conexión con el servidor.");
    } finally {
      setConsultando(false);
    }
  };

  if (cargando) return <p className="text-sm text-white/60 mb-6">Cargando monitoreo...</p>;
  if (error) return <p className="text-sm text-red-300 mb-6">{error}</p>;
  if (!datos || datos.expedientes.length === 0) return null;

  return (
    <section
      className="rounded-2xl border border-white/20 backdrop-blur-md p-6 mb-8"
      style={{ background: "rgba(59, 89, 152, 0.15)" }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h2 className="text-xl font-serif font-bold text-white flex items-center gap-2">
          <Activity className="w-5 h-5 text-[#E4D2A4]" />
          Monitoreo judicial
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-1 ${
              datos.sinMovimiento > 0
                ? "bg-amber-500/20 text-amber-200 border border-amber-500/40"
                : "bg-emerald-500/20 text-emerald-200 border border-emerald-500/40"
            }`}
          >
            {datos.sinMovimiento > 0 && <AlertTriangle className="w-4 h-4" />}
            {datos.sinMovimiento} sin movimiento (más de {datos.umbral} días)
          </span>
          <button
            type="button"
            onClick={consultarTodos}
            disabled={consultando}
            className="px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-1 bg-[#E4D2A4]/20 text-[#E4D2A4] border border-[#E4D2A4]/40 hover:bg-[#E4D2A4]/30 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${consultando ? "animate-spin" : ""}`} />
            {consultando ? "Consultando..." : "Consultar todos"}
          </button>
        </div>
      </div>

      {mensajeLote && <p className="text-sm text-white/80 mb-4">{mensajeLote}</p>}

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-white/50 border-b border-white/10">
              <th className="py-2 pr-3">Expediente</th>
              <th className="py-2 pr-3">Cliente</th>
              <th className="py-2 pr-3">Juzgado</th>
              <th className="py-2 pr-3">Última actuación</th>
              <th className="py-2 pr-3">Días</th>
              <th className="py-2">Última consulta</th>
            </tr>
          </thead>
          <tbody>
            {datos.expedientes.map((e) => {
              const alerta = e.dias !== null && e.dias >= datos.umbral;
              return (
                <tr key={e.id} className="border-b border-white/5 text-white">
                  <td className="py-2 pr-3">
                    <Link href={`/dashboard/expediente/${e.id}`} className="underline hover:text-[#E4D2A4]">
                      {e.numero}
                    </Link>
                  </td>
                  <td className="py-2 pr-3">{e.cliente}</td>
                  <td className="py-2 pr-3">{e.despacho || "—"}</td>
                  <td className="py-2 pr-3">{e.ultimaActuacion || "—"}</td>
                  <td className={`py-2 pr-3 font-semibold ${alerta ? "text-amber-300" : ""}`}>{e.dias ?? "—"}</td>
                  <td className="py-2 text-white/60">{formatearFechaUTC(e.consultadoAt)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
