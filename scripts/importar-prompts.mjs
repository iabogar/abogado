#!/usr/bin/env node
/**
 * Importa a Turso todos los prompts publicados en
 * https://promptsramasdelderecho.netlify.app/ para que queden disponibles
 * (activos) en Dashboard → Prompts.
 *
 * - Es idempotente: usa el título y la categoría para no duplicar prompts.
 * - No borra ni modifica los prompts de "Calculadoras" que ya existan
 *   insertados a mano (los del sitio que coinciden se omiten).
 * - Genera para cada prompt los campos del formulario (los primeros 4
 *   obligatorios, igual que el sitio) y la plantilla con marcadores {{c1}},
 *   {{c2}}... que la app reemplaza con lo que escribe el abogado.
 *
 * Uso:
 *   npm run prompts:importar               # importa/actualiza en Turso (.env.local)
 *   npm run prompts:importar -- --dry-run  # solo muestra el resumen, sin escribir
 *   npm run prompts:importar -- --archivo C:\ruta\site.html  # usa una copia local
 */
import crypto from "node:crypto";
import fs from "node:fs";
import vm from "node:vm";
import dotenv from "dotenv";
import { createClient } from "@libsql/client";

dotenv.config({ path: ".env.local", quiet: true });

const FUENTE = process.env.PROMPTS_URL || "https://promptsramasdelderecho.netlify.app/";
const DASH_IDS = [
  "documento_medida",
  "contratos",
  "demandas",
  "laboral",
  "penal",
  "policia",
  "familia",
  "tutela",
  "disciplinario",
  "estado",
  "empresas",
  "analizar",
  "calculadoras",
  "despacho",
  "otras",
];

const argv = process.argv.slice(2);
const DRY_RUN = argv.includes("--dry-run");
const archivoIdx = argv.indexOf("--archivo");
const ARCHIVO_LOCAL = archivoIdx >= 0 ? argv[archivoIdx + 1] : null;

const norm = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const claveTitulo = (s) => norm(s).replace(/\s+/g, " ").trim();
const claveSinParentesis = (s) => claveTitulo(s).replace(/\([^)]*\)/g, "").replace(/\s+/g, " ").trim();

function slugify(s) {
  return norm(s)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
}

function recortar(s, max) {
  const texto = String(s || "").replace(/\s+/g, " ").trim();
  if (texto.length <= max) return texto;
  const corte = texto.slice(0, max);
  const ultimoEspacio = corte.lastIndexOf(" ");
  return (ultimoEspacio > max * 0.6 ? corte.slice(0, ultimoEspacio) : corte).replace(/[.,;:\s]+$/g, "") + "…";
}

function mensajeError(msg) {
  console.error(`\n✖ ${msg}`);
  process.exit(1);
}

async function obtenerHtml() {
  if (ARCHIVO_LOCAL) {
    return fs.readFileSync(ARCHIVO_LOCAL, "utf8");
  }
  console.log(`▶ Descargando prompts de ${FUENTE} …`);
  const res = await fetch(FUENTE);
  if (!res.ok) mensajeError(`No se pudo descargar la página (HTTP ${res.status}).`);
  return res.text();
}

function extraerDatos(html) {
  let script = null;
  for (const m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)) {
    if (m[1].includes("const PROMPTS") && m[1].includes("const ALL_PROMPTS")) {
      script = m[1];
      break;
    }
  }
  if (!script) mensajeError("La página no contiene el bloque de prompts esperado.");

  // Todo lo que modifica ALL_PROMPTS (títulos, módulos por rama y por tipo)
  // está antes de la lógica de la interfaz (const norm = …).
  const corte = script.indexOf("const norm=s=>");
  if (corte < 0) mensajeError("No se encontró el final de la sección de datos en la página.");
  const codigo = script.slice(0, corte);

  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(
    `${codigo}\n;globalThis.__datos = { ALL_PROMPTS, GROUPS, buildFullPrompt, reqCount };`,
    sandbox,
    { timeout: 60000 }
  );
  const datos = sandbox.__datos;
  if (!Array.isArray(datos.ALL_PROMPTS) || !Array.isArray(datos.GROUPS)) {
    mensajeError("No se pudieron leer los prompts de la página.");
  }
  return datos;
}

