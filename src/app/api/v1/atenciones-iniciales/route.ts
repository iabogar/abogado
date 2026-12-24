import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import { getDb } from "@/lib/turso";
import { requireAuth, JSON_HEADERS } from "@/lib/middleware";
import { MATERIAS_IDS } from "@/lib/gestion-casos";

export const dynamic = "force-dynamic";

const crearSchema = z.object({
  cliente: z.string().trim().min(2, "El nombre del cliente es requerido").max(160),
  cedula: z
    .string()
    .trim()
    .regex(/^\d{6,12}$/, "La cédula debe tener entre 6 y 12 dígitos")
    .optional()
    .or(z.literal("")),
  telefono: z.string().trim().max(40, "El teléfono es demasiado largo").optional().or(z.literal("")),
  email: z.string().trim().toLowerCase().email("Email inválido").max(160).optional().or(z.literal("")),
  materia: z.enum(MATERIAS_IDS).optional().or(z.literal("")),
  asunto: z.string().trim().min(3, "El asunto es requerido").max(240),
  hechos: z.string().trim().max(8000, "El relato es demasiado largo").optional().or(z.literal("")),
  conflicto_interes: z.boolean().optional(),
  detalle_conflicto: z.string().trim().max(2000).optional().or(z.literal("")),
  revision_terminos: z.string().trim().max(2000).optional().or(z.literal("")),
  honorarios: z.string().trim().max(1000).optional().or(z.literal("")),
});

const TEXTO = (valor: unknown) => (typeof valor === "string" ? valor.trim() : "");

// GET: atenciones iniciales (consultas) registradas por el abogado autenticado
export async function GET(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;

    const r = await getDb().execute({
      sql: "SELECT * FROM atenciones_iniciales WHERE abogado_id = ? ORDER BY created_at DESC, rowid DESC",
      args: [auth.id],
    });
    return NextResponse.json({ success: true, atenciones: r.rows }, { headers: JSON_HEADERS });
  } catch (error: any) {
    console.error("Error listando atenciones iniciales:", error);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "No se pudieron cargar las atenciones iniciales" },
      { status: 500 }
    );
  }
}

// POST: registra una consulta inicial (queda pendiente de aceptar o rechazar)
export async function POST(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;

    const body = await req.json().catch(() => null);
    const parsed = crearSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message || "Datos inválidos" },
        { status: 400 }
      );
    }
    const d = parsed.data;
    const db = getDb();
    const id = randomUUID();

    await db.execute({
      sql: `INSERT INTO atenciones_iniciales
              (id, abogado_id, cliente, cedula, telefono, email, materia, asunto, hechos,
               conflicto_interes, detalle_conflicto, revision_terminos, honorarios)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        id,
        auth.id,
        TEXTO(d.cliente),
        TEXTO(d.cedula),
        TEXTO(d.telefono),
        TEXTO(d.email),
        TEXTO(d.materia),
        TEXTO(d.asunto),
        TEXTO(d.hechos),
        d.conflicto_interes ? 1 : 0,
        TEXTO(d.detalle_conflicto),
        TEXTO(d.revision_terminos),
        TEXTO(d.honorarios),
      ],
    });

    const r = await db.execute({ sql: "SELECT * FROM atenciones_iniciales WHERE id = ?", args: [id] });
    return NextResponse.json({ success: true, atencion: r.rows[0] }, { status: 201, headers: JSON_HEADERS });
  } catch (error: any) {
    console.error("Error creando atención inicial:", error);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "No se pudo registrar la consulta" },
      { status: 500 }
    );
  }
}
