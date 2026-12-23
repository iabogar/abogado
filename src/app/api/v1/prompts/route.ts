import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/turso";

export async function GET(req: NextRequest) {
  try {
    const db = getDb();
    const { searchParams } = new URL(req.url);
    const categoria = searchParams.get("categoria") || "";
    const id = searchParams.get("id") || "";
    const soloConteo = searchParams.get("conteo") === "1";

    if (soloConteo) {
      const result = await db.execute({
        sql: "SELECT categoria, COUNT(*) AS total FROM prompts WHERE activo = 1 GROUP BY categoria",
        args: [],
      });
      const conteos: Record<string, number> = {};
      let total = 0;
      for (const row of result.rows) {
        const n = Number(row.total) || 0;
        conteos[String(row.categoria)] = n;
        total += n;
      }
      return NextResponse.json(
        { success: true, total, conteos },
        { headers: { "Content-Type": "application/json; charset=utf-8" } }
      );
    }

    if (id) {
      const result = await db.execute({
        sql: "SELECT * FROM prompts WHERE id = ? AND activo = 1",
        args: [id],
      });
      if (result.rows.length === 0) {
        return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
      }
      const p = result.rows[0] as any;
      return NextResponse.json(
        { success: true, prompt: { ...p, campos: JSON.parse(p.campos || "[]") } },
        { headers: { "Content-Type": "application/json; charset=utf-8" } }
      );
    }

    let sql = "SELECT id, categoria, titulo, descripcion, area, orden FROM prompts WHERE activo = 1";
    const args: any[] = [];

    if (categoria.trim()) {
      sql += " AND categoria = ?";
      args.push(categoria);
    }

    sql += " ORDER BY orden ASC";

    const result = await db.execute({ sql, args });

    return NextResponse.json(
      { success: true, total: result.rows.length, prompts: result.rows },
      { headers: { "Content-Type": "application/json; charset=utf-8" } }
    );
  } catch (error: any) {
    console.error("Error en /prompts:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: error.message }, { status: 500 });
  }
}