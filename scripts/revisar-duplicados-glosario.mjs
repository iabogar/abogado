#!/usr/bin/env node
/**
 * SOLO LECTURA. Agrupa los términos repetidos del glosario público y muestra
 * cuál entrada conservaría en cada grupo. No borra ni modifica nada.
 *
 * Criterio de conservación (en orden):
 *   1. la que está verificada (verificado = 1),
 *   2. la que tiene área "Procesal" (la que muestra el filtro de la app),
 *   3. la más antigua.
 *
 * Uso:
 *   node scripts/revisar-duplicados-glosario.mjs
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@libsql/client";
import dotenv from "dotenv";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
dotenv.config({ path: path.join(raiz, ".env.local") });
dotenv.config({ path: path.join(raiz, ".env") });

const url = process.env.TURSO_DATABASE_URL;
if (!url) {
  console.error("✗ Falta TURSO_DATABASE_URL en .env.local o en el entorno.");
  process.exit(1);
}

const db = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });

try {
  const r = await db.execute(`
    SELECT id, termino, area, verificado, created_at
    FROM glosario
    WHERE LOWER(TRIM(termino)) IN (
      SELECT LOWER(TRIM(termino)) FROM glosario GROUP BY LOWER(TRIM(termino)) HAVING COUNT(*) > 1
    )
    ORDER BY LOWER(TRIM(termino)), created_at
  `);

  const grupos = new Map();
  for (const f of r.rows) {
    const clave = String(f.termino).trim().toLowerCase();
    if (!grupos.has(clave)) grupos.set(clave, []);
    grupos.get(clave).push(f);
  }

  if (grupos.size === 0) {
    console.log("No hay términos repetidos.");
    process.exit(0);
  }

  const prioridad = (f) =>
    (Number(f.verificado) === 1 ? 0 : 2) + (String(f.area).trim() === "Procesal" ? 0 : 1);

  let aBorrar = 0;
  console.log(`Términos repetidos: ${grupos.size}\n`);
  for (const filas of grupos.values()) {
    const ordenadas = [...filas].sort((a, b) => prioridad(a) - prioridad(b));
    const conservar = ordenadas[0];
    console.log(`▸ ${String(conservar.termino).trim()}`);
    for (const f of ordenadas) {
      const marca = f.id === conservar.id ? "CONSERVAR" : "borrar   ";
      const estado = Number(f.verificado) === 1 ? "verificado " : "por revisar";
      console.log(`    ${marca}  ${estado}  área: ${String(f.area).padEnd(14)}  id: ${f.id}`);
      if (f.id !== conservar.id) aBorrar++;
    }
  }
  console.log(`\nEntradas que se borrarían: ${aBorrar} (no se borró nada).`);
} catch (error) {
  console.error("✗ No se pudo leer el glosario:", error?.message || error);
  process.exit(1);
} finally {
  db.close();
}
