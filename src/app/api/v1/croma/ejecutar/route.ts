import { NextRequest, NextResponse } from "next/server";
import { requireAuth, JSON_HEADERS } from "@/lib/middleware";
import { limitarPorIP } from "@/lib/rate-limit";
import { obtenerEndpoint, obtenerEndpointPorRuta } from "@/lib/croma/catalogo";
import { validarCuerpo } from "@/lib/croma/validacion";
import { ejecutarEnCroma, interpretarErrorCroma, ErrorCroma } from "@/lib/croma/servidor";

// Las consultas en vivo de Croma pueden tardar; el proxy espera hasta 50 s.
export const maxDuration = 60;

const MAX_CUERPO_BYTES = 200_000;

function respuestaError(status: number, error: string, message: string, details?: unknown) {
  return NextResponse.json(
    { ok: false, status, error, message, ...(details !== undefined ? { details } : {}) },
    { status, headers: JSON_HEADERS }
  );
}

// POST: ejecuta un servicio del catálogo de Croma. El cliente solo envía el id
// (o la ruta) del servicio y el cuerpo; la URL y la clave viven en el servidor.
export async function POST(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;

    const limite = limitarPorIP(req, `croma-ejecutar-${auth.id}`, 30, 60);
    if (limite) return limite;

    const texto = await req.text();
    if (texto.length > MAX_CUERPO_BYTES) {
      return respuestaError(413, "SOLICITUD_GRANDE", "La consulta es demasiado grande.");
    }

    let payload: any;
    try {
      payload = texto ? JSON.parse(texto) : {};
    } catch {
      return respuestaError(400, "JSON_INVALIDO", "El cuerpo de la solicitud no es JSON válido.");
    }
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      return respuestaError(400, "SOLICITUD_INVALIDA", "Solicitud inválida.");
    }

    const id = typeof payload.endpointId === "string" ? payload.endpointId : "";
    const ruta = typeof payload.endpoint === "string" ? payload.endpoint : "";
    const endpoint = (id ? obtenerEndpoint(id) : null) ?? (ruta ? obtenerEndpointPorRuta(ruta) : null);
    if (!endpoint) {
      return respuestaError(404, "ENDPOINT_NO_ENCONTRADO", "El servicio solicitado no existe en el catálogo de Croma.");
    }

    const validacion = validarCuerpo(endpoint, payload.body ?? {});
    if (!validacion.ok) {
      return NextResponse.json(
        {
          ok: false,
          status: 400,
          error: "PARAMETROS_INVALIDOS",
          message: validacion.errores[0] ?? "Revisa los campos de la consulta.",
          details: { errores: validacion.errores },
        },
        { status: 400, headers: JSON_HEADERS }
      );
    }

    const res = await ejecutarEnCroma(endpoint, validacion.cuerpo);
    const info = {
      id: endpoint.id,
      name: endpoint.name,
      path: endpoint.path,
      country: endpoint.country,
      source: endpoint.source,
    };

    if (res.status >= 200 && res.status < 300) {
      return NextResponse.json(
        {
          ok: true,
          status: res.status,
          endpoint: info,
          durationMs: res.durationMs,
          meta: res.meta,
          response: res.body,
        },
        { status: res.status === 202 ? 202 : 200, headers: JSON_HEADERS }
      );
    }

    const interpretado = interpretarErrorCroma(res.status, res.body);
    return NextResponse.json(
      {
        ok: false,
        status: interpretado.status,
        endpoint: info,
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
    console.error("Error en consulta Croma:", error instanceof Error ? error.message : error);
    return respuestaError(500, "INTERNAL_ERROR", "No se pudo completar la consulta con Croma.");
  }
}
