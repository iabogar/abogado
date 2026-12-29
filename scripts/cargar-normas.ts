// =====================================================================
// Carga de normas con TEXTO LITERAL desde la Secretaría del Senado.
//
// Uso (desde la carpeta del proyecto, con .env.local configurado):
//   npm run cargar:normas -- --norma=CST              → descarga y guarda data/normas/CST.json (NO toca la base)
//   npm run cargar:normas -- --norma=CST --insertar   → además inserta/actualiza en Turso
//   npm run cargar:normas -- --todas --insertar       → todas las normas del catálogo
//   agrega --texto para guardar el texto de cada página en data/normas/_texto (diagnóstico)
//
// Revisa el JSON generado antes de insertar: cuenta de artículos, títulos y
// notas de vigencia. Si algo se ve raro, NO insertes y ajusta el parser.
// =====================================================================
import fs from "fs";
import path from "path";
import { CATALOGO_NORMAS, NormaCatalogo } from "../src/lib/catalogo-normas";
import { descargar, htmlATexto, enlaces } from "./lib/html";
import { parsearArticulos, ArticuloParseado } from "./lib/parser-senado";
import { dbScripts, argumento, pausa } from "./lib/db";

const PAUSA_MS = 1500; // respeto al servidor oficial

/** Nombre de la página n-ésima: codigo_sustantivo_trabajo_pr001.html */
function urlParte(n: NormaCatalogo, k: number) {
  return n.url.replace(/\.html$/i, `_pr${String(k).padStart(3, "0")}.html`);
}

function enlacesDeParte(html: string, n: NormaCatalogo): string[] {
  const base = path.basename(new URL(n.url).pathname, ".html");
  return enlaces(html, n.url).filter((u) => new RegExp(`/${base}_pr\\d+\\.html$`, "i").test(u));
}

async function procesar(n: NormaCatalogo, insertar: boolean, guardarTexto = false) {
  console.log(`\n📘 ${n.alias} — ${n.nombre}`);
  // Las normas largas están divididas en páginas _pr001, _pr002…
  // Se siguen los enlaces de cada página y, además, se prueban los números
  // consecutivos hasta encontrar 3 páginas seguidas que no existan.
  const todos = new Map<string, ArticuloParseado & { url: string }>();
  const visitadas = new Set<string>();
  const pendientes: string[] = [n.url];
  let paginas = 0;

  const procesarPagina = async (url: string): Promise<boolean> => {
    if (visitadas.has(url)) return true;
    visitadas.add(url);
    try {
      const html = await descargar(url);
      paginas++;
      if (guardarTexto) {
        fs.mkdirSync("data/normas/_texto", { recursive: true });
        fs.writeFileSync(`data/normas/_texto/${n.alias}_${String(paginas).padStart(3, "0")}.txt`, `${url}\n\n${htmlATexto(html)}`);
      }
      for (const u of enlacesDeParte(html, n)) if (!visitadas.has(u)) pendientes.push(u);
      // El primer texto publicado de cada artículo es el vigente: se conserva la primera aparición
      const encontrados = parsearArticulos(htmlATexto(html));
      for (const a of encontrados) {
        if (!todos.has(a.articulo)) todos.set(a.articulo, { ...a, url });
      }
      process.stdout.write(".");
      // Una página sin artículos cuenta como inexistente (algunos sitios responden 200 con una página de error)
      return encontrados.length > 0;
    } catch (e: any) {
      if (!String(e.message).includes("HTTP 404")) console.warn(`\n   ⚠️ ${e.message}`);
      return false;
    } finally {
      await pausa(PAUSA_MS);
    }
  };

  while (pendientes.length > 0) await procesarPagina(pendientes.shift()!);
  let fallosSeguidos = 0;
  for (let k = 1; k <= 400 && fallosSeguidos < 3; k++) {
    const url = urlParte(n, k);
    if (visitadas.has(url)) {
      fallosSeguidos = 0;
      continue;
    }
    const ok = await procesarPagina(url);
    fallosSeguidos = ok ? 0 : fallosSeguidos + 1;
    while (pendientes.length > 0) await procesarPagina(pendientes.shift()!);
  }
  console.log(`\n   ${paginas} página(s) descargadas`);
  const articulos = Array.from(todos.values());
  console.log(`\n   ✅ ${articulos.length} artículos encontrados`);
  const resumen = articulos.reduce((acc: any, a) => ((acc[a.vigencia] = (acc[a.vigencia] || 0) + 1), acc), {});
  console.log("   Vigencia detectada:", resumen);

  fs.mkdirSync("data/normas", { recursive: true });
  const archivo = `data/normas/${n.alias}.json`;
  fs.writeFileSync(archivo, JSON.stringify({ norma: n.nombre, fuente: n.url, descargado: new Date().toISOString(), articulos }, null, 2));
  console.log(`   💾 Guardado para revisión: ${archivo}`);

  if (articulos.length === 0) {
    console.warn("   ⚠️ No se encontraron artículos: revisa la URL del catálogo o el parser. No se insertó nada.");
    return;
  }
  if (!insertar) {
    console.log("   (modo revisión: agrega --insertar para guardar en la base)");
    return;
  }

  const db = dbScripts();
  let n_ok = 0;
  for (const a of articulos) {
    await db.execute({
      sql: `INSERT INTO normas (id, tipo, numero, anio, nombre_norma, alias, articulo, titulo, contenido, materia,
              vigencia, notas_vigencia, url_fuente, verificado)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
            ON CONFLICT (tipo, numero, anio, articulo) DO UPDATE SET
              titulo = excluded.titulo, contenido = excluded.contenido, vigencia = excluded.vigencia,
              vigencia_confirmada = CASE WHEN normas.vigencia <> excluded.vigencia THEN 0 ELSE normas.vigencia_confirmada END,
              vigencia_confirmada_por = CASE WHEN normas.vigencia <> excluded.vigencia THEN NULL ELSE normas.vigencia_confirmada_por END,
              vigencia_confirmada_at = CASE WHEN normas.vigencia <> excluded.vigencia THEN NULL ELSE normas.vigencia_confirmada_at END,
              notas_vigencia = excluded.notas_vigencia, url_fuente = excluded.url_fuente,
              nombre_norma = excluded.nombre_norma, alias = excluded.alias, updated_at = datetime('now')`,
      args: [
        `${n.alias.toLowerCase()}-art-${a.articulo.replace(/\s+/g, "-")}`,
        n.tipo,
        n.numero,
        n.anio,
        n.nombre,
        n.alias,
        a.articulo,
        a.titulo,
        a.contenido,
        n.materia,
        a.vigencia,
        a.notas,
        a.url,
      ],
    });
    n_ok++;
  }
  console.log(`   🗄️ ${n_ok} artículos insertados/actualizados en la base`);
}

async function main() {
  const alias = argumento("norma");
  const todas = argumento("todas") === "true";
  const insertar = argumento("insertar") === "true";
  const lista = todas ? CATALOGO_NORMAS : CATALOGO_NORMAS.filter((n) => n.alias.toLowerCase() === String(alias || "").toLowerCase());
  if (lista.length === 0) {
    console.log("Uso: npm run cargar:normas -- --norma=<ALIAS> [--insertar]  |  --todas [--insertar]");
    console.log("Alias disponibles:", CATALOGO_NORMAS.map((n) => n.alias).join(", "));
    process.exit(1);
  }
  for (const n of lista) {
    try {
      await procesar(n, insertar, argumento("texto") === "true");
    } catch (e: any) {
      console.error(`❌ ${n.alias}: ${e.message}`);
    }
  }
}

main();
