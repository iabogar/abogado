import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/turso";
import { requireAuth, JSON_HEADERS } from "@/lib/middleware";
import {
  accesoEvento,
  asegurarConfig,
  buscarConflictos,
  notificarCumplimiento,
  notificarDelegacion,
  obtenerDetalleEvento,
  parsearRecordatoriosSeguro,
} from "@/lib/agenda-servidor";
import {
  calcularVencimiento,
  normalizarFechaHora,
  opcionesDesdeConfig,
} from "@/lib/agenda";

const recordatorioSchema = z.object({
  minutos_antes: z.number().int().min(0).max(60 * 24 * 365),
  canal: z.enum(["push", "email", "whatsapp", "sms"]),
});

const patchSchema = z.object({
  titulo: z.string().trim().min(1).max(200).optional(),
  descripcion: z.string().max(5000).optional(),
  tipo: z
    .enum(["termino_perentorio", "audiencia", "cita_cliente", "diligencia_externa", "tarea_interna", "otro"])
    .optional(),
  estado: z.enum(["pendiente", "en_curso", "cumplido", "cancelado"]).optional(),
  fecha_inicio: z.string().optional(),
  fecha_fin: z.string().optional(),
  todo_el_dia: z.boolean().optional(),
  expediente_id: z.string().nullable().optional(),
  fecha_notificacion: z.string().optional(),
  dias_termino: z.union([z.number().int().min(0).max(10000), z.null()]).optional(),
  tipo_dias: z.enum(["habiles_judiciales", "habiles", "naturales"]).optional(),
  vencimiento: z.string().optional(),
  responsable_id: z.string().optional(),
  responsable_nombre: z.string().optional(),
  delegado_a: z.string().optional(),
  delegado_email: z.string().optional(),
  contraparte: z.string().optional(),
  juzgado: z.string().optional(),
  radicado: z.string().optional(),
  ubicacion: z.string().optional(),
  direccion: z.string().optional(),
  enlace_virtual: z.string().optional(),
  recordatorios: z.array(recordatorioSchema).max(20).optional(),
  color: z.string().optional(),
  completado_por: z.string().optional(),
  nota_cierre: z.string().max(3000).optional(),
  comprobante_adjunto_id: z.string().optional(),
  forzar_conflicto: z.boolean().optional().default(false),
});

