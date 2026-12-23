// Comunicación con la API de Croma. Solo se usa en el servidor.
// La clave se lee de CROMA_API_KEY y nunca se devuelve al cliente ni se escribe en logs.
import type { EndpointCroma, MetaCroma } from "./tipos";

export const BASE_CROMA = "https://api.croma.run";
const TIEMPO_MAXIMO_MS = 50000;
const TIEMPO_MAXIMO_TRABAJO_MS = 20000;

export class ErrorCroma extends Error {
  status: number;
  codigo: string;
  detalles?: unknown;

  constructor(mensaje: string, status: number, codigo: string, detalles?: unknown) {
    super(mensaje);
    this.name = "ErrorCroma";
    this.status = status;
    this.codigo = codigo;
    this.detalles = detalles;
  }
}

export interface RespuestaHttpCroma {
  status: number;
  headers: Headers;
  body: any;
}

export interface ResultadoLlamadaCroma {
  status: number;
  body: any;
  meta: MetaCroma;
  durationMs: number;
}

function obtenerClave(): string {
  const clave = (process.env.CROMA_API_KEY ?? "").trim();
  if (!clave) {
    throw new ErrorCroma("El servicio de consultas no está configurado en el servidor", 500, "CROMA_NO_CONFIGURADA");
  }
  return clave;
}

function aNumero(valor: string | null): number | undefined {
  if (valor === null || valor.trim() === "") return undefined;
  const n = Number(valor);
  return Number.isFinite(n) ? n : undefined;
}

export function extraerMeta(headers: Headers): MetaCroma {
  const limit = aNumero(headers.get("x-ratelimit-limit"));
  const remaining = aNumero(headers.get("x-ratelimit-remaining"));
  const reset = headers.get("x-ratelimit-reset") ?? undefined;
  const policy = headers.get("ratelimit-policy") ?? undefined;
  const retryAfter = headers.get("retry-after") ?? undefined;
  const requestId = headers.get("x-request-id") ?? undefined;

  const rateLimit: MetaCroma["rateLimit"] = {};
  if (limit !== undefined) rateLimit.limit = limit;
  if (remaining !== undefined) rateLimit.remaining = remaining;
  if (reset) rateLimit.reset = reset;
  if (policy) rateLimit.policy = policy;
  if (retryAfter) rateLimit.retryAfter = retryAfter;

  const meta: MetaCroma = {};
  if (requestId) meta.requestId = requestId;
  if (Object.keys(rateLimit).length > 0) meta.rateLimit = rateLimit;
  return meta;
}

async function pedirCroma(url: string, init: RequestInit, tiempoMaximoMs: number): Promise<RespuestaHttpCroma> {
  const control = new AbortController();
  const temporizador = setTimeout(() => control.abort(), tiempoMaximoMs);
  let res: Response;
  try {
    res = await fetch(url, { ...init, cache: "no-store", signal: control.signal });
  } catch (error: any) {
    if (error?.name === "AbortError") {
      throw new ErrorCroma("El servicio tardó demasiado en responder", 504, "CROMA_TIEMPO_AGOTADO");
    }
    throw new ErrorCroma("No se pudo conectar con el servicio de consultas", 502, "CROMA_CONEXION");
  } finally {
    clearTimeout(temporizador);
  }

  const texto = await res.text();
  let body: any = null;
  if (texto) {
    try {
      body = JSON.parse(texto);
    } catch {
      body = { raw: texto.slice(0, 4000) };
    }
  }
  return { status: res.status, headers: res.headers, body };
}

/** Ejecuta el endpoint POST indicado del catálogo con la clave del servidor. */
export async function ejecutarEnCroma(endpoint: EndpointCroma, cuerpo: Record<string, unknown>): Promise<ResultadoLlamadaCroma> {
  const clave = obtenerClave();
  const inicio = Date.now();
  const res = await pedirCroma(
    `${BASE_CROMA}${endpoint.path}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${clave}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(cuerpo ?? {}),
    },
    TIEMPO_MAXIMO_MS
  );
  return {
    status: res.status,
    body: res.body,
    meta: extraerMeta(res.headers),
    durationMs: Date.now() - inicio,
  };
}

/** Consulta el estado de un trabajo asíncrono (GET /jobs/{id}). */
export async function consultarTrabajoEnCroma(id: string): Promise<ResultadoLlamadaCroma> {
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(id)) {
    throw new ErrorCroma("Identificador de trabajo inválido", 400, "TRABAJO_INVALIDO");
  }
  const clave = obtenerClave();
  const inicio = Date.now();
  const res = await pedirCroma(
    `${BASE_CROMA}/jobs/${encodeURIComponent(id)}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${clave}`,
        Accept: "application/json",
      },
    },
    TIEMPO_MAXIMO_TRABAJO_MS
  );
  return {
    status: res.status,
    body: res.body,
    meta: extraerMeta(res.headers),
    durationMs: Date.now() - inicio,
  };
}

export interface ErrorInterpretado {
  status: number;
  error: string;
  message: string;
  details?: unknown;
}

/** Traduce una respuesta de error de Croma a un mensaje seguro para el cliente. */
export function interpretarErrorCroma(status: number, body: any): ErrorInterpretado {
  const detalle = body?.error ?? body;
  const mensajeUpstream =
    typeof detalle === "string"
      ? detalle
      : typeof detalle?.message === "string"
      ? detalle.message
      : typeof body?.message === "string"
      ? body.message
      : "";
  const codigoUpstream = typeof detalle?.code === "string" ? detalle.code : "";
  const detalles = typeof body?.error === "object" ? body.error?.details : undefined;

  if (status === 401 || status === 403) {
    return {
      status: 502,
      error: "CROMA_AUTH",
      message: "El servicio rechazó la credencial del servidor. Revisa la configuración de la clave.",
    };
  }
  if (status === 402) {
    return {
      status: 402,
      error: "CROMA_SIN_CREDITOS",
      message: mensajeUpstream
        ? `La cuenta no tiene créditos suficientes: ${mensajeUpstream}`
        : "La cuenta no tiene créditos suficientes para esta consulta.",
      details: detalles,
    };
  }
  if (status === 429) {
    return {
      status: 429,
      error: "CROMA_LIMITE",
      message: mensajeUpstream || "Se alcanzó el límite de consultas. Intenta de nuevo más tarde.",
      details: detalles,
    };
  }
  if (status === 400 || status === 422) {
    return {
      status: 400,
      error: codigoUpstream || "CROMA_PARAMETROS",
      message: mensajeUpstream || "El servicio rechazó los parámetros de la consulta.",
      details: detalles,
    };
  }
  if (status >= 400 && status < 500) {
    return {
      status,
      error: codigoUpstream || "CROMA_ERROR",
      message: mensajeUpstream || `El servicio respondió con estado ${status}.`,
      details: detalles,
    };
  }
  return {
    status: 502,
    error: "CROMA_ERROR",
    message: mensajeUpstream || `El servicio respondió con estado ${status}.`,
    details: detalles,
  };
}
