import { createClient } from '@libsql/client';

const db = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

const area = process.argv[2] ?? 'Administrativo';
const r = await db.execute({
  sql: 'SELECT id, termino, area, sinonimos FROM glosario WHERE verificado = 0 AND LOWER(area) = LOWER(?) ORDER BY termino',
  args: [area],
});

console.log(`Pendientes en ${area}: ${r.rows.length}`);
for (const row of r.rows) {
  console.log(`  ${row.id} | ${row.termino} | area=${row.area} | sinonimos=${row.sinonimos ?? ''}`);
}