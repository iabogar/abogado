"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  FileDown,
  FileJson,
  FileText,
  Loader2,
  ScanSearch,
  X,
} from "lucide-react";
import type { ResultadoCroma, TrabajoEnCurso } from "@/lib/croma/tipos";
import {
  construirResumenRadicado,
  construirVistaLegible,
  extraerDatosRespuesta,
  type ResumenRadicadoLegible,
} from "@/lib/croma/legible";
import VistaLegible from "./VistaLegible";
import { ESTILO_BOTON_ORO, ESTILO_PANEL } from "./estilos";

interface Props {
  resultado: ResultadoCroma | null;
  ejecutando: boolean;
  trabajo: TrabajoEnCurso | null;
  onDetenerEspera?: () => void;
  /** Título en español del servicio (si existe) para el PDF. */
  tituloServicio?: string;
  /** Parámetros con los que se ejecutó la consulta. */
  parametros?: Record<string, unknown>;
  /** Modalidad del servicio (live | dataset | lookup) para la cabecera del PDF. */
  servedFrom?: string;
}

const MAX_VISIBLE = 350_000;

const ESTADOS_TRABAJO: Record<string, string> = {
  queued: "en cola",
  pending: "pendiente",
  running: "en proceso",
  completed: "completado",
  failed: "fallido",
  canceled: "cancelado",
  cancelled: "cancelado",
  expired: "expirado",
  error: "error",
  expirado: "expirado",
};

function Dato({ etiqueta, valor }: { etiqueta: string; valor: unknown }) {
  return (
    <div>
      <dt className="text-[10px] uppercase tracking-wide text-white/40">{etiqueta}</dt>
      <dd className="text-white/85 break-words text-xs">
        {valor === null || valor === undefined || valor === "" ? "—" : String(valor)}
      </dd>
    </div>
  );
}

