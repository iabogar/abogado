import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/turso";
import { requireAuth } from "@/lib/middleware";

// PUT: Actualizar plantilla
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;

    const { id } = await params;
    const body = await req.json();
    const { nombre, descripcion, contenido, campos_requeridos, area } = body;

    const db = getDb();

    const check = await db.execute({
      sql: "SELECT usuario_id FROM plantillas WHERE id = ?",
      args: [id],
    });

    if (check.rows.length === 0) {
      return NextResponse.json({ error: "NOT_FOUND", message: "Plantilla no encontrada" }, { status: 404 });
    }

    const plantilla = check.rows[0] as any;
    if (plantilla.usuario_id !== auth.id) {
      return NextResponse.json({ error: "FORBIDDEN", message: "No puedes editar esta plantilla" }, { status: 403 });
    }

    await db.execute({
      sql: `UPDATE plantillas 
            SET nombre = ?, descripcion = ?, contenido = ?, campos_requeridos = ?, area = ?
            WHERE id = ?`,
      args: [nombre, descripcion || "", contenido, campos_requeridos || "", area || "procedimental", id],
    });

    return NextResponse.json(
      { success: true, message: "Plantilla actualizada" },
      { headers: { "Content-Type": "application/json; charset=utf-8" } }
    );
  } catch (error: any) {
    console.error("Error actualizando plantilla:", error);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: error.message },
      { status: 500 }
    );
  }
}

// DELETE: Eliminar plantilla
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;

    const { id } = await params;
    const db = getDb();

    const check = await db.execute({
      sql: "SELECT usuario_id FROM plantillas WHERE id = ?",
      args: [id],
    });

    if (check.rows.length === 0) {
      return NextResponse.json({ error: "NOT_FOUND", message: "Plantilla no encontrada" }, { status: 404 });
    }

    const plantilla = check.rows[0] as any;
    if (plantilla.usuario_id !== auth.id) {
      return NextResponse.json({ error: "FORBIDDEN", message: "No puedes eliminar esta plantilla" }, { status: 403 });
    }

    await db.execute({
      sql: "DELETE FROM plantillas WHERE id = ?",
      args: [id],
    });

    return NextResponse.json(
      { success: true, message: "Plantilla eliminada" },
      { headers: { "Content-Type": "application/json; charset=utf-8" } }
    );
  } catch (error: any) {
    console.error("Error eliminando plantilla:", error);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: error.message },
      { status: 500 }
    );
  }
}