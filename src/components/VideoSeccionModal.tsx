"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

interface VideoSeccionModalProps {
  abierto: boolean;
  onClose: () => void;
  src: string;
  titulo: string;
  descripcion?: string;
}

export default function VideoSeccionModal({
  abierto,
  onClose,
  src,
  titulo,
  descripcion,
}: VideoSeccionModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const cerrarRef = useRef<HTMLButtonElement>(null);
  const [errorVideo, setErrorVideo] = useState(false);

  useEffect(() => {
    if (!abierto) return;

    setErrorVideo(false);
    const overflowPrevio = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    cerrarRef.current?.focus();

    const alPresionarTecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", alPresionarTecla);

    const video = videoRef.current;
    if (video) {
      video.currentTime = 0;
      void video.play().catch(() => {
        // Si el navegador bloquea la reproducción automática, el usuario
        // puede iniciarla con los controles del reproductor.
      });
    }

    return () => {
      document.removeEventListener("keydown", alPresionarTecla);
      document.body.style.overflow = overflowPrevio;
      video?.pause();
    };
  }, [abierto, onClose, src]);

  if (!abierto) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#020a14]/85 p-4 backdrop-blur-md sm:p-6"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="video-seccion-titulo"
        className="w-full max-w-5xl overflow-hidden rounded-2xl border border-[#DAA520]/35 bg-[#07182B] shadow-[0_25px_70px_rgba(0,0,0,0.65)]"
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/10 bg-[#102B4E] px-5 py-3.5 sm:px-6">
          <div className="min-w-0">
            <h2 id="video-seccion-titulo" className="truncate font-serif text-lg font-bold text-[#F5E6C8] sm:text-xl">
              {titulo}
            </h2>
            {descripcion && (
              <p className="mt-0.5 line-clamp-2 text-xs text-[#E4D2A4]/80 sm:text-sm">
                {descripcion}
              </p>
            )}
          </div>
          <button
            ref={cerrarRef}
            type="button"
            onClick={onClose}
            aria-label={`Cerrar video de ${titulo}`}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white/75 transition-colors hover:border-[#DAA520]/50 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DAA520]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="relative aspect-video w-full bg-black">
          {errorVideo ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-center text-sm text-[#E4D2A4]">
              <p>No se pudo reproducir el video en este navegador.</p>
              <a
                href={src}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-[#DAA520]/50 px-4 py-2 font-semibold text-white transition-colors hover:bg-[#DAA520]/20"
              >
                Abrir video
              </a>
            </div>
          ) : (
            <video
              key={src}
              ref={videoRef}
              src={src}
              controls
              playsInline
              preload="metadata"
              className="h-full w-full bg-black object-contain"
              onError={() => setErrorVideo(true)}
            >
              Tu navegador no soporta la reproducción de video.
            </video>
          )}
        </div>
      </div>
    </div>
  );
}
