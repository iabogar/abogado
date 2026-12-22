// Descarga el catálogo público de Croma y regenera src/lib/croma/catalogo.json.
// Uso: npm run croma:catalogo
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const URL_CATALOGO = "https://api.croma.run/catalog";
const CAMPOS = [
  "id",
  "name",
  "path",
  "country",
  "source",
  "description",
  "required",
  "request_schema",
  "example_request",
  "docs_url",
  "rate_limit",
  "served_from",
  "deprecated",
];

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const destino = path.join(raiz, "src", "lib", "croma", "catalogo.json");

const res = await fetch(URL_CATALOGO, { headers: { Accept: "application/json" } });
if (!res.ok) {
  throw new Error(`No se pudo descargar el catálogo de Croma (HTTP ${res.status})`);
}

const json = await res.json();
const datos = json?.data;
if (!datos || !Array.isArray(datos.endpoints)) {
  throw new Error("El catálogo de Croma no tiene el formato esperado");
}

const endpoints = datos.endpoints.map((e) => {
  const limpio = {};
  for (const campo of CAMPOS) {
    const valor = e[campo];
    if (valor === undefined || valor === null || valor === "") continue;
    limpio[campo] = valor;
  }
  if (!Array.isArray(limpio.required)) limpio.required = [];
  if (!limpio.request_schema) limpio.request_schema = {};
  return limpio;
});

const salida = {
  version: datos.version || "1.0.0",
  generated_at: new Date().toISOString().slice(0, 10),
  total: endpoints.length,
  endpoints,
};

await fs.writeFile(destino, JSON.stringify(salida), "utf8");
console.log(`Catálogo de Croma actualizado: ${endpoints.length} servicios en ${path.relative(raiz, destino)}`);
