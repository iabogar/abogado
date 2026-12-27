import { createClient } from '@libsql/client';

const db = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

const r = await db.execute(
  "SELECT id, termino, area, sinonimos FROM glosario WHERE verificado = 0 ORDER BY area, termino"
);

console.log(`Pendientes totales: ${r.rows.length}`);
let areaActual = null;
for (const row of r.rows) {
  if (row.area !== areaActual) {
    areaActual = row.area;
    console.log(`\n[${areaActual}]`);
  }
  console.log(`  ${row.id} | ${row.termino} | sinonimos=${row.sinonimos ?? ''}`);
}