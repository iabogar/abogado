import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/turso";

export async function GET(req: NextRequest) {
  try {
    const db = getDb();
    const { searchParams } = new URL(req.url);
    const tipoProceso = searchParams.get("tipo") || "";
    const area = searchParams.get("area") || "";

    let sql = "SELECT * FROM terminos_procesales WHERE activo = 1";
    const args: any[] = [];

    if (tipoProceso.trim()) {
      sql += " AND (tipo_proceso = ? OR tipo_proceso = 'general')";
      args.push(tipoProceso);
    }

    if (area.trim()) {
      sql += " AND area = ?";
      args.push(area);
    }

    sql += " ORDER BY dias ASC";

    const result = await db.execute({ sql, args });

    return NextResponse.json(
      { success: true, total: result.rows.length, terminos: result.rows },
      { headers: { "Content-Type": "application/json; charset=utf-8" } }
    );
  } catch (error: any) {
    console.error("Error en /terminos:", error);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: error.message },
      { status: 500 }
    );
  }
}