function construirRegistros({ ALL_PROMPTS, GROUPS, buildFullPrompt, reqCount }) {
  if (GROUPS.length !== DASH_IDS.length) {
    mensajeError(
      `La página trae ${GROUPS.length} áreas y la app espera ${DASH_IDS.length}. Ajusta DASH_IDS en scripts/importar-prompts.mjs.`
    );
  }
  const catGroup = {};
  GROUPS.forEach((g, i) => g[2].forEach((c) => (catGroup[c] = i)));

  const groupIdx = GROUPS.map(() => []);
  ALL_PROMPTS.forEach((p, i) => {
    const g = catGroup[p.cat];
    if (g === undefined) mensajeError(`El prompt "${p.t}" tiene un área desconocida: ${p.cat}`);
    groupIdx[g].push(i);
  });
  // Igual que el sitio: "Cuéntame tu caso…" primero en Documento a la medida.
  groupIdx[0].sort(
    (x, y) =>
      (ALL_PROMPTS[y].t.startsWith("Cuéntame") ? 1 : 0) -
      (ALL_PROMPTS[x].t.startsWith("Cuéntame") ? 1 : 0)
  );

  const registros = [];
  const errores = [];
  DASH_IDS.forEach((categoria, gi) => {
    groupIdx[gi].forEach((idx, pos) => {
      const p = ALL_PROMPTS[idx];
      if (!Array.isArray(p.ctx) || p.ctx.length === 0) {
        errores.push(`"${p.t}" no tiene campos (ctx).`);
        return;
      }
      const totalObligatorios = reqCount(p);
      const campos = p.ctx.map((label, k) => {
        const obligatorio = k < totalObligatorios;
        const texto = String(label).trim();
        return {
          key: `c${k + 1}`,
          label: obligatorio || /\(opcional\)\s*$/i.test(texto) ? texto : `${texto} (opcional)`,
          placeholder: "Escribe aquí",
          obligatorio,
        };
      });
      const tokens = p.ctx.map((_, k) => `@@CAMPO_${k + 1}@@`);
      const promptBase = buildFullPrompt(p, tokens).replace(
        /@@CAMPO_(\d+)@@/g,
        (_, n) => `{{c${n}}}`
      );
      for (const c of campos) {
        if (!promptBase.includes(`{{${c.key}}}`)) {
          errores.push(`"${p.t}" no incluye el marcador {{${c.key}}}.`);
        }
      }
      const hash = crypto.createHash("sha1").update(claveTitulo(p.t)).digest("hex").slice(0, 6);
      registros.push({
        siteIndex: idx,
        idSugerido: `p-${slugify(p.t) || "prompt"}-${hash}`,
        categoria,
        titulo: String(p.t).trim(),
        descripcion: recortar(p.marco, 180),
        campos: JSON.stringify(campos),
        prompt_base: promptBase,
        advertencia: String(p.adv || "").trim(),
        area: String(p.cat || "").trim(),
        orden: pos + 1,
      });
    });
  });
  if (errores.length) {
    mensajeError(`Hay ${errores.length} prompt(s) con problemas:\n- ${errores.slice(0, 10).join("\n- ")}`);
  }
  return registros;
}

