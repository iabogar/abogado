// Reporte del estado de la base legal: cuántos artículos y sentencias hay,
// cuántos están revisados por una persona y qué falta.
//   npm run estado:base
import { dbScripts } from "./lib/db";

async function main() {
  const db = dbScripts();
  const normas = await db.execute(
    `SELECT alias, nombre_norma, COUNT(*) total, SUM(verificado) revisados,
            SUM(vigencia = 'derogado') derogados, SUM(vigencia = 'modificado') modificados,
            SUM(vigencia = 'desconocida') sin_vigencia
     FROM normas GROUP BY alias ORDER BY alias`
  );
  console.log("\n📚 NORMAS");
  console.table(normas.rows);
  const sent = await db.execute(`SELECT corte, COUNT(*) total, SUM(verificado) revisadas FROM sentencias GROUP BY corte`);
  console.log("\n⚖️ SENTENCIAS");
  console.table(sent.rows);
  const ia = await db.execute(
    `SELECT tipo, COUNT(*) consultas, SUM(citas_total) citas, SUM(citas_no_verificadas) no_verificadas,
            SUM(tokens_entrada) tokens_in, SUM(tokens_salida) tokens_out, SUM(tokens_cache_lectura) cache
     FROM consultas_ia WHERE created_at >= datetime('now', '-30 days') GROUP BY tipo`
  );
  console.log("\n🤖 USO DE IA (últimos 30 días)");
  console.table(ia.rows);
}

main();
