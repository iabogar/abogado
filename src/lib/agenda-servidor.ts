import { getDb } from "@/lib/turso";
import { enviarCorreo, escaparHtml } from "@/lib/correo";
import {
  AgendaConfig,
  AgendaEvento,
  formatearFechaHora,
  normalizarConfig,
  normalizarEvento,
  parseJSONSeguro,
  Recordatorio,
} from "@/lib/agenda";

export interface FirmaAccesible {
  id: string;
  nombre: string;
  permiso: "editar" | "leer";
  propia: boolean;
}

export async function asegurarConfig(abogadoId: string): Promise<AgendaConfig> {
  const db = getDb();
  const r = await db.execute({
    sql: "SELECT * FROM agenda_config WHERE abogado_id = ?",
    args: [abogadoId],
  });
  if (r.rows.length === 0) {
    await db.execute({
      sql: "INSERT OR IGNORE INTO agenda_config (abogado_id) VALUES (?)",
      args: [abogadoId],
    });
    const r2 = await db.execute({
      sql: "SELECT * FROM agenda_config WHERE abogado_id = ?",
      args: [abogadoId],
    });
    return normalizarConfig(r2.rows[0], abogadoId);
  }
  return normalizarConfig(r.rows[0], abogadoId);
}

export async function firmasAccesibles(abogadoId: string): Promise<FirmaAccesible[]> {
  const db = getDb();
  const propias = await db.execute({
    sql: "SELECT id, nombre FROM abogados WHERE id = ?",
    args: [abogadoId],
  });
  const nombrePropio = String((propias.rows[0] as any)?.nombre || "Mi agenda");
  const firmas: FirmaAccesible[] = [
    { id: abogadoId, nombre: nombrePropio, permiso: "editar", propia: true },
  ];
  const compartidas = await db.execute({
    sql: `SELECT e.abogado_id, e.permiso, a.nombre
          FROM agenda_equipo e
          JOIN abogados a ON a.id = e.abogado_id
          WHERE e.miembro_abogado_id = ? AND e.activo = 1`,
    args: [abogadoId],
  });
  for (const row of compartidas.rows as any[]) {
    if (row.abogado_id === abogadoId) continue;
    firmas.push({
      id: String(row.abogado_id),
      nombre: String(row.nombre || "Firma compartida"),
      permiso: row.permiso === "editar" ? "editar" : "leer",
      propia: false,
    });
  }
  return firmas;
}

export async function resolverPropietario(
  authId: string,
  solicitado?: string | null
): Promise<{ propietarioId: string; permiso: "editar" | "leer" } | null> {
  const firmas = await firmasAccesibles(authId);
  if (!solicitado) {
    const propia = firmas.find((f) => f.propia) || firmas[0];
    return propia ? { propietarioId: propia.id, permiso: propia.permiso } : null;
  }
  const firma = firmas.find((f) => f.id === solicitado);
  return firma ? { propietarioId: firma.id, permiso: firma.permiso } : null;
}

export async function esPropietarioAgenda(abogadoId: string, propietarioId: string): Promise<boolean> {
  return abogadoId === propietarioId;
}

export async function accesoEvento(
  eventoId: string,
  authId: string
): Promise<{ evento: any; permiso: "editar" | "leer" } | null> {
  const db = getDb();
  const r = await db.execute({
    sql: "SELECT * FROM agenda_eventos WHERE id = ?",
    args: [eventoId],
  });
  if (r.rows.length === 0) return null;
  const evento = r.rows[0] as any;
  const firmas = await firmasAccesibles(authId);
  const firma = firmas.find((f) => f.id === evento.abogado_id);
  if (!firma) return null;
  return { evento, permiso: firma.permiso };
}

export async function buscarConflictos(params: {
  propietarioId: string;
  responsableId: string;
  fechaInicio: string;
  fechaFin: string;
  excluirId?: string;
}): Promise<any[]> {
  const db = getDb();
  const args: any[] = [
    params.propietarioId,
    params.responsableId,
    params.fechaFin,
    params.fechaInicio,
  ];
  let sql = `SELECT id, titulo, tipo, fecha_inicio, fecha_fin, responsable_nombre
             FROM agenda_eventos
             WHERE abogado_id = ? AND responsable_id = ? AND estado != 'cancelado'
               AND fecha_inicio < ? AND fecha_fin > ?`;
  if (params.excluirId) {
    sql += " AND id != ?";
    args.push(params.excluirId);
  }
  sql += " ORDER BY fecha_inicio ASC LIMIT 5";
  const r = await db.execute({ sql, args });
  return r.rows as any[];
}

