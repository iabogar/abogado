import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";
import { getDb } from "@/lib/turso";
import { requireAuth, JSON_HEADERS } from "@/lib/middleware";
import {
  buscarConflictos,
  asegurarConfig,
  firmasAccesibles,
  notificarDelegacion,
  parsearRecordatoriosSeguro,
  resolverPropietario,
} from "@/lib/agenda-servidor";
import {
  calcularVencimiento,
  normalizarEvento,
  normalizarFechaHora,
  opcionesDesdeConfig,
  parseJSONSeguro,
  Recordatorio,
} from "@/lib/agenda";

const recordatorioSchema = z.object({
  minutos_antes: z.number().int().min(0).max(60 * 24 * 365),
  canal: z.enum(["push", "email", "whatsapp", "sms"]),
});

const eventoSchema = z.object({
  firma_id: z.string().optional().nullable(),
  titulo: z.string().trim().min(1, "El título es obligatorio").max(200),
  descripcion: z.string().max(5000).optional().default(""),
  tipo: z
    .enum(["termino_perentorio", "audiencia", "cita_cliente", "diligencia_externa", "tarea_interna", "otro"])
    .default("audiencia"),
  estado: z.enum(["pendiente", "en_curso", "cumplido", "cancelado"]).optional().default("pendiente"),
  fecha_inicio: z.string().min(8, "La fecha de inicio es obligatoria"),
  fecha_fin: z.string().min(8, "La fecha de fin es obligatoria"),
  todo_el_dia: z.boolean().optional().default(false),
  expediente_id: z.string().optional().nullable(),
  fecha_notificacion: z.string().optional().default(""),
  dias_termino: z.union([z.number().int().min(0).max(10000), z.null()]).optional().default(null),
  tipo_dias: z.enum(["habiles_judiciales", "habiles", "naturales"]).optional().default("habiles_judiciales"),
  vencimiento: z.string().optional().default(""),
  responsable_id: z.string().optional().default(""),
  responsable_nombre: z.string().optional().default(""),
  delegado_a: z.string().optional().default(""),
  delegado_email: z.string().optional().default(""),
  contraparte: z.string().optional().default(""),
  juzgado: z.string().optional().default(""),
  radicado: z.string().optional().default(""),
  ubicacion: z.string().optional().default(""),
  direccion: z.string().optional().default(""),
  enlace_virtual: z.string().optional().default(""),
  recordatorios: z.array(recordatorioSchema).max(20).optional(),
  color: z.string().optional().default(""),
  forzar_conflicto: z.boolean().optional().default(false),
});

