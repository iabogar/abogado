import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/turso";

/** Quita tildes y pasa a minusculas para comparar "accion" con "acción". */
function sinTildes(s: string) {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export async function GET(req: NextRequest) {
  try {
    const db = getDb();
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q") || "";
    const area = searchParams.get("area") || "";

    let sql = "SELECT * FROM glosario WHERE 1=1";
    const args: any[] = [];

    if (area.trim()) {
      sql += " AND area LIKE ?";
      args.push(`%${area}%`);
    }

    sql += " ORDER BY termino ASC";

    const result = await db.execute({ sql, args });

    // Cada palabra de la búsqueda debe aparecer en término, definición o sinónimos, sin importar tildes.
    // Las palabras de menos de 3 letras (de, la, y) se ignoran.
    const palabras = sinTildes(q)
      .split(/\s+/)
      .filter((p) => p.length >= 3);

    const filas = palabras.length === 0
      ? result.rows
      : result.rows.filter((row: any) => {
          const texto = sinTildes(`${row.termino || ""} ${row.definicion || ""} ${row.sinonimos || ""}`);
          return palabras.every((p) => texto.includes(p));
        });

    return NextResponse.json(
      { success: true, total: filas.length, terminos: filas },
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