import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/turso";
import { requireAuth, JSON_HEADERS } from "@/lib/middleware";
import { DECISIONES_ATENCION, MATERIAS_IDS } from "@/lib/gestion-casos";

export const dynamic = "force-dynamic";

const actualizarSchema = z.object({
  cliente: z.string().trim().min(2, "El nombre del cliente es requerido").max(160).optional(),
  cedula: z
    .string()
    .trim()
    .regex(/^\d{6,12}$/, "La cédula debe tener entre 6 y 12 dígitos")
    .optional()
    .or(z.literal("")),
  telefono: z.string().trim().max(40, "El teléfono es demasiado largo").optional().or(z.literal("")),
  email: z.string().trim().toLowerCase().email("Email inválido").max(160).optional().or(z.literal("")),
  materia: z.enum(MATERIAS_IDS).optional().or(z.literal("")),
  asunto: z.string().trim().min(3, "El asunto es requerido").max(240).optional(),
  hechos: z.string().trim().max(8000, "El relato es demasiado largo").optional().or(z.literal("")),
  conflicto_interes: z.boolean().optional(),
  detalle_conflicto: z.string().trim().max(2000).optional().or(z.literal("")),
  revision_terminos: z.string().trim().max(2000).optional().or(z.literal("")),
  honorarios: z.string().trim().max(1000).optional().or(z.literal("")),
  decision: z.enum(DECISIONES_ATENCION, { message: "Decisión inválida" }).optional(),
  motivo_decision: z.string().trim().max(2000).optional().or(z.literal("")),
  expediente_id: z.string().trim().max(80).optional().or(z.literal("")),
  numero_expediente: z.string().trim().max(80).optional().or(z.literal("")),
});

const COLUMNAS_TEXTO = [
  "cliente",
  "cedula",
  "telefono",
  "email",
  "materia",
  "asunto",
  "hechos",
  "detalle_conflicto",
  "revision_terminos",
  "honorarios",
  "decision",
  "motivo_decision",
  "numero_expediente",
] as const;

// PATCH: actualiza una atención inicial propia (datos, decisión y vínculo al expediente)
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const { id } = await params;

    const db = getDb();
    const actualRes = await db.execute({
      sql: "SELECT * FROM atenciones_iniciales WHERE id = ? AND abogado_id = ?",
      args: [id, auth.id],
    });
    const actual = actualRes.rows[0] as any;
    if (!actual) {
      return NextResponse.json(
        { error: "NOT_FOUND", message: "Atención inicial no encontrada" },
        { status: 404 }
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = actualizarSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message || "Datos inválidos" },
        { status: 400 }
      );
    }
    const data = parsed.data;
    const sets: string[] = [];
    const args: any[] = [];

    for (const columna of COLUMNAS_TEXTO) {
      const valor = data[columna];
      if (valor === undefined) continue;
      sets.push(`${columna} = ?`);
      args.push(typeof valor === "string" ? valor.trim() : valor);
    }
    if (data.conflicto_interes !== undefined) {
      sets.push("conflicto_interes = ?");
      args.push(data.conflicto_interes ? 1 : 0);
    }

    let expedienteId = String(actual.expediente_id || "");
    if (data.expediente_id !== undefined) {
      expedienteId = data.expediente_id.trim();
      if (expedienteId) {
        const exp = await db.execute({
          sql: "SELECT id, numero FROM expedientes WHERE id = ? AND abogado_id = ?",
          args: [expedienteId, auth.id],
        });
        const fila = exp.rows[0] as any;
        if (!fila) {
          return NextResponse.json(
            { error: "EXPEDIENTE_INVALIDO", message: "El expediente no existe o no es tuyo" },
            { status: 400 }
          );
        }
        sets.push("expediente_id = ?");
        args.push(expedienteId);
        if (data.numero_expediente === undefined) {
          sets.push("numero_expediente = ?");
          args.push(String(fila.numero || ""));
        }
      } else {
        sets.push("expediente_id = ?");
        args.push("");
        if (data.numero_expediente === undefined) {
          sets.push("numero_expediente = ?");
          args.push("");
        }
      }
    }

    const decisionFinal = data.decision ?? String(actual.decision || "pendiente");
    if (decisionFinal === "aceptada" && !expedienteId) {
      return NextResponse.json(
        {
          error: "SIN_EXPEDIENTE",
          message: "Para aceptar el caso primero crea un expediente o vincula uno existente",
        },
        { status: 400 }
      );
    }
    const conflictoFinal =
      data.conflicto_interes !== undefined
        ? data.conflicto_interes
          ? 1
          : 0
        : Number(actual.conflicto_interes || 0);
    if (decisionFinal === "aceptada" && conflictoFinal === 1) {
      return NextResponse.json(
        {
          error: "CONFLICTO_INTERES",
          message: "No se puede aceptar el caso mientras tenga un conflicto de interés registrado",
        },
        { status: 409 }
      );
    }

    if (sets.length === 0) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "Nada que actualizar" },
        { status: 400 }
      );
    }

    sets.push("updated_at = datetime('now')");
    await db.execute({
      sql: `UPDATE atenciones_iniciales SET ${sets.join(", ")} WHERE id = ? AND abogado_id = ?`,
      args: [...args, id, auth.id],
    });

    const r = await db.execute({ sql: "SELECT * FROM atenciones_iniciales WHERE id = ?", args: [id] });
    return NextResponse.json({ success: true, atencion: r.rows[0] }, { headers: JSON_HEADERS });
  } catch (error: any) {
    console.error("Error actualizando atención inicial:", error);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "No se pudo actualizar la atención inicial" },
      { status: 500 }
    );
  }
}

// DELETE: elimina una atención inicial propia (no borra el expediente si ya fue creado)
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const { id } = await params;

    const r = await getDb().execute({
      sql: "DELETE FROM atenciones_iniciales WHERE id = ? AND abogado_id = ?",
      args: [id, auth.id],
    });
    if (r.rowsAffected === 0) {
      return NextResponse.json(
        { error: "NOT_FOUND", message: "Atención inicial no encontrada" },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true }, { headers: JSON_HEADERS });
  } catch (error: any) {
    console.error("Error eliminando atención inicial:", error);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "No se pudo eliminar la atención inicial" },
      { status: 500 }
    );
  }
}
