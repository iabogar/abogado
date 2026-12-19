import { NextRequest, NextResponse } from "next/server";
import { enviarReportesMonitoreo } from "@/lib/reporte-monitoreo";

export const dynamic = "force-dynamic";

// GET: lo llama el cron de Vercel una vez al día. Exige CRON_SECRET para que nadie más pueda dispararlo.
export async function GET(req: NextRequest) {
  const secreto = process.env.CRON_SECRET;
  if (!secreto) {
    return NextResponse.json({ error: "CONFIG", message: "Falta CRON_SECRET en el servidor" }, { status: 500 });
  }
  if (req.headers.get("authorization") !== `Bearer ${secreto}`) {
    return NextResponse.json({ error: "UNAUTHORIZED", message: "No autorizado" }, { status: 401 });
  }

  try {
    const resultado = await enviarReportesMonitoreo();
    return NextResponse.json({ success: true, ...resultado });
  } catch (error: any) {
    console.error("Error en cron de reporte de monitoreo:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "No se pudo generar el reporte" }, { status: 500 });
  }
}