import { NextRequest, NextResponse } from "next/server";
import { requireAuth, JSON_HEADERS } from "@/lib/middleware";
import { buscarNormas, buscarSentencias } from "@/lib/busqueda-legal";

// Búsqueda de normas y sentencias en la base propia (texto completo, ranking BM25).
export async function GET(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;

    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q") || "").trim().slice(0, 300);
    const materia = (searchParams.get("materia") || "").trim().toLowerCase();
    if (q.length < 2) {
      return NextResponse.json({ error: "VALIDATION_ERROR", message: "Escribe al menos 2 caracteres" }, { status: 400 });
    }

    const [normas, sentencias] = await Promise.all([
      buscarNormas(q, { materia: materia && materia !== "todas" ? materia : undefined, limite: 15 }),
      buscarSentencias(q, 10),
    ]);

    // Se mantienen los nombres de campos que usa la pantalla de investigación
    const normasVista = normas.map((n) => ({
      id: n.id,
      tipo: n.nombre_norma,
      numero: n.alias,
      anio: n.vigencia,
      titulo: n.titulo || n.nombre_norma,
      articulo: `Art. ${n.articulo}`,
      contenido: n.contenido,
      materia: n.vigencia === "desconocida" ? "Vigencia por verificar" : `Vigencia: ${n.vigencia}`,
      fuente: n.url_fuente,
      url_fuente: n.url_fuente,
      notas_vigencia: n.notas_vigencia,
    }));
    const sentenciasVista = sentencias.map((s) => ({ ...s, fuente: s.url_fuente, norma_citada: "" }));

    return NextResponse.json(
      {
        success: true,
        total_normas: normasVista.length,
        total_sentencias: sentenciasVista.length,
        termino: q,
        normas: normasVista,
        sentencias: sentenciasVista,
      },
      { headers: JSON_HEADERS }
    );
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error en la búsqueda" }, { status: 500 });
  }
}
