// Borra filas pendientes del glosario reemplazadas por el lote 18 (y glo-apelacion). Dry-run por defecto.
// Uso:
//   node --env-file=.env.local scripts/borrar-glosario-pendientes.mjs              (solo muestra)
//   node --env-file=.env.local scripts/borrar-glosario-pendientes.mjs --ejecutar   (respalda y borra)

import { createClient } from '@libsql/client';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const IDS = ['glo-apelacion', 'glo-conciliacion', 'glo-cosa-juzgada', 'glo-medida-cautelar', 'glo-sentencia'];
const ejecutar = process.argv.includes('--ejecutar');

const db = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

const marcadores = IDS.map(() => '?').join(',');
const encontradas = (
  await db.execute({
    sql: `SELECT id, termino, area, verificado FROM glosario WHERE id IN (${marcadores}) ORDER BY id`,
    args: IDS,
  })
).rows;

console.log(`Ids solicitados: ${IDS.length}. Encontrados: ${encontradas.length}`);
for (const f of encontradas) {
  console.log(`  ${f.id} | ${f.termino} | area=${f.area} | verificado=${f.verificado}`);
}

const noEncontrados = IDS.filter((id) => !encontradas.some((f) => f.id === id));
if (noEncontrados.length) {
  console.log(`No encontrados (no se borran): ${noEncontrados.join(', ')}`);
}

if (!ejecutar) {
  console.log('\nDry-run: no se borró nada. Revisa la lista y corre con --ejecutar si está bien.');
  process.exit(0);
}

if (encontradas.length === 0) {
  console.log('Nada que borrar.');
  process.exit(0);
}

const noVerificadas = encontradas.filter((f) => Number(f.verificado) === 1);
if (noVerificadas.length) {
  console.log(`Abortado: hay filas verificadas en la lista: ${noVerificadas.map((f) => f.id).join(', ')}`);
  process.exit(1);
}

const carpeta = join(process.cwd(), 'backups');
mkdirSync(carpeta, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const rutaBackup = join(carpeta, `glosario-pendientes-${stamp}.json`);
const completas = (
  await db.execute({
    sql: `SELECT * FROM glosario WHERE id IN (${marcadores})`,
    args: IDS,
  })
).rows;
writeFileSync(rutaBackup, JSON.stringify(completas, null, 2), 'utf8');
console.log(`Respaldo: ${rutaBackup}`);

await db.execute({
  sql: `DELETE FROM glosario WHERE id IN (${marcadores})`,
  args: IDS,
});

const quedan = (
  await db.execute({
    sql: `SELECT COUNT(*) AS n FROM glosario WHERE id IN (${marcadores})`,
    args: IDS,
  })
).rows[0].n;
console.log(`Borrado. Filas con esos ids que quedan: ${quedan}`);