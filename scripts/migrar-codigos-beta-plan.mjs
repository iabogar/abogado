#!/usr/bin/env node
/**
 * Agrega la columna plan_id a la tabla codigos_beta para que cada código beta
 * pueda otorgar plan Pro o Premium. Idempotente: si la columna ya existe, no hace nada.
 *
 * Uso:
 *   node scripts/migrar-codigos-beta-plan.mjs              → aplica la migración
 *   node scripts/migrar-codigos-beta-plan.mjs --comprobar  → solo informa si falta
 *
 * Lee TURSO_DATABASE_URL y TURSO_AUTH_TOKEN de .env.local (o del entorno).
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@libsql/client";
import dotenv from "dotenv";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(aqui, "..");
dotenv.config({ path: path.join(raiz, ".env.local") });
dotenv.config({ path: path.join(raiz, ".env") });

const url = process.env.TURSO_DATABASE_URL;
if (!url) {
  console.error("✗ Falta TURSO_DATABASE_URL en .env.local o en el entorno.");
  process.exit(1);
}

const soloComprobar = process.argv.includes("--comprobar");
const db = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });

async function tienePlanId() {
  const r = await db.execute("PRAGMA table_info(codigos_beta)");
  return r.rows.some((c) => String(c.name) === "plan_id");
}

async function main() {
  console.log(`Base: ${url.replace(/\/\/.*@/, "//***@")}`);
  const antes = await tienePlanId();
  console.log(`Columna codigos_beta.plan_id: ${antes ? "presente" : "faltante"}`);

  if (soloComprobar) {
    console.log(antes ? "\n✓ La migración ya está aplicada." : "\n• Ejecuta el script sin --comprobar para aplicar la migración.");
    return;
  }
  if (antes) {
    console.log("\n✓ Nada que hacer: la columna ya existe.");
    return;
  }

  await db.execute("ALTER TABLE codigos_beta ADD COLUMN plan_id TEXT NOT NULL DEFAULT 'pro'");
  const despues = await tienePlanId();
  if (!despues) {
    console.error("\n✗ No se pudo agregar la columna plan_id.");
    process.exit(1);
  }
  console.log("\n✓ Migración aplicada: codigos_beta.plan_id (por defecto 'pro').");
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
