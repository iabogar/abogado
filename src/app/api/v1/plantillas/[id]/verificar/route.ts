import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/turso";
import { requireAuth } from "@/lib/middleware";

// Solo abogados con tarjeta profesional verificada pueden certificar plantillas
async function puedeCertificar(userId: string): Promise<boolean> {
  const res = await getDb().execute({
    sql: "SELECT tarjeta_verificada FROM abogados WHERE id = ?",
    args: [userId],
  });
  if (res.rows.length === 0) return false;
  return Number((res.rows[0] as any).tarjeta_verificada) === 1;
}

async function cargarPlantilla(id: string) {
  const res = await getDb().execute({
    sql: "SELECT id, fuentes_revisadas FROM plantillas WHERE id = ?",
    args: [id],
  });
  return res.rows.length === 0 ? null : (res.rows[0] as any);
}

// POST: marcar la plantilla como verificada por el abogado
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;

    if (!(await puedeCertificar(auth.id))) {
      return NextResponse.json({ error: "FORBIDDEN", message: "Solo abogados con tarjeta verificada pueden certificar plantillas" }, { status: 403 });
    }

    const { id } = await params;
    const plantilla = await cargarPlantilla(id);
    if (!plantilla) {
      return NextResponse.json({ error: "NOT_FOUND", message: "Plantilla no encontrada" }, { status: 404 });
    }
    if (Number(plantilla.fuentes_revisadas) !== 1) {
      return NextResponse.json({ error: "SIN_FUENTES", message: "Primero deben revisarse las fuentes de la plantilla" }, { status: 409 });
    }

    await getDb().execute({
      sql: "UPDATE plantillas SET verificado = 1, verificado_por = ?, verificado_at = ? WHERE id = ?",
      args: [auth.id, new Date().toISOString(), id],
    });
    return NextResponse.json({ ok: true, verificado: 1 });
  } catch (error) {
    console.error("Error verificando plantilla:", error);
    return NextResponse.json({ error: "INTERNAL", message: "Error al verificar la plantilla" }, { status: 500 });
  }
}

// PATCH: marcar o desmarcar la revisión de fuentes (paso previo a la verificación)
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;

    if (!(await puedeCertificar(auth.id))) {
      return NextResponse.json({ error: "FORBIDDEN", message: "Solo abogados con tarjeta verificada pueden revisar las fuentes" }, { status: 403 });
    }

    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    const fuentes = Number(body?.fuentes_revisadas);
    if (fuentes !== 0 && fuentes !== 1) {
      return NextResponse.json({ error: "VALIDATION", message: "fuentes_revisadas debe ser 0 o 1" }, { status: 400 });
    }

    const plantilla = await cargarPlantilla(id);
    if (!plantilla) {
      return NextResponse.json({ error: "NOT_FOUND", message: "Plantilla no encontrada" }, { status: 404 });
    }

    if (fuentes === 1) {
      await getDb().execute({
        sql: "UPDATE plantillas SET fuentes_revisadas = 1 WHERE id = ?",
        args: [id],
      });
    } else {
      // Si se retira la revisión de fuentes, la verificación deja de ser válida.
      await getDb().execute({
        sql: "UPDATE plantillas SET fuentes_revisadas = 0, verificado = 0, verificado_por = NULL, verificado_at = NULL WHERE id = ?",
        args: [id],
      });
    }
    return NextResponse.json({ ok: true, fuentes_revisadas: fuentes });
  } catch (error) {
    console.error("Error actualizando fuentes revisadas:", error);
    return NextResponse.json({ error: "INTERNAL", message: "Error al actualizar las fuentes revisadas" }, { status: 500 });
  }
}

// DELETE: quitar la verificación
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;

    if (!(await puedeCertificar(auth.id))) {
      return NextResponse.json({ error: "FORBIDDEN", message: "Solo abogados con tarjeta verificada pueden quitar la certificacion" }, { status: 403 });
    }

    const { id } = await params;
    const plantilla = await cargarPlantilla(id);
    if (!plantilla) {
      return NextResponse.json({ error: "NOT_FOUND", message: "Plantilla no encontrada" }, { status: 404 });
    }

    await getDb().execute({
      sql: "UPDATE plantillas SET verificado = 0, verificado_por = NULL, verificado_at = NULL WHERE id = ?",
      args: [id],
    });
    return NextResponse.json({ ok: true, verificado: 0 });
  } catch (error) {
    console.error("Error quitando verificacion de plantilla:", error);
    return NextResponse.json({ error: "INTERNAL", message: "Error al quitar la verificacion" }, { status: 500 });
  }
}