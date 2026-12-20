"use strict";

/**
 * Arranca el servidor standalone de Next.js dentro del runtime de Node que
 * trae Electron (ELECTRON_RUN_AS_NODE=1) y vigila que el proceso principal
 * siga vivo: si la app de escritorio se cierra de golpe, el servidor local
 * también termina para no dejar el puerto ocupado.
 */

const path = require("node:path");

const entrada = process.env.IABOGADOS_SERVER_ENTRY;
if (!entrada) {
  console.error("[launcher] Falta IABOGADOS_SERVER_ENTRY");
  process.exit(1);
}

const ppid = process.ppid;
if (ppid) {
  const vigilancia = setInterval(() => {
    try {
      process.kill(ppid, 0);
    } catch (err) {
      if (err && err.code === "ESRCH") {
        process.exit(0);
      }
    }
  }, 2000);
  vigilancia.unref();
}

process.on("uncaughtException", (err) => {
  console.error("[launcher] Error no controlado:", err);
  process.exit(1);
});

require(path.resolve(entrada));
