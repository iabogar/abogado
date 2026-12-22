"use client";

import { useState } from "react";
import {
  AlertCircle,
  ExternalLink,
  Loader2,
  Play,
  RotateCcw,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import type { EndpointCroma, EsquemaCampo } from "@/lib/croma/tipos";
import {
  controlDeCampo,
  construirCuerpo,
  ejemploCampo,
  esCampoRequerido,
  etiquetaCampo,
  etiquetaOpcion,
  marcadorCampo,
  resumenRequeridos,
  textoPredeterminado,
  tiposDeCampo,
  type ValoresFormulario,
} from "@/lib/croma/formulario";
import { CLASE_CAMPO, ESTILO_BOTON_ORO, ESTILO_CAMPO, ESTILO_PANEL } from "./estilos";

interface Props {
  endpoint: EndpointCroma;
  valores: ValoresFormulario;
  onCambiar: (valores: ValoresFormulario) => void;
  onLimpiar: () => void;
  onEjecutar: () => void;
  ejecutando: boolean;
  errorLocal: string | null;
  bloqueado?: boolean;
}

const ETIQUETAS_SERVICIO: Record<string, { texto: string; clase: string }> = {
  live: { texto: "En vivo", clase: "bg-emerald-500/20 text-emerald-200 border-emerald-400/40" },
  dataset: { texto: "Base de datos", clase: "bg-sky-500/20 text-sky-200 border-sky-400/40" },
  lookup: { texto: "Consulta directa", clase: "bg-violet-500/20 text-violet-200 border-violet-400/40" },
};

export function EtiquetaServicio({ tipo }: { tipo?: string }) {
  if (!tipo) return null;
  const info = ETIQUETAS_SERVICIO[tipo] ?? {
    texto: tipo,
    clase: "bg-white/10 text-white/70 border-white/20",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide border ${info.clase}`}>
      {info.texto}
    </span>
  );
}

function CampoFormulario({
  endpoint,
  clave,
  campo,
  requerido,
  valor,
  onCambiar,
}: {
  endpoint: EndpointCroma;
  clave: string;
  campo: EsquemaCampo;
  requerido: boolean;
  valor: string;
  onCambiar: (valor: string) => void;
}) {
  const control = controlDeCampo(campo);
  const etiqueta = etiquetaCampo(clave);
  const marcador = marcadorCampo(endpoint, clave, campo);
  const ejemplo = ejemploCampo(endpoint, clave);
  const tipos = tiposDeCampo(campo);
  const id = `croma-campo-${clave}`;
  const maxLength = typeof campo.maxLength === "number" ? campo.maxLength : undefined;

  return (
    <div>
      <label htmlFor={id} className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-xs font-semibold text-[#E4D2A4] mb-1.5">
        <span>{etiqueta}</span>
        {requerido && <span className="text-rose-300" title="Obligatorio">*</span>}
        {etiqueta.toLowerCase() !== clave.replace(/_/g, " ").toLowerCase() && (
          <span className="font-mono text-[10px] font-normal text-white/35">{clave}</span>
        )}
      </label>

      {control === "select" && Array.isArray(campo.enum) ? (
        <select
          id={id}
          value={valor}
          onChange={(e) => onCambiar(e.target.value)}
          className={CLASE_CAMPO}
          style={{ ...ESTILO_CAMPO, colorScheme: "dark" }}
        >
          <option value="" style={{ background: "#0f2744", color: "#fff" }}>
            {campo.default !== undefined && campo.default !== ""
              ? `Predeterminado: ${etiquetaOpcion(clave, campo.default)}`
              : "Predeterminado (según Croma)"}
          </option>
          {campo.enum.map((opcion) => {
            const texto = String(opcion);
            if (texto === "") return null;
            return (
              <option key={texto} value={texto} style={{ background: "#0f2744", color: "#fff" }}>
                {etiquetaOpcion(clave, opcion)}
                {campo.default !== undefined && String(campo.default) === texto ? "  (predeterminado)" : ""}
              </option>
            );
          })}
        </select>
      ) : control === "booleano" ? (
        <select
          id={id}
          value={valor}
          onChange={(e) => onCambiar(e.target.value)}
          className={CLASE_CAMPO}
          style={{ ...ESTILO_CAMPO, colorScheme: "dark" }}
        >
          <option value="" style={{ background: "#0f2744", color: "#fff" }}>
            {campo.default !== undefined
              ? `Predeterminado: ${textoPredeterminado(campo.default)}`
              : "Predeterminado (según Croma)"}
          </option>
          <option value="true" style={{ background: "#0f2744", color: "#fff" }}>
            Sí{clave === "cache" ? " (usar resultado guardado)" : " (true)"}
          </option>
          <option value="false" style={{ background: "#0f2744", color: "#fff" }}>
            No{clave === "cache" ? " (consultar la fuente de nuevo)" : " (false)"}
          </option>
        </select>
      ) : control === "json" ? (
        <textarea
          id={id}
          value={valor}
          onChange={(e) => onCambiar(e.target.value)}
          rows={Math.min(8, Math.max(3, marcador.split("\n").length))}
          placeholder={marcador}
          spellCheck={false}
          className={`${CLASE_CAMPO} font-mono text-xs leading-relaxed resize-y`}
          style={ESTILO_CAMPO}
        />
      ) : control === "numero" ? (
        <input
          id={id}
          type="number"
          value={valor}
          onChange={(e) => onCambiar(e.target.value)}
          placeholder={marcador || textoPredeterminado(campo.default)}
          min={typeof campo.minimum === "number" ? campo.minimum : undefined}
          max={typeof campo.maximum === "number" ? campo.maximum : undefined}
          step={tipos.includes("integer") ? 1 : "any"}
          inputMode={tipos.includes("integer") ? "numeric" : "decimal"}
          className={CLASE_CAMPO}
          style={ESTILO_CAMPO}
        />
      ) : control === "fecha" ? (
        <input
          id={id}
          type="date"
          value={valor}
          onChange={(e) => onCambiar(e.target.value)}
          className={CLASE_CAMPO}
          style={{ ...ESTILO_CAMPO, colorScheme: "dark" }}
        />
      ) : control === "textoLargo" ? (
        <textarea
          id={id}
          value={valor}
          onChange={(e) => onCambiar(e.target.value)}
          rows={3}
          maxLength={maxLength}
          placeholder={marcador}
          autoComplete="off"
          className={`${CLASE_CAMPO} resize-y`}
          style={ESTILO_CAMPO}
        />
      ) : (
        <input
          id={id}
          type={campo.format === "uri" ? "url" : "text"}
          value={valor}
          onChange={(e) => onCambiar(e.target.value)}
          maxLength={maxLength}
          placeholder={marcador}
          autoComplete="off"
          spellCheck={false}
          className={CLASE_CAMPO}
          style={ESTILO_CAMPO}
        />
      )}

      {control === "json" && (
        <p className="mt-1 text-[11px] text-white/40">Escribe una lista o un objeto en formato JSON.</p>
      )}

      {campo.description && (
        <p className="mt-1 text-[11px] leading-snug text-white/50 line-clamp-3" title={campo.description}>
          {campo.description}
        </p>
      )}

      {control !== "json" && ejemplo !== undefined && typeof ejemplo !== "object" && (
        <p className="mt-0.5 text-[10px] text-white/30">Ejemplo: {String(ejemplo)}</p>
      )}
    </div>
  );
}

export default function FormularioCroma({
  endpoint,
  valores,
  onCambiar,
  onLimpiar,
  onEjecutar,
  ejecutando,
  errorLocal,
  bloqueado,
}: Props) {
  const entradas = Object.entries(endpoint.request_schema ?? {});
  const requeridos = entradas.filter(([clave]) => esCampoRequerido(endpoint, clave));
  const opcionales = entradas.filter(([clave]) => !esCampoRequerido(endpoint, clave));
  const hayOpcionalesConValor = opcionales.some(([clave]) => (valores[clave] ?? "").trim() !== "");
  const [mostrarOpcionales, setMostrarOpcionales] = useState(
    () => opcionales.length > 0 && (opcionales.length <= 6 || hayOpcionalesConValor)
  );

  const cambiar = (clave: string, valor: string) => onCambiar({ ...valores, [clave]: valor });

  const armar = () => construirCuerpo(endpoint, valores);
  const vistaPrevia = armar();

  const manejarEnvio = (e: React.FormEvent) => {
    e.preventDefault();
    onEjecutar();
  };

  const deprecado = endpoint.deprecated && typeof endpoint.deprecated === "object" ? endpoint.deprecated : null;

  return (
    <form onSubmit={manejarEnvio} className="rounded-2xl p-5 md:p-6 space-y-5" style={ESTILO_PANEL}>
      <div className="flex flex-wrap items-center gap-2">
        <EtiquetaServicio tipo={endpoint.served_from} />
        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold border border-white/15 bg-white/5 text-white/70">
          {endpoint.country}
        </span>
        {endpoint.rate_limit && (
          <span className="text-[10px] text-white/40" title="Límite informado por Croma">
            {endpoint.rate_limit}
          </span>
        )}
        {endpoint.docs_url && (
          <a
            href={endpoint.docs_url}
            target="_blank"
            rel="noreferrer"
            className="ml-auto inline-flex items-center gap-1 text-[11px] text-[#E4D2A4] hover:text-white transition-colors"
          >
            Documentación <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>

      <div>
        <h2 className="text-lg md:text-xl font-serif font-bold text-white leading-snug">{endpoint.name}</h2>
        <p className="text-xs text-white/55 mt-1">{endpoint.description}</p>
        <p className="mt-2 font-mono text-[11px] text-[#E4D2A4]/80 break-all">
          POST {endpoint.path}
        </p>
      </div>

      {(deprecado || endpoint.deprecated === true) && (
        <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 p-3 text-xs text-amber-100 flex gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Croma marcó este servicio como obsoleto.</p>
            {deprecado?.sunset && <p className="text-amber-100/80 mt-0.5">Fecha de retiro: {deprecado.sunset}</p>}
            {deprecado?.successor_url && (
              <p className="text-amber-100/80 mt-0.5 break-all">Sucesor: {deprecado.successor_url}</p>
            )}
          </div>
        </div>
      )}

      <div className="text-[11px] text-white/45 border-t border-white/10 pt-3">
        {entradas.length === 0
          ? "Este servicio no requiere parámetros: puedes consultarlo directamente."
          : `Campos obligatorios: ${resumenRequeridos(endpoint)}`}
      </div>

      {requeridos.length > 0 && (
        <div className="space-y-4">
          {requeridos.map(([clave, campo]) => (
            <CampoFormulario
              key={clave}
              endpoint={endpoint}
              clave={clave}
              campo={campo ?? {}}
              requerido
              valor={valores[clave] ?? ""}
              onCambiar={(v) => cambiar(clave, v)}
            />
          ))}
        </div>
      )}

      {opcionales.length > 0 && (
        <div className="border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={() => setMostrarOpcionales((v) => !v)}
            className="flex items-center gap-1.5 text-xs font-semibold text-[#E4D2A4] hover:text-white transition-colors"
          >
            {mostrarOpcionales ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            {mostrarOpcionales ? "Ocultar" : "Mostrar"} campos opcionales ({opcionales.length})
          </button>
          {mostrarOpcionales && (
            <div className="space-y-4 mt-4">
              {opcionales.map(([clave, campo]) => (
                <CampoFormulario
                  key={clave}
                  endpoint={endpoint}
                  clave={clave}
                  campo={campo ?? {}}
                  requerido={false}
                  valor={valores[clave] ?? ""}
                  onCambiar={(v) => cambiar(clave, v)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {errorLocal && (
        <div className="rounded-xl border border-rose-400/40 bg-rose-500/10 p-3 text-xs text-rose-100 flex gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorLocal}</span>
        </div>
      )}

      {entradas.length > 0 && (
        <details className="group">
          <summary className="cursor-pointer text-[11px] text-white/40 hover:text-white/70 select-none">
            Ver cuerpo JSON que se enviará
          </summary>
          <pre className="mt-2 max-h-48 overflow-auto rounded-xl bg-black/30 border border-white/10 p-3 text-[11px] text-emerald-100/90 font-mono whitespace-pre-wrap break-words">
            {vistaPrevia.ok ? JSON.stringify(vistaPrevia.cuerpo, null, 2) : `⚠ ${vistaPrevia.error}`}
          </pre>
        </details>
      )}

      <div className="flex flex-col sm:flex-row gap-3 pt-1">
        <button
          type="submit"
          disabled={ejecutando || bloqueado}
          className="flex-1 px-5 py-3 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 transition-all hover:brightness-105 active:translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed"
          style={ESTILO_BOTON_ORO}
        >
          {ejecutando ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Consultando…
            </>
          ) : (
            <>
              <Play className="w-4 h-4" /> Consultar en Croma
            </>
          )}
        </button>
        <button
          type="button"
          onClick={onLimpiar}
          disabled={ejecutando}
          className="px-4 py-3 rounded-xl text-xs font-semibold text-white/70 hover:text-white border border-white/20 bg-white/5 hover:bg-white/10 transition-colors inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Limpiar
        </button>
      </div>

      <p className="text-[11px] text-white/40 leading-relaxed">
        Cada consulta se envía desde el servidor de IAbogados. Las consultas «en vivo» y algunas consultas
        directas descuentan créditos o cuota de la cuenta de Croma. Revisa el estado y la cuota en la respuesta.
      </p>
    </form>
  );
}
