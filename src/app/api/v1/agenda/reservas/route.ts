import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";
import { getDb } from "@/lib/turso";
import { requireAuth, JSON_HEADERS } from "@/lib/middleware";
import { normalizarReserva } from "@/lib/agenda";

const reservaSchema = z.object({
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Usa solo letras minúsculas, números y guiones").min(3).max(60),
  titulo: z.string().trim().min(1).max(120),
  descripcion: z.string().max(1000).default(""),
  duracion_min: z.coerce.number().int().min(15).max(240),
  buffer_min: z.coerce.number().int().min(0).max(120),
  dias_semana: z.array(z.number().int().min(0).max(6)).min(1).max(7),
  hora_inicio: z.string().regex(/^\d{2}:\d{2}$/),
  hora_fin: z.string().regex(/^\d{2}:\d{2}$/),
  activo: z.boolean().optional().default(true),
});

function slugificar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "agenda";
}

async function obtenerOCrear(authId: string) {
  const db = getDb();
  const r = await db.execute({ sql: "SELECT * FROM agenda_reservas WHERE abogado_id = ?", args: [authId] });
  if (r.rows.length > 0) return normalizarReserva(r.rows[0]);
  const ab = await db.execute({ sql: "SELECT nombre FROM abogados WHERE id = ?", args: [authId] });
  const base = slugificar(String((ab.rows[0] as any)?.nombre || "agenda"));
  let slug = base;
  let intento = 0;
  while (intento < 20) {
    const existe = await db.execute({ sql: "SELECT id FROM agenda_reservas WHERE slug = ?", args: [slug] });
    if (existe.rows.length === 0) break;
    intento++;
    slug = `${base}-${authId.slice(0, 4)}${intento > 1 ? intento : ""}`;
  }
  const id = uuidv4();
  await db.execute({
    sql: "INSERT INTO agenda_reservas (id, abogado_id, slug) VALUES (?, ?, ?)",
    args: [id, authId, slug],
  });
  const creada = await db.execute({ sql: "SELECT * FROM agenda_reservas WHERE id = ?", args: [id] });
  return normalizarReserva(creada.rows[0]);
}

export async function GET(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const reserva = await obtenerOCrear(auth.id);
    return NextResponse.json({ success: true, reserva }, { headers: JSON_HEADERS });
  } catch (error: any) {
    console.error("GET agenda reservas:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al obtener la página de reservas" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const parsed = reservaSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message || "Datos inválidos" },
        { status: 400 }
      );
    }
    const data = parsed.data;
    if (data.hora_fin <= data.hora_inicio) {
      return NextResponse.json({ error: "VALIDATION_ERROR", message: "La hora de fin debe ser posterior a la hora de inicio" }, { status: 400 });
    }
    const db = getDb();
    await obtenerOCrear(auth.id);
    const existe = await db.execute({
      sql: "SELECT id FROM agenda_reservas WHERE slug = ? AND abogado_id != ?",
      args: [data.slug, auth.id],
    });
    if (existe.rows.length > 0) {
      return NextResponse.json({ error: "SLUG_OCUPADO", message: "Ese enlace ya está en uso; elige otro" }, { status: 409 });
    }
    const dias = Array.from(new Set(data.dias_semana)).sort((a, b) => a - b);
    await db.execute({
      sql: `UPDATE agenda_reservas SET
              slug = ?, titulo = ?, descripcion = ?, duracion_min = ?, buffer_min = ?,
              dias_semana = ?, hora_inicio = ?, hora_fin = ?, activo = ?,
              actualizado_en = datetime('now')
            WHERE abogado_id = ?`,
      args: [
        data.slug,
        data.titulo,
        data.descripcion,
        data.duracion_min,
        data.buffer_min,
        JSON.stringify(dias),
        data.hora_inicio,
        data.hora_fin,
        data.activo ? 1 : 0,
        auth.id,
      ],
    });
    const r = await db.execute({ sql: "SELECT * FROM agenda_reservas WHERE abogado_id = ?", args: [auth.id] });
    return NextResponse.json({ success: true, reserva: normalizarReserva(r.rows[0]) }, { headers: JSON_HEADERS });
  } catch (error: any) {
    console.error("PUT agenda reservas:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al guardar la página de reservas" }, { status: 500 });
  }
}