async function main() {
  const html = await obtenerHtml();
  const datos = extraerDatos(html);
  const registros = construirRegistros(datos);
  console.log(
    `▶ Página: ${datos.ALL_PROMPTS.length} prompts en ${datos.GROUPS.length} áreas. ` +
      `Plantillas generadas: ${registros.length}.`
  );

  const url = process.env.TURSO_DATABASE_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN;
  if (!url || !authToken) {
    mensajeError("Faltan TURSO_DATABASE_URL o TURSO_AUTH_TOKEN (revisa .env.local).");
  }
  const db = createClient({ url, authToken });

  const existentesRes = await db.execute("SELECT id, categoria, titulo, activo FROM prompts");
  const existentesPorId = new Map();
  const existentesPorTitulo = new Map();
  const calcExistentes = [];
  for (const row of existentesRes.rows) {
    const r = { id: String(row.id), categoria: String(row.categoria), titulo: String(row.titulo), activo: Number(row.activo) };
    existentesPorId.set(r.id, r);
    existentesPorTitulo.set(`${r.categoria}|${claveTitulo(r.titulo)}`, r);
    if (r.categoria === "calculadoras") {
      calcExistentes.push({ ...r, claveSimple: claveSinParentesis(r.titulo) });
    }
  }

  const aGuardar = [];
  const omitidos = [];
  const porCategoria = {};
  for (const r of registros) {
    porCategoria[r.categoria] = (porCategoria[r.categoria] || 0) + 1;
    const clave = `${r.categoria}|${claveTitulo(r.titulo)}`;
    let match = existentesPorTitulo.get(clave);
    if (!match && r.categoria === "calculadoras") {
      // Los 24 prompts de Calculadoras ya cargados a mano se conservan tal cual.
      const claveSimple = claveSinParentesis(r.titulo);
      match = calcExistentes.find((c) => c.claveSimple === claveSimple);
    }
    if (match && r.categoria === "calculadoras") {
      omitidos.push(r);
      continue;
    }
    let id = match ? match.id : r.idSugerido;
    const enConflicto = existentesPorId.get(id);
    if (enConflicto && claveTitulo(enConflicto.titulo) !== claveTitulo(r.titulo)) {
      id = `${r.idSugerido}-${r.siteIndex}`;
    }
    aGuardar.push({ ...r, id, esActualizacion: Boolean(match) });
  }

  console.log("\nResumen por área:");
  for (const [cat, n] of Object.entries(porCategoria)) {
    console.log(`  ${cat.padEnd(18)} ${String(n).padStart(4)}`);
  }
  console.log(
    `\n  A guardar: ${aGuardar.length} (nuevos: ${aGuardar.filter((x) => !x.esActualizacion).length}, ` +
      `actualizados: ${aGuardar.filter((x) => x.esActualizacion).length})`
  );
  console.log(`  Omitidos (Calculadoras ya existentes): ${omitidos.length}`);
  if (omitidos.length) console.log(`    · ${omitidos.map((x) => x.titulo).join("\n    · ")}`);

  if (DRY_RUN) {
    console.log("\n(--dry-run) No se escribió nada en la base de datos.");
    return;
  }

  const sql = `INSERT INTO prompts (id, categoria, titulo, descripcion, campos, prompt_base, advertencia, area, orden, activo, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, datetime('now'))
    ON CONFLICT(id) DO UPDATE SET
      categoria = excluded.categoria,
      titulo = excluded.titulo,
      descripcion = excluded.descripcion,
      campos = excluded.campos,
      prompt_base = excluded.prompt_base,
      advertencia = excluded.advertencia,
      area = excluded.area,
      orden = excluded.orden,
      activo = 1`;

  const TAMANO_LOTE = 25;
  console.log("\n▶ Guardando en Turso …");
  for (let i = 0; i < aGuardar.length; i += TAMANO_LOTE) {
    const lote = aGuardar.slice(i, i + TAMANO_LOTE).map((r) => ({
      sql,
      args: [r.id, r.categoria, r.titulo, r.descripcion, r.campos, r.prompt_base, r.advertencia, r.area, r.orden],
    }));
    await db.batch(lote, "write");
    const hechos = Math.min(i + TAMANO_LOTE, aGuardar.length);
    if (hechos % 250 === 0 || hechos === aGuardar.length) {
      console.log(`  ${hechos}/${aGuardar.length} …`);
    }
  }

  const finales = await db.execute(
    "SELECT categoria, COUNT(*) AS n FROM prompts WHERE activo = 1 GROUP BY categoria ORDER BY categoria"
  );
  let total = 0;
  console.log("\n✔ Prompts activos en la base de datos:");
  for (const row of finales.rows) {
    total += Number(row.n);
    console.log(`  ${String(row.categoria).padEnd(18)} ${String(row.n).padStart(4)}`);
  }
  console.log(`  ${"TOTAL".padEnd(18)} ${String(total).padStart(4)}`);
}

main().catch((err) => {
  console.error("\n✖ Error:", err?.message || err);
  process.exit(1);
});
