// Catálogo de servicios de Croma (solo servidor).
// Se genera con scripts/actualizar-catalogo-croma.mjs a partir de https://api.croma.run/catalog.
import datos from "./catalogo.json";
import type { CatalogoCroma, EndpointCroma } from "./tipos";

const catalogo = datos as unknown as CatalogoCroma;
const endpoints: EndpointCroma[] = catalogo.endpoints ?? [];

const porId = new Map<string, EndpointCroma>();
const porRuta = new Map<string, EndpointCroma>();
for (const endpoint of endpoints) {
  porId.set(endpoint.id, endpoint);
  porRuta.set(endpoint.path, endpoint);
}

/** Catálogo completo para el cliente (sin URLs de Croma ni credenciales). */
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
