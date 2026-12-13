import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/turso";
import { requireAuth } from "@/lib/middleware";
import { normalizarPlanId } from "@/lib/planes";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";
import crypto from "crypto";

const crearSchema = z.object({
  plan: z.string(),
});

export async function POST(req: NextRequest) {
  try {
    const decoded = requireAuth(req);
    if (decoded instanceof NextResponse) return decoded;

    const body = await req.json();
    const data = crearSchema.parse(body);

    const db = getDb();

    // El precio sale SIEMPRE de la tabla planes (fuente única)
    const planId = normalizarPlanId(data.plan);
    const planRes = await db.execute({ sql: "SELECT * FROM planes WHERE id = ? AND activo = 1", args: [planId] });
    const plan = planRes.rows[0] as any;
    if (!plan || Number(plan.precio_mensual) <= 0) {
      return NextResponse.json({ error: "INVALID_PLAN", message: "Plan no válido" }, { status: 400 });
    }
    const planConfig = { nombre: String(plan.id), precio_cents: Number(plan.precio_mensual) * 100, dias: 30 };

    // Verificar que el abogado exista
    const abogadoResult = await db.execute({
      sql: "SELECT id, email, nombre FROM abogados WHERE id = ?",
      args: [decoded.id],
    });

    if (abogadoResult.rows.length === 0) {
      return NextResponse.json(
        { error: "USER_NOT_FOUND", message: "Usuario no encontrado" },
        { status: 404 }
      );
    }

    const abogado = abogadoResult.rows[0] as any;

    // Generar referencia única para Wompi
    const referencia = `IAB-${uuidv4().slice(0, 8).toUpperCase()}`;
    const suscripcionId = uuidv4();

    // Calcular fechas
    const fechaInicio = new Date();
    const fechaFin = new Date();
    fechaFin.setDate(fechaFin.getDate() + planConfig.dias);

    // Crear suscripción en BD (estado: pendiente)
    await db.execute({
      sql: `INSERT INTO suscripciones 
            (id, abogado_id, plan, precio_cents, estado, wompi_reference, fecha_inicio, fecha_fin, created_at, updated_at)
            VALUES (?, ?, ?, ?, 'pendiente', ?, ?, ?, ?, ?)`,
      args: [
        suscripcionId,
        decoded.id,
        planConfig.nombre,
        planConfig.precio_cents,
        referencia,
        fechaInicio.toISOString(),
        fechaFin.toISOString(),
        fechaInicio.toISOString(),
        fechaInicio.toISOString(),
      ],
    });

    // Wompi Web Checkout con firma de integridad:
    // SHA256(referencia + monto_en_centavos + moneda + secreto_de_integridad)
    const publicKey = process.env.WOMPI_PUBLIC_KEY;
    const integridad = process.env.WOMPI_INTEGRITY_SECRET;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL;
    if (!publicKey || !integridad || !appUrl) {
      console.error("Faltan WOMPI_PUBLIC_KEY, WOMPI_INTEGRITY_SECRET o NEXT_PUBLIC_APP_URL");
      return NextResponse.json(
        { error: "CONFIG_ERROR", message: "Los pagos no están configurados todavía." },
        { status: 500 }
      );
    }
    const firma = crypto
      .createHash("sha256")
      .update(`${referencia}${planConfig.precio_cents}COP${integridad}`)
      .digest("hex");

    const params = new URLSearchParams({
      "public-key": publicKey,
      currency: "COP",
      "amount-in-cents": String(planConfig.precio_cents),
      reference: referencia,
      "signature:integrity": firma,
      "redirect-url": `${appUrl}/planes?exito=1`,
      "customer-data:email": String(abogado.email),
      "customer-data:full-name": String(abogado.nombre || ""),
    });

    return NextResponse.json(
      {
        success: true,
        suscripcion: {
          id: suscripcionId,
          plan: planConfig.nombre,
          precio: planConfig.precio_cents / 100,
          referencia,
          estado: "pendiente",
        },
        checkout_url: `https://checkout.wompi.co/p/?${params.toString()}`,
      },
      { headers: { "Content-Type": "application/json; charset=utf-8" } }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", details: error.issues },
        { status: 400 }
      );
    }
    console.error("Error en crear suscripción:", error);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "Error al crear la suscripción" },
      { status: 500 }
    );
  }
}