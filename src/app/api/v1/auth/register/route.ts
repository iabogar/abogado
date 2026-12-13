import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";
import { getDb } from "@/lib/turso";
import { hashPassword, generateToken } from "@/lib/auth";
import { obtenerEstadoPlan, abogadoPublico } from "@/lib/planes";
import { canjearCodigoBeta } from "@/lib/beta";
import { limitarPorIP } from "@/lib/rate-limit";
import { JSON_HEADERS } from "@/lib/middleware";

const registerSchema = z.object({
  email: z.string().trim().toLowerCase().email("Email inválido"),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    .regex(/[A-Za-z]/, "La contraseña debe tener letras")
    .regex(/\d/, "La contraseña debe tener al menos un número"),
  nombre: z.string().trim().min(2, "El nombre es requerido").max(120),
  especialidad: z.string().max(120).optional(),
  tarjeta_profesional: z.string().max(40).optional(),
  codigo_beta: z.string().max(60).optional(),
  acepta_terminos: z.literal(true, { message: "Debes aceptar los términos de uso y la política de datos" }),
});

export async function POST(req: NextRequest) {
  try {
    const limitado = limitarPorIP(req, "registro", 10, 60 * 60);
    if (limitado) return limitado;

    const data = registerSchema.parse(await req.json());
    const db = getDb();

    const existe = await db.execute({ sql: "SELECT id FROM abogados WHERE email = ?", args: [data.email] });
    if (existe.rows.length > 0) {
      return NextResponse.json({ error: "EMAIL_EXISTS", message: "Este email ya está registrado" }, { status: 409 });
    }

    const id = uuidv4();
    const ahora = new Date().toISOString();
    await db.execute({
      sql: `INSERT INTO abogados (id, email, password, nombre, especialidad, tarjeta_profesional,
              plan_id, plan_trial, consultas_ia_usadas, periodo_inicio, acepto_terminos_at, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, 'free', 0, 0, ?, ?, ?, ?)`,
      args: [
        id,
        data.email,
        await hashPassword(data.password),
        data.nombre,
        data.especialidad || "",
        data.tarjeta_profesional || "",
        ahora,
        ahora,
        ahora,
        ahora,
      ],
    });

    let mensaje = "🎉 ¡Bienvenido a IAbogados! Tu plan Free incluye 5 consultas IA al mes.";
    if (data.codigo_beta && data.codigo_beta.trim()) {
      const r = await canjearCodigoBeta(data.codigo_beta, id);
      mensaje = r.ok ? `🎟️ ${r.mensaje}` : `⚠️ ${r.mensaje} Tu cuenta quedó en plan Free.`;
    }

    const estado = await obtenerEstadoPlan(id);
    return NextResponse.json(
      { success: true, token: generateToken(id, data.email), abogado: abogadoPublico(estado!), mensaje },
      { headers: JSON_HEADERS }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: error.issues[0]?.message || "Datos inválidos", details: error.issues },
        { status: 400 }
      );
    }
    console.error("Error en registro:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al registrar" }, { status: 500 });
  }
}
