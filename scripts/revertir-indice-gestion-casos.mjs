#!/usr/bin/env node
/**
 * Revierte el cambio «Gestión de Casos» del índice del dashboard y deja
 * Sidebar.tsx e IndiceGlass.module.css exactamente como estaban en la v0.4.0.
 *
 * Uso (desde cualquier carpeta):
 *   node scripts/revertir-indice-gestion-casos.mjs             → restaura los archivos
 *   node scripts/revertir-indice-gestion-casos.mjs --comprobar → solo informa qué haría
 *   node scripts/revertir-indice-gestion-casos.mjs --forzar    → ignora la verificación del respaldo
 *
 * Los originales están en respaldos/indice-gestion-casos/ y se verifican con
 * SHA-256 antes de copiarlos. Después de revertir hay que recargar el servidor
 * local y, si el cambio ya se desplegó, volver a desplegar (o usar
 * `git revert <commit>` si se prefiere revertir desde Git).
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(aqui, "..");
const carpetaRespaldos = path.join(raiz, "respaldos", "indice-gestion-casos");

const ARCHIVOS = [
  {
    destino: "src/components/Sidebar.tsx",
    respaldo: "Sidebar.tsx.bak",
    sha256: "6be7a908f5700d9b909e46d1b4652f8ce62b2c99d8c7ef1c137309fbf3343b29",
  },
  {
    destino: "src/components/IndiceGlass.module.css",
    respaldo: "IndiceGlass.module.css.bak",
    sha256: "7e8deef4886f5b1b6474bb16730217998e9caa0da87b6477f1202b6ff7b161e2",
  },
];

const sha256 = (archivo) =>
  crypto.createHash("sha256").update(fs.readFileSync(archivo)).digest("hex");

const soloComprobar = process.argv.includes("--comprobar");
const forzar = process.argv.includes("--forzar");

console.log(
  soloComprobar
    ? "Comprobación: reversión del índice «Gestión de Casos» (no se modifica nada)\n"
    : "Reversión del índice «Gestión de Casos» (v0.4.1 → v0.4.0)\n"
);

let errores = 0;
let restaurados = 0;

for (const archivo of ARCHIVOS) {
  const origen = path.join(carpetaRespaldos, archivo.respaldo);
  const destino = path.join(raiz, archivo.destino);
  console.log(archivo.destino);

  if (!fs.existsSync(origen)) {
    console.error(`  ✗ Falta el respaldo: ${origen}`);
    errores += 1;
    continue;
  }
  if (!fs.existsSync(destino)) {
    console.error(`  ✗ Falta el archivo actual: ${destino}`);
    errores += 1;
    continue;
  }

  const hashRespaldo = sha256(origen);
  const hashActual = sha256(destino);
  const respaldoIntegro = hashRespaldo === archivo.sha256;

  console.log(
    `  respaldo: ${archivo.respaldo} (${hashRespaldo.slice(0, 12)}…) ${
      respaldoIntegro ? "íntegro" : "NO coincide con el hash esperado"
    }`
  );

  if (!respaldoIntegro && !forzar) {
    console.error("  ✗ El respaldo fue alterado; se cancela (usa --forzar para continuar).");
    errores += 1;
    continue;
  }
  if (hashActual === hashRespaldo) {
    console.log("  • Ya está en la versión anterior; no hay nada que cambiar.");
    continue;
  }
  if (soloComprobar) {
    console.log("  • Se restauraría desde el respaldo.");
    continue;
  }

  fs.copyFileSync(origen, destino);

  if (sha256(destino) !== hashRespaldo) {
    console.error("  ✗ La copia restaurada no quedó igual al respaldo.");
    errores += 1;
    continue;
  }
  console.log("  ✓ Restaurado a la versión anterior (v0.4.0).");
  restaurados += 1;
}

if (errores > 0) {
  console.error(`\n✗ Terminó con ${errores} problema(s); revisa los mensajes anteriores.`);
  process.exit(1);
}

if (soloComprobar) {
  console.log("\n✓ Respaldos íntegros. Ejecuta el script sin --comprobar para revertir.");
  process.exit(0);
}

if (restaurados > 0) {
  console.log(
    "\n✓ Índice restaurado a la v0.4.0." +
      "\n  - En local: guarda o reinicia `npm run dev` si estaba corriendo." +
      "\n  - Si ya se desplegó: haz commit y push (o `git revert <commit>`) para que Vercel vuelva a publicar la versión anterior." +
      "\n  - Cuando el cambio esté aprobado, puedes borrar scripts/revertir-indice-gestion-casos.mjs y respaldos/indice-gestion-casos/."
  );
} else {
  console.log("\n✓ Nada que hacer: los archivos ya estaban en la versión anterior.");
}
