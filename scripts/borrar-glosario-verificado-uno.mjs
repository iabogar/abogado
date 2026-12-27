import { createClient } from '@libsql/client';
import fs from 'node:fs';

const id = process.argv[2];
const ejecutar = process.argv.includes('--ejecutar');
if (!id) { console.log('Uso: node ... borrar-glosario-verificado-uno.mjs <id> [--ejecutar]'); process.exit(1); }

const db = createClient({ url: process.env.TURSO_DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN });
const r = await db.execute({ sql: 'SELECT * FROM glosario WHERE id = ?', args: [id] });
if (r.rows.length !== 1) { console.log(`Se esperaba 1 fila y hay ${r.rows.length}. No se borró nada.`); process.exit(1); }
const fila = r.rows[0];
console.log(`${fila.id} | ${fila.termino} | ${fila.area} | verificado=${fila.verificado}`);

if (!ejecutar) {
  console.log('Dry-run: no se borró nada. Corre con --ejecutar si está bien.');
} else {
  fs.mkdirSync('backups', { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const ruta = `backups/glosario-uno-${id}-${stamp}.json`;
  fs.writeFileSync(ruta, JSON.stringify([fila], null, 2), 'utf8');
  console.log(`Respaldo: ${ruta}`);
  await db.execute({ sql: 'DELETE FROM glosario WHERE id = ?', args: [id] });
  const quedan = await db.execute({ sql: 'SELECT COUNT(*) AS n FROM glosario WHERE id = ?', args: [id] });
  console.log(`Borrado. Filas con ese id que quedan: ${quedan.rows[0].n}`);
}