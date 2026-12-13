import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/turso";
import { verifyToken, getTokenFromHeader } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const db = getDb();
    const { searchParams } = new URL(req.url);
    const tipo = searchParams.get("tipo") || "";
    const incluirUsuario = searchParams.get("usuario") === "true";

    // Intentar obtener el usuario (opcional)
    const authHeader = req.headers.get("authorization");
    const token = getTokenFromHeader(authHeader);
    const usuario = token ? verifyToken(token) : null;

    let sql = "SELECT * FROM plantillas WHERE activo = 1";
    const args: any[] = [];

    if (tipo.trim()) {
      sql += " AND tipo = ?";
      args.push(tipo);
    }

    if (incluirUsuario && usuario) {
      // Incluir plantillas del sistema + las del usuario autenticado
      sql += " AND (usuario_id IS NULL OR usuario_id = ?)";
      args.push(usuario.id);
    } else {
      // Solo plantillas del sistema (público)
      sql += " AND usuario_id IS NULL";
    }

    sql += " ORDER BY nombre ASC";

    const result = await db.execute({ sql, args });

    return NextResponse.json(
      { success: true, total: result.rows.length, plantillas: result.rows },
      { headers: { "Content-Type": "application/json; charset=utf-8" } }
    );
  } catch (error: any) {
    console.error("Error en /plantillas:", error);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: error.message },
      { status: 500 }
    );
  }
}

// POST: Crear nueva plantilla (requiere autenticación)
export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization");
    const token = getTokenFromHeader(authHeader);
    const usuario = token ? verifyToken(token) : null;

    if (!usuario) {
      return NextResponse.json({ error: "UNAUTHORIZED", message: "No autenticado" }, { status: 401 });
    }

    const body = await req.json();
    const { tipo, nombre, descripcion, contenido, campos_requeridos, area } = body;

    if (!tipo || !nombre || !contenido) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "tipo, nombre y contenido son requeridos" },
        { status: 400 }
      );
    }

    const db = getDb();
    const id = `${tipo}-${Date.now()}`;

    await db.execute({
      sql: `INSERT INTO plantillas (id, tipo, nombre, descripcion, contenido, campos_requeridos, area, usuario_id, activo)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      args: [id, tipo, nombre, descripcion || "", contenido, campos_requeridos || "", area || "procedimental", usuario.id],
    });

    return NextResponse.json(
      { success: true, message: "Plantilla creada", id },
      { headers: { "Content-Type": "application/json; charset=utf-8" } }
    );
  } catch (error: any) {
    console.error("Error creando plantilla:", error);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: error.message },
      { status: 500 }
    );
  }
}