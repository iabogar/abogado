import { NextRequest, NextResponse } from "next/server";
import type { DespachoJudicial, RespuestaDirectorio } from "@/lib/directorio/tipos";

const API_DIRECTORIO = "https://api.neojuridico.com/api/judicial-directory";
export const maxDuration = 20;

const limpiar = (valor: string | null, maximo: number) => {
  const texto = valor?.trim();
  return texto ? texto.slice(0, maximo) : "";
};

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const destino = new URL(API_DIRECTORIO);

  const search = limpiar(params.get("search"), 120);
  const departamento = limpiar(params.get("departamento"), 80);
  const ciudad = limpiar(params.get("ciudad"), 80);
  const especialidad = limpiar(params.get("especialidad"), 80);

  if (search) destino.searchParams.set("search", search);
  if (departamento) destino.searchParams.set("departamento", departamento);
  if (ciudad) destino.searchParams.set("ciudad", ciudad);
  if (especialidad) destino.searchParams.set("especialidad", especialidad);

  const paginaSolicitada = Number.parseInt(params.get("page") ?? "1", 10);
  const tamanoSolicitado = Number.parseInt(params.get("pageSize") ?? "20", 10);
  const pagina = Number.isFinite(paginaSolicitada) && paginaSolicitada > 0 ? paginaSolicitada : 1;
  const tamano = Number.isFinite(tamanoSolicitado)
    ? Math.min(100, Math.max(1, tamanoSolicitado))
    : 20;

  destino.searchParams.set("page", String(pagina));
  destino.searchParams.set("pageSize", String(tamano));

  try {
    const res = await fetch(destino, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(12000),
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      return NextResponse.json(
        { message: "No se pudo consultar el directorio judicial en este momento." },
        { status: 502 }
      );
    }

    const data = await res.json();
    const items: DespachoJudicial[] = Array.isArray(data?.items)
      ? data.items.map((item: Record<string, unknown>) => ({
          email: String(item?.email ?? ""),
          departamento: String(item?.departamento ?? ""),
          ciudad: String(item?.ciudad ?? ""),
          especialidad: String(item?.especialidad ?? ""),
          despacho: String(item?.despacho ?? ""),
          despachoCode: String(item?.despachoCode ?? ""),
          tipoCuenta: String(item?.tipoCuenta ?? ""),
        }))
      : [];

    const respuesta: RespuestaDirectorio = {
      items,
      totalCount: Number(data?.totalCount) || 0,
      page: Number(data?.page) || pagina,
      pageSize: Number(data?.pageSize) || tamano,
      totalPages: Number(data?.totalPages) || 0,
      hasPreviousPage: Boolean(data?.hasPreviousPage),
      hasNextPage: Boolean(data?.hasNextPage),
    };

    return NextResponse.json(respuesta, {
      headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=3600" },
    });
  } catch (error) {
    console.error(
      "Error al consultar el directorio judicial:",
      error instanceof Error ? error.message : error
    );
    return NextResponse.json(
      { message: "No se pudo conectar con el directorio judicial. Intenta de nuevo." },
      { status: 502 }
    );
  }
}