function urlSegura(valor: string): string {
  const v = valor.trim();
  if (!v) return "";
  if (/^https?:\/\//i.test(v)) return v;
  return `https://${v}`;
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const { id } = await params;
    const detalle = await obtenerDetalleEvento(id, auth.id);
    if (!detalle) {
      return NextResponse.json({ error: "NOT_FOUND", message: "Evento no encontrado" }, { status: 404 });
    }
    return NextResponse.json({ success: true, ...detalle }, { headers: JSON_HEADERS });
  } catch (error: any) {
    console.error("GET agenda evento:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al obtener el evento" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const { id } = await params;
    const acceso = await accesoEvento(id, auth.id);
    if (!acceso) {
      return NextResponse.json({ error: "NOT_FOUND", message: "Evento no encontrado" }, { status: 404 });
    }
    if (acceso.permiso !== "editar") {
      return NextResponse.json({ error: "FORBIDDEN", message: "No tienes permiso para editar este evento" }, { status: 403 });
    }
    const actual = acceso.evento as any;
    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message || "Datos inválidos" },
        { status: 400 }
      );
    }
    const data = parsed.data;
    const db = getDb();
    const config = await asegurarConfig(actual.abogado_id);

    let fechaInicio = data.fecha_inicio ? normalizarFechaHora(data.fecha_inicio) : actual.fecha_inicio;
    let fechaFin = data.fecha_fin ? normalizarFechaHora(data.fecha_fin) : actual.fecha_fin;
    const todoElDia = data.todo_el_dia !== undefined ? data.todo_el_dia : Number(actual.todo_el_dia) === 1;
    if (todoElDia && (data.fecha_inicio || data.fecha_fin || data.todo_el_dia !== undefined)) {
      fechaInicio = `${fechaInicio.slice(0, 10)}T00:00`;
      fechaFin = `${fechaFin.slice(0, 10)}T23:59`;
    }

    const tipo = data.tipo ?? actual.tipo;
    let vencimiento = data.vencimiento !== undefined ? data.vencimiento.slice(0, 10) : actual.vencimiento || "";
    const fechaNotificacion =
      data.fecha_notificacion !== undefined ? data.fecha_notificacion.slice(0, 10) : actual.fecha_notificacion || "";
    const diasTermino =
      data.dias_termino !== undefined ? data.dias_termino : actual.dias_termino;
    const tipoDias = data.tipo_dias ?? actual.tipo_dias;

    if (
      tipo === "termino_perentorio" &&
      !vencimiento &&
      fechaNotificacion &&
      diasTermino !== null &&
      diasTermino !== undefined
    ) {
      const calc = calcularVencimiento(fechaNotificacion, Number(diasTermino), tipoDias, opcionesDesdeConfig(config));
      if (calc) vencimiento = calc.fecha;
    }
    if (tipo === "termino_perentorio" && vencimiento && (data.vencimiento !== undefined || data.fecha_inicio !== undefined || data.dias_termino !== undefined || data.fecha_notificacion !== undefined)) {
      fechaInicio = `${vencimiento}T08:00`;
      fechaFin = `${vencimiento}T09:00`;
    }

    if (fechaFin <= fechaInicio) {
      return NextResponse.json({ error: "VALIDATION_ERROR", message: "La fecha de fin debe ser posterior a la fecha de inicio" }, { status: 400 });
    }

    let expedienteId = actual.expediente_id;
    if (data.expediente_id !== undefined) {
      if (data.expediente_id === null || data.expediente_id === "") {
        expedienteId = null;
      } else {
        const exp = await db.execute({
          sql: "SELECT id FROM expedientes WHERE id = ? AND abogado_id = ?",
          args: [data.expediente_id, actual.abogado_id],
        });
        if (exp.rows.length === 0) {
          return NextResponse.json({ error: "NOT_FOUND", message: "Expediente no encontrado" }, { status: 404 });
        }
        expedienteId = data.expediente_id;
      }
    }

    const responsableId = data.responsable_id !== undefined ? data.responsable_id || actual.abogado_id : actual.responsable_id;
    let responsableNombre = data.responsable_nombre;
    if (responsableId !== actual.responsable_id && responsableNombre === undefined) {
      if (responsableId === actual.abogado_id) {
        const ab = await db.execute({ sql: "SELECT nombre FROM abogados WHERE id = ?", args: [actual.abogado_id] });
        responsableNombre = String((ab.rows[0] as any)?.nombre || "Abogado");
      } else {
        const miembro = await db.execute({
          sql: "SELECT nombre FROM agenda_equipo WHERE id = ? AND abogado_id = ?",
          args: [responsableId, actual.abogado_id],
        });
        responsableNombre = String((miembro.rows[0] as any)?.nombre || "Integrante del equipo");
      }
    }

    const estado = data.estado ?? actual.estado;
    const cambiaHorario =
      fechaInicio !== actual.fecha_inicio ||
      fechaFin !== actual.fecha_fin ||
      responsableId !== actual.responsable_id;
    if (cambiaHorario && estado !== "cancelado" && estado !== "cumplido" && !data.forzar_conflicto) {
      const conflictos = await buscarConflictos({
        propietarioId: actual.abogado_id,
        responsableId,
        fechaInicio,
        fechaFin,
        excluirId: id,
      });
      if (conflictos.length > 0) {
        return NextResponse.json(
          {
            error: "CONFLICTO_HORARIO",
            message: `Hay ${conflictos.length} evento(s) que se cruzan en ese horario`,
            conflictos,
          },
          { status: 409 }
        );
      }
    }

    const sets: string[] = [];
    const args: any[] = [];
    const poner = (col: string, valor: any) => {
      sets.push(`${col} = ?`);
      args.push(valor);
    };

    if (data.titulo !== undefined) poner("titulo", data.titulo);
    if (data.descripcion !== undefined) poner("descripcion", data.descripcion);
    if (data.tipo !== undefined) poner("tipo", data.tipo);
    if (data.estado !== undefined) poner("estado", data.estado);
    if (data.fecha_inicio !== undefined || data.fecha_fin !== undefined || data.todo_el_dia !== undefined) {
      poner("fecha_inicio", fechaInicio);
      poner("fecha_fin", fechaFin);
      poner("todo_el_dia", todoElDia ? 1 : 0);
    }
    if (data.expediente_id !== undefined) poner("expediente_id", expedienteId);
    if (data.fecha_notificacion !== undefined) poner("fecha_notificacion", fechaNotificacion);
    if (data.dias_termino !== undefined) poner("dias_termino", data.dias_termino);
    if (data.tipo_dias !== undefined) poner("tipo_dias", data.tipo_dias);
    if (data.vencimiento !== undefined || vencimiento !== (actual.vencimiento || "")) poner("vencimiento", vencimiento);
    if (data.responsable_id !== undefined) poner("responsable_id", responsableId);
    if (responsableNombre !== undefined) poner("responsable_nombre", responsableNombre);
    if (data.delegado_a !== undefined) poner("delegado_a", data.delegado_a);
    if (data.delegado_email !== undefined) poner("delegado_email", data.delegado_email);
    if (data.contraparte !== undefined) poner("contraparte", data.contraparte);
    if (data.juzgado !== undefined) poner("juzgado", data.juzgado);
    if (data.radicado !== undefined) poner("radicado", data.radicado);
    if (data.ubicacion !== undefined) poner("ubicacion", data.ubicacion);
    if (data.direccion !== undefined) poner("direccion", data.direccion);
    if (data.enlace_virtual !== undefined) poner("enlace_virtual", urlSegura(data.enlace_virtual));
    if (data.recordatorios !== undefined) {
      poner(
        "recordatorios",
        JSON.stringify(data.recordatorios.map((r) => ({ minutos_antes: Number(r.minutos_antes), canal: r.canal })))
      );
    }
    if (data.color !== undefined) poner("color", data.color);
    if (data.nota_cierre !== undefined) poner("nota_cierre", data.nota_cierre);
    if (data.comprobante_adjunto_id !== undefined) poner("comprobante_adjunto_id", data.comprobante_adjunto_id);

    if (data.estado === "cumplido" && actual.estado !== "cumplido") {
      poner("completado_en", new Date().toISOString());
      poner("completado_por", data.completado_por || auth.id);
    } else if (data.estado && data.estado !== "cumplido" && actual.estado === "cumplido") {
      poner("completado_en", "");
      poner("completado_por", "");
    } else if (data.completado_por !== undefined) {
      poner("completado_por", data.completado_por);
    }

    if (sets.length === 0) {
      return NextResponse.json({ error: "VALIDATION_ERROR", message: "Nada que actualizar" }, { status: 400 });
    }
    sets.push("actualizado_en = datetime('now')");
    args.push(id);
    await db.execute({ sql: `UPDATE agenda_eventos SET ${sets.join(", ")} WHERE id = ?`, args });

    if (expedienteId && data.contraparte && data.contraparte.trim()) {
      await db.execute({
        sql: "UPDATE expedientes SET contraparte = ? WHERE id = ? AND abogado_id = ? AND (contraparte IS NULL OR contraparte = '')",
        args: [data.contraparte.trim(), expedienteId, actual.abogado_id],
      });
    }

    // Notificación al delegado cuando se asigna o cambia la delegación.
    if (
      data.delegado_email &&
      (data.delegado_email !== actual.delegado_email ||
        (data.delegado_a !== undefined && data.delegado_a !== actual.delegado_a))
    ) {
      await notificarDelegacion(
        {
          titulo: data.titulo ?? actual.titulo,
          fecha_inicio: fechaInicio,
          descripcion: data.descripcion ?? actual.descripcion,
        },
        data.delegado_email,
        data.delegado_a ?? actual.delegado_a
      );
    }

    // Confirmación al titular cuando otra persona marca la tarea como cumplida.
    if (data.estado === "cumplido" && actual.estado !== "cumplido" && auth.id !== actual.abogado_id) {
      const prop = await db.execute({
        sql: "SELECT email FROM abogados WHERE id = ?",
        args: [actual.abogado_id],
      });
      const emailPropietario = String((prop.rows[0] as any)?.email || "");
      const quien = await db.execute({
        sql: "SELECT nombre FROM abogados WHERE id = ?",
        args: [auth.id],
      });
      const nombreQuien = String((quien.rows[0] as any)?.nombre || "Un integrante");
      await notificarCumplimiento(
        {
          titulo: data.titulo ?? actual.titulo,
          fecha_inicio: fechaInicio,
          nota_cierre: data.nota_cierre ?? actual.nota_cierre ?? "",
          comprobante_adjunto_id: data.comprobante_adjunto_id ?? actual.comprobante_adjunto_id ?? "",
        },
        emailPropietario,
        nombreQuien
      );
    }

    const detalle = await obtenerDetalleEvento(id, auth.id);
    return NextResponse.json({ success: true, ...detalle }, { headers: JSON_HEADERS });
  } catch (error: any) {
    console.error("PATCH agenda evento:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al actualizar el evento" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const { id } = await params;
    const acceso = await accesoEvento(id, auth.id);
    if (!acceso) {
      return NextResponse.json({ error: "NOT_FOUND", message: "Evento no encontrado" }, { status: 404 });
    }
    if (acceso.permiso !== "editar") {
      return NextResponse.json({ error: "FORBIDDEN", message: "No tienes permiso para eliminar este evento" }, { status: 403 });
    }
    const db = getDb();
    await db.execute({ sql: "UPDATE agenda_tiempo SET evento_id = NULL WHERE evento_id = ?", args: [id] });
    await db.execute({ sql: "DELETE FROM agenda_adjuntos WHERE evento_id = ?", args: [id] });
    await db.execute({ sql: "DELETE FROM agenda_enlaces WHERE evento_id = ?", args: [id] });
    await db.execute({ sql: "DELETE FROM agenda_alerta_envios WHERE evento_id = ?", args: [id] });
    await db.execute({ sql: "DELETE FROM agenda_eventos WHERE id = ?", args: [id] });
    return NextResponse.json({ success: true }, { headers: JSON_HEADERS });
  } catch (error: any) {
    console.error("DELETE agenda evento:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al eliminar el evento" }, { status: 500 });
  }
}
