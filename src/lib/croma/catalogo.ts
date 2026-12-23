// Catálogo de servicios de Croma (solo servidor).
// Se genera con scripts/actualizar-catalogo-croma.mjs a partir de https://api.croma.run/catalog.
// La capa `catalogo.es.json` (generada con `npm run croma:traducir`) aporta los textos en
// español; los identificadores, rutas, valores `enum` y ejemplos se conservan intactos.
import datos from "./catalogo.json";
import datosEs from "./catalogo.es.json";
import type { CatalogoCroma, EndpointCroma, EsquemaCampo } from "./tipos";

interface CapaEsquema {
  description?: string;
  items?: CapaEsquema;
  properties?: Record<string, CapaEsquema>;
  additionalProperties?: boolean | CapaEsquema;
  [clave: string]: unknown;
}

const catalogo = datos as unknown as CatalogoCroma;
const nombresEs = (datosEs.nombres ?? {}) as Record<string, string>;
const descripcionesEs = (datosEs.descripciones ?? {}) as Record<string, string>;
const fuentesEs = (datosEs.fuentes ?? {}) as Record<string, string>;
const camposEs = (datosEs.campos ?? {}) as Record<string, string>;

function traducirEsquema(campo: EsquemaCampo): EsquemaCampo {
  let resultado: EsquemaCampo = campo;
  const descripcion = typeof campo.description === "string" ? camposEs[campo.description] : undefined;
  if (descripcion && descripcion !== campo.description) {
    resultado = { ...resultado, description: descripcion };
  }
  if (campo.items) {
    const items = traducirEsquema(campo.items);
    if (items !== campo.items) resultado = { ...resultado, items };
  }
  if (campo.properties) {
    const properties: Record<string, EsquemaCampo> = {};
    let cambio = false;
    for (const [clave, valor] of Object.entries(campo.properties)) {
      const traducido = traducirEsquema(valor);
      properties[clave] = traducido;
      if (traducido !== valor) cambio = true;
    }
    if (cambio) resultado = { ...resultado, properties };
  }
  if (campo.additionalProperties && typeof campo.additionalProperties === "object") {
    const adicional = traducirEsquema(campo.additionalProperties as EsquemaCampo);
    if (adicional !== campo.additionalProperties) {
      resultado = { ...resultado, additionalProperties: adicional };
    }
  }
  return resultado;
}

function localizarEndpoint(endpoint: EndpointCroma): EndpointCroma {
  const esquema = endpoint.request_schema ?? {};
  const request_schema: Record<string, EsquemaCampo> = {};
  for (const [clave, campo] of Object.entries(esquema)) {
    request_schema[clave] = traducirEsquema((campo ?? {}) as EsquemaCampo);
  }
  return {
    ...endpoint,
    name: nombresEs[endpoint.id] ?? endpoint.name,
    description: descripcionesEs[endpoint.id] ?? endpoint.description,
    source: fuentesEs[endpoint.source] ?? endpoint.source,
    request_schema,
  };
}

const endpoints: EndpointCroma[] = (catalogo.endpoints ?? []).map(localizarEndpoint);

const porId = new Map<string, EndpointCroma>();
const porRuta = new Map<string, EndpointCroma>();
for (const endpoint of endpoints) {
  porId.set(endpoint.id, endpoint);
  porRuta.set(endpoint.path, endpoint);
}

/** Catálogo completo para el cliente, en español y sin URLs de Croma ni credenciales. */
export function obtenerCatalogo(): CatalogoCroma {
  return {
    version: catalogo.version,
    generated_at: catalogo.generated_at,
    total: endpoints.length,
    endpoints,
  };
}

export function obtenerEndpoint(id: string): EndpointCroma | null {
  if (typeof id !== "string") return null;
  return porId.get(id) ?? null;
}

export function obtenerEndpointPorRuta(ruta: string): EndpointCroma | null {
  if (typeof ruta !== "string") return null;
  return porRuta.get(ruta) ?? null;
}
