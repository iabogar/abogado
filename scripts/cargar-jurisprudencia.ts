// scripts/cargar-jurisprudencia.ts
// Carga el catálogo de jurisprudencia en Turso: providencias, fuentes e inventario SUIN.
//
// Uso (desde la raíz del repositorio, en PowerShell):
//   npx tsx --env-file=.env scripts/cargar-jurisprudencia.ts
//   npx tsx --env-file=.env scripts/cargar-jurisprudencia.ts registros
//
// La carpeta por defecto es data/jurisprudencia. Puedes pasar otra como argumento.
// Lee providencias.json, fuentes.json (si existe) y todos los archivos que se llamen
// inventario-suin-parte-N.json (con su nombre original, sin prefijos).
//
// Es idempotente: providencias y fuentes se reemplazan, y cada parte del inventario
// se borra y se vuelve a cargar.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { createClient } from "@libsql/client";
import { claveNorma, normalizarTexto, urlDocumentoSuin } from "../src/lib/jurisprudencia/texto";

type Valor = string | number | null;
type Sentencia = { sql: string; args: Valor[] };
type Registro = Record<string, unknown>;

const url = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;
if (!url) {
  console.error("Falta TURSO_DATABASE_URL. Revisa tu archivo .env (o cambia el nombre de la variable aquí).");
  process.exit(1);
}
const db = createClient({ url, authToken });

const carpeta = resolve(process.argv[2] ?? "data/jurisprudencia");

const PROVIDENCIA_COLS = [
  "id", "orden", "numero", "numero_oficial", "referencia", "expediente", "relatoria_id",
  "tipo", "tipo_titulo", "codigo_tipo", "anio", "fecha", "fecha_publicacion", "actuacion",
  "sala", "ponente", "decision", "derechos", "derechos_invocados", "instancias",
  "identificadores_relacionados", "fecha_actualizacion", "url_oficial", "fuente",
];
const FUENTE_COLS = ["id", "n", "nombre", "descripcion", "categoria", "url"];
const INVENTARIO_COLS = ["tipo", "numero", "anio", "sector", "subtipo", "vigencia", "entidad", "materia", "articulos", "url_fuente"];

const ESQUEMA = [
  `CREATE TABLE IF NOT EXISTS jurisprudencia_providencias (
    id TEXT PRIMARY KEY,
    orden INTEGER,
    numero TEXT,
    numero_oficial TEXT,
    referencia TEXT,
    expediente TEXT,
    relatoria_id TEXT,
    tipo TEXT,
    tipo_titulo TEXT,
    codigo_tipo TEXT,
    anio TEXT,
    fecha TEXT,
    fecha_publicacion TEXT,
    actuacion TEXT,
    sala TEXT,
    ponente TEXT,
    decision TEXT,
    derechos TEXT,
    derechos_invocados TEXT,
    instancias TEXT,
    identificadores_relacionados TEXT,
    fecha_actualizacion TEXT,
    url_oficial TEXT,
    fuente TEXT,
    texto_busqueda TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS jurisprudencia_fuentes (
    id TEXT PRIMARY KEY,
    n INTEGER,
    nombre TEXT,
    descripcion TEXT,
    categoria TEXT,
    url TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS jurisprudencia_inventario (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    parte INTEGER NOT NULL,
    n INTEGER,
    tipo TEXT,
    numero TEXT,
    anio TEXT,
    sector TEXT,
    subtipo TEXT,
    vigencia TEXT,
    entidad TEXT,
    materia TEXT,
    articulos TEXT,
    texto_busqueda TEXT,
    url_fuente TEXT
  )`,
  "CREATE INDEX IF NOT EXISTS idx_jur_inv_tipo ON jurisprudencia_inventario (tipo)",
  "CREATE INDEX IF NOT EXISTS idx_jur_inv_vigencia ON jurisprudencia_inventario (vigencia)",
  "CREATE INDEX IF NOT EXISTS idx_jur_inv_sector ON jurisprudencia_inventario (sector)",
  "CREATE INDEX IF NOT EXISTS idx_jur_inv_parte ON jurisprudencia_inventario (parte)",
];

// Los campos vacíos vienen como "" o como el texto "NULL": se guardan como NULL real.
function txt(valor: unknown): string | null {
  if (valor === null || valor === undefined) return null;
  const s = String(valor);
  return s === "" || s === "NULL" ? null : s;
}

function num(valor: unknown): number | null {
  const s = txt(valor);
  if (s === null) return null;
  const n = Number(s);
  return Number.isNaN(n) ? null : n;
}

function leerJson<T>(nombre: string): T {
  return JSON.parse(readFileSync(join(carpeta, nombre), "utf8")) as T;
}

// Mapa opcional con la clave de cada norma y su id (o URL) de documento en SUIN-Juriscol.
function leerMapaFuentes(): Record<string, number | string> {
  const archivo = join(carpeta, "suin-fuentes.json");
  if (!existsSync(archivo)) return {};
  return JSON.parse(readFileSync(archivo, "utf8")) as Record<string, number | string>;
}

function resolverUrlFuente(valor: number | string | undefined): string | null {
  if (valor === undefined || valor === null || valor === "") return null;
  return typeof valor === "number" ? urlDocumentoSuin(valor) : valor;
}

