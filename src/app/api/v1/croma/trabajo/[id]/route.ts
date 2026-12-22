import { NextRequest, NextResponse } from "next/server";
import { requireAuth, JSON_HEADERS } from "@/lib/middleware";
import { limitarPorIP } from "@/lib/rate-limit";
import { consultarTrabajoEnCroma, interpretarErrorCroma, ErrorCroma } from "@/lib/croma/servidor";

export const maxDuration = 30;

const PATRON_ID = /^[A-Za-z0-9_-]{1,128}$/;

function respuestaError(status: number, error: string, message: string, details?: unknown) {
  return NextResponse.json(
    { ok: false, status, error, message, ...(details !== undefined ? { details } : {}) },
    { status, headers: JSON_HEADERS }
  );
}

// GET: consulta el estado de un trabajo asíncrono de Croma (GET /jobs/{id}).
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;

    const limite = limitarPorIP(req, `croma-trabajo-${auth.id}`, 120, 60);
    if (limite) return limite;

    const { id } = await params;
    if (typeof id !== "string" || !PATRON_ID.test(id)) {
      return respuestaError(400, "TRABAJO_INVALIDO", "Identificador de trabajo inválido.");
    }

    const res = await consultarTrabajoEnCroma(id);
    if (res.status >= 200 && res.status < 300) {
      return NextResponse.json(
        {
          ok: true,
          status: res.status,
          durationMs: res.durationMs,
          meta: res.meta,
          response: res.body,
        },
        { headers: JSON_HEADERS }
      );
    }

    const interpretado = interpretarErrorCroma(res.status, res.body);
    return NextResponse.json(
      {
        ok: false,
        status: interpretado.status,
        durationMs: res.durationMs,
        meta: res.meta,
        error: interpretado.error,
        message: interpretado.message,
        ...(interpretado.details !== undefined ? { details: interpretado.details } : {}),
      },
      { status: interpretado.status, headers: JSON_HEADERS }
    );
  } catch (error) {
    if (error instanceof ErrorCroma) {
      return respuestaError(error.status, error.codigo, error.message, error.detalles);
    }
    console.error("Error al consultar trabajo de Croma:", error instanceof Error ? error.message : error);
    return respuestaError(500, "INTERNAL_ERROR", "No se pudo consultar el estado del trabajo en Croma.");
  }
}
