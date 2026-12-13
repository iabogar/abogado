import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/turso";

export async function GET(req: NextRequest) {
  try {
    const db = getDb();

    const result = await db.execute({
      sql: "SELECT * FROM planes WHERE activo = 1 ORDER BY precio_mensual ASC",
      args: [],
    });

    return NextResponse.json(
      { success: true, planes: result.rows },
      { headers: { "Content-Type": "application/json; charset=utf-8" } }
    );
  } catch (error: any) {
    console.error("Error en /planes:", error);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: error.message },
      { status: 500 }
    );
  }
}