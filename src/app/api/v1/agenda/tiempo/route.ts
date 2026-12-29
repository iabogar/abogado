import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";
import { getDb } from "@/lib/turso";
import { requireAuth, JSON_HEADERS } from "@/lib/middleware";
import { firmasAccesibles, resolverPropietario } from "@/lib/agenda-servidor";

const tiempoSchema = z.object({
  firma_id: z.string().optional().nullable(),
  evento_id: z.string().optional().nullable(),
  expediente_id: z.string().optional().nullable(),
  cliente: z.string().max(200).optional().default(""),
  descripcion: z.string().max(1000).optional().default(""),
  fecha: z.string().min(8),
  minutos: z.number().int().min(1, "Los minutos deben ser mayores a cero").max(24 * 60 * 30),
  tarifa_hora: z.number().min(0).max(100000000).optional().default(0),
  facturable: z.boolean().optional().default(true),
});

export async function GET(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const firmas = await firmasAccesibles(auth.id);
    const firmaId = new URL(req.url).searchParams.get("firma_id");
    const firmasUsar = firmaId ? firmas.filter((f) => f.id === firmaId) : firmas;
    if (firmasUsar.length === 0) return NextResponse.json({ success: true, registros: [], totales: {} }, { headers: JSON_HEADERS });
    const db = getDb();
    const placeholders = firmasUsar.map(() => "?").join(",");
    const r = await db.execute({
      sql: `SELECT t.*, e.titulo AS evento_titulo, ex.numero AS expediente_numero, a.nombre AS abogado_nombre
            FROM agenda_tiempo t
            LEFT JOIN agenda_eventos e ON e.id = t.evento_id
            LEFT JOIN expedientes ex ON ex.id = t.expediente_id
            LEFT JOIN abogados a ON a.id = t.abogado_id
            WHERE t.abogado_id IN (${placeholders})
            ORDER BY t.fecha DESC, t.creado_en DESC`,
      args: firmasUsar.map((f) => f.id),
    });
    const registros = r.rows as any[];
    const totalMinutos = registros.reduce((s, x) => s + Number(x.minutos || 0), 0);
    const facturables = registros.filter((x) => Number(x.facturable) === 1);
    const totalFacturable = facturables.reduce((s, x) => s + Number(x.minutos || 0), 0);
    const valorFacturable = facturables.reduce(
      (s, x) => s + (Number(x.minutos || 0) / 60) * Number(x.tarifa_hora || 0),
      0
    );
    const valorFacturado = registros
      .filter((x) => Number(x.facturado) === 1)
      .reduce((s, x) => s + (Number(x.minutos || 0) / 60) * Number(x.tarifa_hora || 0), 0);
    return NextResponse.json(
      {
        success: true,
        registros,
        totales: { totalMinutos, totalFacturable, valorFacturable, valorFacturado },
      },
      { headers: JSON_HEADERS }
    );
  } catch (error: any) {
    console.error("GET agenda tiempo:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al obtener registros de tiempo" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const parsed = tiempoSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message || "Datos inválidos" },
        { status: 400 }
      );
    }
    const data = parsed.data;
    const firma = await resolverPropietario(auth.id, data.firma_id);
    if (!firma) return NextResponse.json({ error: "FORBIDDEN", message: "Sin acceso a esa agenda" }, { status: 403 });
    if (firma.permiso !== "editar") {
      return NextResponse.json({ error: "FORBIDDEN", message: "Tu permiso en esta agenda es de solo lectura" }, { status: 403 });
    }
    const db = getDb();
    let evento: any = null;
    let expediente: any = null;
    if (data.evento_id) {
      const ev = await db.execute({
        sql: "SELECT * FROM agenda_eventos WHERE id = ? AND abogado_id = ?",
        args: [data.evento_id, firma.propietarioId],
      });
      if (ev.rows.length === 0) return NextResponse.json({ error: "NOT_FOUND", message: "Evento no encontrado" }, { status: 404 });
      evento = ev.rows[0];
    }
    const expedienteId = data.expediente_id || evento?.expediente_id || null;
    if (expedienteId) {
      const ex = await db.execute({
        sql: "SELECT * FROM expedientes WHERE id = ? AND abogado_id = ?",
        args: [expedienteId, firma.propietarioId],
      });
      if (ex.rows.length === 0) return NextResponse.json({ error: "NOT_FOUND", message: "Expediente no encontrado" }, { status: 404 });
      expediente = ex.rows[0];
    }
    const id = uuidv4();
    const cliente = data.cliente || expediente?.cliente || "";
    const descripcion = data.descripcion || evento?.titulo || "";
    await db.execute({
      sql: `INSERT INTO agenda_tiempo
              (id, abogado_id, evento_id, expediente_id, registrado_por, cliente, descripcion, fecha, minutos, tarifa_hora, facturable)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        id,
        firma.propietarioId,
        data.evento_id || null,
        expedienteId,
        auth.id,
        cliente,
        descripcion,
        data.fecha.slice(0, 10),
        data.minutos,
        data.tarifa_hora,
        data.facturable ? 1 : 0,
      ],
    });
    const r = await db.execute({ sql: "SELECT * FROM agenda_tiempo WHERE id = ?", args: [id] });
    return NextResponse.json({ success: true, registro: r.rows[0] }, { status: 201, headers: JSON_HEADERS });
  } catch (error: any) {
    console.error("POST agenda tiempo:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al registrar el tiempo" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const body = await req.json();
    const id = String(body?.id || "");
    if (!id) return NextResponse.json({ error: "VALIDATION_ERROR", message: "id requerido" }, { status: 400 });
    const db = getDb();
    const r = await db.execute({ sql: "SELECT * FROM agenda_tiempo WHERE id = ?", args: [id] });
    if (r.rows.length === 0) return NextResponse.json({ error: "NOT_FOUND", message: "Registro no encontrado" }, { status: 404 });
    const registro = r.rows[0] as any;
    const firma = await resolverPropietario(auth.id, registro.abogado_id);
    if (!firma || firma.permiso !== "editar") {
      return NextResponse.json({ error: "FORBIDDEN", message: "No puedes modificar este registro" }, { status: 403 });
    }
    const sets: string[] = [];
    const args: any[] = [];
    if (body.facturado !== undefined) { sets.push("facturado = ?"); args.push(body.facturado ? 1 : 0); }
    if (body.facturable !== undefined) { sets.push("facturable = ?"); args.push(body.facturable ? 1 : 0); }
    if (body.tarifa_hora !== undefined) { sets.push("tarifa_hora = ?"); args.push(Number(body.tarifa_hora)); }
    if (sets.length === 0) return NextResponse.json({ error: "VALIDATION_ERROR", message: "Nada que actualizar" }, { status: 400 });
    args.push(id);
    await db.execute({ sql: `UPDATE agenda_tiempo SET ${sets.join(", ")} WHERE id = ?`, args });
    return NextResponse.json({ success: true }, { headers: JSON_HEADERS });
  } catch (error: any) {
    console.error("PATCH agenda tiempo:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al actualizar el registro" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const id = new URL(req.url).searchParams.get("id");
    if (!id) return NextResponse.json({ error: "VALIDATION_ERROR", message: "id requerido" }, { status: 400 });
    const db = getDb();
    const r = await db.execute({ sql: "SELECT * FROM agenda_tiempo WHERE id = ?", args: [id] });
    if (r.rows.length === 0) return NextResponse.json({ error: "NOT_FOUND", message: "Registro no encontrado" }, { status: 404 });
    const firma = await resolverPropietario(auth.id, (r.rows[0] as any).abogado_id);
    if (!firma || firma.permiso !== "editar") {
      return NextResponse.json({ error: "FORBIDDEN", message: "No puedes eliminar este registro" }, { status: 403 });
    }
    await db.execute({ sql: "DELETE FROM agenda_tiempo WHERE id = ?", args: [id] });
    return NextResponse.json({ success: true }, { headers: JSON_HEADERS });
  } catch (error: any) {
    console.error("DELETE agenda tiempo:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al eliminar el registro" }, { status: 500 });
  }
}
