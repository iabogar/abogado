import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import { getDb } from "@/lib/turso";
import {
  requireAuth,
  obtenerExpedientePropio,
  noEncontrado,
  JSON_HEADERS,
} from "@/lib/middleware";
import {
  asegurarTablasReportes,
  fechaValida,
  listarSeguimientos,
} from "@/lib/reportes/datos";

export const dynamic = "force-dynamic";

const crearSchema = z.object({
  expediente_id: z.string().trim().min(1, "El expediente es requerido").max(80),
  titulo: z
    .string()
    .trim()
    .min(2, "El título debe tener al menos 2 caracteres")
    .max(160, "El título es demasiado largo"),
  detalle: z
    .string()
    .trim()
    .max(2000, "El detalle es demasiado largo")
    .optional()
    .or(z.literal("")),
  prioridad: z.enum(["alta", "media", "baja"]).optional(),
  fecha_limite: z
    .string()
    .trim()
    .optional()
    .or(z.literal("")),
});

// GET /api/v1/reportes/seguimientos: lista de seguimientos del abogado.
export async function GET(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;

    const seguimientos = await listarSeguimientos(auth.id);
    return NextResponse.json({ success: true, seguimientos }, { headers: JSON_HEADERS });
  } catch (error: any) {
    console.error("Error listando seguimientos:", error);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "No se pudieron cargar los seguimientos" },
      { status: 500, headers: JSON_HEADERS }
    );
  }
}

// POST /api/v1/reportes/seguimientos: crea un seguimiento para un expediente propio.
export async function POST(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;

    const body = await req.json().catch(() => null);
    const parsed = crearSchema.safeParse(body);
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
    const fechaLimite = d.fecha_limite || "";
    if (fechaLimite && !fechaValida(fechaLimite)) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "La fecha límite debe tener el formato AAAA-MM-DD" },
        { status: 400, headers: JSON_HEADERS }
      );
    }

    const expediente = await obtenerExpedientePropio(d.expediente_id, auth.id);
    if (!expediente) return noEncontrado();

    await asegurarTablasReportes();
    const db = getDb();
    const id = randomUUID();
    await db.execute({
      sql: `INSERT INTO reporte_seguimientos
              (id, abogado_id, expediente_id, titulo, detalle, prioridad, estado, fecha_limite)
            VALUES (?, ?, ?, ?, ?, ?, 'pendiente', ?)`,
      args: [
        id,
        auth.id,
        d.expediente_id,
        d.titulo,
        (d.detalle || "").trim(),
        d.prioridad || "media",
        fechaLimite,
      ],
    });

    const r = await db.execute({
      sql: `SELECT s.id, s.expediente_id, s.titulo, s.detalle, s.prioridad, s.estado,
                   s.fecha_limite, s.created_at, s.updated_at, s.completed_at,
                   e.numero, e.cliente
            FROM reporte_seguimientos s
            LEFT JOIN expedientes e ON e.id = s.expediente_id
            WHERE s.id = ? AND s.abogado_id = ?`,
      args: [id, auth.id],
    });
    return NextResponse.json(
      { success: true, seguimiento: r.rows[0] },
      { status: 201, headers: JSON_HEADERS }
    );
  } catch (error: any) {
    console.error("Error creando seguimiento:", error);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "No se pudo crear el seguimiento" },
      { status: 500, headers: JSON_HEADERS }
    );
  }
}
