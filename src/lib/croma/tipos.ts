// Tipos compartidos entre el cliente y el servidor para las consultas con Croma.

export interface EsquemaCampo {
  type?: string | string[];
  description?: string;
  default?: unknown;
  enum?: unknown[];
  minimum?: number;
  maximum?: number;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  format?: string;
  minItems?: number;
  maxItems?: number;
  items?: EsquemaCampo;
  properties?: Record<string, EsquemaCampo>;
  required?: string[];
  additionalProperties?: boolean | EsquemaCampo;
  [clave: string]: unknown;
}

export interface InfoObsoleta {
  since?: string;
  sunset?: string;
  successor_url?: string;
}

export interface EndpointCroma {
  id: string;
  name: string;
  path: string;
  country: string;
  source: string;
  description: string;
  required: string[];
  request_schema: Record<string, EsquemaCampo>;
  example_request?: Record<string, unknown>;
  docs_url?: string;
  rate_limit?: string;
  served_from?: string;
  deprecated?: InfoObsoleta | boolean;
}

export interface CatalogoCroma {
  version: string;
  generated_at: string;
  total: number;
  endpoints: EndpointCroma[];
}

export interface LimitesCroma {
  limit?: number;
  remaining?: number;
  reset?: string;
  policy?: string;
  retryAfter?: string;
}

export interface MetaCroma {
  requestId?: string;
  rateLimit?: LimitesCroma;
}

export interface JobCroma {
  id: string;
  status: string;
  endpoint?: string;
  created_at?: string | null;
  finished_at?: string | null;
  status_url?: string;
}

export interface ResultadoCroma {
  ok: boolean;
  status: number;
  endpoint?: {
    id: string;
    name: string;
    path: string;
    country: string;
    source: string;
  };
  durationMs?: number;
  meta?: MetaCroma;
  /** Cuerpo devuelto por Croma (incluye `data`, y `job` cuando la consulta es asíncrona). */
  response?: any;
  error?: string;
  message?: string;
  details?: unknown;
}

/** Estado del trabajo asíncrono que el cliente está siguiendo. */
export interface TrabajoEnCurso {
  id: string;
  estado: string;
}
