import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";
import { getDb } from "@/lib/turso";
import { requireAuth, JSON_HEADERS } from "@/lib/middleware";
import {
  asegurarConfig,
  firmasAccesibles,
  parsearRecordatoriosSeguro,
  resolverPropietario,
} from "@/lib/agenda-servidor";
import { generarICS, parsearICS } from "@/lib/agenda-ics";
import { normalizarEvento } from "@/lib/agenda";

const importSchema = z.object({
  ics: z.string().min(10, "El archivo ICS está vacío"),
  firma_id: z.string().optional().nullable(),
});

export async function GET(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const firmas = await firmasAccesibles(auth.id);
    const firmaId = new URL(req.url).searchParams.get("firma_id");
    const firmasUsar = firmaId ? firmas.filter((f) => f.id === firmaId) : firmas;
    if (firmasUsar.length === 0) {
      return NextResponse.json({ error: "FORBIDDEN", message: "Sin acceso a esa agenda" }, { status: 403 });
    }
    const db = getDb();
    const placeholders = firmasUsar.map(() => "?").join(",");
    const r = await db.execute({
      sql: `SELECT * FROM agenda_eventos WHERE abogado_id IN (${placeholders}) ORDER BY fecha_inicio ASC`,
      args: firmasUsar.map((f) => f.id),
    });
    const eventos = r.rows.map((row: any) => ({
      ...normalizarEvento(row),
      recordatorios: parsearRecordatoriosSeguro(row.recordatorios),
    }));
    const config = await asegurarConfig(auth.id);
    const ics = generarICS(eventos, config.firma_nombre || "Agenda IAbogados");
    return new NextResponse(ics, {
      status: 200,
      headers: {
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": 'attachment; filename="agenda-iabogados.ics"',
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error: any) {
    console.error("GET agenda ICS:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al exportar la agenda" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const parsed = importSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message || "Datos inválidos" },
        { status: 400 }
      );
    }
    const firma = await resolverPropietario(auth.id, parsed.data.firma_id);
    if (!firma) return NextResponse.json({ error: "FORBIDDEN", message: "Sin acceso a esa agenda" }, { status: 403 });
    if (firma.permiso !== "editar") {
      return NextResponse.json({ error: "FORBIDDEN", message: "Tu permiso en esta agenda es de solo lectura" }, { status: 403 });
    }
    const eventosICS = parsearICS(parsed.data.ics).slice(0, 500);
    if (eventosICS.length === 0) {
      return NextResponse.json({ error: "VALIDATION_ERROR", message: "No se encontraron eventos en el archivo .ics" }, { status: 400 });
    }
    const db = getDb();
    const config = await asegurarConfig(firma.propietarioId);
    const ab = await db.execute({ sql: "SELECT nombre FROM abogados WHERE id = ?", args: [firma.propietarioId] });
    const nombreAbogado = String((ab.rows[0] as any)?.nombre || "Abogado");
    for (const ev of eventosICS) {
      const id = uuidv4();
      const titulo = ev.titulo.toLowerCase();
      const tipo = titulo.includes("audiencia")
        ? "audiencia"
        : titulo.includes("cita") || titulo.includes("consulta")
          ? "cita_cliente"
          : "otro";
      await db.execute({
        sql: `INSERT INTO agenda_eventos (
                id, abogado_id, expediente_id, creado_por, titulo, descripcion, tipo, estado,
                fecha_inicio, fecha_fin, todo_el_dia, responsable_id, responsable_nombre,
                ubicacion, enlace_virtual, recordatorios, origen
              ) VALUES (?, ?, NULL, ?, ?, ?, ?, 'pendiente', ?, ?, ?, ?, ?, ?, ?, ?, 'importado')`,
        args: [
          id,
          firma.propietarioId,
          auth.id,
          ev.titulo,
          ev.descripcion,
          tipo,
          ev.fecha_inicio,
          ev.fecha_fin,
          ev.todo_el_dia ? 1 : 0,
          firma.propietarioId,
          nombreAbogado,
          ev.ubicacion,
          ev.enlace_virtual,
          JSON.stringify(config.recordatorios_default),
        ],
      });
    }
    return NextResponse.json({ success: true, importados: eventosICS.length }, { headers: JSON_HEADERS });
  } catch (error: any) {
    console.error("POST agenda ICS:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al importar el archivo .ics" }, { status: 500 });
  }
}
