#!/usr/bin/env node
/**
 * Solo lectura: cuenta los términos del glosario público según su estado de
 * verificación y lista los que siguen por revisar (solo término y área).
 * No modifica la base de datos.
 *
 * Uso:
 *   node scripts/contar-glosario.mjs
 *
 * Lee TURSO_DATABASE_URL y TURSO_AUTH_TOKEN de .env.local (o del entorno).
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
  const resumen = await db.execute(
    "SELECT verificado, COUNT(*) AS total FROM glosario GROUP BY verificado ORDER BY verificado"
  );
  console.log("Glosario público por estado:");
  for (const fila of resumen.rows) {
    const etiqueta = Number(fila.verificado) === 1 ? "Verificado" : "Por revisar";
    console.log(`  ${etiqueta.padEnd(12)} ${fila.total}`);
  }

  const pendientes = await db.execute(
    "SELECT termino, area FROM glosario WHERE verificado = 0 ORDER BY area, termino"
  );
  if (pendientes.rows.length > 0) {
    console.log(`\nPor revisar (${pendientes.rows.length}):`);
    for (const fila of pendientes.rows) {
      console.log(`  - ${fila.termino} (${fila.area || "sin área"})`);
    }
  }
} catch (error) {
  console.error("✗ No se pudo leer el glosario:", error?.message || error);
  process.exit(1);
} finally {
  db.close();
}
