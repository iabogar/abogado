import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/turso";
import { requireAuth, JSON_HEADERS } from "@/lib/middleware";
import { asegurarConfig, resolverPropietario } from "@/lib/agenda-servidor";
import { normalizarConfig } from "@/lib/agenda";

const recordatorioSchema = z.object({
  minutos_antes: z.number().int().min(0).max(60 * 24 * 365),
  canal: z.enum(["push", "email", "whatsapp", "sms"]),
});

const configSchema = z.object({
  firma_nombre: z.string().max(150).optional(),
  jurisdiccion: z.string().max(100).optional(),
  horario_inicio: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  horario_fin: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  dias_laborables: z.array(z.number().int().min(0).max(6)).optional(),
  vacancia_activa: z.boolean().optional(),
  vacancia_inicio: z.string().regex(/^\d{2}-\d{2}$/).optional(),
  vacancia_fin: z.string().regex(/^\d{2}-\d{2}$/).optional(),
  festivos_extra: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).max(100).optional(),
  canales: z
    .object({
      push: z.boolean().optional(),
      email: z.boolean().optional(),
      whatsapp: z.boolean().optional(),
      sms: z.boolean().optional(),
    })
    .optional(),
  recordatorios_default: z.array(recordatorioSchema).max(20).optional(),
  notificar_email: z.string().email().optional().or(z.literal("")),
  telefono_whatsapp: z.string().max(40).optional(),
  telefono_sms: z.string().max(40).optional(),
});

export async function GET(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const firmaId = new URL(req.url).searchParams.get("firma_id");
    const firma = await resolverPropietario(auth.id, firmaId);
    if (!firma) {
      return NextResponse.json({ error: "FORBIDDEN", message: "No tienes acceso a esa agenda" }, { status: 403 });
    }
    const config = await asegurarConfig(firma.propietarioId);
    return NextResponse.json(
      {
        success: true,
        config,
        permiso: firma.permiso,
        propietarioId: firma.propietarioId,
        servicios: {
          email: Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD),
          whatsapp: Boolean(process.env.WHATSAPP_WEBHOOK_URL),
          sms: Boolean(process.env.SMS_WEBHOOK_URL),
        },
      },
      { headers: JSON_HEADERS }
    );
  } catch (error: any) {
    console.error("GET agenda config:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al obtener la configuración" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const parsed = configSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message || "Datos inválidos" },
        { status: 400 }
      );
    }
    const data = parsed.data;
    await asegurarConfig(auth.id);
    const actual = await asegurarConfig(auth.id);
    const canales = { ...actual.canales, ...(data.canales || {}) };
    const dias = data.dias_laborables !== undefined ? data.dias_laborables : actual.dias_laborables;
    const festivos = data.festivos_extra !== undefined ? data.festivos_extra : actual.festivos_extra;
    const recordatorios =
      data.recordatorios_default !== undefined
        ? data.recordatorios_default.map((r) => ({ minutos_antes: Number(r.minutos_antes), canal: r.canal }))
        : actual.recordatorios_default;
    const db = getDb();
    await db.execute({
      sql: `UPDATE agenda_config SET
              firma_nombre = ?, jurisdiccion = ?, horario_inicio = ?, horario_fin = ?,
              dias_laborables = ?, vacancia_activa = ?, vacancia_inicio = ?, vacancia_fin = ?,
              festivos_extra = ?, canales = ?, recordatorios_default = ?,
              notificar_email = ?, telefono_whatsapp = ?, telefono_sms = ?,
              actualizado_en = datetime('now')
            WHERE abogado_id = ?`,
      args: [
        data.firma_nombre !== undefined ? data.firma_nombre : actual.firma_nombre,
        data.jurisdiccion !== undefined ? data.jurisdiccion : actual.jurisdiccion,
        data.horario_inicio !== undefined ? data.horario_inicio : actual.horario_inicio,
        data.horario_fin !== undefined ? data.horario_fin : actual.horario_fin,
        JSON.stringify(dias),
        data.vacancia_activa !== undefined ? (data.vacancia_activa ? 1 : 0) : actual.vacancia_activa,
        data.vacancia_inicio !== undefined ? data.vacancia_inicio : actual.vacancia_inicio,
        data.vacancia_fin !== undefined ? data.vacancia_fin : actual.vacancia_fin,
        JSON.stringify(festivos),
        JSON.stringify(canales),
        JSON.stringify(recordatorios),
        data.notificar_email !== undefined ? data.notificar_email : actual.notificar_email,
        data.telefono_whatsapp !== undefined ? data.telefono_whatsapp : actual.telefono_whatsapp,
        data.telefono_sms !== undefined ? data.telefono_sms : actual.telefono_sms,
        auth.id,
      ],
    });
    const r = await db.execute({ sql: "SELECT * FROM agenda_config WHERE abogado_id = ?", args: [auth.id] });
    return NextResponse.json({ success: true, config: normalizarConfig(r.rows[0], auth.id) }, { headers: JSON_HEADERS });
  } catch (error: any) {
    console.error("PUT agenda config:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al guardar la configuración" }, { status: 500 });
  }
}
