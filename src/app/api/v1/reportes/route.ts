import { NextRequest, NextResponse } from "next/server";
import { requireAuth, JSON_HEADERS } from "@/lib/middleware";
import { generarReporte, fechaValida } from "@/lib/reportes/datos";
import { TIPOS_REPORTE, type TipoReporte } from "@/lib/reportes/tipos";

export const dynamic = "force-dynamic";

const TIPOS = new Set<string>(TIPOS_REPORTE.map((t) => t.value));

// GET /api/v1/reportes?tipo=...&dias=...&desde=...&hasta=...
export async function GET(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;

    const { searchParams } = new URL(req.url);
    const tipoParam = searchParams.get("tipo") || "";
    if (!TIPOS.has(tipoParam)) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "Tipo de reporte inválido" },
        { status: 400, headers: JSON_HEADERS }
      );
    }
    const tipo = tipoParam as TipoReporte;

    const diasParam = searchParams.get("dias");
    let dias: number | undefined;
    if (diasParam !== null && diasParam !== "") {
      const n = Number(diasParam);
      if (!Number.isFinite(n) || n < 1 || n > 3650) {
        return NextResponse.json(
          { error: "VALIDATION_ERROR", message: "El número de días no es válido" },
          { status: 400, headers: JSON_HEADERS }
        );
      }
      dias = Math.round(n);
    }

    const desdeParam = searchParams.get("desde");
    const hastaParam = searchParams.get("hasta");
    const desde = desdeParam || undefined;
    const hasta = hastaParam || undefined;
    if (desde !== undefined && !fechaValida(desde)) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "La fecha inicial debe tener el formato AAAA-MM-DD" },
        { status: 400, headers: JSON_HEADERS }
      );
    }
    if (hasta !== undefined && !fechaValida(hasta)) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "La fecha final debe tener el formato AAAA-MM-DD" },
        { status: 400, headers: JSON_HEADERS }
      );
    }
    if (tipo === "actividad" && desde && hasta && desde > hasta) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "La fecha inicial debe ser anterior o igual a la fecha final." },
        { status: 400, headers: JSON_HEADERS }
      );
    }

    const reporte = await generarReporte(auth.id, { tipo, dias, desde, hasta });
    return NextResponse.json(reporte, { headers: JSON_HEADERS });
  } catch (error: any) {
    console.error("Error generando reporte:", error);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "No se pudo generar el reporte. Intenta de nuevo." },
      { status: 500, headers: JSON_HEADERS }
    );
  }
}
