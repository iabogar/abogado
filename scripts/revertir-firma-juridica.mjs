#!/usr/bin/env node
/**
 * Revierte el cambio «Firma Jurídica IA» (v0.4.3) y deja el proyecto
 * exactamente como estaba en la v0.4.2:
 *   - Restaura los archivos modificados desde respaldos/firma-juridica/
 *     verificando su SHA-256 antes de copiarlos.
 *   - Elimina los archivos y carpetas nuevos de la Firma Jurídica.
 *   - La función no creó tablas ni columnas en Turso, así que no hay nada que
 *     borrar en la base de datos.
 *
 * Uso (desde cualquier carpeta):
 *   node scripts/revertir-firma-juridica.mjs             → revierte archivos
 *   node scripts/revertir-firma-juridica.mjs --comprobar → solo informa qué haría
 *   node scripts/revertir-firma-juridica.mjs --forzar    → ignora la verificación del respaldo
 *
 * Después de revertir: recarga o reinicia `npm run dev`; si ya se desplegó,
 * haz commit y push (o `git revert <commit>`) para que Vercel publique la
 * versión anterior. También se puede revertir todo desde Git con git revert.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(aqui, "..");
const carpetaRespaldos = path.join(raiz, "respaldos", "firma-juridica");

const ARCHIVOS = [
  {
    destino: "src/components/Sidebar.tsx",
    respaldo: "Sidebar.tsx.bak",
    sha256: "d2056c0dbf69c51c8f1f97ba13e8fe759e7bc9a823e392865e7f3b08140e44b7",
  },
  {
    destino: "tests/run.ts",
    respaldo: "run.ts.bak",
    sha256: "86939d48955fc408ebae8297c67cabd67d3340665384c14b958c38e82f3e5f9f",
  },
  {
    destino: "CAMBIOS.md",
    respaldo: "CAMBIOS.md.bak",
    sha256: "16fc365e024733ca8ad01c92bd03578854c9596c96ef77c5129304d27ffe41cd",
  },
  {
    destino: "package.json",
    respaldo: "package.json.bak",
    sha256: "52e4f94d006818a4ac865c5e5a0d1e5964114c82b5e310ab623912e60e136852",
  },
  {
    destino: "package-lock.json",
    respaldo: "package-lock.json.bak",
    sha256: "cb9dc76d72a87e22b916d03263947608f62b8790eabec733ffb67efc22de9229",
  },
];

// Archivos y carpetas creados por la v0.4.3 (no existían en la v0.4.2).
const ARCHIVOS_NUEVOS = [
  "src/lib/firma-juridica.ts",
  "src/app/api/v1/ia/firma/route.ts",
  "src/components/firma/estilos.ts",
  "src/components/firma/IconoEspecialista.tsx",
  "src/components/firma/ChatEspecialista.tsx",
  "src/app/dashboard/firma-juridica/page.tsx",
];

// Se intentan borrar solo si quedan vacías tras eliminar los archivos nuevos.
const CARPETAS_NUEVAS = [
  "src/components/firma",
  "src/app/api/v1/ia/firma",
  "src/app/dashboard/firma-juridica",
];

const sha256 = (archivo) =>
  crypto.createHash("sha256").update(fs.readFileSync(archivo)).digest("hex");

const soloComprobar = process.argv.includes("--comprobar");
const forzar = process.argv.includes("--forzar");

console.log(
  soloComprobar
    ? "Comprobación: reversión de «Firma Jurídica IA» (no se modifica nada)\n"
    : "Reversión de «Firma Jurídica IA» (v0.4.3 → v0.4.2)\n"
);

let errores = 0;
let restaurados = 0;
let eliminados = 0;

console.log("— Archivos restaurados desde respaldo —");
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
  console.log("  ✓ Restaurado a la versión anterior (v0.4.2).");
  restaurados += 1;
}

console.log("\n— Archivos nuevos de la v0.4.3 —");
for (const relativo of ARCHIVOS_NUEVOS) {
  const destino = path.join(raiz, relativo);
  if (!fs.existsSync(destino)) {
    console.log(`  • ${relativo}: ya no existe.`);
    continue;
  }
  if (soloComprobar) {
    console.log(`  • ${relativo}: se eliminaría.`);
    continue;
  }
  fs.unlinkSync(destino);
  console.log(`  ✓ ${relativo}: eliminado.`);
  eliminados += 1;
}

if (!soloComprobar) {
  for (const relativo of CARPETAS_NUEVAS) {
    const carpeta = path.join(raiz, relativo);
    if (!fs.existsSync(carpeta)) continue;
    try {
      if (fs.readdirSync(carpeta).length === 0) {
        fs.rmdirSync(carpeta);
      }
    } catch {
      // Si no está vacía se deja como está.
    }
  }
}

if (errores > 0) {
  console.error(`\n✗ Terminó con ${errores} problema(s); revisa los mensajes anteriores.`);
  process.exit(1);
}

if (soloComprobar) {
  console.log("\n✓ Respaldos íntegros. Ejecuta el script sin --comprobar para revertir.");
  process.exit(0);
}

console.log(
  (restaurados + eliminados > 0
    ? "\n✓ Proyecto restaurado a la v0.4.2."
    : "\n✓ Nada que hacer: los archivos ya estaban en la versión anterior.") +
    "\n  - En local: guarda o reinicia `npm run dev` si estaba corriendo." +
    "\n  - Si ya se desplegó: haz commit y push (o `git revert <commit>`) para que Vercel vuelva a publicar la versión anterior." +
    "\n  - Sin cambios en Turso: la Firma Jurídica no creó tablas ni columnas." +
    "\n  - Los respaldos quedan en respaldos/firma-juridica/ por si necesitas volver a aplicarlo."
);
