// Reporte diario de expedientes activos sin movimiento, según la última consulta guardada.
// No llama a Croma: solo lee lo que ya está en monitoreo_consultas, para no gastar cuota.
import { randomUUID } from "crypto";
import { getDb } from "@/lib/turso";
import { enviarCorreo, escaparHtml } from "@/lib/correo";

export const DIAS_SIN_MOVIMIENTO = (() => { const v = process.env.DIAS_SIN_MOVIMIENTO; return v !== undefined && v.trim() !== "" && !isNaN(Number(v)) ? Number(v) : 60; })();

interface FilaBase {
  expediente_id: string;
  abogado_id: string;
  numero: string;
  cliente: string;
  radicado: string;
  despacho: string;
  ultima_actuacion: string | null;
  consultado_at: string;
  email: string;
  nombre: string;
}

interface FilaReporte extends FilaBase {
  dias: number;
}

function diasDesde(fecha: string): number {
  const inicio = new Date(fecha + "T00:00:00Z").getTime();
  return Math.floor((Date.now() - inicio) / 86400000);
}

function construirHtml(nombre: string, filas: FilaReporte[]): string {
  const cuerpo = filas
    .map(
      (f) => `<tr>
        <td style="padding:6px;border:1px solid #ddd">${escaparHtml(f.numero)}</td>
        <td style="padding:6px;border:1px solid #ddd">${escaparHtml(f.cliente)}</td>
        <td style="padding:6px;border:1px solid #ddd">${escaparHtml(f.radicado)}</td>
        <td style="padding:6px;border:1px solid #ddd">${escaparHtml(f.despacho) || "—"}</td>
        <td style="padding:6px;border:1px solid #ddd">${escaparHtml(f.ultima_actuacion)}</td>
        <td style="padding:6px;border:1px solid #ddd">${f.dias}</td>
        <td style="padding:6px;border:1px solid #ddd">${escaparHtml(f.consultado_at)}</td>
      </tr>`
    )
    .join("");

  return `
    <p>Hola ${escaparHtml(nombre)}, estos expedientes activos llevan ${DIAS_SIN_MOVIMIENTO} días o más sin movimiento según la última consulta guardada en IAbogados.</p>
    <table style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:13px">
      <thead>
        <tr>
          <th style="padding:6px;border:1px solid #ddd">Expediente</th>
          <th style="padding:6px;border:1px solid #ddd">Cliente</th>
          <th style="padding:6px;border:1px solid #ddd">Radicado</th>
          <th style="padding:6px;border:1px solid #ddd">Juzgado</th>
          <th style="padding:6px;border:1px solid #ddd">Última actuación</th>
          <th style="padding:6px;border:1px solid #ddd">Días</th>
          <th style="padding:6px;border:1px solid #ddd">Última consulta</th>
        </tr>
      </thead>
      <tbody>${cuerpo}</tbody>
    </table>
    <p style="font-size:12px;color:#666">Los datos vienen de la Rama Judicial y pueden estar atrasados si el despacho no ha publicado. Revisa cada caso antes de actuar.</p>
  `;
}

export async function enviarReportesMonitoreo(): Promise<{ abogados: number; expedientes: number; errores: number }> {
  const db = getDb();

  const r = await db.execute({
    sql: `SELECT e.id AS expediente_id, e.abogado_id, e.numero, e.cliente, e.radicado,
            c.despacho, c.ultima_actuacion, c.consultado_at, a.email, a.nombre
          FROM expedientes e
          JOIN abogados a ON a.id = e.abogado_id
          JOIN monitoreo_consultas c ON c.expediente_id = e.id
          WHERE e.estado = 'activo' AND e.radicado != ''
            AND c.id = (
              SELECT c2.id FROM monitoreo_consultas c2
              WHERE c2.expediente_id = e.id
              ORDER BY c2.consultado_at DESC LIMIT 1
            )`,
    args: [],
  });

  const filas: FilaReporte[] = (r.rows as unknown as FilaBase[])
    .filter((f) => f.ultima_actuacion && diasDesde(f.ultima_actuacion) >= DIAS_SIN_MOVIMIENTO)
    .map((f) => ({ ...f, dias: diasDesde(f.ultima_actuacion as string) }));

  const porAbogado = new Map<string, { email: string; nombre: string; filas: FilaReporte[] }>();
  for (const f of filas) {
    const grupo = porAbogado.get(f.abogado_id) ?? { email: f.email, nombre: f.nombre, filas: [] };
    grupo.filas.push(f);
    porAbogado.set(f.abogado_id, grupo);
  }

  let errores = 0;
  for (const [abogadoId, grupo] of porAbogado) {
    try {
      await enviarCorreo({
        para: grupo.email,
        asunto: `IAbogados: ${grupo.filas.length} expediente(s) sin movimiento`,
        html: construirHtml(grupo.nombre, grupo.filas),
      });
      for (const f of grupo.filas) {
        await db.execute({
          sql: "INSERT INTO monitoreo_auditoria (id, abogado_id, expediente_id, radicado, accion, detalle) VALUES (?, ?, ?, ?, ?, ?)",
          args: [randomUUID(), abogadoId, f.expediente_id, f.radicado, "reporte_enviado", `dias_sin_movimiento=${f.dias}`],
        });
      }
    } catch (error) {
      errores++;
      console.error("Error enviando reporte de monitoreo a un abogado:", error);
    }
  }

  return { abogados: porAbogado.size, expedientes: filas.length, errores };
}