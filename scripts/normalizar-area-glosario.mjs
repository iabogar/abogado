import { createClient } from '@libsql/client';
import { writeFileSync, mkdirSync } from 'node:fs';

const [, , id, nuevaArea, flag] = process.argv;
const ejecutar = flag === '--ejecutar';

if (!id || !nuevaArea) {
  console.error('Uso: node scripts/normalizar-area-glosario.mjs <id> <area> [--ejecutar]');
  process.exit(1);
}

const db = createClient({ url: process.env.TURSO_DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN });
const r = await db.execute({ sql: 'SELECT * FROM glosario WHERE id = ?', args: [id] });
if (r.rows.length !== 1) {
  console.error('Encontrados: ' + r.rows.length + '. Aborto.');
  process.exit(1);
}
const fila = Object.fromEntries(r.columns.map((c, i) => [c, r.rows[0][i]]));
console.log(`${fila.id} | ${fila.termino} | area=${fila.area} -> ${nuevaArea} | verificado=${fila.verificado}`);

if (!ejecutar) {
  console.log('Dry-run: no se cambió nada. Corre con --ejecutar si está bien.');
  process.exit(0);
}

mkdirSync('backups', { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const ruta = `backups/glosario-area-${id}-${stamp}.json`;
writeFileSync(ruta, JSON.stringify(fila, null, 2));
await db.execute({ sql: 'UPDATE glosario SET area = ? WHERE id = ?', args: [nuevaArea, id] });
console.log('Respaldo: ' + ruta);
console.log('Actualizado. Área ahora: ' + nuevaArea);