/** Resumen legible de la consulta por radicado (misma forma que usa el monitoreo). */
function ResumenRadicado({ resumen }: { resumen: ResumenRadicadoLegible }) {
  if (!resumen.encontrado) {
    return (
      <div className="rounded-xl border border-white/15 bg-white/5 p-4 text-xs text-white/70">
        La consulta respondió correctamente, pero no encontró un proceso registrado con ese radicado en la Rama Judicial.
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[#DAA520]/30 bg-[#DAA520]/10 p-4">
      <p className="text-xs font-bold uppercase tracking-wide text-[#E4D2A4] mb-3">Resumen del proceso</p>
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-xs">
        <Dato etiqueta="Despacho" valor={resumen.despacho} />
        <Dato etiqueta="Departamento" valor={resumen.departamento} />
        <Dato etiqueta="Fecha de inicio" valor={resumen.fechaInicio} />
        <Dato etiqueta="Última actuación" valor={resumen.ultimaActuacion} />
        <div className="sm:col-span-2">
          <Dato etiqueta="Partes" valor={resumen.partes} />
        </div>
        <Dato etiqueta="Actuaciones" valor={`${resumen.totalMostradas} de ${resumen.totalActuaciones}`} />
      </dl>

      {resumen.actuaciones.length > 0 && (
        <div className="mt-4">
          <p className="text-[11px] font-semibold text-[#E4D2A4] mb-2">Actuaciones</p>
          <ol className="space-y-2 max-h-72 overflow-auto pr-2">
            {resumen.actuaciones.map((a, i) => (
              <li key={`${a.numero}-${i}`} className="rounded-lg bg-black/20 border border-white/10 p-2.5 text-xs">
                <div className="flex flex-wrap gap-x-2 gap-y-0.5 text-[11px] text-white/60">
                  <span className="font-mono text-[#E4D2A4]">#{a.numero}</span>
                  <span>{a.fecha}</span>
                  {a.tipo && <span className="text-white/85 font-semibold">{a.tipo}</span>}
                </div>
                {a.nota && <p className="mt-1 text-white/75 whitespace-pre-wrap break-words">{a.nota}</p>}
              </li>
            ))}
          </ol>
          {resumen.totalActuaciones > resumen.totalMostradas && (
            <p className="mt-2 text-[11px] text-amber-200/80">
              Se muestran {resumen.totalMostradas} de {resumen.totalActuaciones} actuaciones. El resto está en el JSON
              original.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function Chip({ children, tono = "neutro" }: { children: React.ReactNode; tono?: "neutro" | "ok" | "error" | "oro" }) {
  const clases =
    tono === "ok"
      ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
      : tono === "error"
      ? "border-rose-400/40 bg-rose-500/15 text-rose-200"
      : tono === "oro"
      ? "border-[#DAA520]/40 bg-[#DAA520]/15 text-[#E4D2A4]"
      : "border-white/15 bg-white/5 text-white/70";
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${clases}`}>
      {children}
    </span>
  );
}

export default function ResultadoCroma({
  resultado,
  ejecutando,
  trabajo,
  onDetenerEspera,
  tituloServicio,
  parametros,
  servedFrom,
}: Props) {
  const [copiado, setCopiado] = useState(false);
  // La pestaña elegida solo aplica al resultado visible: al llegar una consulta nueva
  // se vuelve a mostrar la vista en español por defecto.
  const [vistaElegida, setVistaElegida] = useState<{ resultado: ResultadoCroma | null; vista: "espanol" | "json" }>({
    resultado: null,
    vista: "espanol",
  });
  const vista = vistaElegida.resultado === resultado ? vistaElegida.vista : "espanol";
  const setVista = (nueva: "espanol" | "json") => setVistaElegida({ resultado, vista: nueva });
  const [generandoPdf, setGenerandoPdf] = useState(false);
  const [errorPdf, setErrorPdf] = useState<string | null>(null);

  const texto = useMemo(() => {
    if (!resultado || resultado.response === undefined) return "";
    try {
      return JSON.stringify(resultado.response, null, 2);
    } catch {
      return String(resultado.response);
    }
  }, [resultado]);

  const textoVisible = useMemo(() => {
    if (texto.length <= MAX_VISIBLE) return texto;
    return `${texto.slice(0, MAX_VISIBLE)}\n\n… (respuesta recortada para mostrar; usa Copiar o Descargar para verla completa)`;
  }, [texto]);

  const esRadicado = resultado?.endpoint?.id === "rama-judicial-cases-by-radicado";
  const datosRespuesta = useMemo(() => {
    if (!resultado || !resultado.ok || resultado.response === undefined) return undefined;
    return extraerDatosRespuesta(resultado.response);
  }, [resultado]);

  const resumenRadicado = useMemo(() => {
    if (!esRadicado || datosRespuesta === undefined) return null;
    return construirResumenRadicado(datosRespuesta);
  }, [esRadicado, datosRespuesta]);

  const secciones = useMemo(() => {
    if (datosRespuesta === undefined) return [];
    return construirVistaLegible(datosRespuesta, {
      maxElementos: 60,
      maxLongitudTexto: 2500,
      excluir: esRadicado ? ["found", "primary_case", "actions"] : [],
      sinMensajeVacio: esRadicado,
    });
  }, [datosRespuesta, esRadicado]);

  const copiar = async () => {
    if (!texto) return;
    try {
      await navigator.clipboard.writeText(texto);
    } catch {
      const area = document.createElement("textarea");
      area.value = texto;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
    }
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  const descargarJson = () => {
    if (!texto) return;
    const blob = new Blob([texto], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement("a");
    const nombre = resultado?.endpoint?.id ?? "respuesta";
    enlace.href = url;
    enlace.download = `consulta-${nombre}-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
    document.body.appendChild(enlace);
    enlace.click();
    document.body.removeChild(enlace);
    URL.revokeObjectURL(url);
  };

  const descargarPdf = async () => {
    if (!resultado || !resultado.ok || resultado.response === undefined || generandoPdf) return;
    setGenerandoPdf(true);
    setErrorPdf(null);
    try {
      const { generarPdfCroma } = await import("@/lib/croma/pdf");
      await generarPdfCroma({
        titulo: tituloServicio || resultado.endpoint?.name || "Consulta con IAbogados",
        endpointNombre: resultado.endpoint?.name,
        endpointId: resultado.endpoint?.id,
        endpointPath: resultado.endpoint?.path,
        pais: resultado.endpoint?.country,
        servedFrom,
        parametros: parametros ?? {},
        resultado,
        fecha: new Date(),
        requestId: resultado.meta?.requestId,
      });
    } catch (error) {
      console.error("No se pudo generar el PDF de la consulta:", error instanceof Error ? error.message : error);
      setErrorPdf("No se pudo generar el PDF. Intenta de nuevo o descarga el JSON.");
    } finally {
      setGenerandoPdf(false);
    }
  };

  if (ejecutando && !resultado) {
    return (
      <div className="rounded-2xl p-6 flex flex-col items-center justify-center text-center min-h-[260px]" style={ESTILO_PANEL}>
        <Loader2 className="w-9 h-9 text-[#E4D2A4] animate-spin mb-4" />
        <p className="text-sm font-semibold text-white">Consultando…</p>
        <p className="text-xs text-white/50 mt-1 max-w-sm">
          Las consultas en vivo pueden tardar unos segundos. No cierres esta página mientras esperas.
        </p>
      </div>
    );
  }

  if (!resultado) {
    return (
      <div className="rounded-2xl p-8 flex flex-col items-center justify-center text-center min-h-[260px]" style={ESTILO_PANEL}>
        <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4 bg-[#DAA520]/15 border border-[#DAA520]/30">
          <ScanSearch className="w-7 h-7 text-[#E4D2A4]" />
        </div>
        <p className="text-sm font-semibold text-white">El resultado aparecerá aquí</p>
        <p className="text-xs text-white/50 mt-1 max-w-sm">
          Completa los campos obligatorios y pulsa «Consultar». Verás el resultado en español y podrás
          descargarlo en un PDF profesional o en JSON.
        </p>
      </div>
    );
  }

  const jobEstado = String(resultado.response?.job?.status ?? "").toLowerCase();
  const jobId = resultado.response?.job?.id ? String(resultado.response.job.id) : trabajo?.id;
  const trabajoEstado = trabajo ? trabajo.estado.toLowerCase() : "";
  const jobPendiente = resultado.ok && ["queued", "running", "pending"].includes(jobEstado);
  const esperandoActivo = jobPendiente && ["queued", "running", "pending"].includes(trabajoEstado);
  const esperaDetenida = jobPendiente && !esperandoActivo;

  if (esperandoActivo || esperaDetenida) {
    const estadoMostrado = esperandoActivo ? trabajoEstado || jobEstado : jobEstado || trabajoEstado;
    const mensajeEspera =
      trabajoEstado === "expirado"
        ? "La espera automática terminó después de varios minutos y el trabajo sigue en proceso. Puedes volver a lanzar la consulta más tarde."
        : trabajoEstado === "error"
        ? "No pudimos actualizar el estado del trabajo por un problema de conexión. La consulta sigue registrada en el servidor."
        : "Dejamos de actualizar automáticamente. El trabajo sigue en proceso; puedes volver a lanzar la consulta más tarde.";
    return (
      <div className="rounded-2xl p-6" style={ESTILO_PANEL}>
        <div className="flex items-center gap-3 mb-4">
          {esperandoActivo ? (
            <Loader2 className="w-6 h-6 text-[#E4D2A4] animate-spin shrink-0" />
          ) : (
            <Clock className="w-6 h-6 text-[#E4D2A4] shrink-0" />
          )}
          <div>
            <p className="text-sm font-semibold text-white">
              {esperandoActivo ? "La consulta se está procesando" : "La consulta sigue en proceso"}
            </p>
            <p className="text-xs text-white/50">
              Estado: {ESTADOS_TRABAJO[estadoMostrado] || estadoMostrado || "en proceso"}.
              {esperandoActivo ? " Actualizamos el resultado automáticamente." : ""}
            </p>
          </div>
        </div>
        <div className="rounded-xl bg-black/25 border border-white/10 p-3 text-xs text-white/60 space-y-1">
          {jobId && (
            <p>
              Trabajo: <span className="font-mono text-white/80">{jobId}</span>
            </p>
          )}
          <p>
            {esperandoActivo
              ? "Algunos servicios (por ejemplo, antecedentes judiciales o SIRNA) son asíncronos y pueden tardar hasta un par de minutos."
              : mensajeEspera}
          </p>
        </div>
        {esperandoActivo && onDetenerEspera && (
          <button
            type="button"
            onClick={onDetenerEspera}
            className="mt-4 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-white/70 hover:text-white border border-white/20 bg-white/5 hover:bg-white/10 transition-colors"
          >
            <X className="w-3.5 h-3.5" /> Dejar de esperar
          </button>
        )}
      </div>
    );
  }

  const erroresLista = (() => {
    const detalles: any = resultado.details;
    if (detalles && Array.isArray(detalles.errores)) return detalles.errores as unknown[];
    if (detalles && Array.isArray(detalles.issues)) return detalles.issues as unknown[];
    return null;
  })();

  const puedeExportar = resultado.ok && resultado.response !== undefined;
  const vistaPreviaRadicado = esRadicado && resumenRadicado;

  return (
    <div className="rounded-2xl p-5 md:p-6 space-y-4" style={ESTILO_PANEL}>
      <div className="flex flex-wrap items-center gap-2">
        {resultado.ok ? (
          <Chip tono="ok">
            <CheckCircle2 className="w-3 h-3" /> Consulta exitosa
          </Chip>
        ) : (
          <Chip tono="error">
            <AlertCircle className="w-3 h-3" /> Error en la consulta
          </Chip>
        )}
        {resultado.status > 0 && <Chip>HTTP {resultado.status}</Chip>}
        {typeof resultado.durationMs === "number" && (
          <Chip>
            <Clock className="w-3 h-3" /> {resultado.durationMs} ms
          </Chip>
        )}
        {typeof resultado.meta?.rateLimit?.remaining === "number" && (
          <Chip tono="oro">
            Cuota disponible: {resultado.meta.rateLimit.remaining}
            {typeof resultado.meta.rateLimit.limit === "number" ? ` / ${resultado.meta.rateLimit.limit}` : ""}
          </Chip>
        )}
        {resultado.meta?.rateLimit?.reset && (
          <span className="text-[10px] text-white/35" title={`Reinicio de cuota: ${resultado.meta.rateLimit.reset}`}>
            Reinicio: {new Date(resultado.meta.rateLimit.reset).toLocaleDateString("es-CO")}
          </span>
        )}
        {resultado.meta?.requestId && (
          <span className="text-[10px] text-white/30 font-mono ml-auto" title="Identificador de la solicitud">
            {resultado.meta.requestId}
          </span>
        )}
      </div>

      {!resultado.ok && (
        <div className="rounded-xl border border-rose-400/40 bg-rose-500/10 p-4 text-sm text-rose-50">
          <p className="font-semibold mb-1">{resultado.message || "No se pudo completar la consulta."}</p>
          <p className="text-[11px] text-rose-100/70">
            {resultado.error ? `Código: ${resultado.error}` : ""}
            {resultado.status ? ` · Estado: ${resultado.status}` : ""}
          </p>
          {erroresLista && erroresLista.length > 0 && (
            <ul className="mt-2 list-disc pl-5 space-y-1 text-xs text-rose-100/90">
              {erroresLista.slice(0, 8).map((item, i) => (
                <li key={i} className="break-words">
                  {typeof item === "string" ? item : JSON.stringify(item)}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {resultado.ok && resultado.response === undefined && (
        <div className="rounded-xl border border-white/15 bg-white/5 p-3 text-xs text-white/65">
          La respuesta completa de esta consulta no se guardó en el historial por su tamaño. Vuelve a lanzar la
          consulta para verla y descargarla.
        </div>
      )}

      {puedeExportar && (
        <>
          {/* Barra de acciones */}
          <div className="flex flex-col gap-3 border-t border-white/10 pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wide text-[#E4D2A4] inline-flex items-center gap-1.5 mr-auto">
                <FileText className="w-4 h-4" /> Resultado de la consulta
                {resultado.response?.job?.status && (
                  <span className="normal-case font-normal text-white/40">
                    · trabajo{" "}
                    {ESTADOS_TRABAJO[String(resultado.response.job.status).toLowerCase()] ?? resultado.response.job.status}
                  </span>
                )}
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={descargarPdf}
                  disabled={generandoPdf}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all hover:brightness-105 active:translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed"
                  style={ESTILO_BOTON_ORO}
                  title="Descargar un informe en PDF con el resultado en español"
                >
                  {generandoPdf ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Generando PDF…
                    </>
                  ) : (
                    <>
                      <FileDown className="w-3.5 h-3.5" /> Descargar PDF
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={copiar}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-[11px] font-semibold text-white/80 hover:text-white border border-white/20 bg-white/5 hover:bg-white/10 transition-colors"
                >
                  {copiado ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiado ? "Copiado" : "Copiar JSON"}
                </button>
                <button
                  type="button"
                  onClick={descargarJson}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-[11px] font-semibold text-white/80 hover:text-white border border-white/20 bg-white/5 hover:bg-white/10 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" /> JSON
                </button>
              </div>
            </div>

            {errorPdf && (
              <div className="rounded-xl border border-rose-400/40 bg-rose-500/10 p-3 text-xs text-rose-100 flex gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorPdf}</span>
              </div>
            )}

            {/* Pestañas de visualización */}
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Vista del resultado">
              <button
                type="button"
                role="tab"
                aria-selected={vista === "espanol"}
                onClick={() => setVista("espanol")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${
                  vista === "espanol"
                    ? "border-[#DAA520]/60 bg-[#DAA520]/15 text-[#E4D2A4]"
                    : "border-white/15 bg-white/5 text-white/60 hover:text-white hover:bg-white/10"
                }`}
              >
                <FileText className="w-3.5 h-3.5" /> Vista en español
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={vista === "json"}
                onClick={() => setVista("json")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${
                  vista === "json"
                    ? "border-[#DAA520]/60 bg-[#DAA520]/15 text-[#E4D2A4]"
                    : "border-white/15 bg-white/5 text-white/60 hover:text-white hover:bg-white/10"
                }`}
              >
                <FileJson className="w-3.5 h-3.5" /> JSON original
              </button>
            </div>
          </div>

          {vista === "espanol" ? (
            <div className="space-y-5">
              {vistaPreviaRadicado && <ResumenRadicado resumen={resumenRadicado!} />}
              {secciones.length > 0 && <VistaLegible secciones={secciones} />}
            </div>
          ) : (
            <pre className="rounded-xl bg-black/35 border border-white/10 p-4 text-[11px] leading-relaxed text-emerald-50/90 font-mono whitespace-pre-wrap break-words max-h-[600px] overflow-auto">
              {textoVisible || "null"}
            </pre>
          )}
        </>
      )}

      {erroresLista && erroresLista.length > 0 && resultado.ok && (
        <p className="text-[11px] text-amber-200/80">La respuesta incluye observaciones; revisa el detalle.</p>
      )}
    </div>
  );
}
