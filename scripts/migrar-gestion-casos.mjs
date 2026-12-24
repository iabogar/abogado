#!/usr/bin/env node
/**
 * Crea las tablas de «Gestión de Casos» que faltan en la base Turso:
 *   - atenciones_iniciales (consulta y aceptación del caso)
 *   - expedientes_cierres (seguimiento y cierre)
 *
 * Es idempotente (CREATE TABLE IF NOT EXISTS): se puede ejecutar varias veces.
 *
 * Uso:
 *   node scripts/migrar-gestion-casos.mjs              → aplica la migración
 *   node scripts/migrar-gestion-casos.mjs --comprobar  → solo informa si faltan tablas
 *
 * Lee TURSO_DATABASE_URL y TURSO_AUTH_TOKEN de .env.local (o del entorno).
 * Si la base es remota, respalda antes con `turso db dump` o similar.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@libsql/client";
import dotenv from "dotenv";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(aqui, "..");
dotenv.config({ path: path.join(raiz, ".env.local") });
dotenv.config({ path: path.join(raiz, ".env") });

const sql = fs.readFileSync(
  path.join(raiz, "db", "migracion", "gestion-casos-atencion-cierre.sql"),
  "utf8"
);
const url = process.env.TURSO_DATABASE_URL;
if (!url) {
  console.error("✗ Falta TURSO_DATABASE_URL en .env.local o en el entorno.");
  process.exit(1);
}

const soloComprobar = process.argv.includes("--comprobar");
const db = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
const TABLAS = ["atenciones_iniciales", "expedientes_cierres"];

async function existentes() {
  const r = await db.execute(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name IN ('atenciones_iniciales', 'expedientes_cierres')"
  );
  return new Set(r.rows.map((f) => String(f.name)));
}

async function main() {
  const antes = await existentes();
  const faltan = TABLAS.filter((t) => !antes.has(t));
  console.log(`Base: ${url.replace(/\/\/.*@/, "//***@")}`);
  console.log(`Tablas presentes: ${TABLAS.filter((t) => antes.has(t)).join(", ") || "ninguna"}`);
  console.log(`Tablas que faltan: ${faltan.join(", ") || "ninguna"}`);

  if (soloComprobar) {
    console.log(faltan.length === 0 ? "\n✓ La migración ya está aplicada." : "\n• Ejecuta el script sin --comprobar para aplicar la migración.");
    return;
  }
  if (faltan.length === 0) {
    console.log("\n✓ Nada que hacer: las tablas ya existen.");
    return;
  }

  await db.executeMultiple(sql);
  const despues = await existentes();
  const sinCrear = TABLAS.filter((t) => !despues.has(t));
  if (sinCrear.length > 0) {
    console.error(`\n✗ No se pudieron crear: ${sinCrear.join(", ")}`);
    process.exit(1);
  }
  console.log(`\n✓ Migración aplicada. Tablas creadas: ${faltan.join(", ")}.`);
}

main()
  .catch((error) => {
    console.error("✗ Error aplicando la migración:", error?.message || error);
    process.exit(1);
  })
  .finally(() => {
    try {
      db.close();
    } catch {}
  });
