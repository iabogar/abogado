"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  Archive,
  CheckCircle2,
  ExternalLink,
  FolderOpen,
  RefreshCw,
  RotateCcw,
  X,
} from "lucide-react";
import MarcoGestion from "@/components/gestion/MarcoGestion";
import PanelMonitoreo from "@/components/PanelMonitoreo";
import MonitoreoJudicial from "@/components/MonitoreoJudicial";
import {
  CLASE_BOTON_DORADO,
  CLASE_BOTON_SECUNDARIO,
  CLASE_CAMPO,
  CLASE_ETIQUETA,
  ESTILO_BOTON_DORADO,
  ESTILO_BOTON_SECUNDARIO,
  ESTILO_CAMPO,
  ESTILO_PANEL_ACRILICO,
  ESTILO_PANEL_SUAVE,
  ESTILO_SELECT,
} from "@/components/gestion/estilos";
import {
  RESULTADOS_CIERRE,
  etiquetaResultadoCierre,
  formatearFechaCorta,
  hoyISO,
} from "@/lib/gestion-casos";
import type { CierreExpediente } from "@/lib/gestion-casos";

interface Expediente {
  id: string;
  numero: string;
  cliente: string;
  asunto: string;
  juzgado?: string;
  ciudad?: string;
  radicado?: string;
  estado?: string;
  consentimiento_fecha?: string;
}

interface EstadoCerrar {
  expediente: Expediente;
  fecha_cierre: string;
  resultado: string;
  observaciones: string;
}

type Filtro = "todos" | "activos" | "cerrados";
type Mensaje = { tipo: "ok" | "error"; texto: string } | null;

const ESTILO_MODAL = {
  background: "rgba(15, 35, 68, 0.97)",
  boxShadow: "0 25px 50px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.15)",
};

