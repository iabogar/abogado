"use client";

import { useCallback } from "react";
import { useDictado } from "@/hooks/useDictado";

interface CampoDictableProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  obligatorio?: boolean;
}

export default function CampoDictable({
  label,
  value,
  onChange,
  placeholder = "Escribe aquí",
  obligatorio,
}: CampoDictableProps) {
  const handleResultado = useCallback(
    (nuevoTexto: string) => {
      const separado = value && !value.endsWith(" ") ? `${value} ${nuevoTexto}` : `${value}${nuevoTexto}`;
      onChange(separado);
    },
    [value, onChange]
  );

  const { escuchando, transcribiendo, textoInterino, error, iniciar, detener, soporteDisponible } =
    useDictado(handleResultado);

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-[#E4D2A4]">
        {label}
        {obligatorio && <span className="text-red-400 ml-1">*</span>}
      </label>

      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={2}
        className="w-full px-4 py-3 rounded-xl text-white placeholder-white/30 outline-none focus:ring-2 focus:ring-[#DAA520]/50 resize-none transition-all"
        style={{
          background: "rgba(255, 255, 255, 0.03)",
          border: `1px solid ${escuchando ? "rgba(218,165,32,0.7)" : "rgba(255, 255, 255, 0.15)"}`,
          boxShadow: escuchando ? "0 0 20px rgba(218,165,32,0.3)" : "none",
        }}
      />

      {escuchando && textoInterino && (
        <p className="text-xs text-[#FFE066] italic">🎤 {textoInterino}</p>
      )}
      {!escuchando && transcribiendo && (
        <p className="text-xs text-[#E4D2A4]">Transcribiendo el audio…</p>
      )}

      <button
        type="button"
        onClick={escuchando ? () => detener() : iniciar}
        disabled={!soporteDisponible}
        aria-busy={transcribiendo}
        className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all hover:scale-105 disabled:opacity-40 disabled:cursor-not-allowed"
        style={{
          background: escuchando
            ? "linear-gradient(180deg, #EF4444 0%, #B91C1C 100%)"
            : "rgba(255, 255, 255, 0.08)",
          border: "1px solid rgba(255, 255, 255, 0.2)",
          color: "white",
          boxShadow: escuchando ? "0 0 20px rgba(239,68,68,0.4)" : "none",
        }}
      >
        {escuchando ? (
          <>
            <span className="animate-pulse">🔴</span>
            <span>Detener dictado</span>
          </>
        ) : (
          <>
            <span>🎤</span>
            <span>{transcribiendo ? "Transcribiendo…" : "Dictar"}</span>
          </>
        )}
      </button>

      {error && <p className="text-xs text-red-300">⚠️ {error}</p>}
    </div>
  );
}