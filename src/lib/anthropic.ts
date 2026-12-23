import Anthropic from "@anthropic-ai/sdk";

let cliente: Anthropic | null = null;

/** Solo para pruebas automáticas: permite inyectar un cliente simulado. */
export function __usarClienteDePrueba(c: any) {
  cliente = c;
}

export function getAnthropic(): Anthropic {
  if (cliente) return cliente;
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error("ANTHROPIC_API_KEY no está configurada");
  }
  cliente = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  return cliente;
}

/** Modelo principal (análisis jurídico). Se cambia en Vercel sin tocar código. */
export const MODELO_PRINCIPAL = process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5";
/** Modelo rápido y económico (marketing, resúmenes simples). */
export const MODELO_RAPIDO = process.env.ANTHROPIC_MODEL_RAPIDO || "claude-haiku-5-5";

export interface Uso {
  input_tokens: number;
  output_tokens: number;
  cache_read_input_tokens: number;
  cache_creation_input_tokens: number;
}

export function usoVacio(): Uso {
  return { input_tokens: 0, output_tokens: 0, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 };
}

export function sumarUso(a: Uso, u: any): Uso {
  return {
    input_tokens: a.input_tokens + (u?.input_tokens || 0),
    output_tokens: a.output_tokens + (u?.output_tokens || 0),
    cache_read_input_tokens: a.cache_read_input_tokens + (u?.cache_read_input_tokens || 0),
    cache_creation_input_tokens: a.cache_creation_input_tokens + (u?.cache_creation_input_tokens || 0),
  };
}

/** Bloque de sistema con caché: las instrucciones largas se cobran casi gratis desde la 2.ª llamada. */
export function sistemaConCache(texto: string) {
  return [{ type: "text", text: texto, cache_control: { type: "ephemeral" } }];
}

/** True cuando Anthropic rechaza la llamada porque la cuenta no tiene saldo/créditos. */
export function esErrorSaldoIA(error: any): boolean {
  const detalle = [
    error?.message,
    error?.error?.message,
    error?.error?.error?.message,
    error?.error?.error?.type,
    error?.error?.type,
  ]
    .filter(Boolean)
    .join(" ");
  return /credit balance is too low|insufficient credits|purchase credits|saldo de cr[eé]dito/i.test(detalle);
}

export const MENSAJE_SALDO_IA_AGOTADO =
  "El saldo de la IA se agotó. Avisa al administrador y recarga saldo para continuar.";

/** Traduce errores de la API a mensajes útiles para el usuario. */
export function errorIA(error: any): { status: number; message: string; codigo?: string } {
  const status = error?.status;
  if (esErrorSaldoIA(error)) {
    return { status: 402, message: MENSAJE_SALDO_IA_AGOTADO, codigo: "SALDO_IA_AGOTADO" };
  }
  if (status === 401) return { status: 500, message: "La clave de Anthropic no es válida. Revisa ANTHROPIC_API_KEY." };
  if (status === 404) return { status: 500, message: `El modelo configurado (${MODELO_PRINCIPAL}) no está disponible. Revisa ANTHROPIC_MODEL.` };
  if (status === 429) return { status: 429, message: "Hay demasiadas solicitudes en este momento. Intenta de nuevo en unos segundos." };
  if (status === 529 || status === 503) return { status: 503, message: "El servicio de IA está saturado. Intenta de nuevo en un momento." };
  return { status: 500, message: "Error al procesar la solicitud con IA." };
}
