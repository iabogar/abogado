// Solo lectura: busca términos del glosario (y variantes) antes de cargar un lote.
// Uso: node --env-file=.env.local scripts/revisar-terminos-glosario.mjs

import { createClient } from '@libsql/client';

const PATRONES = ['%apela%', '%conciliaci%', '%cosa juzgada%', '%cautelar%', '%sentencia%', '%fallo%'];

const db = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

const condiciones = PATRONES.map(() => 'LOWER(termino) LIKE ?').join(' OR ');
const filas = (
  await db.execute({
    sql: `SELECT id, termino, area, verificado, sinonimos FROM glosario WHERE ${condiciones} ORDER BY termino, verificado DESC`,
    args: PATRONES,
  })
).rows;

console.log(`Coincidencias: ${filas.length}`);
for (const f of filas) {
  console.log(`  ${f.id} | ${f.termino} | area=${f.area} | verificado=${f.verificado} | sinonimos=${f.sinonimos ?? ''}`);
}