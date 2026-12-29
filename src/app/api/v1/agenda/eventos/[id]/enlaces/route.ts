import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";
import { getDb } from "@/lib/turso";
import { requireAuth, JSON_HEADERS } from "@/lib/middleware";
import { accesoEvento } from "@/lib/agenda-servidor";

const enlaceSchema = z.object({
  titulo: z.string().trim().min(1, "El título del enlace es obligatorio").max(120),
  url: z.string().trim().min(1, "La URL es obligatoria").max(2000),
});

function urlSegura(valor: string): string {
  const v = valor.trim();
  if (/^https?:\/\//i.test(v)) return v;
  if (/^mailto:|^tel:/i.test(v)) return v;
  return `https://${v}`;
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const { id } = await params;
    const acceso = await accesoEvento(id, auth.id);
    if (!acceso) return NextResponse.json({ error: "NOT_FOUND", message: "Evento no encontrado" }, { status: 404 });
    const r = await getDb().execute({
      sql: "SELECT id, evento_id, titulo, url, creado_en FROM agenda_enlaces WHERE evento_id = ? ORDER BY creado_en ASC",
      args: [id],
    });
    return NextResponse.json({ success: true, enlaces: r.rows }, { headers: JSON_HEADERS });
  } catch (error: any) {
    console.error("GET enlaces agenda:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al obtener enlaces" }, { status: 500 });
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
      return NextResponse.json({ error: "FORBIDDEN", message: "No tienes permiso para agregar enlaces" }, { status: 403 });
    }
    const parsed = enlaceSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message || "Datos inválidos" },
        { status: 400 }
      );
    }
    const idEnlace = uuidv4();
    const url = urlSegura(parsed.data.url);
    const db = getDb();
    await db.execute({
      sql: "INSERT INTO agenda_enlaces (id, evento_id, abogado_id, titulo, url) VALUES (?, ?, ?, ?, ?)",
      args: [idEnlace, id, acceso.evento.abogado_id, parsed.data.titulo, url],
    });
    await db.execute({
      sql: "UPDATE agenda_eventos SET actualizado_en = datetime('now') WHERE id = ?",
      args: [id],
    });
    return NextResponse.json(
      { success: true, enlace: { id: idEnlace, evento_id: id, titulo: parsed.data.titulo, url } },
      { status: 201, headers: JSON_HEADERS }
    );
  } catch (error: any) {
    console.error("POST enlace agenda:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al agregar el enlace" }, { status: 500 });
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
      return NextResponse.json({ error: "FORBIDDEN", message: "No tienes permiso para eliminar enlaces" }, { status: 403 });
    }
    const enlaceId = new URL(req.url).searchParams.get("enlaceId");
    if (!enlaceId) return NextResponse.json({ error: "VALIDATION_ERROR", message: "enlaceId requerido" }, { status: 400 });
    await getDb().execute({
      sql: "DELETE FROM agenda_enlaces WHERE id = ? AND evento_id = ?",
      args: [enlaceId, id],
    });
    return NextResponse.json({ success: true }, { headers: JSON_HEADERS });
  } catch (error: any) {
    console.error("DELETE enlace agenda:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al eliminar el enlace" }, { status: 500 });
  }
}
