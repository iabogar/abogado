"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import { Maximize2 } from "lucide-react";
import VideoSeccionModal from "@/components/VideoSeccionModal";

const fases = [
  {
    id: 1, nombre: "Investigación", icono: "🔍",
    descripcion: "Busca normas, jurisprudencia y doctrina colombiana con fuentes oficiales (Rama Judicial, Corte Constitucional, Congreso). La IA analiza el contexto de tu expediente y te entrega resultados filtrados y relevantes.",
    video: "/investigacion.mp4",
  },
  {
    id: 2, nombre: "Análisis", icono: "🧠",
    descripcion: "La IA analiza tu caso identificando normas aplicables, jurisprudencia relevante, riesgos procesales y estrategias argumentativas. Genera un informe estructurado listo para usar.",
    video: "/analisis.mp4",
  },
  {
    id: 3, nombre: "Redacción", icono: "✍️",
    descripcion: "Redacta documentos jurídicos (demandas, contestaciones, tutelas, recursos) con plantillas profesionales y asistencia de IA. Cada documento se adapta al tipo de proceso y jurisdicción.",
    video: "/redaccion.mp4",
  },
  {
    id: 4, nombre: "Revisión", icono: "⚖️",
    descripcion: "Revisa documentos antes de radicarlos: detecta errores formales, omisiones de normas, inconsistencias argumentativas y problemas de citación. Te entrega un informe de calidad.",
    video: "/revision.mp4",
  },
  {
    id: 5, nombre: "Presentación", icono: "📊",
    descripcion: "Genera presentaciones ejecutivas para clientes, informes de estado procesal y resúmenes visuales de expedientes. Ideal para reuniones y reportes.",
    video: "/presentacion.mp4",
  },
];

export default function Navbar() {
  const [faseActiva, setFaseActiva] = useState<number | null>(null);
  const [videoAbierto, setVideoAbierto] = useState<(typeof fases)[number] | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const cerrarVideo = useCallback(() => setVideoAbierto(null), []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setFaseActiva(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <>
    <nav className="fixed top-0 left-0 right-0 z-50 bg-azul-profundo/95 backdrop-blur-md border-b border-oro-brillante/30">
      <div className="max-w-7xl mx-auto px-6 py-4">
        {/* Logo y marca */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Image src="/logo-iabogados.png" alt="IAbogados" width={40} height={40} className="drop-shadow-md" style={{ objectFit: "contain" }} />
            <div>
              <h1 className="text-2xl font-serif font-bold text-oro-brillante">IAbogados</h1>
              <p className="text-xs text-oro-suave tracking-wider">Experiencia Inteligente en el Derecho</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <a href="/login" className="px-4 py-2 text-sm text-oro-suave hover:text-oro-brillante transition-colors">Ingresar</a>
            <a href="/register" className="px-4 py-2 text-sm bg-oro-brillante text-azul-profundo font-semibold rounded shadow-oro hover:bg-oro-intenso transition-colors inline-block">Registrarse</a>
          </div>
        </div>

        {/* Navbar dinámico de 5 fases con dropdowns */}
        <div className="flex items-center justify-between gap-2 relative" ref={dropdownRef}>
          {fases.map((fase) => (
            <div key={fase.id} className="flex-1 relative">
              <button
                onClick={() => setFaseActiva(faseActiva === fase.id ? null : fase.id)}
                className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded transition-all duration-300 ${faseActiva === fase.id ? "bg-oro-brillante text-azul-profundo font-semibold shadow-oro" : "bg-azul-marino/50 text-oro-suave hover:bg-azul-petroleo hover:text-oro-brillante"}`}
              >
                <span className="text-lg">{fase.icono}</span>
                <span className="text-sm hidden sm:inline">{fase.nombre}</span>
              </button>
              {faseActiva === fase.id && (
                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 w-80 rounded-2xl border border-oro-brillante/40 overflow-hidden z-50" style={{ background: "rgba(7, 24, 43, 0.98)", backdropFilter: "blur(20px)", boxShadow: "0 20px 50px rgba(0,0,0,0.6), 0 0 30px rgba(218,165,32,0.2)", animation: "fadeInDown 0.25s ease" }}>
                  <div className="px-5 py-3 border-b border-oro-brillante/30 flex items-center gap-3" style={{ background: "rgba(218,165,32,0.15)" }}>
                    <span className="text-2xl">{fase.icono}</span>
                    <h3 className="text-lg font-serif font-bold text-oro-brillante">{fase.nombre}</h3>
                  </div>
                  <div className="px-5 py-4">
                    <p className="text-sm text-white/90 leading-relaxed mb-4">{fase.descripcion}</p>
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => setVideoAbierto(fase)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setVideoAbierto(fase);
                        }
                      }}
                      aria-label={`Ampliar video de ${fase.nombre}`}
                      className="group relative aspect-video w-full cursor-pointer overflow-hidden rounded-xl border border-oro-brillante/30 bg-black transition-colors hover:border-oro-brillante focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro-brillante"
                      style={{ boxShadow: "0 8px 24px rgba(0,0,0,0.35)" }}
                    >
                      <video
                        src={fase.video}
                        muted
                        loop
                        autoPlay
                        playsInline
                        preload="metadata"
                        tabIndex={-1}
                        className="pointer-events-none h-full w-full object-cover"
                      />
                      <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 opacity-80 transition-opacity group-hover:opacity-100" />
                      <span className="pointer-events-none absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-lg border border-white/20 bg-black/50 text-oro-claro backdrop-blur-sm transition-colors group-hover:border-oro-brillante/60 group-hover:text-oro-brillante">
                        <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span className="pointer-events-none absolute bottom-2 left-2 rounded-md bg-black/55 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-oro-claro backdrop-blur-sm">
                        Clic para ampliar
                      </span>
                    </div>
                  </div>
                  <div className="px-5 py-3 border-t border-oro-brillante/20 flex justify-end">
                    <a href="/register" className="px-4 py-2 text-xs font-semibold bg-oro-brillante text-azul-profundo rounded hover:bg-oro-intenso transition-colors">Probar {fase.nombre} →</a>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      <style>{`
        @keyframes fadeInDown {
          from { opacity: 0; transform: translate(-50%, -10px); }
          to { opacity: 1; transform: translate(-50%, 0); }
        }
      `}</style>
    </nav>

    {videoAbierto && (
      <VideoSeccionModal
        abierto
        onClose={cerrarVideo}
        src={videoAbierto.video}
        titulo={videoAbierto.nombre}
        descripcion={videoAbierto.descripcion}
      />
    )}
    </>
  );
}