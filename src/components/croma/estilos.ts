import type { CSSProperties } from "react";

export const AZUL_OSCURO = "#07182B";
export const ORO = "#DAA520";
export const ORO_SUAVE = "#E4D2A4";

export const ESTILO_PANEL: CSSProperties = {
  background: "linear-gradient(160deg, rgba(59, 89, 152, 0.42) 0%, rgba(16, 43, 78, 0.58) 100%)",
  backdropFilter: "blur(20px) saturate(1.2)",
  WebkitBackdropFilter: "blur(20px) saturate(1.2)",
  border: "1px solid rgba(255,255,255,0.18)",
  boxShadow: "0 20px 45px -12px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.12)",
};

export const ESTILO_CAMPO: CSSProperties = {
  background: "rgba(7, 24, 43, 0.5)",
  border: "1px solid rgba(255,255,255,0.22)",
  boxShadow: "inset 0 2px 4px rgba(0,0,0,0.35)",
};

export const ESTILO_BOTON_ORO: CSSProperties = {
  background: "linear-gradient(180deg, #E4D2A4 0%, #DAA520 45%, #B8860B 100%)",
  boxShadow: "0 5px 0 #8B6914, 0 10px 20px rgba(218,165,32,0.35)",
  border: "1px solid rgba(255,255,255,0.35)",
  color: AZUL_OSCURO,
};

export const CLASE_CAMPO =
  "w-full px-3.5 py-2.5 rounded-xl text-sm text-white placeholder-white/30 outline-none focus:ring-2 focus:ring-[#DAA520]/60 transition-shadow";