async function asegurarColumnaUrlFuente() {
  const info = await db.execute("PRAGMA table_info(jurisprudencia_inventario)");
  const existe = info.rows.some((fila) => String(fila.name) === "url_fuente");
  if (!existe) {
    await db.execute("ALTER TABLE jurisprudencia_inventario ADD COLUMN url_fuente TEXT");
    console.log("Columna url_fuente agregada a jurisprudencia_inventario.");
  }
}

async function ejecutarEnLotes(sentencias: Sentencia[], tamano = 500) {
  for (let i = 0; i < sentencias.length; i += tamano) {
    await db.batch(sentencias.slice(i, i + tamano), "write");
  }
}

async function cargarProvidencias() {
  const registros = leerJson<Registro[]>("providencias.json");
  const cols = [...PROVIDENCIA_COLS, "texto_busqueda"];
  const sql = `INSERT OR REPLACE INTO jurisprudencia_providencias (${cols.join(",")}) VALUES (${cols.map(() => "?").join(",")})`;

  const sentencias: Sentencia[] = registros.map((r) => {
    const args: Valor[] = PROVIDENCIA_COLS.map((c) => (c === "orden" ? num(r[c]) : txt(r[c])));
    args.push(normalizarTexto(PROVIDENCIA_COLS.map((c) => r[c] ?? "").join(" ")));
    return { sql, args };
  });

  await ejecutarEnLotes(sentencias);
  console.log(`Providencias cargadas: ${registros.length}`);
}

async function cargarFuentes() {
  if (!existsSync(join(carpeta, "fuentes.json"))) {
    console.log("fuentes.json no está en la carpeta: se omite.");
    return;
  }
  const registros = leerJson<Registro[]>("fuentes.json");
  const sql = `INSERT OR REPLACE INTO jurisprudencia_fuentes (${FUENTE_COLS.join(",")}) VALUES (${FUENTE_COLS.map(() => "?").join(",")})`;

  const sentencias: Sentencia[] = registros.map((r) => ({
    sql,
    args: FUENTE_COLS.map((c) => (c === "n" ? num(r[c]) : txt(r[c]))),
  }));

  await ejecutarEnLotes(sentencias);
  console.log(`Fuentes cargadas: ${registros.length}`);
}

async function cargarParteInventario(
  archivo: string,
  parte: number,
  mapaFuentes: Record<string, number | string>
) {
  const datos = leerJson<{ columnas: string[]; registros: unknown[][] }>(archivo);
  const sql = `INSERT INTO jurisprudencia_inventario (parte,n,${INVENTARIO_COLS.join(",")},texto_busqueda) VALUES (${Array(INVENTARIO_COLS.length + 3).fill("?").join(",")})`;

  // Borra la parte anterior para que volver a cargar no duplique filas.
  await db.execute({ sql: "DELETE FROM jurisprudencia_inventario WHERE parte = ?", args: [parte] });

  const sentencias: Sentencia[] = datos.registros.map((fila) => {
    const obj: Record<string, unknown> = Object.fromEntries(datos.columnas.map((c, i) => [c, fila[i]]));
    const clave = claveNorma(obj.tipo, obj.numero, obj.anio);
    const urlFuente = resolverUrlFuente(mapaFuentes[clave]);
    const valores: Valor[] = INVENTARIO_COLS.map((c) =>
      c === "url_fuente" ? urlFuente : txt(obj[c])
    );
    const args: Valor[] = [parte, num(obj.n), ...valores];
    args.push(normalizarTexto(fila.map((v) => txt(v) ?? "").join(" ")));
    return { sql, args };
  });

  await ejecutarEnLotes(sentencias);
  console.log(`Inventario parte ${parte} (${archivo}): ${datos.registros.length} registros`);
}

async function cargarInventario(mapaFuentes: Record<string, number | string>) {
  const archivos = readdirSync(carpeta)
    .map((nombre) => ({ nombre, match: /^inventario-suin-parte-(\d+)\.json$/.exec(nombre) }))
    .filter((x) => x.match)
    .map((x) => ({ nombre: x.nombre, parte: Number(x.match![1]) }))
    .sort((a, b) => a.parte - b.parte);

  if (archivos.length === 0) {
    console.log("No encontré archivos inventario-suin-parte-N.json en la carpeta.");
    return;
  }
  for (const { nombre, parte } of archivos) {
    await cargarParteInventario(nombre, parte, mapaFuentes);
  }
}

async function resumen() {
  const p = await db.execute("SELECT COUNT(*) AS n FROM jurisprudencia_providencias");
  const f = await db.execute("SELECT COUNT(*) AS n FROM jurisprudencia_fuentes");
  const i = await db.execute("SELECT parte, COUNT(*) AS n FROM jurisprudencia_inventario GROUP BY parte ORDER BY parte");
  console.log("\nResumen en Turso:");
  console.log(`  providencias: ${p.rows[0].n}`);
  console.log(`  fuentes: ${f.rows[0].n}`);
  for (const fila of i.rows) console.log(`  inventario parte ${fila.parte}: ${fila.n}`);
}

async function main() {
  console.log(`Carpeta: ${carpeta}`);
  for (const sql of ESQUEMA) await db.execute(sql);
  await asegurarColumnaUrlFuente();
  await cargarProvidencias();
  await cargarFuentes();
  await cargarInventario(leerMapaFuentes());
  await resumen();
}

main().catch((error) => {
  console.error("Error al cargar jurisprudencia:", error);
  process.exit(1);
});
