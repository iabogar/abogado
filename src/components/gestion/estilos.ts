import type { CSSProperties } from "react";

// Estilos compartidos por las pantallas de «Gestión de Casos» nuevas
// (Atención inicial y Seguimiento y cierre), con el mismo vidrio del dashboard.

export const ESTILO_PANEL_ACRILICO: CSSProperties = {
  background: "rgba(255,255,255,0.08)",
  backdropFilter: "blur(16px)",
  WebkitBackdropFilter: "blur(16px)",
  border: "1px solid rgba(255,255,255,0.3)",
  boxShadow: "0 25px 45px -10px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.3)",
};

export const ESTILO_PANEL_SUAVE: CSSProperties = {
  background: "rgba(7, 24, 43, 0.55)",
  backdropFilter: "blur(16px)",
  WebkitBackdropFilter: "blur(16px)",
  border: "1px solid rgba(255,255,255,0.18)",
  boxShadow: "0 18px 38px -12px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.18)",
};

export const ESTILO_DORADO_ACRILICO: CSSProperties = {
  background:
    "linear-gradient(180deg, rgba(240,230,140,0.45) 0%, rgba(218,165,32,0.45) 45%, rgba(184,134,11,0.45) 100%)",
  backdropFilter: "blur(12px)",
  WebkitBackdropFilter: "blur(12px)",
  border: "1px solid rgba(253,230,138,0.6)",
  boxShadow:
    "inset 0 1px 0 rgba(255,255,255,0.4), 0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.35)",
};

export const ESTILO_BOTON_DORADO: CSSProperties = {
  background: "linear-gradient(180deg, #E4D2A4 0%, #DAA520 40%, #B8860B 100%)",
  boxShadow: "0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.4)",
};

export const ESTILO_BOTON_SECUNDARIO: CSSProperties = {
  background: "rgba(255,255,255,0.08)",
  border: "1px solid rgba(255,255,255,0.24)",
};

export const ESTILO_BOTON_PELIGRO: CSSProperties = {
  background: "rgba(244,63,94,0.14)",
  border: "1px solid rgba(253,164,175,0.35)",
};

export const ESTILO_CAMPO: CSSProperties = {
  background: "rgba(255, 255, 255, 0.08)",
  border: "1px solid rgba(255, 255, 255, 0.25)",
  boxShadow: "inset 0 1px 3px rgba(0, 0, 0, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.2)",
  backdropFilter: "blur(10px)",
  WebkitBackdropFilter: "blur(10px)",
};

export const ESTILO_SELECT: CSSProperties = {
  background: "rgba(7, 24, 43, 0.85)",
  border: "1px solid rgba(255, 255, 255, 0.25)",
  backdropFilter: "blur(10px)",
  WebkitBackdropFilter: "blur(10px)",
};

export const CLASE_CAMPO =
  "w-full px-4 py-2.5 rounded-xl text-sm text-white placeholder-white/40 outline-none focus:ring-2 focus:ring-[#DAA520]/50";

export const CLASE_ETIQUETA = "block text-xs font-semibold text-[#E4D2A4] mb-1";

export const CLASE_BOTON_DORADO =
  "inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-[#07182B] transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100";

export const CLASE_BOTON_SECUNDARIO =
  "inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all hover:bg-white/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed";

export const CLASE_BOTON_PELIGRO =
  "inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-rose-100 transition-all hover:bg-rose-500/25 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed";
