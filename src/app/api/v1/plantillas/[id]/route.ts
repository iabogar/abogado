import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/turso";
import { requireAuth } from "@/lib/middleware";

// Solo abogadas con tarjeta profesional verificada pueden revisar plantillas ajenas
async function puedeCertificar(userId: string): Promise<boolean> {
  const res = await getDb().execute({
    sql: "SELECT tarjeta_verificada FROM abogados WHERE id = ?",
    args: [userId],
  });
  if (res.rows.length === 0) return false;
  return Number((res.rows[0] as any).tarjeta_verificada) === 1;
}

// PUT: Actualizar plantilla.
// - El autor puede editar su plantilla.
// - Una abogada verificada puede editar cualquier plantilla y descartarla ({ activo: 0 }).
// Si cambia el contenido, la verificación de fuentes se reinicia: la plantilla vuelve a pendiente.
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;

    const { id } = await params;
    const body = await req.json();

    const db = getDb();

    const check = await db.execute({
      sql: "SELECT usuario_id, contenido FROM plantillas WHERE id = ?",
      args: [id],
    });

    if (check.rows.length === 0) {
      return NextResponse.json({ error: "NOT_FOUND", message: "Plantilla no encontrada" }, { status: 404 });
    }

    const plantilla = check.rows[0] as any;
    const esAutor = plantilla.usuario_id === auth.id;
    const esRevisora = !esAutor && (await puedeCertificar(auth.id));
    if (!esAutor && !esRevisora) {
      return NextResponse.json({ error: "FORBIDDEN", message: "No puedes editar esta plantilla" }, { status: 403 });
    }

    // Descartar: quita la plantilla del catálogo sin borrarla
    if (body.activo !== undefined) {
      await db.execute({
        sql: "UPDATE plantillas SET activo = ? WHERE id = ?",
        args: [body.activo ? 1 : 0, id],
      });
      return NextResponse.json({ success: true, message: body.activo ? "Plantilla activada" : "Plantilla descartada" });
    }

    const { nombre, descripcion, contenido, campos_requeridos, area } = body;
    const contenidoCambio = String(contenido ?? "") !== String(plantilla.contenido ?? "");

    await db.execute({
      sql: `UPDATE plantillas
            SET nombre = ?, descripcion = ?, contenido = ?, campos_requeridos = ?, area = ?
            WHERE id = ?`,
      args: [nombre, descripcion || "", contenido, campos_requeridos || "", area || "procedimental", id],
    });

    if (contenidoCambio) {
      await db.execute({
        sql: "UPDATE plantillas SET fuentes_revisadas = 0, verificado = 0, verificado_por = NULL, verificado_at = NULL WHERE id = ?",
        args: [id],
      });
    }

    return NextResponse.json(
      { success: true, message: contenidoCambio ? "Plantilla actualizada. Vuelve a verificar las fuentes." : "Plantilla actualizada" },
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

// DELETE: Eliminar plantilla (solo el autor)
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

    await db.execute({ sql: "DELETE FROM plantillas WHERE id = ?", args: [id] });
    return NextResponse.json({ success: true, message: "Plantilla eliminada" });
  } catch (error: any) {
    console.error("Error eliminando plantilla:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: error.message }, { status: 500 });
  }
}
