import { NextResponse } from "next/server";

// Límite simple por IP en memoria. En Vercel cada instancia tiene su propia
// memoria, así que es una primera barrera; el bloqueo por cuenta (en la base
// de datos) es la protección principal del login. Para algo más robusto,
// usar Upstash Redis o el firewall de Vercel.
const ventanas = new Map<string, { conteo: number; reinicio: number }>();

export function obtenerIP(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  return (fwd ? fwd.split(",")[0] : req.headers.get("x-real-ip")) || "desconocida";
}

export function limitarPorIP(req: Request, clave: string, maximo: number, segundos: number): NextResponse | null {
  const id = `${clave}:${obtenerIP(req)}`;
  const ahora = Date.now();
  const v = ventanas.get(id);
  if (!v || v.reinicio < ahora) {
    ventanas.set(id, { conteo: 1, reinicio: ahora + segundos * 1000 });
    return null;
  }
  v.conteo++;
  if (v.conteo > maximo) {
    return NextResponse.json(
      { error: "RATE_LIMITED", message: "Demasiadas solicitudes. Espera unos minutos e intenta de nuevo." },
      { status: 429 }
    );
  }
  if (ventanas.size > 5000) {
    for (const [k, val] of ventanas) if (val.reinicio < ahora) ventanas.delete(k);
  }
  return null;
}
