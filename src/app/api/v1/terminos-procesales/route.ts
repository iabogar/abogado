import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/turso";

// GET: Listar términos procesales con búsqueda y filtro por área
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q") || "";
    const area = searchParams.get("area") || "";

    const db = getDb();

    let sql = `SELECT * FROM terminos_procesales WHERE activo = 1`;
    const args: any[] = [];

    if (q) {
      sql += ` AND (nombre LIKE ? OR descripcion LIKE ? OR norma_base LIKE ?)`;
      args.push(`%${q}%`, `%${q}%`, `%${q}%`);
    }

    if (area) {
      sql += ` AND area = ?`;
      args.push(area);
    }

    sql += ` ORDER BY nombre ASC`;

    const result = await db.execute({ sql, args });

    return NextResponse.json(
      {
        success: true,
        total: result.rows.length,
        terminos: result.rows,
      },
      { headers: { "Content-Type": "application/json; charset=utf-8" } }
    );
  } catch (error: any) {
    console.error("Error en GET terminos-procesales:", error.message);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "Error al obtener términos" },
      { status: 500 }
    );
  }
}