function urlSegura(valor: string): string {
  const v = valor.trim();
  if (!v) return "";
  if (/^https?:\/\//i.test(v)) return v;
  return `https://${v}`;
}

export async function GET(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;

    const { searchParams } = new URL(req.url);
    const firmas = await firmasAccesibles(auth.id);
    const firmaSolicitada = searchParams.get("firma_id");
    const firmasFiltradas = firmaSolicitada
      ? firmas.filter((f) => f.id === firmaSolicitada)
      : firmas;
    if (firmasFiltradas.length === 0) {
      return NextResponse.json({ success: true, total: 0, eventos: [], firmas }, { headers: JSON_HEADERS });
    }

    const db = getDb();
    const where: string[] = [];
    const args: any[] = [];
    where.push(`e.abogado_id IN (${firmasFiltradas.map(() => "?").join(",")})`);
    args.push(...firmasFiltradas.map((f) => f.id));

    const desde = searchParams.get("desde");
    const hasta = searchParams.get("hasta");
    if (desde) {
      where.push("e.fecha_fin >= ?");
      args.push(desde);
    }
    if (hasta) {
      where.push("e.fecha_inicio <= ?");
      args.push(hasta);
    }
    const responsable = searchParams.get("responsable");
    if (responsable) {
      where.push("e.responsable_id = ?");
      args.push(responsable);
    }
    const tipo = searchParams.get("tipo");
    if (tipo) {
      where.push("e.tipo = ?");
      args.push(tipo);
    }
    const estado = searchParams.get("estado");
    if (estado) {
      where.push("e.estado = ?");
      args.push(estado);
    }
    const expedienteId = searchParams.get("expediente_id");
    if (expedienteId) {
      where.push("e.expediente_id = ?");
      args.push(expedienteId);
    }
    const q = searchParams.get("q");
    if (q) {
      where.push("(e.titulo LIKE ? OR e.descripcion LIKE ? OR e.contraparte LIKE ? OR e.radicado LIKE ?)");
      const like = `%${q}%`;
      args.push(like, like, like, like);
    }

    const result = await db.execute({
      sql: `SELECT e.*, a.nombre AS propietario_nombre,
                   ex.numero AS exp_numero, ex.cliente AS exp_cliente, ex.asunto AS exp_asunto,
                   ex.juzgado AS exp_juzgado, ex.ciudad AS exp_ciudad, ex.radicado AS exp_radicado,
                   ex.contraparte AS exp_contraparte, ex.estado AS exp_estado, ex.area AS exp_area
            FROM agenda_eventos e
            JOIN abogados a ON a.id = e.abogado_id
            LEFT JOIN expedientes ex ON ex.id = e.expediente_id AND ex.abogado_id = e.abogado_id
            WHERE ${where.join(" AND ")}
            ORDER BY e.fecha_inicio ASC`,
      args,
    });

    const eventos = result.rows.map((row: any) => ({
      ...normalizarEvento(row),
      recordatorios: parsearRecordatoriosSeguro(row.recordatorios),
      expediente: row.expediente_id && row.exp_numero
        ? {
            id: row.expediente_id,
            numero: row.exp_numero,
            cliente: row.exp_cliente || "",
            asunto: row.exp_asunto || "",
            juzgado: row.exp_juzgado || "",
            ciudad: row.exp_ciudad || "",
            radicado: row.exp_radicado || "",
            contraparte: row.exp_contraparte || "",
            estado: row.exp_estado || "",
            area: row.exp_area || "",
          }
        : null,
    }));
    return NextResponse.json({ success: true, total: eventos.length, eventos, firmas }, { headers: JSON_HEADERS });
  } catch (error: any) {
    console.error("GET agenda eventos:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al obtener la agenda" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;

    const body = await req.json();
    const parsed = eventoSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message || "Datos inválidos" },
        { status: 400 }
      );
    }
    const data = parsed.data;

    const accesoFirma = await resolverPropietario(auth.id, data.firma_id);
    if (!accesoFirma) {
      return NextResponse.json({ error: "FORBIDDEN", message: "No tienes acceso a esa agenda" }, { status: 403 });
    }
    if (accesoFirma.permiso !== "editar") {
      return NextResponse.json({ error: "FORBIDDEN", message: "Tu permiso en esta agenda es de solo lectura" }, { status: 403 });
    }
    const propietarioId = accesoFirma.propietarioId;
    const db = getDb();
    const config = await asegurarConfig(propietarioId);

    let fechaInicio = normalizarFechaHora(data.fecha_inicio);
    let fechaFin = normalizarFechaHora(data.fecha_fin);
    if (!fechaInicio || !fechaFin) {
      return NextResponse.json({ error: "VALIDATION_ERROR", message: "Fechas inválidas" }, { status: 400 });
    }
    if (data.todo_el_dia) {
      fechaInicio = `${fechaInicio.slice(0, 10)}T00:00`;
      fechaFin = `${fechaFin.slice(0, 10)}T23:59`;
    }
    if (fechaFin <= fechaInicio) {
      return NextResponse.json({ error: "VALIDATION_ERROR", message: "La fecha de fin debe ser posterior a la fecha de inicio" }, { status: 400 });
    }

    let vencimiento = data.vencimiento ? data.vencimiento.slice(0, 10) : "";
    const fechaNotificacion = data.fecha_notificacion ? data.fecha_notificacion.slice(0, 10) : "";
    if (
      data.tipo === "termino_perentorio" &&
      !vencimiento &&
      fechaNotificacion &&
      data.dias_termino !== null
    ) {
      const calc = calcularVencimiento(
        fechaNotificacion,
        data.dias_termino,
        data.tipo_dias,
        opcionesDesdeConfig(config)
      );
      if (calc) vencimiento = calc.fecha;
    }
    if (data.tipo === "termino_perentorio" && vencimiento) {
      // Para términos perentorios el evento se ancla al día de vencimiento.
      fechaInicio = `${vencimiento}T08:00`;
      fechaFin = `${vencimiento}T09:00`;
    }

    // Verificar expediente propio de la firma
    let expedienteId: string | null = null;
    if (data.expediente_id) {
      const exp = await db.execute({
        sql: "SELECT id FROM expedientes WHERE id = ? AND abogado_id = ?",
        args: [data.expediente_id, propietarioId],
      });
      if (exp.rows.length === 0) {
        return NextResponse.json({ error: "NOT_FOUND", message: "Expediente no encontrado en esta agenda" }, { status: 404 });
      }
      expedienteId = data.expediente_id;
    }

    const responsableId = data.responsable_id || propietarioId;
    let responsableNombre = data.responsable_nombre;
    if (!responsableNombre) {
      if (responsableId === propietarioId) {
        const ab = await db.execute({ sql: "SELECT nombre FROM abogados WHERE id = ?", args: [propietarioId] });
        responsableNombre = String((ab.rows[0] as any)?.nombre || "Abogado");
      } else {
        const miembro = await db.execute({
          sql: "SELECT nombre FROM agenda_equipo WHERE id = ? AND abogado_id = ?",
          args: [responsableId, propietarioId],
        });
        responsableNombre = String((miembro.rows[0] as any)?.nombre || "Integrante del equipo");
      }
    }

    const conflictos = await buscarConflictos({
      propietarioId,
      responsableId,
      fechaInicio,
      fechaFin,
    });
    if (conflictos.length > 0 && !data.forzar_conflicto) {
      return NextResponse.json(
        {
          error: "CONFLICTO_HORARIO",
          message: `Hay ${conflictos.length} evento(s) que se cruzan en el horario de ${responsableNombre}`,
          conflictos,
        },
        { status: 409 }
      );
    }

    const recordatorios: Recordatorio[] =
      data.recordatorios !== undefined
        ? data.recordatorios.map((r) => ({ minutos_antes: Number(r.minutos_antes), canal: r.canal }))
        : config.recordatorios_default;

    const id = uuidv4();
    await db.execute({
      sql: `INSERT INTO agenda_eventos (
              id, abogado_id, expediente_id, creado_por, titulo, descripcion, tipo, estado,
              fecha_inicio, fecha_fin, todo_el_dia, fecha_notificacion, dias_termino, tipo_dias,
              vencimiento, responsable_id, responsable_nombre, delegado_a, delegado_email,
              contraparte, juzgado, radicado, ubicacion, direccion, enlace_virtual,
              recordatorios, color, origen
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'manual')`,
      args: [
        id,
        propietarioId,
        expedienteId,
        auth.id,
        data.titulo,
        data.descripcion,
        data.tipo,
        data.estado,
        fechaInicio,
        fechaFin,
        data.todo_el_dia ? 1 : 0,
        fechaNotificacion,
        data.dias_termino,
        data.tipo_dias,
        vencimiento,
        responsableId,
        responsableNombre,
        data.delegado_a,
        data.delegado_email,
        data.contraparte,
        data.juzgado,
        data.radicado,
        data.ubicacion,
        data.direccion,
        urlSegura(data.enlace_virtual),
        JSON.stringify(recordatorios),
        data.color,
      ],
    });

    if (expedienteId && data.contraparte.trim()) {
      await db.execute({
        sql: "UPDATE expedientes SET contraparte = ? WHERE id = ? AND abogado_id = ? AND (contraparte IS NULL OR contraparte = '')",
        args: [data.contraparte.trim(), expedienteId, propietarioId],
      });
    }

    if (data.delegado_email) {
      await notificarDelegacion(
        { titulo: data.titulo, fecha_inicio: fechaInicio, descripcion: data.descripcion },
        data.delegado_email,
        data.delegado_a
      );
    }

    const creado = await db.execute({ sql: "SELECT * FROM agenda_eventos WHERE id = ?", args: [id] });
    const evento = normalizarEvento(creado.rows[0]);
    evento.recordatorios = parsearRecordatoriosSeguro((creado.rows[0] as any)?.recordatorios);
    return NextResponse.json({ success: true, evento, conflictos }, { status: 201, headers: JSON_HEADERS });
  } catch (error: any) {
    console.error("POST agenda evento:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al crear el evento" }, { status: 500 });
  }
}
