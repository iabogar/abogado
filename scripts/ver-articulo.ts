// =====================================================================
// Muestra cómo está guardado un artículo en Turso (solo lectura).
// Sirve para confirmar si el texto está completo.
//
// Uso (desde la carpeta del proyecto):
//   npx tsx scripts/ver-articulo.ts --alias=L789 --articulo=28
// =====================================================================
import { dbScripts, argumento } from "./lib/db";

async function main() {
  const alias = String(argumento("alias") || "").toUpperCase();
  const articulo = String(argumento("articulo") || "");
  if (!alias || !articulo) {
    console.log("Uso: npx tsx scripts/ver-articulo.ts --alias=<ALIAS> --articulo=<N>");
    process.exit(1);
  }
  const db = dbScripts();
  const r = await db.execute({
    sql: "SELECT articulo, vigencia, contenido FROM normas WHERE alias = ? AND articulo = ?",
    args: [alias, articulo],
  });
  if (r.rows.length === 0) {
    console.log(`No existe ${alias} artículo ${articulo} en la base.`);
    process.exit(0);
  }
  const fila: any = r.rows[0];
  const texto = String(fila.contenido);
  console.log(`${alias} art. ${fila.articulo} | vigencia: ${fila.vigencia} | caracteres: ${texto.length}`);
  console.log("Contiene 'PARÁGRAFO TRANSITORIO':", texto.includes("PARÁGRAFO TRANSITORIO") ? "sí" : "no");
  console.log("Final del texto guardado:");
  console.log(JSON.stringify(texto.slice(-250)));
}

main().catch((e) => {
  console.error("❌", e);
  process.exit(1);
});
