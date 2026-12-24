import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/turso";
import { requireAuth, obtenerExpedientePropio, noEncontrado, JSON_HEADERS } from "@/lib/middleware";
import { RESULTADOS_CIERRE_IDS } from "@/lib/gestion-casos";

export const dynamic = "force-dynamic";

const cierreSchema = z.object({
  expediente_id: z.string().trim().min(1, "El expediente es requerido").max(80),
  fecha_cierre: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "La fecha de cierre debe tener el formato AAAA-MM-DD"),
  resultado: z.enum(RESULTADOS_CIERRE_IDS, { message: "Resultado de cierre inválido" }),
  observaciones: z.string().trim().max(3000, "Las observaciones son demasiado largas").optional().or(z.literal("")),
});

function fechaValida(fecha: string): boolean {
  const [anio, mes, dia] = fecha.split("-").map(Number);
  if (!anio || !mes || !dia) return false;
  const d = new Date(Date.UTC(anio, mes - 1, dia));
  return d.getUTCFullYear() === anio && d.getUTCMonth() === mes - 1 && d.getUTCDate() === dia;
}

// GET: cierres registrados por el abogado, con los datos del expediente
export async function GET(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;

    const r = await getDb().execute({
      sql: `SELECT c.expediente_id, c.abogado_id, c.fecha_cierre, c.resultado, c.observaciones,
                   c.created_at, c.updated_at,
                   e.numero, e.cliente, e.asunto, e.radicado, e.estado
            FROM expedientes_cierres c
            JOIN expedientes e ON e.id = c.expediente_id
            WHERE c.abogado_id = ? AND e.abogado_id = ?
            ORDER BY c.fecha_cierre DESC, c.updated_at DESC`,
      args: [auth.id, auth.id],
    });
    return NextResponse.json({ success: true, cierres: r.rows }, { headers: JSON_HEADERS });
  } catch (error: any) {
    console.error("Error listando cierres:", error);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "No se pudieron cargar los cierres" },
      { status: 500 }
    );
  }
}

// POST: registra (o actualiza) el cierre de un expediente propio y lo marca como 'cerrado'
export async function POST(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;

    const body = await req.json().catch(() => null);
    const parsed = cierreSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message || "Datos inválidos" },
        { status: 400 }
      );
    }
    const d = parsed.data;
    if (!fechaValida(d.fecha_cierre)) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "La fecha de cierre no existe en el calendario" },
        { status: 400 }
      );
    }

    const expediente = await obtenerExpedientePropio(d.expediente_id, auth.id);
    if (!expediente) return noEncontrado();

    const db = getDb();
    const observaciones = (d.observaciones || "").trim();
    await db.execute({
      sql: `INSERT INTO expedientes_cierres
              (expediente_id, abogado_id, fecha_cierre, resultado, observaciones, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))
            ON CONFLICT(expediente_id) DO UPDATE SET
              fecha_cierre = excluded.fecha_cierre,
              resultado = excluded.resultado,
              observaciones = excluded.observaciones,
              abogado_id = excluded.abogado_id,
              updated_at = datetime('now')`,
      args: [d.expediente_id, auth.id, d.fecha_cierre, d.resultado, observaciones],
    });
    await db.execute({
      sql: "UPDATE expedientes SET estado = 'cerrado', updated_at = datetime('now') WHERE id = ? AND abogado_id = ?",
      args: [d.expediente_id, auth.id],
    });

    const r = await db.execute({
      sql: "SELECT * FROM expedientes_cierres WHERE expediente_id = ?",
      args: [d.expediente_id],
    });
    return NextResponse.json({ success: true, cierre: r.rows[0] }, { headers: JSON_HEADERS });
  } catch (error: any) {
    console.error("Error cerrando expediente:", error);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "No se pudo cerrar el expediente" },
      { status: 500 }
    );
  }
}

// DELETE: reabre el expediente (vuelve a 'activo') y quita el registro de cierre
export async function DELETE(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;

    const expedienteId = new URL(req.url).searchParams.get("expediente_id") || "";
    if (!expedienteId) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "expediente_id es requerido" },
        { status: 400 }
      );
    }

    const expediente = await obtenerExpedientePropio(expedienteId, auth.id);
    if (!expediente) return noEncontrado();

    const db = getDb();
    await db.execute({
      sql: "DELETE FROM expedientes_cierres WHERE expediente_id = ? AND abogado_id = ?",
      args: [expedienteId, auth.id],
    });
    await db.execute({
      sql: "UPDATE expedientes SET estado = 'activo', updated_at = datetime('now') WHERE id = ? AND abogado_id = ?",
      args: [expedienteId, auth.id],
    });
    return NextResponse.json({ success: true, reabierto: true }, { headers: JSON_HEADERS });
  } catch (error: any) {
    console.error("Error reabriendo expediente:", error);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "No se pudo reabrir el expediente" },
      { status: 500 }
    );
  }
}
