// Crea las tablas y carga los datos base en la base de Turso configurada en .env.local.
// Alternativa a usar la consola/CLI de Turso.
//   npm run db:init            → schema + seed
//   npm run db:init -- --solo-esquema
import fs from "fs";
import { dbScripts, argumento } from "./lib/db";

async function main() {
  const db = dbScripts();
  const existe = await db.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='abogados'");
  if (existe.rows.length > 0 && argumento("forzar") !== "true") {
    console.log("⚠️ La base ya tiene tablas. El esquema usa IF NOT EXISTS, pero el seed podría duplicar datos.");
    console.log("   Si de verdad quieres continuar: npm run db:init -- --forzar");
    process.exit(1);
  }
  // Se carga por partes pequeñas (db/partes), igual que en la consola de Turso
  const partes = fs
    .readdirSync("db/partes")
    .filter((f) => f.endsWith(".sql"))
    .filter((f) => argumento("solo-esquema") !== "true" || f.includes("esquema"))
    .sort();
  for (const f of partes) {
    process.stdout.write(`   ${f} ... `);
    await db.executeMultiple(fs.readFileSync(`db/partes/${f}`, "utf8"));
    console.log("ok");
  }
  if (argumento("migracion") === "true") {
    for (const f of fs.readdirSync("db/migracion").filter((x) => x.endsWith(".sql")).sort()) {
      process.stdout.write(`   migracion/${f} ... `);
      await db.executeMultiple(fs.readFileSync(`db/migracion/${f}`, "utf8"));
      console.log("ok");
    }
  }
  for (const t of ["abogados", "expedientes", "planes", "plantillas", "prompts", "glosario", "terminos_procesales", "normas", "sentencias"]) {
    const r = await db.execute(`SELECT COUNT(*) AS c FROM ${t}`);
    console.log(`   ${t.padEnd(22)} ${r.rows[0].c}`);
  }
  console.log("✅ Base lista. Siguiente paso: npm run cargar:normas -- --todas --insertar");
}

main();
