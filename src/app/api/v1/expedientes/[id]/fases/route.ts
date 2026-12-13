import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { getDb } from "@/lib/turso";
import { requireAuth, obtenerExpedientePropio, noEncontrado, JSON_HEADERS } from "@/lib/middleware";
import { FASES_VALIDAS } from "@/lib/fases";

const MAX_BYTES_FASE = 200_000;

// GET: fases de un expediente (solo del dueño)
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const { id } = await params;

    const expediente = await obtenerExpedientePropio(id, auth.id);
    if (!expediente) return noEncontrado();

    const db = getDb();
    const result = await db.execute({
      sql: "SELECT * FROM expediente_fases WHERE expediente_id = ? ORDER BY created_at ASC",
      args: [id],
    });
    return NextResponse.json({ success: true, total: result.rows.length, fases: result.rows }, { headers: JSON_HEADERS });
  } catch (error) {
    console.error("Get fases error:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al obtener fases" }, { status: 500 });
  }
}

// POST: guardar o actualizar una fase (solo del dueño)
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const { id } = await params;

    const expediente = await obtenerExpedientePropio(id, auth.id);
    if (!expediente) return noEncontrado();

    const { fase, datos } = await req.json();
    if (!fase || !datos) {
      return NextResponse.json({ error: "VALIDATION_ERROR", message: "fase y datos son requeridos" }, { status: 400 });
    }
    if (!FASES_VALIDAS.includes(String(fase))) {
      return NextResponse.json({ error: "VALIDATION_ERROR", message: "Fase no válida" }, { status: 400 });
    }
    const datosJson = typeof datos === "string" ? datos : JSON.stringify(datos);
    if (datosJson.length > MAX_BYTES_FASE) {
      return NextResponse.json({ error: "VALIDATION_ERROR", message: "El contenido de la fase es demasiado grande" }, { status: 413 });
    }

    const db = getDb();
    const faseId = uuidv4();
    await db.execute({
      sql: `INSERT INTO expediente_fases (id, expediente_id, fase, datos) VALUES (?, ?, ?, ?)
            ON CONFLICT (expediente_id, fase) DO UPDATE SET datos = excluded.datos, updated_at = datetime('now')`,
      args: [faseId, id, fase, datosJson],
    });
    await db.execute({ sql: "UPDATE expedientes SET updated_at = datetime('now') WHERE id = ?", args: [id] });

    return NextResponse.json({ success: true, action: "saved" }, { headers: JSON_HEADERS });
  } catch (error) {
    console.error("Post fase error:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al guardar fase" }, { status: 500 });
  }
}
