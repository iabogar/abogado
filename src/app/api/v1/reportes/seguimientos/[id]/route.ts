import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/turso";
import { requireAuth, JSON_HEADERS } from "@/lib/middleware";
import { asegurarTablasReportes, fechaValida } from "@/lib/reportes/datos";

export const dynamic = "force-dynamic";

const patchSchema = z.object({
  titulo: z
    .string()
    .trim()
    .min(2, "El título debe tener al menos 2 caracteres")
    .max(160, "El título es demasiado largo")
    .optional(),
  detalle: z
    .string()
    .trim()
    .max(2000, "El detalle es demasiado largo")
    .optional()
    .or(z.literal("")),
  prioridad: z.enum(["alta", "media", "baja"]).optional(),
  estado: z.enum(["pendiente", "en_curso", "completado"]).optional(),
  fecha_limite: z.string().trim().optional().or(z.literal("")),
});

async function obtenerPropio(id: string, abogadoId: string) {
  const r = await getDb().execute({
    sql: `SELECT s.id, s.expediente_id, s.titulo, s.detalle, s.prioridad, s.estado,
                 s.fecha_limite, s.created_at, s.updated_at, s.completed_at,
                 e.numero, e.cliente
          FROM reporte_seguimientos s
          LEFT JOIN expedientes e ON e.id = s.expediente_id
          WHERE s.id = ? AND s.abogado_id = ?`,
    args: [id, abogadoId],
  });
  return r.rows[0] || null;
}

// PATCH /api/v1/reportes/seguimientos/[id]: actualiza estado, prioridad, fecha o texto.
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const { id } = await params;

    await asegurarTablasReportes();
    const actual = await obtenerPropio(id, auth.id);
    if (!actual) {
      return NextResponse.json(
        { error: "NOT_FOUND", message: "Seguimiento no encontrado" },
        { status: 404, headers: JSON_HEADERS }
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "VALIDATION_ERROR",
          message: parsed.error.issues[0]?.message || "Datos inválidos",
        },
        { status: 400, headers: JSON_HEADERS }
      );
    }
    const d = parsed.data;
    if (d.fecha_limite && !fechaValida(d.fecha_limite)) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "La fecha límite debe tener el formato AAAA-MM-DD" },
        { status: 400, headers: JSON_HEADERS }
      );
    }

    const sets: string[] = [];
    const args: (string | null)[] = [];
    if (d.titulo !== undefined) {
      sets.push("titulo = ?");
      args.push(d.titulo);
    }
    if (d.detalle !== undefined) {
      sets.push("detalle = ?");
      args.push(d.detalle);
    }
    if (d.prioridad !== undefined) {
      sets.push("prioridad = ?");
      args.push(d.prioridad);
    }
    if (d.fecha_limite !== undefined) {
      sets.push("fecha_limite = ?");
      args.push(d.fecha_limite);
    }
    if (d.estado !== undefined) {
      sets.push("estado = ?");
      args.push(d.estado);
      if (d.estado === "completado") {
        sets.push("completed_at = COALESCE(completed_at, datetime('now'))");
      } else {
        sets.push("completed_at = NULL");
      }
    }
    if (sets.length === 0) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "No hay cambios para guardar" },
        { status: 400, headers: JSON_HEADERS }
      );
    }

    sets.push("updated_at = datetime('now')");
    args.push(id, auth.id);
    await getDb().execute({
      sql: `UPDATE reporte_seguimientos SET ${sets.join(", ")} WHERE id = ? AND abogado_id = ?`,
      args,
    });

    const actualizado = await obtenerPropio(id, auth.id);
    return NextResponse.json(
      { success: true, seguimiento: actualizado },
      { headers: JSON_HEADERS }
    );
  } catch (error: any) {
    console.error("Error actualizando seguimiento:", error);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "No se pudo actualizar el seguimiento" },
      { status: 500, headers: JSON_HEADERS }
    );
  }
}

// DELETE /api/v1/reportes/seguimientos/[id]
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const { id } = await params;

    await asegurarTablasReportes();
    const actual = await obtenerPropio(id, auth.id);
    if (!actual) {
      return NextResponse.json(
        { error: "NOT_FOUND", message: "Seguimiento no encontrado" },
        { status: 404, headers: JSON_HEADERS }
      );
    }

    await getDb().execute({
      sql: "DELETE FROM reporte_seguimientos WHERE id = ? AND abogado_id = ?",
      args: [id, auth.id],
    });
    return NextResponse.json({ success: true }, { headers: JSON_HEADERS });
  } catch (error: any) {
    console.error("Error eliminando seguimiento:", error);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "No se pudo eliminar el seguimiento" },
      { status: 500, headers: JSON_HEADERS }
    );
  }
}
