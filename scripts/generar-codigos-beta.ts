// Genera códigos beta aleatorios y los guarda en la base.
// Los códigos se imprimen en pantalla y en un archivo LOCAL (ignorado por git).
// NUNCA subas los códigos al repositorio.
//   npm run codigos:beta -- --cantidad=20 --dias=90 --usos=1
import crypto from "crypto";
import fs from "fs";
import { dbScripts, argumento } from "./lib/db";

const ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sin 0/O ni 1/I

function codigo(): string {
  const bytes = crypto.randomBytes(10);
  let s = "";
  for (const b of bytes) s += ALFABETO[b % ALFABETO.length];
  return `IAB-${s.slice(0, 5)}-${s.slice(5)}`;
}

async function main() {
  const cantidad = Math.min(Number(argumento("cantidad") || 10), 500);
  const dias = Number(argumento("dias") || 90);
  const usos = Number(argumento("usos") || 1);
  const db = dbScripts();
  const lista: string[] = [];
  for (let i = 0; i < cantidad; i++) {
    const c = codigo();
    await db.execute({
      sql: "INSERT INTO codigos_beta (codigo, dias_acceso, usos_maximos) VALUES (?, ?, ?)",
      args: [c, dias, usos],
    });
    lista.push(c);
  }
  fs.mkdirSync("privado", { recursive: true });
  const archivo = `privado/codigos-beta-${new Date().toISOString().slice(0, 10)}.txt`;
  fs.appendFileSync(archivo, lista.join("\n") + "\n");
  console.log(lista.join("\n"));
  console.log(`\n✅ ${cantidad} códigos (${dias} días, ${usos} uso(s) c/u). Copia guardada en ${archivo} (no se sube a git).`);
}

main();
