import { createClient } from '@libsql/client';

const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const consulta = process.argv.slice(2).join(' ');
const terminos = norm(consulta).replace(/[^a-z0-9ñ\s]/g, ' ').split(/\s+/).filter((t) => t.length >= 3);
const consultaNorm = terminos.join(' ');

const db = createClient({ url: process.env.TURSO_DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN });
const r = await db.execute('SELECT termino, definicion, area, sinonimos FROM glosario WHERE verificado = 1');

const puntuados = r.rows
  .map((row) => {
    const term = norm(row.termino);
    const sin = norm(row.sinonimos);
    const aT = terminos.filter((t) => term.includes(t)).length;
    const aS = terminos.filter((t) => sin.includes(t)).length;
    const score = (term === consultaNorm ? 100 : 0) + aT * 2 + aS;
    return { score, termino: row.termino, area: row.area };
  })
  .filter((p) => p.score > 0)
  .sort((a, b) => b.score - a.score)
  .slice(0, 5);

console.log(`Consulta: ${consulta} -> términos: ${terminos.join(', ')}`);
console.log(puntuados.length ? puntuados.map((p) => `  ${p.score} | ${p.termino} | ${p.area}`).join('\n') : '  Sin resultados');