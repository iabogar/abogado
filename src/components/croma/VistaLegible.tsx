"use client";

import { ExternalLink, Info } from "lucide-react";
import type { CampoLegible, SeccionLegible } from "@/lib/croma/legible";

function ValorCampo({ campo }: { campo: CampoLegible }) {
  if (campo.url) {
    return (
      <a
        href={campo.url}
        target="_blank"
        rel="noreferrer"
        className="text-sky-200 hover:text-white underline underline-offset-2 break-all inline-flex items-start gap-1"
      >
        <span className="break-all">{campo.valor}</span>
        <ExternalLink className="w-3 h-3 shrink-0 mt-0.5" />
      </a>
    );
  }
  return <span className="whitespace-pre-wrap break-words">{campo.valor}</span>;
}

function ListaCampos({ campos }: { campos: CampoLegible[] }) {
  return (
    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
      {campos.map((campo, i) => {
        const ancho = campo.valor.length > 120 || campo.valor.includes("\n");
        return (
          <div key={`${campo.etiqueta}-${i}`} className={ancho ? "sm:col-span-2" : undefined}>
            <dt className="text-[10px] uppercase tracking-wide text-white/40 mb-0.5">{campo.etiqueta}</dt>
            <dd className="text-xs text-white/85 leading-relaxed break-words">
              <ValorCampo campo={campo} />
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

export default function VistaLegible({ secciones }: { secciones: SeccionLegible[] }) {
  if (secciones.length === 0) return null;

  return (
    <div className="space-y-5">
      {secciones.map((seccion, idx) => (
        <section
          key={`${seccion.titulo}-${idx}`}
          className="pt-4 border-t border-white/10 first:border-t-0 first:pt-0"
        >
          <h3 className="text-xs font-bold uppercase tracking-wide text-[#E4D2A4] flex items-center gap-2 mb-3">
            <span className="w-1 h-3.5 rounded-full bg-[#DAA520] shrink-0" />
            {seccion.titulo}
          </h3>

          {seccion.tipo === "campos" && seccion.campos && <ListaCampos campos={seccion.campos} />}

          {seccion.tipo === "lista" && seccion.elementos && (
            <div className="space-y-2.5">
              {seccion.elementos.map((elemento, i) => (
                <article
                  key={`${elemento.titulo}-${i}`}
                  className="rounded-xl border border-white/10 bg-black/20 p-3.5"
                >
                  <p className="text-xs font-semibold text-white mb-2.5 break-words leading-snug">
                    <span className="text-[#E4D2A4]/70 font-mono mr-1.5">{i + 1}.</span>
                    {elemento.titulo}
                  </p>
                  {elemento.campos.length > 0 && <ListaCampos campos={elemento.campos} />}
                </article>
              ))}
            </div>
          )}

          {seccion.tipo === "listaSimple" && seccion.valores && (
            <div className="flex flex-wrap gap-2">
              {seccion.valores.map((valor, i) => (
                <span
                  key={`${valor}-${i}`}
                  className="rounded-lg border border-white/10 bg-black/20 px-2.5 py-1 text-xs text-white/80 break-all"
                >
                  {valor}
                </span>
              ))}
            </div>
          )}

          {seccion.tipo === "texto" && (
            <p className="text-xs text-white/85 whitespace-pre-wrap break-words leading-relaxed">{seccion.texto}</p>
          )}

          {seccion.nota && (
            <p className="mt-2.5 inline-flex items-start gap-1.5 text-[11px] text-amber-200/80">
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{seccion.nota}</span>
            </p>
          )}
        </section>
      ))}
    </div>
  );
}
