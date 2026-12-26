// Solo lectura: muestra la definición de un término del glosario por id.
// Uso: node --env-file=.env.local scripts/ver-definicion-glosario.mjs glo-t2-02

import { createClient } from '@libsql/client';

const id = process.argv[2] ?? 'glo-t2-02';

const db = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

const fila = (
  await db.execute({
    sql: 'SELECT id, termino, definicion, area, sinonimos, verificado FROM glosario WHERE id = ?',
    args: [id],
  })
).rows[0];

if (!fila) {
  console.log(`No existe la fila ${id}`);
} else {
  console.log(`${fila.id} | ${fila.termino} | area=${fila.area} | verificado=${fila.verificado}`);
  console.log(`Sinónimos: ${fila.sinonimos ?? ''}`);
  console.log(`Definición: ${fila.definicion}`);
}