#!/usr/bin/env node
/**
 * Prepara todo lo que necesita la app de escritorio (Electron):
 *  1. Compila Next.js en modo standalone (.next/standalone).
 *  2. Copia el servidor standalone, los estáticos y public/ a desktop-build/app.
 *  3. Copia .env.local a desktop-build/env (la carpeta está ignorada por git).
 *
 * Uso:
 *   node scripts/preparar-escritorio.mjs              # compila y prepara
 *   node scripts/preparar-escritorio.mjs --sin-build  # reutiliza el build existente
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sinBuild = process.argv.includes("--sin-build");
const dirSalida = path.join(raiz, "desktop-build");
const dirApp = path.join(dirSalida, "app");
const dirEnv = path.join(dirSalida, "env");

function paso(mensaje) {
  console.log(`\n▶ ${mensaje}`);
}

function tamanoMB(dir) {
  let total = 0;
  const recorrer = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) recorrer(p);
      else if (e.isFile()) total += fs.statSync(p).size;
    }
  };
  recorrer(dir);
  return (total / (1024 * 1024)).toFixed(1);
}

if (!sinBuild) {
  paso("Compilando Next.js (output: standalone)…");
  const res = spawnSync("npm run build", {
    cwd: raiz,
    stdio: "inherit",
    shell: true,
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
  });
  if (res.status !== 0) {
    console.error("\n✖ La compilación de Next.js falló. No se preparó la app de escritorio.");
    process.exit(res.status ?? 1);
  }
} else {
  paso("Reutilizando el build existente (--sin-build)…");
}

const standalone = path.join(raiz, ".next", "standalone");
if (!fs.existsSync(path.join(standalone, "server.js"))) {
  console.error(
    "\n✖ No existe .next/standalone/server.js.\n" +
      "  Compila primero con: npm run build (next.config.ts debe tener output: \"standalone\")."
  );
  process.exit(1);
}

paso("Copiando el servidor standalone a desktop-build/app…");
fs.rmSync(dirSalida, { recursive: true, force: true });
fs.mkdirSync(dirApp, { recursive: true });
fs.cpSync(standalone, dirApp, { recursive: true });

// electron-builder ignora por defecto cualquier carpeta llamada node_modules
// en extraResources. La movemos un nivel arriba (desktop-build/node_modules)
// y el empaquetador la copia a resources/app/node_modules, donde Node la
// vuelve a encontrar al resolver require("next") desde resources/app/server.js.
const dirNodeModules = path.join(dirApp, "node_modules");
if (fs.existsSync(dirNodeModules)) {
  fs.renameSync(dirNodeModules, path.join(dirSalida, "node_modules"));
}

// Next standalone no incluye los estáticos ni public/: hay que copiarlos.
const estaticos = path.join(raiz, ".next", "static");
if (!fs.existsSync(estaticos)) {
  console.error("\n✖ No existe .next/static. Vuelve a compilar con npm run build.");
  process.exit(1);
}
fs.cpSync(estaticos, path.join(dirApp, ".next", "static"), { recursive: true });
fs.cpSync(path.join(raiz, "public"), path.join(dirApp, "public"), { recursive: true });

// Lanzador que vigila que Electron siga vivo.
fs.copyFileSync(
  path.join(raiz, "electron", "server-launcher.cjs"),
  path.join(dirApp, "__launcher.cjs")
);

paso("Copiando configuración (.env.local) a desktop-build/env…");
fs.mkdirSync(dirEnv, { recursive: true });
const envOrigen = path.join(raiz, ".env.local");
if (fs.existsSync(envOrigen)) {
  fs.copyFileSync(envOrigen, path.join(dirEnv, ".env.local"));
  console.log("  ✓ .env.local incluido en el paquete (no se sube a git).");
} else {
  console.warn(
    "  ⚠ No se encontró .env.local: la app instalada pedirá el archivo en %APPDATA%\\IAbogados\\.env.local"
  );
}

paso("Listo");
console.log(`  Servidor: desktop-build/ (${tamanoMB(dirSalida)} MB)`);
console.log("  Siguiente paso: npm run desktop:start  (abrir)  |  npm run desktop:build  (instalador)");
