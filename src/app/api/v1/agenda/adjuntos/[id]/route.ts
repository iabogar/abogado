import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/turso";
import { requireAuth } from "@/lib/middleware";
import { accesoEvento } from "@/lib/agenda-servidor";

export const runtime = "nodejs";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const { id } = await params;
    const db = getDb();
    const r = await db.execute({ sql: "SELECT * FROM agenda_adjuntos WHERE id = ?", args: [id] });
    if (r.rows.length === 0) {
      return NextResponse.json({ error: "NOT_FOUND", message: "Adjunto no encontrado" }, { status: 404 });
    }
    const adjunto = r.rows[0] as any;
    const acceso = await accesoEvento(adjunto.evento_id, auth.id);
    if (!acceso) {
      return NextResponse.json({ error: "NOT_FOUND", message: "Adjunto no encontrado" }, { status: 404 });
    }
    const bytes = Buffer.from(String(adjunto.datos_base64 || ""), "base64");
    const nombre = String(adjunto.nombre || "archivo").replace(/["\r\n]/g, "_");
    return new NextResponse(new Uint8Array(bytes), {
      status: 200,
      headers: {
        "Content-Type": adjunto.tipo_mime || "application/octet-stream",
        "Content-Length": String(bytes.length),
        "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(nombre)}`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error: any) {
    console.error("GET descarga adjunto agenda:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al descargar el archivo" }, { status: 500 });
  }
}
