// =====================================================================
// Inserta en Turso una norma ya revisada en data/normas/<ALIAS>.json
// (JSON generado a partir de una fuente distinta del Senado, p. ej. Croma).
//
// Uso (desde la carpeta del proyecto, con .env.local configurado):
//   npx tsx scripts/insertar-normas-json.ts --alias=L50
//
// Usa el mismo INSERT que scripts/cargar-normas.ts (upsert por tipo, numero, anio, articulo).
// No borra nada. Los artículos quedan con verificado = 0 hasta revisión humana.
// =====================================================================
import fs from "fs";
import { dbScripts, argumento } from "./lib/db";

type Articulo = { articulo: string; titulo: string; contenido: string; notas: string; vigencia: string };
type Norma = {
  norma: string;
  alias: string;
  tipo: string;
  numero: string;
  anio: string;
  materia: string;
  fuente: string;
  articulos: Articulo[];
};

async function main() {
  const alias = String(argumento("alias") || "").toUpperCase();
  if (!alias) {
    console.log("Uso: npx tsx scripts/insertar-normas-json.ts --alias=<ALIAS>");
    process.exit(1);
  }
  const archivo = `data/normas/${alias}.json`;
  if (!fs.existsSync(archivo)) {
    console.error(`❌ No existe ${archivo}`);
    process.exit(1);
  }
  const n: Norma = JSON.parse(fs.readFileSync(archivo, "utf-8"));
  if (!n.articulos?.length) {
    console.error("❌ El JSON no tiene artículos. No se insertó nada.");
    process.exit(1);
  }
  console.log(`📘 ${n.alias} — ${n.norma}: ${n.articulos.length} artículos`);

  const db = dbScripts();
  let ok = 0;
  for (const a of n.articulos) {
    await db.execute({
      sql: `INSERT INTO normas (id, tipo, numero, anio, nombre_norma, alias, articulo, titulo, contenido, materia,
              vigencia, notas_vigencia, url_fuente, verificado)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
            ON CONFLICT (tipo, numero, anio, articulo) DO UPDATE SET
              titulo = excluded.titulo, contenido = excluded.contenido, vigencia = excluded.vigencia,
              vigencia_confirmada = CASE WHEN normas.vigencia <> excluded.vigencia THEN 0 ELSE normas.vigencia_confirmada END,
              vigencia_confirmada_por = CASE WHEN normas.vigencia <> excluded.vigencia THEN NULL ELSE normas.vigencia_confirmada_por END,
              vigencia_confirmada_at = CASE WHEN normas.vigencia <> excluded.vigencia THEN NULL ELSE normas.vigencia_confirmada_at END,
              notas_vigencia = excluded.notas_vigencia, url_fuente = excluded.url_fuente,
              nombre_norma = excluded.nombre_norma, alias = excluded.alias, updated_at = datetime('now')`,
      args: [
        `${n.alias.toLowerCase()}-art-${a.articulo.replace(/\s+/g, "-")}`,
        n.tipo,
        n.numero,
        n.anio,
        n.norma,
        n.alias,
        a.articulo,
        a.titulo,
        a.contenido,
        n.materia,
        a.vigencia,
        a.notas || "",
        n.fuente,
      ],
    });
    ok++;
  }
  console.log(`🗄️ ${ok} artículos insertados/actualizados en la base`);
}

main().catch((e) => {
  console.error("❌", e);
  process.exit(1);
});
