#!/usr/bin/env node
/**
 * Borra SOLO los 19 ids duplicados que se revisaron con revisar-duplicados-glosario.mjs.
 *
 * Por defecto NO borra nada: muestra lo que borraría.
 *   node scripts/borrar-duplicados-glosario.mjs               → solo muestra
 *   node scripts/borrar-duplicados-glosario.mjs --ejecutar    → respalda y borra
 *
 * Antes de borrar guarda una copia de las filas en backups/ (carpeta ignorada por git).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@libsql/client";
import dotenv from "dotenv";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
dotenv.config({ path: path.join(raiz, ".env.local") });
dotenv.config({ path: path.join(raiz, ".env") });

const IDS_A_BORRAR = [
  "glo-k2-01", "glo-k2-02", "glo-k2-03",
  "g-proc-1", "g-proc-3", "g-proc-4", "g-proc-5", "g-proc-6", "g-proc-7", "g-proc-18",
  "glo-culpa", "glo-demanda", "glo-divorcio", "glo-dolo",
  "glo-letras-cambio", "glo-patria-potestad",
  "9ed9cc47-7ce4-414c-b86a-fb8b3ffff2a0", "glo-tutela", "glo-union-marital",
];

const ejecutar = process.argv.includes("--ejecutar");

const url = process.env.TURSO_DATABASE_URL;
if (!url) {
  console.error("✗ Falta TURSO_DATABASE_URL en .env.local o en el entorno.");
  process.exit(1);
}

const db = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });

try {
  const marcadores = IDS_A_BORRAR.map(() => "?").join(",");
  const filas = await db.execute({
    sql: `SELECT * FROM glosario WHERE id IN (${marcadores})`,
    args: IDS_A_BORRAR,
  });

  const encontrados = new Set(filas.rows.map((f) => String(f.id)));
  const faltantes = IDS_A_BORRAR.filter((id) => !encontrados.has(id));
  if (faltantes.length > 0) {
    console.log(`• Ya no existen (no se tocan): ${faltantes.join(", ")}`);
  }

  console.log(`Se borrarían ${filas.rows.length} filas:`);
  for (const f of filas.rows) {
    console.log(`  - ${String(f.termino).trim()} (${f.area}) [${f.id}] verificado=${f.verificado}`);
  }

  if (!ejecutar) {
    console.log("\nNo se borró nada. Para ejecutar: node scripts/borrar-duplicados-glosario.mjs --ejecutar");
    process.exit(0);
  }

  const dirBackups = path.join(raiz, "backups");
  fs.mkdirSync(dirBackups, { recursive: true });
  const respaldo = path.join(dirBackups, `glosario-duplicados-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  fs.writeFileSync(respaldo, JSON.stringify(filas.rows, null, 2), "utf8");
  console.log(`\nRespaldo guardado en: ${respaldo}`);

  const borrado = await db.execute({
    sql: `DELETE FROM glosario WHERE id IN (${marcadores})`,
    args: IDS_A_BORRAR,
  });
  console.log(`✓ Filas borradas: ${borrado.rowsAffected}`);

  const quedan = await db.execute({
    sql: `SELECT COUNT(*) AS n FROM glosario WHERE id IN (${marcadores})`,
    args: IDS_A_BORRAR,
  });
  console.log(`Comprobación: quedan ${Number(quedan.rows[0].n)} filas de las borradas (debe ser 0).`);
} catch (error) {
  console.error("✗ Error:", error?.message || error);
  process.exit(1);
} finally {
  db.close();
}
