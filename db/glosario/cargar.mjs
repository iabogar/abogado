import { createClient } from "@libsql/client";
import { readFileSync } from "node:fs";

const ruta = process.argv[2];
if (!ruta) {
  console.log("Uso: node --env-file=.env.local db/glosario/cargar.mjs <archivo.sql>");
  process.exit(1);
}

const sql = readFileSync(ruta, "utf8");
const ids = [...sql.matchAll(/\('(glo-[a-z0-9-]+)'/g)].map((m) => m[1]);
if (ids.length === 0) {
  console.log("Abortado: no encontré ids glo-... en el archivo.");
  process.exit(1);
}

const db = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

const existentes = await db.execute({
  sql: `SELECT COUNT(*) AS n FROM glosario WHERE id IN (${ids.map(() => "?").join(",")})`,
  args: ids,
});
const n = Number(existentes.rows[0].n);
if (n !== 0) {
  console.log(`Abortado: ${n} ids ya existen. No se cargó nada.`);
  process.exit(1);
}

await db.execute(sql);

const prefijo = ids[0].slice(0, ids[0].lastIndexOf("-"));
const check = await db.execute({
  sql: "SELECT COUNT(*) AS n FROM glosario WHERE id LIKE ? AND verificado = 1",
  args: [`${prefijo}-%`],
});
console.log(`Ids en el archivo: ${ids.length}. Filas cargadas con verificado = 1: ${Number(check.rows[0].n)}`);