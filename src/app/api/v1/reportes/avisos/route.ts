import { NextRequest, NextResponse } from "next/server";
import { requireAuth, JSON_HEADERS } from "@/lib/middleware";
import {
  asegurarTablasReportes,
  listarAvisos,
  marcarAvisosLeidos,
  marcarTodosLosAvisosLeidos,
} from "@/lib/reportes/datos";
import type { AvisosRespuesta } from "@/lib/reportes/tipos";

export const dynamic = "force-dynamic";

function esVerdadero(valor: string | null): boolean {
  return valor === null || ["1", "true", "si", "sí"].includes(valor.toLowerCase());
}

// GET /api/v1/reportes/avisos?page=1&pageSize=20&soloNoLeidos=1
export async function GET(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;

    await asegurarTablasReportes();
    const { searchParams } = new URL(req.url);
    const pageRaw = Number(searchParams.get("page") || searchParams.get("pagina") || "1");
    const pageSizeRaw = Number(searchParams.get("pageSize") || "20");
    const pageSize = Math.min(50, Math.max(1, Math.round(Number.isFinite(pageSizeRaw) ? pageSizeRaw : 20)));
    const soloNoLeidos = esVerdadero(searchParams.get("soloNoLeidos"));

    const todos = await listarAvisos(auth.id);
    const unreadCount = todos.filter((a) => !a.leido).length;
    const filtrados = soloNoLeidos ? todos.filter((a) => !a.leido) : todos;
    const totalPages = Math.ceil(filtrados.length / pageSize);
    const page =
      totalPages > 0
        ? Math.min(totalPages, Math.max(1, Math.round(Number.isFinite(pageRaw) ? pageRaw : 1)))
        : 1;
    const inicio = (page - 1) * pageSize;
    const items = filtrados.slice(inicio, inicio + pageSize);

    const respuesta: AvisosRespuesta = {
      items,
      totalCount: filtrados.length,
      unreadCount,
      page,
      pageSize,
      totalPages,
    };
    return NextResponse.json(respuesta, { headers: JSON_HEADERS });
  } catch (error: any) {
    console.error("Error listando avisos:", error);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "No se pudieron cargar los avisos" },
      { status: 500, headers: JSON_HEADERS }
    );
  }
}

// POST /api/v1/reportes/avisos { accion: "marcar", id } | { accion: "marcar-todas" }
export async function POST(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;

    const body = await req.json().catch(() => null);
    const accion = body?.accion;
    if (accion === "marcar") {
      const id = typeof body?.id === "string" ? body.id.trim() : "";
      if (!id || id.length > 220) {
        return NextResponse.json(
          { error: "VALIDATION_ERROR", message: "El aviso indicado no es válido" },
          { status: 400, headers: JSON_HEADERS }
        );
      }
      await marcarAvisosLeidos(auth.id, [id]);
    } else if (accion === "marcar-todas") {
      await marcarTodosLosAvisosLeidos(auth.id);
    } else {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "Acción no válida" },
        { status: 400, headers: JSON_HEADERS }
      );
    }

    const todos = await listarAvisos(auth.id);
    return NextResponse.json(
      { success: true, unreadCount: todos.filter((a) => !a.leido).length },
      { headers: JSON_HEADERS }
    );
  } catch (error: any) {
    console.error("Error actualizando avisos:", error);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "No se pudo guardar el estado del aviso" },
      { status: 500, headers: JSON_HEADERS }
    );
  }
}
