// Solo lectura: busca términos del glosario por patrón (LIKE, sin distinguir mayúsculas).
// Uso: node --env-file=.env.local scripts/buscar-glosario.mjs "%litispend%" "%pleito%" "%ejecutori%"

import { createClient } from '@libsql/client';

const patrones = process.argv.slice(2).map((p) => p.toLowerCase());
if (patrones.length === 0) {
  console.log('Indica al menos un patrón, por ejemplo "%litispend%".');
  process.exit(1);
}

const db = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

const condiciones = patrones.map(() => 'LOWER(termino) LIKE ?').join(' OR ');
const filas = (
  await db.execute({
    sql: `SELECT id, termino, area, verificado, sinonimos FROM glosario WHERE ${condiciones} ORDER BY termino, verificado DESC`,
    args: patrones,
  })
).rows;

console.log(`Coincidencias: ${filas.length}`);
for (const f of filas) {
  console.log(`  ${f.id} | ${f.termino} | area=${f.area} | verificado=${f.verificado} | sinonimos=${f.sinonimos ?? ''}`);
}