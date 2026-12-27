import { createClient } from '@libsql/client';
import fs from 'node:fs';

const MAPA = {
  administrativo: 'Administrativo',
  civil: 'Civil',
  comercial: 'Comercial',
  constitucional: 'Constitucional',
  familia: 'Familia',
  laboral: 'Laboral',
  penal: 'Penal',
  procesal: 'Procesal',
  procedimental: 'Procesal',
  mercantil: 'Comercial',
};
const ejecutar = process.argv.includes('--ejecutar');
const db = createClient({ url: process.env.TURSO_DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN });

const claves = Object.keys(MAPA);
const ph = claves.map(() => '?').join(', ');
const r = await db.execute({ sql: `SELECT id, termino, area FROM glosario WHERE area IN (${ph}) ORDER BY area, termino`, args: claves });
console.log(`Filas con área en minúscula: ${r.rows.length}`);
for (const row of r.rows) {
  console.log(`  ${row.id} | ${row.termino} | ${row.area} -> ${MAPA[row.area]}`);
}

if (!ejecutar) {
  console.log('\nDry-run: no se cambió nada. Revisa la lista y corre con --ejecutar si está bien.');
} else {
  fs.mkdirSync('backups', { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const ruta = `backups/glosario-areas-${stamp}.json`;
  fs.writeFileSync(ruta, JSON.stringify(r.rows, null, 2), 'utf8');
  console.log(`Respaldo: ${ruta}`);
  for (const row of r.rows) {
    await db.execute({ sql: 'UPDATE glosario SET area = ? WHERE id = ?', args: [MAPA[row.area], row.id] });
  }
  const quedan = await db.execute({ sql: `SELECT COUNT(*) AS n FROM glosario WHERE area IN (${ph})`, args: claves });
  console.log(`Cambiadas: ${r.rows.length}. Filas con área en minúscula que quedan: ${quedan.rows[0].n}`);
}