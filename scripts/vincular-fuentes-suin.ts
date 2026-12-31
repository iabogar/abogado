// scripts/vincular-fuentes-suin.ts
// Actualiza la columna url_fuente del inventario SUIN-Juriscol en Turso usando
// el mapa local de claves de norma a id de documento de SUIN-Juriscol.
//
// Uso (desde la raíz del repositorio):
//   npx tsx --env-file=.env.local scripts/vincular-fuentes-suin.ts
//   npx tsx --env-file=.env.local scripts/vincular-fuentes-suin.ts data/jurisprudencia/suin-fuentes.json

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@libsql/client";
import { claveNorma, urlDocumentoSuin } from "../src/lib/jurisprudencia/texto";

const url = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;
if (!url) {
  console.error("Falta TURSO_DATABASE_URL.");
  process.exit(1);
}
const db = createClient({ url, authToken });

const archivoMapa = resolve(process.argv[2] ?? "data/jurisprudencia/suin-fuentes.json");

async function asegurarColumnaUrlFuente() {
  const info = await db.execute("PRAGMA table_info(jurisprudencia_inventario)");
  const existe = info.rows.some((fila) => String(fila.name) === "url_fuente");
  if (!existe) {
    await db.execute("ALTER TABLE jurisprudencia_inventario ADD COLUMN url_fuente TEXT");
    console.log("Columna url_fuente agregada a jurisprudencia_inventario.");
  }
}

function resolverUrlFuente(valor: number | string | undefined): string | null {
  if (valor === undefined || valor === null || valor === "") return null;
  return typeof valor === "number" ? urlDocumentoSuin(valor) : valor;
}

async function main() {
  console.log(`Mapa de fuentes: ${archivoMapa}`);
  const mapa = JSON.parse(readFileSync(archivoMapa, "utf8")) as Record<
    string,
    number | string
  >;
  console.log(`Claves en el mapa: ${Object.keys(mapa).length}`);

  await asegurarColumnaUrlFuente();

  const filas = await db.execute(
    "SELECT n, tipo, numero, anio, url_fuente FROM jurisprudencia_inventario ORDER BY parte, id"
  );

  const pendientes: { n: number; url: string }[] = [];
  for (const fila of filas.rows) {
    const clave = claveNorma(fila.tipo, fila.numero, fila.anio);
    const urlFuente = resolverUrlFuente(mapa[clave]);
    if (!urlFuente) continue;
    if (String(fila.url_fuente ?? "") === urlFuente) continue;
    pendientes.push({ n: Number(fila.n), url: urlFuente });
  }

  console.log(
    `Filas del inventario: ${filas.rows.length}; por actualizar: ${pendientes.length}`
  );

  if (pendientes.length > 0) {
    await db.execute("DROP TABLE IF EXISTS _tmp_suin_urls");
    await db.execute("CREATE TABLE _tmp_suin_urls (n INTEGER PRIMARY KEY, url TEXT NOT NULL)");

    const tamanoLote = 400;
    for (let i = 0; i < pendientes.length; i += tamanoLote) {
      const lote = pendientes.slice(i, i + tamanoLote);
      const marcadores = lote.map(() => "(?, ?)").join(",");
      const args: (string | number)[] = [];
      for (const item of lote) args.push(item.n, item.url);
      await db.execute({
        sql: `INSERT INTO _tmp_suin_urls (n, url) VALUES ${marcadores}`,
        args,
      });
    }

    await db.execute(
      "UPDATE jurisprudencia_inventario SET url_fuente = (SELECT t.url FROM _tmp_suin_urls t WHERE t.n = jurisprudencia_inventario.n) WHERE n IN (SELECT n FROM _tmp_suin_urls)"
    );
    await db.execute("DROP TABLE _tmp_suin_urls");
  }

  const resumen = await db.execute(
    "SELECT COUNT(*) AS total, COUNT(url_fuente) AS con_url FROM jurisprudencia_inventario"
  );
  console.log(
    `Resumen: ${resumen.rows[0].con_url} de ${resumen.rows[0].total} registros con url_fuente.`
  );
}

main().catch((error) => {
  console.error("Error al vincular fuentes del inventario:", error);
  process.exit(1);
});
