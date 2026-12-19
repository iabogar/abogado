import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { getDb } from "@/lib/turso";
import { requireAuth, JSON_HEADERS } from "@/lib/middleware";
import { consultarLote, CromaError } from "@/lib/croma-rama";

const TAMANO_LOTE = 50;

async function registrarAuditoria(abogadoId: string, expedienteId: string, radicado: string, accion: string, detalle: string) {
  await getDb().execute({
    sql: "INSERT INTO monitoreo_auditoria (id, abogado_id, expediente_id, radicado, accion, detalle) VALUES (?, ?, ?, ?, ?, ?)",
    args: [randomUUID(), abogadoId, expedienteId, radicado, accion, detalle],
  });
}

// POST: consulta en Croma todos los expedientes activos del abogado que tienen radicado y consentimiento
export async function POST(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const db = getDb();

    const r = await db.execute({
      sql: `SELECT id, radicado, consentimiento_fecha FROM expedientes
        WHERE abogado_id = ? AND estado = 'activo' AND radicado != ''`,
      args: [auth.id],
    });
    const filas = r.rows as any[];
    const conConsentimiento = filas.filter((f) => String(f.consentimiento_fecha || "") !== "");
    const sinConsentimiento = filas.filter((f) => String(f.consentimiento_fecha || "") === "");

    for (const f of sinConsentimiento) {
      await registrarAuditoria(auth.id, String(f.id), String(f.radicado), "consulta_rechazada", "Sin consentimiento registrado (consulta en lote)");
    }

    let consultados = 0;
    let guardados = 0;
    let errores = 0;
    let actuacionesNuevas = 0;

    for (let i = 0; i < conConsentimiento.length; i += TAMANO_LOTE) {
      const grupo = conConsentimiento.slice(i, i + TAMANO_LOTE);
      const radicados = grupo.map((f) => String(f.radicado));

      let items;
      try {
        items = await consultarLote(radicados);
      } catch (error: any) {
        const mensaje = error instanceof CromaError ? error.message : "Error desconocido al consultar";
        for (const f of grupo) {
          await registrarAuditoria(auth.id, String(f.id), String(f.radicado), "consulta_fallida", mensaje);
        }
        errores += grupo.length;
        consultados += grupo.length;
        continue;
      }

      for (let j = 0; j < items.length; j++) {
        const item = items[j];
        const expedienteId = String(grupo[j].id);
        consultados++;

        if (!item.ok || !item.resultado) {
          errores++;
          await registrarAuditoria(auth.id, expedienteId, item.radicado, "consulta_fallida", item.error || "Sin respuesta");
          continue;
        }

        const resultado = item.resultado;
        const consultaId = randomUUID();
        await db.execute({
          sql: `INSERT INTO monitoreo_consultas
            (id, expediente_id, abogado_id, radicado, despacho, departamento, fecha_inicio, ultima_actuacion, partes, total_actuaciones, origen)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          args: [
            consultaId, expedienteId, auth.id, item.radicado,
            resultado.despacho, resultado.departamento, resultado.fechaInicio, resultado.ultimaActuacion,
            resultado.partes, resultado.totalActuaciones, "lote",
          ],
        });

        let nuevasEnEsteExpediente = 0;
        for (const act of resultado.actuaciones) {
          const ins = await db.execute({
            sql: `INSERT OR IGNORE INTO monitoreo_actuaciones
              (id, consulta_id, expediente_id, actuacion_externa_id, secuencia, fecha, tipo, resumen)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            args: [randomUUID(), consultaId, expedienteId, act.id, act.secuencia, act.fecha, act.tipo, act.resumen],
          });
          if (ins.rowsAffected > 0) nuevasEnEsteExpediente++;
        }

        actuacionesNuevas += nuevasEnEsteExpediente;
        guardados++;
        await registrarAuditoria(
          auth.id, expedienteId, item.radicado, "consulta_ok",
          `lote; encontrado=${resultado.encontrado}; actuaciones_nuevas=${nuevasEnEsteExpediente}`
        );
      }
    }

    return NextResponse.json(
      {
        success: true,
        total: filas.length,
        consultados,
        guardados,
        errores,
        sinConsentimiento: sinConsentimiento.length,
        actuacionesNuevas,
      },
      { headers: JSON_HEADERS }
    );
  } catch (error: any) {
    console.error("Error en consulta en lote:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "No se pudo completar la consulta en lote" }, { status: 500 });
  }
}
