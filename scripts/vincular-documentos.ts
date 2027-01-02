
// scripts/vincular-documentos.ts
// Asigna el identificador del documento de texto completo (legalize-co) a cada
// registro del inventario SUIN-Juriscol en Turso.
//
// Uso (desde la raíz del repositorio):
//   Simulación (no guarda nada):  $env:SIMULAR="1"; npx tsx --env-file=.env.local scripts/vincular-documentos.ts
//   Ejecución real:               npx tsx --env-file=.env.local scripts/vincular-documentos.ts
//
// Todos los cambios van en una sola transacción: si algo falla, no queda nada a medias.

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@libsql/client";
import { claveNorma } from "../src/lib/jurisprudencia/texto";

const url = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;
if (!url) {
  console.error("Falta TURSO_DATABASE_URL.");
  process.exit(1);
}
const db = createClient({ url, authToken });

const carpeta = resolve("data/jurisprudencia");

function leerDocumentosDisponibles(): Set<string> {
  const archivo = resolve(carpeta, "suin-fuentes.json");
  if (!existsSync(archivo)) {
    throw new Error(`No existe el mapa de documentos: ${archivo}`);
  }
  const mapa = JSON.parse(readFileSync(archivo, "utf8")) as Record<string, unknown>;
  return new Set(Object.keys(mapa));
}

function leerExcepciones(): Record<string, string> {
  const archivo = resolve(carpeta, "normas-excepciones.json");
  if (!existsSync(archivo)) return {};
  return JSON.parse(readFileSync(archivo, "utf8")) as Record<string, string>;
}

function resolverDocumento(
  fila: { tipo: unknown; numero: unknown; anio: unknown },
  disponibles: Set<string>,
  excepciones: Record<string, string>
): string | null {
  const clave = claveNorma(fila.tipo, fila.numero, fila.anio);
  if (disponibles.has(clave)) return clave;
  const excepcion = excepciones[clave];
  if (excepcion && disponibles.has(excepcion)) return excepcion;
  return null;
}

async function main() {
  const disponibles = leerDocumentosDisponibles();
  const excepciones = leerExcepciones();
  console.log(
    `Documentos disponibles: ${disponibles.size}; excepciones verificadas: ${Object.keys(excepciones).length}`
  );

  const simular = process.env.SIMULAR === "1";
  const tx = await db.transaction("write");

  try {
    const info = await tx.execute("PRAGMA table_info(jurisprudencia_inventario)");
    const nombres = new Set(info.rows.map((fila) => String(fila.name)));
    const teniaUrlFuente = nombres.has("url_fuente");

    if (!nombres.has("documento_id")) {
      await tx.execute("ALTER TABLE jurisprudencia_inventario ADD COLUMN documento_id TEXT");
      console.log("Columna documento_id agregada a jurisprudencia_inventario.");
    }

    const filas = await tx.execute(
      "SELECT n, tipo, numero, anio, documento_id FROM jurisprudencia_inventario ORDER BY parte, id"
    );

    const pendientes: { n: number; documentoId: string | null }[] = [];
    let conDocumento = 0;
    for (const fila of filas.rows) {
      const deseado = resolverDocumento(fila, disponibles, excepciones);
      if (deseado) conDocumento += 1;
      const actual = fila.documento_id === null || fila.documento_id === undefined ? null : String(fila.documento_id);
      if (actual === deseado) continue;
      pendientes.push({ n: Number(fila.n), documentoId: deseado });
    }

    console.log(
      `Filas del inventario: ${filas.rows.length}; con texto verificado: ${conDocumento}; por actualizar: ${pendientes.length}`
    );

    if (pendientes.length > 0) {
      await tx.execute("DROP TABLE IF EXISTS _tmp_documentos");
      await tx.execute("CREATE TABLE _tmp_documentos (n INTEGER PRIMARY KEY, documento_id TEXT)");

      const tamanoLote = 400;
      for (let i = 0; i < pendientes.length; i += tamanoLote) {
        const lote = pendientes.slice(i, i + tamanoLote);
        const marcadores = lote.map(() => "(?, ?)").join(",");
        const args: (string | number | null)[] = [];
        for (const item of lote) args.push(item.n, item.documentoId);
        await tx.execute({
          sql: `INSERT INTO _tmp_documentos (n, documento_id) VALUES ${marcadores}`,
          args,
        });
      }

      await tx.execute(
        "UPDATE jurisprudencia_inventario SET documento_id = (SELECT t.documento_id FROM _tmp_documentos t WHERE t.n = jurisprudencia_inventario.n) WHERE n IN (SELECT n FROM _tmp_documentos)"
      );
      await tx.execute("DROP TABLE _tmp_documentos");
    }

    if (teniaUrlFuente) {
      const res = await tx.execute(
        "UPDATE jurisprudencia_inventario SET url_fuente = NULL WHERE url_fuente IS NOT NULL"
      );
      console.log(`Referencias url_fuente retiradas: ${res.rowsAffected}.`);
    }

    const resumen = await tx.execute(
      "SELECT COUNT(*) AS total, COUNT(documento_id) AS con_documento FROM jurisprudencia_inventario"
    );
    console.log(
      `Resumen: ${resumen.rows[0].con_documento} de ${resumen.rows[0].total} registros con documento_id.`
    );

    if (simular) {
      await tx.rollback();
      console.log("Simulación: no se guardó ningún cambio.");
    } else {
      await tx.commit();
      console.log("Cambios guardados en Turso.");
    }
  } catch (error) {
    await tx.rollback().catch(() => {});
    throw error;
  }
}

main().catch((error) => {
  console.error("Error al vincular documentos del inventario:", error);
  process.exit(1);
});
