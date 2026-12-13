// =====================================================================
// Cambia la etiqueta de vigencia de UN artículo ya cargado en Turso.
// Solo toca la columna vigencia (y updated_at). No cambia el texto.
//
// Uso (desde la carpeta del proyecto):
//   npx tsx scripts/cambiar-vigencia.ts --alias=L50 --articulo=6 --vigencia=modificado
// =====================================================================
import { dbScripts, argumento } from "./lib/db";

const VALORES = ["vigente", "modificado", "derogado", "inexequible", "desconocida"];

async function main() {
  const alias = String(argumento("alias") || "").toUpperCase();
  const articulo = String(argumento("articulo") || "");
  const vigencia = String(argumento("vigencia") || "");
  if (!alias || !articulo || !VALORES.includes(vigencia)) {
    console.log("Uso: npx tsx scripts/cambiar-vigencia.ts --alias=<ALIAS> --articulo=<N> --vigencia=<" + VALORES.join("|") + ">");
    process.exit(1);
  }
  const db = dbScripts();
  const antes = await db.execute({
    sql: "SELECT articulo, vigencia FROM normas WHERE alias = ? AND articulo = ?",
    args: [alias, articulo],
  });
  if (antes.rows.length === 0) {
    console.error(`❌ No existe ${alias} artículo ${articulo} en la base. No cambié nada.`);
    process.exit(1);
  }
  console.log("Antes:", antes.rows[0]);
  await db.execute({
    sql: "UPDATE normas SET vigencia = ?, updated_at = datetime('now') WHERE alias = ? AND articulo = ?",
    args: [vigencia, alias, articulo],
  });
  const despues = await db.execute({
    sql: "SELECT articulo, vigencia FROM normas WHERE alias = ? AND articulo = ?",
    args: [alias, articulo],
  });
  console.log("Después:", despues.rows[0]);
}

main().catch((e) => {
  console.error("❌", e);
  process.exit(1);
});
