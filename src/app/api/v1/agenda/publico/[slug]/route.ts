import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";
import { getDb } from "@/lib/turso";
import { JSON_HEADERS } from "@/lib/middleware";
import {
  ahoraColombia,
  diaSemana,
  hoyColombia,
  normalizarReserva,
  parseFechaColombia,
  parseJSONSeguro,
  Recordatorio,
  sumarDias,
} from "@/lib/agenda";

function minutos(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function horaTexto(min: number): string {
  const h = Math.floor(min / 60) % 24;
  const m = min % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

const reservaPublicaSchema = z.object({
  inicio: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Horario inválido"),
  nombre: z.string().trim().min(2, "Escribe tu nombre completo").max(150),
  email: z.string().trim().email("Email inválido").optional().or(z.literal("")).default(""),
  telefono: z.string().trim().max(40).optional().default(""),
  materia: z.string().trim().max(150).optional().default(""),
  notas: z.string().trim().max(2000).optional().default(""),
});

async function cargarReserva(slug: string) {
  const db = getDb();
  const r = await db.execute({
    sql: `SELECT r.*, a.nombre AS abogado_nombre, a.especialidad
          FROM agenda_reservas r
          JOIN abogados a ON a.id = r.abogado_id
          WHERE r.slug = ? AND r.activo = 1`,
    args: [slug],
  });
  if (r.rows.length === 0) return null;
  const row = r.rows[0] as any;
  const cfg = await db.execute({ sql: "SELECT * FROM agenda_config WHERE abogado_id = ?", args: [row.abogado_id] });
  const config = cfg.rows[0] as any;
  return {
    row,
    reserva: normalizarReserva(row),
    abogadoNombre: String(row.abogado_nombre || "Abogado"),
    firmaNombre: String(config?.firma_nombre || row.abogado_nombre || "IAbogados"),
    recordatorios: parseJSONSeguro<Recordatorio[]>(config?.recordatorios_default, [
      { minutos_antes: 1440, canal: "push" },
      { minutos_antes: 180, canal: "push" },
    ]),
  };
}

async function calcularDiasDisponibles(slug: string, soloFecha?: string) {
  const datos = await cargarReserva(slug);
  if (!datos) return null;
  const { reserva } = datos;
  const db = getDb();
  const hoy = hoyColombia();
  const fechas: string[] = [];
  if (soloFecha && /^\d{4}-\d{2}-\d{2}$/.test(soloFecha) && soloFecha >= hoy) {
    fechas.push(soloFecha);
  } else {
    for (let i = 0; i < 21; i++) fechas.push(sumarDias(hoy, i));
  }
  const inicioRango = `${fechas[0]}T00:00`;
  const finRango = `${fechas[fechas.length - 1]}T23:59`;
  const ev = await db.execute({
    sql: `SELECT fecha_inicio, fecha_fin, todo_el_dia FROM agenda_eventos
          WHERE abogado_id = ? AND estado != 'cancelado'
            AND fecha_inicio <= ? AND fecha_fin >= ?`,
    args: [datos.row.abogado_id, finRango, inicioRango],
  });
  const ocupados = ev.rows as any[];
  const inicioMin = minutos(reserva.hora_inicio);
  const finMin = minutos(reserva.hora_fin);
  const paso = reserva.duracion_min + reserva.buffer_min;
  const ahora = parseFechaColombia(ahoraColombia());
  const limiteHoy = new Date(ahora.getTime() + 60 * 60 * 1000);

  const dias: { fecha: string; slots: { inicio: string; fin: string }[] }[] = [];
  for (const fecha of fechas) {
    if (!reserva.dias_semana.includes(diaSemana(fecha))) continue;
    const slots: { inicio: string; fin: string }[] = [];
    for (let m = inicioMin; m + reserva.duracion_min <= finMin; m += paso) {
      const inicio = `${fecha}T${horaTexto(m)}`;
      const fin = `${fecha}T${horaTexto(m + reserva.duracion_min)}`;
      const fechaInicio = parseFechaColombia(inicio);
      if (fecha === hoy && fechaInicio <= limiteHoy) continue;
      const cruza = ocupados.some((e) => e.fecha_inicio < fin && e.fecha_fin > inicio);
      if (!cruza) slots.push({ inicio, fin });
    }
    if (slots.length > 0) dias.push({ fecha, slots });
  }
  return { ...datos, dias };
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const fecha = new URL(req.url).searchParams.get("fecha") || undefined;
    const datos = await calcularDiasDisponibles(slug, fecha);
    if (!datos) {
      return NextResponse.json({ error: "NOT_FOUND", message: "Este enlace de reservas no está disponible" }, { status: 404 });
    }
    return NextResponse.json(
      {
        success: true,
        reserva: {
          slug: datos.reserva.slug,
          titulo: datos.reserva.titulo,
          descripcion: datos.reserva.descripcion,
          duracion_min: datos.reserva.duracion_min,
        },
        abogado: { nombre: datos.abogadoNombre, firma: datos.firmaNombre, especialidad: (datos.row as any).especialidad || "" },
        dias: datos.dias,
      },
      { headers: JSON_HEADERS }
    );
  } catch (error: any) {
    console.error("GET agenda público:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al cargar la disponibilidad" }, { status: 500 });
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const parsed = reservaPublicaSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message || "Datos inválidos" },
        { status: 400 }
      );
    }
    const data = parsed.data;
    const datos = await cargarReserva(slug);
    if (!datos) {
      return NextResponse.json({ error: "NOT_FOUND", message: "Este enlace de reservas no está disponible" }, { status: 404 });
    }
    const fecha = data.inicio.slice(0, 10);
    const disponibles = await calcularDiasDisponibles(slug, fecha);
    const dia = disponibles?.dias.find((d) => d.fecha === fecha);
    const slot = dia?.slots.find((s) => s.inicio === data.inicio);
    if (!slot) {
      return NextResponse.json(
        { error: "SLOT_NO_DISPONIBLE", message: "Ese horario ya no está disponible. Elige otro, por favor." },
        { status: 409 }
      );
    }

    const db = getDb();
    const propietarioId = datos.row.abogado_id;
    const propietario = await db.execute({ sql: "SELECT nombre FROM abogados WHERE id = ?", args: [propietarioId] });
    const nombreAbogado = String((propietario.rows[0] as any)?.nombre || datos.abogadoNombre);
    const id = uuidv4();
    const descripcion = [
      `Reserva en línea de ${data.nombre}`,
      data.email ? `Email: ${data.email}` : "",
      data.telefono ? `Teléfono: ${data.telefono}` : "",
      data.materia ? `Materia: ${data.materia}` : "",
      data.notas ? `Notas: ${data.notas}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    // Revalidar cruce justo antes de insertar
    const cruce = await db.execute({
      sql: `SELECT id FROM agenda_eventos
            WHERE abogado_id = ? AND estado != 'cancelado'
              AND fecha_inicio < ? AND fecha_fin > ? LIMIT 1`,
      args: [propietarioId, slot.fin, slot.inicio],
    });
    if (cruce.rows.length > 0) {
      return NextResponse.json({ error: "SLOT_NO_DISPONIBLE", message: "Ese horario acaba de ser reservado. Elige otro, por favor." }, { status: 409 });
    }

    await db.execute({
      sql: `INSERT INTO agenda_eventos (
              id, abogado_id, expediente_id, creado_por, titulo, descripcion, tipo, estado,
              fecha_inicio, fecha_fin, todo_el_dia, responsable_id, responsable_nombre,
              contraparte, enlace_virtual, recordatorios, origen
            ) VALUES (?, ?, NULL, ?, ?, ?, 'cita_cliente', 'pendiente', ?, ?, 0, ?, ?, ?, '', ?, 'reserva_publica')`,
      args: [
        id,
        propietarioId,
        propietarioId,
        `Consulta: ${data.nombre}`.slice(0, 200),
        descripcion,
        slot.inicio,
        slot.fin,
        propietarioId,
        nombreAbogado,
        data.nombre,
        JSON.stringify(datos.recordatorios),
      ],
    });

    return NextResponse.json(
      {
        success: true,
        mensaje: "Tu cita quedó agendada. Te esperamos.",
        cita: { inicio: slot.inicio, fin: slot.fin, abogado: nombreAbogado, firma: datos.firmaNombre },
      },
      { status: 201, headers: JSON_HEADERS }
    );
  } catch (error: any) {
    console.error("POST agenda público:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al agendar la cita" }, { status: 500 });
  }
}
