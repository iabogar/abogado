import { createClient, Client } from "@libsql/client";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });
dotenv.config();

export function dbScripts(): Client {
  const url = process.env.TURSO_DATABASE_URL;
  if (!url) {
    console.error("❌ Falta TURSO_DATABASE_URL en .env.local");
    process.exit(1);
  }
  return createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
}

export function argumento(nombre: string): string | undefined {
  const pref = `--${nombre}=`;
  const a = process.argv.find((x) => x.startsWith(pref));
  if (a) return a.slice(pref.length);
  return process.argv.includes(`--${nombre}`) ? "true" : undefined;
}

export const pausa = (ms: number) => new Promise((r) => setTimeout(r, ms));
