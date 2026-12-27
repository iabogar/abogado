import { NextRequest, NextResponse } from "next/server";
import type { FacetasDirectorio } from "@/lib/directorio/tipos";

const API_FACETAS = "https://api.neojuridico.com/api/judicial-directory/facets";
export const maxDuration = 20;

const listaDeTextos = (valor: unknown): string[] =>
  Array.isArray(valor) ? valor.map((item) => String(item ?? "")).filter(Boolean) : [];

export async function GET(request: NextRequest) {
  const departamento = request.nextUrl.searchParams.get("departamento")?.trim().slice(0, 80) ?? "";
  const destino = new URL(API_FACETAS);
  if (departamento) destino.searchParams.set("departamento", departamento);

  try {
    const res = await fetch(destino, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(12000),
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      return NextResponse.json(
        { message: "No se pudieron cargar los filtros del directorio judicial." },
        { status: 502 }
      );
    }

    const data = await res.json();
    const facetas: FacetasDirectorio = {
      departamentos: listaDeTextos(data?.departamentos),
      ciudades: listaDeTextos(data?.ciudades),
      especialidades: listaDeTextos(data?.especialidades),
      totalCount: Number(data?.totalCount) || 0,
      lastSyncDate: data?.lastSyncDate ? String(data.lastSyncDate) : null,
    };

    return NextResponse.json(facetas, {
      headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=3600" },
    });
  } catch (error) {
    console.error(
      "Error al consultar las facetas del directorio judicial:",
      error instanceof Error ? error.message : error
    );
    return NextResponse.json(
      { message: "No se pudo conectar con el directorio judicial. Intenta de nuevo." },
      { status: 502 }
    );
  }
}
