// Cambia el área de glo-t2-02 de "procesal" a "Procesal". Dry-run por defecto.
// Uso:
//   node --env-file=.env.local scripts/normalizar-area-glo-t2-02.mjs              (solo muestra)
//   node --env-file=.env.local scripts/normalizar-area-glo-t2-02.mjs --ejecutar   (respalda y actualiza)

import { createClient } from '@libsql/client';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ID = 'glo-t2-02';
const AREA_NUEVA = 'Procesal';
const ejecutar = process.argv.includes('--ejecutar');

const db = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

const fila = (
  await db.execute({
    sql: 'SELECT * FROM glosario WHERE id = ?',
    args: [ID],
  })
).rows[0];

if (!fila) {
  console.log(`No existe la fila ${ID}. Nada que hacer.`);
  process.exit(0);
}

console.log(`${fila.id} | ${fila.termino} | area actual=${fila.area} | verificado=${fila.verificado}`);
console.log(`Área nueva: ${AREA_NUEVA}`);

if (fila.area === AREA_NUEVA) {
  console.log('Ya tiene el área correcta. Nada que hacer.');
  process.exit(0);
}

if (!ejecutar) {
  console.log('\nDry-run: no se actualizó nada. Corre con --ejecutar si está bien.');
  process.exit(0);
}

const carpeta = join(process.cwd(), 'backups');
mkdirSync(carpeta, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const rutaBackup = join(carpeta, `glosario-${ID}-${stamp}.json`);
writeFileSync(rutaBackup, JSON.stringify([fila], null, 2), 'utf8');
console.log(`Respaldo: ${rutaBackup}`);

await db.execute({
  sql: 'UPDATE glosario SET area = ? WHERE id = ?',
  args: [AREA_NUEVA, ID],
});

const actual = (
  await db.execute({
    sql: 'SELECT area FROM glosario WHERE id = ?',
    args: [ID],
  })
).rows[0];
console.log(`Actualizado. Área ahora: ${actual.area}`);