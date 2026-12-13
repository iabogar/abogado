import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/turso";

export async function GET(req: NextRequest) {
  try {
    const db = getDb();
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q") || "";
    const area = searchParams.get("area") || "";

    let sql = "SELECT * FROM glosario WHERE 1=1";
    const args: any[] = [];

    if (q.trim()) {
      sql += " AND (termino LIKE ? OR definicion LIKE ? OR sinonimos LIKE ?)";
      args.push(`%${q}%`, `%${q}%`, `%${q}%`);
    }

    if (area.trim()) {
      sql += " AND area LIKE ?";
      args.push(`%${area}%`);
    }

    sql += " ORDER BY termino ASC";

    const result = await db.execute({ sql, args });

    return NextResponse.json(
      { success: true, total: result.rows.length, terminos: result.rows },
      { headers: { "Content-Type": "application/json; charset=utf-8" } }
    );
  } catch (error: any) {
    console.error("Error en /glosario:", error);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: error.message },
      { status: 500 }
    );
  }
}