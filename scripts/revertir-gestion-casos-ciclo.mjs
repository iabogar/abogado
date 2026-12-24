#!/usr/bin/env node
/**
 * Revierte el cambio «Gestión de Casos: atención inicial y seguimiento y cierre»
 * (v0.4.2) y deja el proyecto exactamente como estaba en la v0.4.1:
 *   - Restaura los archivos modificados desde respaldos/gestion-casos-ciclo/
 *     verificando su SHA-256 antes de copiarlos.
 *   - Elimina los archivos y carpetas nuevos de la atención inicial y el cierre.
 *   - NO borra las tablas nuevas de Turso salvo que se pase --tablas (y eso
 *     elimina los datos guardados en atenciones_iniciales y expedientes_cierres).
 *
 * Uso (desde cualquier carpeta):
 *   node scripts/revertir-gestion-casos-ciclo.mjs             → revierte archivos
 *   node scripts/revertir-gestion-casos-ciclo.mjs --comprobar → solo informa qué haría
 *   node scripts/revertir-gestion-casos-ciclo.mjs --forzar    → ignora la verificación del respaldo
 *   node scripts/revertir-gestion-casos-ciclo.mjs --tablas    → además borra las 2 tablas en Turso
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
const carpetaRespaldos = path.join(raiz, "respaldos", "gestion-casos-ciclo");

const ARCHIVOS = [
  {
    destino: "src/components/Sidebar.tsx",
    respaldo: "Sidebar.tsx.bak",
    sha256: "d8e23c633023b9a3e80a94ae12fb115aedf29f29d42f2ed44288f52af802626d",
  },
  {
    destino: "src/components/IndiceGlass.module.css",
    respaldo: "IndiceGlass.module.css.bak",
    sha256: "ebdf8802dfbdf3764e3c0d6ba23841f75277575d364c48f15cfc58d1d0641434",
  },
  {
    destino: "db/schema.sql",
    respaldo: "schema.sql.bak",
    sha256: "00820929b203f2763976bcc9f541b8a910be712b3b1291973ab0f051add183ad",
  },
  {
    destino: "tests/run.ts",
    respaldo: "run.ts.bak",
    sha256: "bd3e2da110bed07bee6c4d92b3b607170cab70fbe2fe0758c5a7c93c1e3b2490",
  },
  {
    destino: "CAMBIOS.md",
    respaldo: "CAMBIOS.md.bak",
    sha256: "1317dc6600c805582c894903172bd97494ae5b865032483d5961534b2060d8f2",
  },
  {
    destino: "package.json",
    respaldo: "package.json.bak",
    sha256: "ec3bd42ae0758697f5f87991eabbec7d5a394b0d74b8d31d8ff55c77563d1370",
  },
  {
    destino: "package-lock.json",
    respaldo: "package-lock.json.bak",
    sha256: "ad07b2510e85043ee67e9033e5348fbab318cd4654a34fcfb885e2f4789de174",
  },
];

// Archivos y carpetas creados por la v0.4.2 (no existían en la v0.4.1).
const ARCHIVOS_NUEVOS = [
  "src/lib/gestion-casos.ts",
  "src/components/gestion/estilos.ts",
  "src/components/gestion/MarcoGestion.tsx",
  "src/app/api/v1/atenciones-iniciales/route.ts",
  "src/app/api/v1/atenciones-iniciales/[id]/route.ts",
  "src/app/api/v1/cierres/route.ts",
  "src/app/dashboard/atencion-inicial/page.tsx",
  "src/app/dashboard/seguimiento-cierre/page.tsx",
  "db/migracion/gestion-casos-atencion-cierre.sql",
  "scripts/migrar-gestion-casos.mjs",
];

// Se intentan borrar solo si quedan vacías tras eliminar los archivos nuevos.
const CARPETAS_NUEVAS = [
  "src/components/gestion",
  "src/app/api/v1/atenciones-iniciales/[id]",
  "src/app/api/v1/atenciones-iniciales",
  "src/app/api/v1/cierres",
  "src/app/dashboard/atencion-inicial",
  "src/app/dashboard/seguimiento-cierre",
];

const TABLAS_NUEVAS = ["expedientes_cierres", "atenciones_iniciales"];

const sha256 = (archivo) =>
  crypto.createHash("sha256").update(fs.readFileSync(archivo)).digest("hex");

const soloComprobar = process.argv.includes("--comprobar");
const forzar = process.argv.includes("--forzar");
const borrarTablas = process.argv.includes("--tablas");

console.log(
  soloComprobar
    ? "Comprobación: reversión de «Gestión de Casos: atención inicial y cierre» (no se modifica nada)\n"
    : "Reversión de «Gestión de Casos: atención inicial y cierre» (v0.4.2 → v0.4.1)\n"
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
  console.log("  ✓ Restaurado a la versión anterior (v0.4.1).");
  restaurados += 1;
}

console.log("\n— Archivos nuevos de la v0.4.2 —");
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

if (borrarTablas) {
  console.log("\n— Tablas nuevas en la base de datos —");
  try {
    const dotenv = (await import("dotenv")).default;
    dotenv.config({ path: path.join(raiz, ".env.local") });
    dotenv.config({ path: path.join(raiz, ".env") });
    const url = process.env.TURSO_DATABASE_URL;
    if (!url) throw new Error("falta TURSO_DATABASE_URL en .env.local o en el entorno");
    const { createClient } = await import("@libsql/client");
    const db = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
    for (const tabla of TABLAS_NUEVAS) {
      await db.execute(`DROP TABLE IF EXISTS ${tabla}`);
      console.log(`  ✓ Tabla ${tabla} eliminada.`);
    }
    db.close();
  } catch (error) {
    console.error("  ✗ No se pudieron borrar las tablas:", error?.message || error);
    console.error("    Puedes borrarlas manualmente en Turso: DROP TABLE expedientes_cierres; DROP TABLE atenciones_iniciales;");
    process.exit(1);
  }
} else {
  console.log(
    "\n• Las tablas atenciones_iniciales y expedientes_cierres siguen en Turso (no estorban a la v0.4.1). " +
      "Si también quieres borrarlas y perder esos datos, ejecuta de nuevo con --tablas."
  );
}

console.log(
  (restaurados + eliminados > 0
    ? "\n✓ Proyecto restaurado a la v0.4.1."
    : "\n✓ Nada que hacer: los archivos ya estaban en la versión anterior.") +
    "\n  - En local: guarda o reinicia `npm run dev` si estaba corriendo." +
    "\n  - Si ya se desplegó: haz commit y push (o `git revert <commit>`) para que Vercel vuelva a publicar la versión anterior." +
    "\n  - Los respaldos quedan en respaldos/gestion-casos-ciclo/ por si necesitas volver a aplicarlo."
);
