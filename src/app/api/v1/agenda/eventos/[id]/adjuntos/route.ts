import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { getDb } from "@/lib/turso";
import { requireAuth, JSON_HEADERS } from "@/lib/middleware";
import { accesoEvento } from "@/lib/agenda-servidor";

export const runtime = "nodejs";

const MAX_BYTES = 3 * 1024 * 1024; // 3 MB
const EXTENSIONES = new Set([
  "pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "txt", "csv",
  "jpg", "jpeg", "png", "webp", "gif", "zip", "rar", "eml", "msg",
]);

function extension(nombre: string): string {
  return (nombre.toLowerCase().split(".").pop() || "").trim();
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const { id } = await params;
    const acceso = await accesoEvento(id, auth.id);
    if (!acceso) return NextResponse.json({ error: "NOT_FOUND", message: "Evento no encontrado" }, { status: 404 });
    const r = await getDb().execute({
      sql: `SELECT id, evento_id, nombre, tipo_mime, tamano_bytes, categoria, subido_por, creado_en
            FROM agenda_adjuntos WHERE evento_id = ? ORDER BY creado_en DESC`,
      args: [id],
    });
    return NextResponse.json({ success: true, adjuntos: r.rows }, { headers: JSON_HEADERS });
  } catch (error: any) {
    console.error("GET adjuntos agenda:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al obtener adjuntos" }, { status: 500 });
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const { id } = await params;
    const acceso = await accesoEvento(id, auth.id);
    if (!acceso) return NextResponse.json({ error: "NOT_FOUND", message: "Evento no encontrado" }, { status: 404 });
    if (acceso.permiso !== "editar") {
      return NextResponse.json({ error: "FORBIDDEN", message: "No tienes permiso para adjuntar archivos" }, { status: 403 });
    }

    const form = await req.formData();
    const archivo = form.get("archivo");
    const categoria = String(form.get("categoria") || "adjunto") === "comprobante" ? "comprobante" : "adjunto";
    if (!(archivo instanceof File)) {
      return NextResponse.json({ error: "VALIDATION_ERROR", message: "Debes adjuntar un archivo" }, { status: 400 });
    }
    const ext = extension(archivo.name);
    if (!EXTENSIONES.has(ext)) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "Tipo de archivo no permitido. Usa PDF, Word, Excel, PowerPoint, imagen, TXT, CSV o ZIP." },
        { status: 400 }
      );
    }
    if (archivo.size > MAX_BYTES) {
      return NextResponse.json({ error: "VALIDATION_ERROR", message: "El archivo supera el límite de 3 MB" }, { status: 413 });
    }

    const buffer = Buffer.from(await archivo.arrayBuffer());
    const idAdjunto = uuidv4();
    const db = getDb();
    await db.execute({
      sql: `INSERT INTO agenda_adjuntos (id, evento_id, abogado_id, nombre, tipo_mime, tamano_bytes, datos_base64, categoria, subido_por)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        idAdjunto,
        id,
        acceso.evento.abogado_id,
        archivo.name.slice(0, 200),
        archivo.type || "application/octet-stream",
        archivo.size,
        buffer.toString("base64"),
        categoria,
        auth.id,
      ],
    });
    if (categoria === "comprobante") {
      await db.execute({
        sql: "UPDATE agenda_eventos SET comprobante_adjunto_id = ?, actualizado_en = datetime('now') WHERE id = ?",
        args: [idAdjunto, id],
      });
    }
    await db.execute({
      sql: "UPDATE agenda_eventos SET actualizado_en = datetime('now') WHERE id = ?",
      args: [id],
    });

    return NextResponse.json(
      {
        success: true,
        adjunto: {
          id: idAdjunto,
          evento_id: id,
          nombre: archivo.name,
          tipo_mime: archivo.type || "application/octet-stream",
          tamano_bytes: archivo.size,
          categoria,
        },
      },
      { status: 201, headers: JSON_HEADERS }
    );
  } catch (error: any) {
    console.error("POST adjunto agenda:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al adjuntar el archivo" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const { id } = await params;
    const acceso = await accesoEvento(id, auth.id);
    if (!acceso) return NextResponse.json({ error: "NOT_FOUND", message: "Evento no encontrado" }, { status: 404 });
    if (acceso.permiso !== "editar") {
      return NextResponse.json({ error: "FORBIDDEN", message: "No tienes permiso para eliminar archivos" }, { status: 403 });
    }
    const adjuntoId = new URL(req.url).searchParams.get("adjuntoId");
    if (!adjuntoId) return NextResponse.json({ error: "VALIDATION_ERROR", message: "adjuntoId requerido" }, { status: 400 });
    const db = getDb();
    await db.execute({
      sql: "DELETE FROM agenda_adjuntos WHERE id = ? AND evento_id = ?",
      args: [adjuntoId, id],
    });
    await db.execute({
      sql: "UPDATE agenda_eventos SET comprobante_adjunto_id = '' WHERE id = ? AND comprobante_adjunto_id = ?",
      args: [id, adjuntoId],
    });
    return NextResponse.json({ success: true }, { headers: JSON_HEADERS });
  } catch (error: any) {
    console.error("DELETE adjunto agenda:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al eliminar el archivo" }, { status: 500 });
  }
}
