import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { getDb } from "@/lib/turso";
import { requireAuth, obtenerExpedientePropio, noEncontrado, JSON_HEADERS } from "@/lib/middleware";
import { consultarRadicado, CromaError } from "@/lib/croma-rama";

async function registrarAuditoria(abogadoId: string, expedienteId: string, radicado: string, accion: string, detalle: string) {
  await getDb().execute({
    sql: "INSERT INTO monitoreo_auditoria (id, abogado_id, expediente_id, radicado, accion, detalle) VALUES (?, ?, ?, ?, ?, ?)",
    args: [randomUUID(), abogadoId, expedienteId, radicado, accion, detalle],
  });
}

// GET: última consulta guardada del expediente y sus actuaciones (ya redactadas)
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const { id } = await params;

    const expediente = await obtenerExpedientePropio(id, auth.id);
    if (!expediente) return noEncontrado();

    const db = getDb();
    const r = await db.execute({
      sql: "SELECT * FROM monitoreo_consultas WHERE expediente_id = ? ORDER BY consultado_at DESC LIMIT 1",
      args: [id],
    });
    const consulta = (r.rows[0] as any) || null;

    let actuaciones: any[] = [];
    if (consulta) {
      const a = await db.execute({
        sql: "SELECT secuencia, fecha, tipo, resumen FROM monitoreo_actuaciones WHERE expediente_id = ? ORDER BY secuencia DESC",
        args: [id],
      });
      actuaciones = a.rows as any[];
    }

    return NextResponse.json({ consulta, actuaciones }, { headers: JSON_HEADERS });
  } catch (error: any) {
    console.error("Error leyendo monitoreo:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "No se pudo leer el monitoreo" }, { status: 500 });
  }
}

// POST: consulta el radicado en Croma y guarda el resultado, solo si el cliente dio consentimiento
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const { id } = await params;

    const expediente = await obtenerExpedientePropio(id, auth.id);
    if (!expediente) return noEncontrado();

    const radicado = String(expediente.radicado || "");
    if (!radicado) {
      return NextResponse.json({ error: "SIN_RADICADO", message: "Este expediente no tiene radicado registrado" }, { status: 400 });
    }

    if (!expediente.consentimiento_fecha) {
      await registrarAuditoria(auth.id, id, radicado, "consulta_rechazada", "Sin consentimiento registrado");
      return NextResponse.json({ error: "SIN_CONSENTIMIENTO", message: "El cliente no ha autorizado la consulta de sus procesos" }, { status: 403 });
    }

    await registrarAuditoria(auth.id, id, radicado, "consulta_iniciada", "");

    let resultado;
    try {
      resultado = await consultarRadicado(radicado);
    } catch (error: any) {
      const mensaje = error instanceof CromaError ? error.message : "Error desconocido al consultar";
      await registrarAuditoria(auth.id, id, radicado, "consulta_fallida", mensaje);
      return NextResponse.json({ error: "CROMA_ERROR", message: mensaje }, { status: 502 });
    }

    const db = getDb();
    const consultaId = randomUUID();
    await db.execute({
      sql: `INSERT INTO monitoreo_consultas
        (id, expediente_id, abogado_id, radicado, despacho, departamento, fecha_inicio, ultima_actuacion, partes, total_actuaciones, origen)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        consultaId, id, auth.id, radicado,
        resultado.despacho, resultado.departamento, resultado.fechaInicio, resultado.ultimaActuacion,
        resultado.partes, resultado.totalActuaciones, "manual",
      ],
    });

    for (const act of resultado.actuaciones) {
      await db.execute({
        sql: `INSERT OR IGNORE INTO monitoreo_actuaciones
          (id, consulta_id, expediente_id, actuacion_externa_id, secuencia, fecha, tipo, resumen)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [randomUUID(), consultaId, id, act.id, act.secuencia, act.fecha, act.tipo, act.resumen],
      });
    }

    await registrarAuditoria(
      auth.id, id, radicado, "consulta_ok",
      `encontrado=${resultado.encontrado}; actuaciones_guardadas=${resultado.actuaciones.length}`
    );

    return NextResponse.json(
      { success: true, encontrado: resultado.encontrado, consultaId, totalActuaciones: resultado.totalActuaciones },
      { headers: JSON_HEADERS }
    );
  } catch (error: any) {
    console.error("Error consultando monitoreo:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "No se pudo completar la consulta" }, { status: 500 });
  }
}