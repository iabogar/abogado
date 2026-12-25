// Genera códigos beta aleatorios y los guarda en la base.
// Los códigos se imprimen en pantalla y se guardan en archivos LOCALES dentro de
// privado/ (ignorado por git). NUNCA subas los códigos al repositorio.
//
// Uso:
//   npm run codigos:beta -- --pro=70 --premium=30 --dias-pro=30 --dias-premium=45 --usos=1
//   npm run codigos:beta -- --cantidad=10 --plan=pro --dias=90 --usos=1
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { dbScripts, argumento } from "./lib/db";
import { generarHtmlBeta, type CodigoGenerado, type PlanBeta } from "./lib/html-beta";

const ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sin 0/O ni 1/I

function codigo(): string {
  const bytes = crypto.randomBytes(10);
  let s = "";
  for (const b of bytes) s += ALFABETO[b % ALFABETO.length];
  return `IAB-${s.slice(0, 5)}-${s.slice(5)}`;
}

function cantidadEntera(valor: string | undefined, nombre: string): number {
  if (valor === undefined) return 0;
  const n = Number(valor);
  if (!Number.isInteger(n) || n < 0) {
    console.error(`✗ --${nombre} debe ser un número entero mayor o igual a 0.`);
    process.exit(1);
  }
  return n;
}

function diasEnteros(valor: string | undefined, nombre: string, porDefecto: number): number {
  if (valor === undefined) return porDefecto;
  const n = Number(valor);
  if (!Number.isInteger(n) || n <= 0) {
    console.error(`✗ --${nombre} debe ser un número entero mayor que 0.`);
    process.exit(1);
  }
  return n;
}

function lotesPedidos(): Array<{ plan: PlanBeta; cantidad: number }> {
  const proArg = argumento("pro");
  const premiumArg = argumento("premium");

  if (proArg !== undefined || premiumArg !== undefined) {
    const pro = cantidadEntera(proArg, "pro");
    const premium = cantidadEntera(premiumArg, "premium");
    const total = pro + premium;
    if (total === 0) {
      console.error("✗ Indica al menos un código con --pro=N o --premium=N.");
      process.exit(1);
    }
    if (total > 500) {
      console.error("✗ Máximo 500 códigos por lote.");
      process.exit(1);
    }
    return [
      { plan: "pro" as const, cantidad: pro },
      { plan: "premium" as const, cantidad: premium },
    ].filter((l) => l.cantidad > 0);
  }

  const cantidad = Math.min(Number(argumento("cantidad") || 10), 500);
  if (!Number.isInteger(cantidad) || cantidad <= 0) {
    console.error("✗ --cantidad debe ser un número entero mayor que 0.");
    process.exit(1);
  }
  const planArg = String(argumento("plan") || "pro").toLowerCase();
  if (planArg !== "pro" && planArg !== "premium") {
    console.error("✗ --plan debe ser 'pro' o 'premium'.");
    process.exit(1);
  }
  return [{ plan: planArg, cantidad }];
}

async function main() {
  const diasPorDefecto = diasEnteros(argumento("dias"), "dias", 90);
  const diasPro = diasEnteros(argumento("dias-pro"), "dias-pro", diasPorDefecto);
  const diasPremium = diasEnteros(argumento("dias-premium"), "dias-premium", diasPorDefecto);
  const usos = Math.max(1, Number(argumento("usos") || 1));

  const lotes = lotesPedidos();
  const db = dbScripts();
  const generados: CodigoGenerado[] = [];

  for (const lote of lotes) {
    const dias = lote.plan === "premium" ? diasPremium : diasPro;
    for (let i = 0; i < lote.cantidad; i++) {
      const c = codigo();
      await db.execute({
        sql: "INSERT INTO codigos_beta (codigo, plan_id, dias_acceso, usos_maximos) VALUES (?, ?, ?, ?)",
        args: [c, lote.plan, dias, usos],
      });
      generados.push({ codigo: c, plan: lote.plan, dias, usos });
    }
  }

  const fecha = new Date().toISOString().slice(0, 10);
  const resumenPlanes = lotes.map((l) => `-${l.plan}${l.cantidad}`).join("");
  fs.mkdirSync("privado", { recursive: true });
  const archivoTxt = `privado/codigos-beta-${fecha}.txt`;
  const archivoHtml = `privado/codigos-beta-${fecha}${resumenPlanes}.html`;

  // TXT acumulativo del día (solo códigos, uno por línea, sin duplicar si ya estaba)
  const existentes = fs.existsSync(archivoTxt)
    ? new Set(fs.readFileSync(archivoTxt, "utf8").split(/\r?\n/).filter(Boolean))
    : new Set<string>();
  for (const g of generados) existentes.add(g.codigo);
  fs.writeFileSync(archivoTxt, Array.from(existentes).join("\n") + "\n");

  // HTML del lote generado en esta ejecución (con logo y control de usados)
  fs.writeFileSync(path.resolve(archivoHtml), generarHtmlBeta(generados, { fecha, usos }), "utf8");

  const pro = generados.filter((g) => g.plan === "pro");
  const premium = generados.filter((g) => g.plan === "premium");
  if (pro.length) {
    console.log(`\n🟦 PLAN PRO (${diasPro} días)`);
    console.log(pro.map((g) => g.codigo).join("\n"));
  }
  if (premium.length) {
    console.log(`\n🟪 PLAN PREMIUM (${diasPremium} días)`);
    console.log(premium.map((g) => g.codigo).join("\n"));
  }
  console.log(
    `\n✅ ${generados.length} códigos: ${pro.length} Pro (${diasPro} días) y ${premium.length} Premium (${diasPremium} días), ${usos} uso(s) c/u.`
  );
  console.log(`   TXT:  ${archivoTxt}`);
  console.log(`   HTML: ${archivoHtml}`);
  console.log("   (privado/ está ignorado por git; no se sube al repositorio)");
  process.exit(0);
}

main();
