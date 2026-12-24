import type { CSSProperties } from "react";

// Firma Jurídica: lajas de acrílico más transparentes que las de Gestión de
// Casos, casi cristal puro. Viven aquí para reutilizarlas en toda la sección.

export const ESTILO_CRISTAL: CSSProperties = {
  background:
    "linear-gradient(145deg, rgba(255,255,255,0.13) 0%, rgba(255,255,255,0.035) 46%, rgba(255,255,255,0.07) 100%)",
  backdropFilter: "blur(5px) saturate(145%)",
  WebkitBackdropFilter: "blur(5px) saturate(145%)",
  border: "1px solid rgba(255,255,255,0.34)",
  boxShadow:
    "0 18px 40px -22px rgba(2,10,28,0.55), inset 0 1px 0 rgba(255,255,255,0.55), inset 0 -1px 0 rgba(255,255,255,0.07)",
};

export const ESTILO_CRISTAL_SUAVE: CSSProperties = {
  background: "rgba(255,255,255,0.055)",
  backdropFilter: "blur(4px) saturate(130%)",
  WebkitBackdropFilter: "blur(4px) saturate(130%)",
  border: "1px solid rgba(255,255,255,0.22)",
  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.32)",
};

export const ESTILO_CRISTAL_ACTIVO: CSSProperties = {
  ...ESTILO_CRISTAL,
  background:
    "linear-gradient(145deg, rgba(255,255,255,0.2) 0%, rgba(253,230,138,0.08) 46%, rgba(255,255,255,0.1) 100%)",
  border: "1px solid rgba(253,230,138,0.78)",
  boxShadow:
    "0 20px 44px -20px rgba(2,10,28,0.55), 0 0 0 1px rgba(253,230,138,0.28), 0 0 30px -6px rgba(218,165,32,0.38), inset 0 1px 0 rgba(255,255,255,0.65)",
};

export const ESTILO_BOTON_DORADO: CSSProperties = {
  background: "linear-gradient(180deg, #E4D2A4 0%, #DAA520 40%, #B8860B 100%)",
  boxShadow: "0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.4)",
};

export const ESTILO_BOTON_CRISTAL: CSSProperties = {
  background: "rgba(255,255,255,0.08)",
  border: "1px solid rgba(255,255,255,0.28)",
  backdropFilter: "blur(4px)",
  WebkitBackdropFilter: "blur(4px)",
};

export const ESTILO_CAMPO_CRISTAL: CSSProperties = {
  backgroundColor: "rgba(4,16,34,0.28)",
  borderWidth: 1,
  borderStyle: "solid",
  borderColor: "rgba(255,255,255,0.24)",
  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.12)",
  backdropFilter: "blur(4px)",
  WebkitBackdropFilter: "blur(4px)",
};

export const CLASE_BOTON_DORADO =
  "inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-[#07182B] transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100";

export const CLASE_BOTON_CRISTAL =
  "inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all hover:bg-white/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed";
