import { NextRequest, NextResponse } from "next/server";
import { buscarInventario } from "@/lib/jurisprudencia/datos";

export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams;
    const page = Number.parseInt(params.get("page") ?? "1", 10);
    const pageSize = Number.parseInt(params.get("pageSize") ?? "25", 10);

    const respuesta = await buscarInventario({
      q: (params.get("q") ?? "").slice(0, 200),
      tipo: (params.get("tipo") ?? "").slice(0, 80),
      vigencia: (params.get("vigencia") ?? "").slice(0, 80),
      sector: (params.get("sector") ?? "").slice(0, 120),
      page: Number.isFinite(page) ? page : 1,
      pageSize: Number.isFinite(pageSize) ? pageSize : 25,
    });

    return NextResponse.json(respuesta, {
      headers: { "Content-Type": "application/json; charset=utf-8" },
    });
  } catch (error: unknown) {
    const mensaje = error instanceof Error ? error.message : "Error desconocido";
    console.error("Error en /api/v1/jurisprudencia/inventario:", mensaje);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "No se pudo consultar el inventario." },
      { status: 500 }
    );
  }
}
