import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/turso";
import { verifyPassword, generateToken } from "@/lib/auth";
import { obtenerEstadoPlan, abogadoPublico } from "@/lib/planes";
import { limitarPorIP } from "@/lib/rate-limit";
import { JSON_HEADERS } from "@/lib/middleware";

const MAX_INTENTOS = 5;
const MINUTOS_BLOQUEO = 15;

function credencialesInvalidas() {
  return NextResponse.json(
    { error: "INVALID_CREDENTIALS", message: "Email o contraseña incorrectos" },
    { status: 401 }
  );
}

export async function POST(req: NextRequest) {
  try {
    const limitado = limitarPorIP(req, "login", 20, 15 * 60);
    if (limitado) return limitado;

    const { email, password } = await req.json();
    if (!email || !password) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "Email y contraseña son requeridos" },
        { status: 400 }
      );
    }

    const db = getDb();
    const r = await db.execute({
      sql: "SELECT id, email, password, intentos_fallidos, bloqueado_hasta FROM abogados WHERE email = ?",
      args: [String(email).trim().toLowerCase()],
    });
    if (r.rows.length === 0) return credencialesInvalidas();
    const abogado = r.rows[0] as any;

    if (abogado.bloqueado_hasta && new Date(abogado.bloqueado_hasta) > new Date()) {
      return NextResponse.json(
        {
          error: "ACCOUNT_LOCKED",
          message: `Demasiados intentos fallidos. Intenta de nuevo en ${MINUTOS_BLOQUEO} minutos.`,
        },
        { status: 429 }
      );
    }

    const valida = await verifyPassword(String(password), String(abogado.password || ""));
    if (!valida) {
      const intentos = (Number(abogado.intentos_fallidos) || 0) + 1;
      const bloqueo =
        intentos >= MAX_INTENTOS ? new Date(Date.now() + MINUTOS_BLOQUEO * 60 * 1000).toISOString() : null;
      await db.execute({
        sql: "UPDATE abogados SET intentos_fallidos = ?, bloqueado_hasta = ? WHERE id = ?",
        args: [bloqueo ? 0 : intentos, bloqueo, abogado.id],
      });
      return credencialesInvalidas();
    }

    await db.execute({
      sql: "UPDATE abogados SET intentos_fallidos = 0, bloqueado_hasta = NULL WHERE id = ?",
      args: [abogado.id],
    });

    const estado = await obtenerEstadoPlan(String(abogado.id));
    if (!estado) return credencialesInvalidas();

    return NextResponse.json(
      {
        success: true,
        token: generateToken(String(abogado.id), String(abogado.email)),
        abogado: abogadoPublico(estado),
        requiere_upgrade: !estado.planTrial && estado.planId === "free" && estado.disponibles === 0,
      },
      { headers: JSON_HEADERS }
    );
  } catch (error) {
    console.error("Error en login:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al iniciar sesión" }, { status: 500 });
  }
}
