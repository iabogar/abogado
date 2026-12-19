import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/turso";
import { requireAuth, obtenerExpedientePropio, noEncontrado, JSON_HEADERS } from "@/lib/middleware";

const actualizarSchema = z.object({
  radicado: z.string().regex(/^\d{23}$/, "El radicado debe tener 23 dígitos").optional().or(z.literal("")),
  cedula_cliente: z.string().regex(/^\d{6,12}$/, "La cédula debe tener entre 6 y 12 dígitos").optional().or(z.literal("")),
  consentimiento: z.boolean().optional(),
});

// PATCH: actualiza radicado, cédula y consentimiento del cliente de un expediente propio
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const { id } = await params;

    const expediente = await obtenerExpedientePropio(id, auth.id);
    if (!expediente) return noEncontrado();

    const body = await req.json();
    const parsed = actualizarSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message || "Datos inválidos" }, { status: 400 });
    }
    const data = parsed.data;
    const sets: string[] = [];
    const args: any[] = [];
    if (data.radicado !== undefined) { sets.push("radicado = ?"); args.push(data.radicado); }
    if (data.cedula_cliente !== undefined) { sets.push("cedula_cliente = ?"); args.push(data.cedula_cliente); }
    if (data.consentimiento !== undefined) {
      sets.push("consentimiento_fecha = ?");
      args.push(data.consentimiento ? new Date().toISOString().slice(0, 10) : "");
    }
    if (sets.length === 0) {
      return NextResponse.json({ error: "VALIDATION_ERROR", message: "Nada que actualizar" }, { status: 400 });
    }

    sets.push("updated_at = datetime('now')");
    await getDb().execute({
      sql: `UPDATE expedientes SET ${sets.join(", ")} WHERE id = ? AND abogado_id = ?`,
      args: [...args, id, auth.id],
    });

    return NextResponse.json({ success: true }, { headers: JSON_HEADERS });
  } catch (error: any) {
    console.error("Error actualizando expediente:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: error.message }, { status: 500 });
  }
}