export default function SeguimientoCierrePage() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [expedientes, setExpedientes] = useState<Expediente[]>([]);
  const [cierres, setCierres] = useState<Record<string, CierreExpediente>>({});
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");
  const [filtro, setFiltro] = useState<Filtro>("todos");

  const [mensaje, setMensaje] = useState<Mensaje>(null);
  const [monitoreoAbiertoId, setMonitoreoAbiertoId] = useState<string | null>(null);

  const [cerrar, setCerrar] = useState<EstadoCerrar | null>(null);
  const [errorCerrar, setErrorCerrar] = useState("");
  const [procesandoCerrar, setProcesandoCerrar] = useState(false);

  const [reabrir, setReabrir] = useState<Expediente | null>(null);
  const [errorReabrir, setErrorReabrir] = useState("");
  const [procesandoReabrir, setProcesandoReabrir] = useState(false);

  const cargar = useCallback(async (tk: string) => {
    try {
      const headers = { Authorization: `Bearer ${tk}` };
      const [resE, resC] = await Promise.all([
        fetch("/api/v1/expedientes", { headers }),
        fetch("/api/v1/cierres", { headers }),
      ]);
      const dataE = await resE.json().catch(() => ({}));
      const dataC = await resC.json().catch(() => ({}));
      if (!resE.ok) {
        throw new Error(dataE.message || "No se pudieron cargar los expedientes.");
      }
      setExpedientes(Array.isArray(dataE.expedientes) ? dataE.expedientes : []);
      const mapa: Record<string, CierreExpediente> = {};
      if (resC.ok && Array.isArray(dataC.cierres)) {
        for (const c of dataC.cierres as CierreExpediente[]) {
          mapa[c.expediente_id] = c;
        }
      }
      setCierres(mapa);
      setErrorCarga("");
    } catch (err) {
      setErrorCarga(err instanceof Error ? err.message : "Error de conexión con el servidor.");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    const iniciar = async () => {
      const tk = localStorage.getItem("iabogar_token");
      if (!tk) {
        router.push("/login");
        return;
      }
      await cargar(tk);
      setToken(tk);
    };
    void iniciar();
  }, [cargar, router]);

  const esCerrado = useCallback(
    (e: Expediente) => e.estado === "cerrado" || Boolean(cierres[e.id]),
    [cierres]
  );

  const conteos = useMemo(() => {
    const cerrados = expedientes.filter((e) => esCerrado(e)).length;
    return { total: expedientes.length, cerrados, activos: expedientes.length - cerrados };
  }, [expedientes, esCerrado]);

  const visibles = useMemo(() => {
    if (filtro === "activos") return expedientes.filter((e) => !esCerrado(e));
    if (filtro === "cerrados") return expedientes.filter((e) => esCerrado(e));
    return expedientes;
  }, [expedientes, filtro, esCerrado]);

  const abrirCerrar = (expediente: Expediente) => {
    setErrorCerrar("");
    setMensaje(null);
    const cierre = cierres[expediente.id];
    setCerrar({
      expediente,
      fecha_cierre: cierre?.fecha_cierre || hoyISO(),
      resultado: cierre?.resultado || "sentencia_favorable",
      observaciones: cierre?.observaciones || "",
    });
  };

  const confirmarCierre = async () => {
    if (!cerrar || !token || procesandoCerrar) return;
    setErrorCerrar("");
    const fecha = cerrar.fecha_cierre.trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
      setErrorCerrar("Escribe la fecha de cierre (AAAA-MM-DD).");
      return;
    }
    if (!cerrar.resultado) {
      setErrorCerrar("Elige el resultado del caso.");
      return;
    }

    setProcesandoCerrar(true);
    try {
      const res = await fetch("/api/v1/cierres", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          expediente_id: cerrar.expediente.id,
          fecha_cierre: fecha,
          resultado: cerrar.resultado,
          observaciones: cerrar.observaciones.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const detalle = Array.isArray(data.details) ? data.details[0]?.message : "";
        throw new Error(data.message || detalle || "No se pudo cerrar el expediente.");
      }
      const numero = cerrar.expediente.numero;
      setCerrar(null);
      await cargar(token);
      setMensaje({ tipo: "ok", texto: `Expediente ${numero} cerrado. El monitoreo judicial deja de consultarlo.` });
    } catch (err) {
      setErrorCerrar(err instanceof Error ? err.message : "Error de conexión con el servidor.");
    } finally {
      setProcesandoCerrar(false);
    }
  };

  const confirmarReabrir = async () => {
    if (!reabrir || !token || procesandoReabrir) return;
    setErrorReabrir("");
    setProcesandoReabrir(true);
    try {
      const res = await fetch(
        `/api/v1/cierres?expediente_id=${encodeURIComponent(reabrir.id)}`,
        { method: "DELETE", headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "No se pudo reabrir el expediente.");
      const numero = reabrir.numero;
      setReabrir(null);
      await cargar(token);
      setMensaje({ tipo: "ok", texto: `Expediente ${numero} reabierto. Vuelve a estar activo para el monitoreo.` });
    } catch (err) {
      setErrorReabrir(err instanceof Error ? err.message : "Error de conexión con el servidor.");
    } finally {
      setProcesandoReabrir(false);
    }
  };

  const recargar = async () => {
    if (!token) return;
    setCargando(true);
    setMensaje(null);
    await cargar(token);
  };

  const botonFiltro = (id: Filtro, label: string, cantidad: number) => (
    <button
      key={id}
      type="button"
      onClick={() => setFiltro(id)}
      aria-pressed={filtro === id}
      className={`px-3.5 py-1.5 rounded-full text-sm font-semibold border transition-all ${
        filtro === id
          ? "bg-[#E4D2A4] text-[#07182B] border-[#E4D2A4]"
          : "bg-white/5 text-white/80 border-white/20 hover:bg-white/15"
      }`}
    >
      {label} ({cantidad})
    </button>
  );

  return (
    <MarcoGestion
      titulo="Seguimiento y cierre"
      subtitulo="Monitoreo judicial, cierre y reapertura de expedientes"
      acciones={
        <button
          type="button"
          onClick={recargar}
          disabled={cargando || !token}
          className={CLASE_BOTON_SECUNDARIO}
          style={ESTILO_BOTON_SECUNDARIO}
        >
          <RefreshCw className={`w-4 h-4 ${cargando ? "animate-spin" : ""}`} />
          Actualizar
        </button>
      }
    >
      {/* Flujo de la etapa */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
        {[
          "1 · Consulta el estado del proceso en la Rama Judicial",
          "2 · Registra el resultado y cierra el caso",
          "3 · Reabre el expediente si el caso continúa",
        ].map((paso) => (
          <div
            key={paso}
            className="rounded-2xl px-4 py-3 text-sm text-white/85"
            style={ESTILO_PANEL_SUAVE}
          >
            {paso}
          </div>
        ))}
      </div>

      {mensaje && (
        <div
          role="status"
          className={`mb-6 rounded-xl border px-4 py-3 text-sm ${
            mensaje.tipo === "ok"
              ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-100"
              : "border-rose-400/40 bg-rose-500/10 text-rose-100"
          }`}
        >
          {mensaje.texto}
        </div>
      )}

      {errorCarga && (
        <div className="mb-6 rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
          {errorCarga}
        </div>
      )}

      {/* Monitoreo judicial (reutiliza el panel del dashboard) */}
      <PanelMonitoreo />

      {/* Expedientes y cierres */}
      <section>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-xl font-serif font-bold text-white drop-shadow-md flex items-center gap-2">
            <FolderOpen className="w-5 h-5 text-[#E4D2A4]" />
            Expedientes y cierres
          </h2>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar expedientes">
            {botonFiltro("todos", "Todos", conteos.total)}
            {botonFiltro("activos", "Activos", conteos.activos)}
            {botonFiltro("cerrados", "Cerrados", conteos.cerrados)}
          </div>
        </div>

        {cargando ? (
          <p className="text-sm text-white/65">Cargando expedientes...</p>
        ) : expedientes.length === 0 ? (
          <div className="rounded-2xl border border-white/20 p-10 text-center" style={ESTILO_PANEL_ACRILICO}>
            <div className="text-5xl mb-3">📂</div>
            <h3 className="text-lg font-serif font-bold text-white mb-1">Aún no tienes expedientes</h3>
            <p className="text-sm text-white/60 mb-5">
              Crea un expediente desde el tablero o acepta una consulta en Atención inicial para empezar a
              hacerle seguimiento y monitoreo judicial.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <Link href="/dashboard/atencion-inicial" className={CLASE_BOTON_DORADO} style={ESTILO_BOTON_DORADO}>
                Ir a Atención inicial
              </Link>
              <Link href="/dashboard" className={CLASE_BOTON_SECUNDARIO} style={ESTILO_BOTON_SECUNDARIO}>
                Ir al dashboard
              </Link>
            </div>
          </div>
        ) : visibles.length === 0 ? (
          <div className="rounded-2xl border border-white/20 p-8 text-center" style={ESTILO_PANEL_SUAVE}>
            <p className="text-sm text-white/65">
              No hay expedientes {filtro === "activos" ? "activos" : "cerrados"} en este momento.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {visibles.map((e) => {
              const cierre = cierres[e.id];
              const cerrado = esCerrado(e);
              const monitoreoAbierto = monitoreoAbiertoId === e.id;
              return (
                <article
                  key={e.id}
                  data-expediente-id={e.id}
                  data-estado={cerrado ? "cerrado" : e.estado || "activo"}
                  className="rounded-2xl p-5"
                  style={ESTILO_PANEL_SUAVE}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="text-base font-bold text-white break-words">{e.numero}</h3>
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase border ${
                            cerrado
                              ? "bg-slate-500/20 text-slate-200 border-slate-400/40"
                              : "bg-emerald-500/15 text-emerald-200 border-emerald-400/40"
                          }`}
                        >
                          {cerrado ? <Archive className="w-3.5 h-3.5" /> : <Activity className="w-3.5 h-3.5" />}
                          {cerrado ? "Cerrado" : e.estado === "archivado" ? "Archivado" : "Activo"}
                        </span>
                      </div>
                      <p className="text-sm text-white/90">
                        {e.cliente} · {e.asunto}
                      </p>
                      <p className="text-xs text-white/45 mt-1">
                        {e.radicado ? `Radicado ${e.radicado}` : "Sin radicado para monitoreo"}
                        {e.juzgado ? ` · ${e.juzgado}` : ""}
                        {e.ciudad ? ` · ${e.ciudad}` : ""}
                      </p>
                    </div>
                  </div>

                  {cerrado && (
                    <div className="mt-3 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-white/80">
                      <p>
                        <span className="font-semibold text-[#E4D2A4]">Cierre:</span>{" "}
                        {cierre ? formatearFechaCorta(cierre.fecha_cierre) : "fecha no registrada"}
                        {cierre?.resultado ? ` · ${etiquetaResultadoCierre(cierre.resultado)}` : ""}
                      </p>
                      {cierre?.observaciones && (
                        <p className="mt-1 text-white/70 whitespace-pre-line">{cierre.observaciones}</p>
                      )}
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Link
                      href={`/dashboard/expediente/${e.id}`}
                      className={CLASE_BOTON_SECUNDARIO}
                      style={ESTILO_BOTON_SECUNDARIO}
                    >
                      <ExternalLink className="w-4 h-4" />
                      Abrir expediente
                    </Link>
                    <button
                      type="button"
                      onClick={() => setMonitoreoAbiertoId(monitoreoAbierto ? null : e.id)}
                      aria-expanded={monitoreoAbierto}
                      className={CLASE_BOTON_SECUNDARIO}
                      style={ESTILO_BOTON_SECUNDARIO}
                    >
                      <Activity className="w-4 h-4" />
                      {monitoreoAbierto ? "Ocultar monitoreo" : "Monitoreo judicial"}
                    </button>
                    {cerrado ? (
                      <button
                        type="button"
                        onClick={() => {
                          setErrorReabrir("");
                          setMensaje(null);
                          setReabrir(e);
                        }}
                        className={CLASE_BOTON_DORADO}
                        style={ESTILO_BOTON_DORADO}
                      >
                        <RotateCcw className="w-4 h-4" />
                        Reabrir caso
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => abrirCerrar(e)}
                        className={CLASE_BOTON_DORADO}
                        style={ESTILO_BOTON_DORADO}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Cerrar caso
                      </button>
                    )}
                  </div>

                  {monitoreoAbierto && (
                    <div className="mt-4">
                      <MonitoreoJudicial
                        expedienteId={e.id}
                        radicado={e.radicado || ""}
                        consentimientoFecha={e.consentimiento_fecha || ""}
                      />
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* ===== MODAL CERRAR CASO ===== */}
      {cerrar && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
          style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }}
          onClick={() => !procesandoCerrar && setCerrar(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Cerrar el caso"
        >
          <div
            className="rounded-2xl border border-white/25 p-6 max-w-lg w-full max-h-[92vh] overflow-y-auto"
            style={ESTILO_MODAL}
            onClick={(ev) => ev.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h2 className="text-lg font-serif font-bold text-white">Cerrar el caso</h2>
                <p className="text-sm text-[#E4D2A4]">
                  {cerrar.expediente.numero} · {cerrar.expediente.cliente}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCerrar(null)}
                disabled={procesandoCerrar}
                className="text-white/60 hover:text-white disabled:opacity-50"
                aria-label="Cerrar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="ci-fecha" className={CLASE_ETIQUETA}>
                    Fecha de cierre *
                  </label>
                  <input
                    id="ci-fecha"
                    type="date"
                    value={cerrar.fecha_cierre}
                    onChange={(ev) => setCerrar({ ...cerrar, fecha_cierre: ev.target.value })}
                    className={CLASE_CAMPO}
                    style={ESTILO_CAMPO}
                  />
                </div>
                <div>
                  <label htmlFor="ci-resultado" className={CLASE_ETIQUETA}>
                    Resultado del caso *
                  </label>
                  <select
                    id="ci-resultado"
                    value={cerrar.resultado}
                    onChange={(ev) => setCerrar({ ...cerrar, resultado: ev.target.value })}
                    className={CLASE_CAMPO}
                    style={ESTILO_SELECT}
                  >
                    {RESULTADOS_CIERRE.map((r) => (
                      <option key={r.id} value={r.id} className="text-[#07182B]">
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="ci-observaciones" className={CLASE_ETIQUETA}>
                  Observaciones del cierre
                </label>
                <textarea
                  id="ci-observaciones"
                  value={cerrar.observaciones}
                  onChange={(ev) => setCerrar({ ...cerrar, observaciones: ev.target.value })}
                  placeholder="Ej.: sentencia notificada, términos para recursos, entrega de documentos al cliente..."
                  rows={4}
                  className={`${CLASE_CAMPO} resize-y`}
                  style={ESTILO_CAMPO}
                  maxLength={3000}
                />
              </div>
            </div>

            <p className="mt-4 text-xs text-white/55">
              Al cerrar el caso, el expediente queda como <span className="text-white/80 font-semibold">Cerrado</span>{" "}
              y deja de aparecer en el monitoreo judicial automático. Puedes reabrirlo cuando quieras.
            </p>

            {errorCerrar && (
              <p role="alert" className="mt-3 rounded-xl border border-rose-400/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-100">
                {errorCerrar}
              </p>
            )}

            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => setCerrar(null)}
                disabled={procesandoCerrar}
                className={CLASE_BOTON_SECUNDARIO}
                style={ESTILO_BOTON_SECUNDARIO}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmarCierre}
                disabled={procesandoCerrar}
                className={CLASE_BOTON_DORADO}
                style={ESTILO_BOTON_DORADO}
              >
                <CheckCircle2 className="w-4 h-4" />
                {procesandoCerrar ? "Guardando..." : "Confirmar cierre"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== MODAL REABRIR CASO ===== */}
      {reabrir && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }}
          onClick={() => !procesandoReabrir && setReabrir(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Reabrir el caso"
        >
          <div
            className="rounded-2xl border border-white/25 p-6 max-w-md w-full"
            style={ESTILO_MODAL}
            onClick={(ev) => ev.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h2 className="text-lg font-serif font-bold text-white">Reabrir el caso</h2>
                <p className="text-sm text-[#E4D2A4]">
                  {reabrir.numero} · {reabrir.cliente}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReabrir(null)}
                disabled={procesandoReabrir}
                className="text-white/60 hover:text-white disabled:opacity-50"
                aria-label="Cerrar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-white/75">
              El expediente volverá a estar <span className="text-white font-semibold">Activo</span>, se borrará el
              registro de cierre y el monitoreo judicial volverá a consultarlo. ¿Continuar?
            </p>
            {errorReabrir && (
              <p role="alert" className="mt-3 rounded-xl border border-rose-400/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-100">
                {errorReabrir}
              </p>
            )}
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => setReabrir(null)}
                disabled={procesandoReabrir}
                className={CLASE_BOTON_SECUNDARIO}
                style={ESTILO_BOTON_SECUNDARIO}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmarReabrir}
                disabled={procesandoReabrir}
                className={CLASE_BOTON_DORADO}
                style={ESTILO_BOTON_DORADO}
              >
                <RotateCcw className="w-4 h-4" />
                {procesandoReabrir ? "Reabriendo..." : "Sí, reabrir"}
              </button>
            </div>
          </div>
        </div>
      )}
    </MarcoGestion>
  );
}