export async function obtenerDetalleEvento(eventoId: string, authId: string) {
  const acceso = await accesoEvento(eventoId, authId);
  if (!acceso) return null;
  const { evento, permiso } = acceso;
  const db = getDb();
  const adjuntos = await db.execute({
    sql: `SELECT id, evento_id, nombre, tipo_mime, tamano_bytes, categoria, subido_por, creado_en
          FROM agenda_adjuntos WHERE evento_id = ? ORDER BY creado_en DESC`,
    args: [eventoId],
  });
  const enlaces = await db.execute({
    sql: "SELECT id, evento_id, titulo, url, creado_en FROM agenda_enlaces WHERE evento_id = ? ORDER BY creado_en ASC",
    args: [eventoId],
  });
  let expediente: any = null;
  let actuaciones: any[] = [];
  let documentos: any[] = [];
  if (evento.expediente_id) {
    const exp = await db.execute({
      sql: `SELECT id, numero, cliente, asunto, juzgado, ciudad, radicado, contraparte, estado, area
            FROM expedientes WHERE id = ? AND abogado_id = ?`,
      args: [evento.expediente_id, evento.abogado_id],
    });
    expediente = exp.rows[0] || null;
    if (expediente) {
      try {
        const act = await db.execute({
          sql: "SELECT fecha, tipo, resumen FROM monitoreo_actuaciones WHERE expediente_id = ? ORDER BY fecha DESC, secuencia DESC LIMIT 15",
          args: [evento.expediente_id],
        });
        actuaciones = act.rows as any[];
      } catch {
        actuaciones = [];
      }
      try {
        const docs = await db.execute({
          sql: "SELECT id, nombre, tipo, tamano_bytes, created_at FROM expediente_documentos WHERE expediente_id = ? ORDER BY created_at DESC LIMIT 10",
          args: [evento.expediente_id],
        });
        documentos = docs.rows as any[];
      } catch {
        documentos = [];
      }
    }
  }
  const eventoNormalizado: AgendaEvento = normalizarEvento(evento);
  eventoNormalizado.adjuntos = adjuntos.rows as any[];
  eventoNormalizado.enlaces = enlaces.rows as any[];
  eventoNormalizado.expediente = expediente;
  return {
    evento: eventoNormalizado,
    permiso,
    actuaciones,
    documentos,
  };
}

function emailValido(valor: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor.trim());
}

/** Notifica por correo al integrante al que se le delega una tarea o evento. */
export async function notificarDelegacion(
  evento: { titulo: string; fecha_inicio: string; descripcion?: string },
  email: string,
  delegadoNombre = ""
): Promise<void> {
  if (!email || !emailValido(email)) return;
  try {
    await enviarCorreo({
      para: email.trim(),
      asunto: `Agenda IAbogados · Tarea delegada: ${evento.titulo}`,
      html: `<p>Hola${delegadoNombre ? ` ${escaparHtml(delegadoNombre)}` : ""},</p>
             <p>Se te ha delegado la siguiente tarea en la Agenda Jurídica de IAbogados:</p>
             <p><strong>${escaparHtml(evento.titulo)}</strong></p>
             <p>Fecha: ${escaparHtml(formatearFechaHora(evento.fecha_inicio))}</p>
             ${evento.descripcion ? `<p>${escaparHtml(evento.descripcion)}</p>` : ""}
             <p>Ingresa a tu agenda para confirmar su cumplimiento y adjuntar el comprobante si aplica.</p>`,
    });
  } catch (error) {
    console.warn("No se pudo notificar la delegación por correo:", error);
  }
}

/** Confirma al titular de la agenda que una tarea delegada fue marcada como cumplida. */
export async function notificarCumplimiento(
  evento: { titulo: string; fecha_inicio: string; nota_cierre?: string; comprobante_adjunto_id?: string },
  emailPropietario: string,
  completadoPor: string
): Promise<void> {
  if (!emailPropietario || !emailValido(emailPropietario)) return;
  try {
    await enviarCorreo({
      para: emailPropietario.trim(),
      asunto: `Agenda IAbogados · Tarea cumplida: ${evento.titulo}`,
      html: `<p>${escaparHtml(completadoPor)} marcó como cumplida la tarea:</p>
             <p><strong>${escaparHtml(evento.titulo)}</strong></p>
             <p>Fecha: ${escaparHtml(formatearFechaHora(evento.fecha_inicio))}</p>
             ${evento.nota_cierre ? `<p>Nota de cierre: ${escaparHtml(evento.nota_cierre)}</p>` : ""}
             <p>${evento.comprobante_adjunto_id ? "Se adjuntó un comprobante de cumplimiento en la agenda." : "No se adjuntó comprobante."}</p>`,
    });
  } catch (error) {
    console.warn("No se pudo notificar el cumplimiento por correo:", error);
  }
}

export function parsearRecordatoriosSeguro(valor: unknown): Recordatorio[] {
  const lista = parseJSONSeguro<any[]>(valor, []);
  if (!Array.isArray(lista)) return [];
  return lista
    .map((r) => ({
      minutos_antes: Number(r?.minutos_antes),
      canal: r?.canal,
    }))
    .filter(
      (r) =>
        Number.isFinite(r.minutos_antes) &&
        r.minutos_antes >= 0 &&
        ["push", "email", "whatsapp", "sms"].includes(String(r.canal))
    ) as Recordatorio[];
}
