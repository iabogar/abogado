import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";
import { getDb } from "@/lib/turso";
import { requireAuth, JSON_HEADERS } from "@/lib/middleware";
import { resolverPropietario } from "@/lib/agenda-servidor";

const miembroSchema = z.object({
  firma_id: z.string().optional().nullable(),
  nombre: z.string().trim().min(1, "El nombre es obligatorio").max(150),
  email: z.string().trim().email("Email inválido").optional().or(z.literal("")).default(""),
  rol: z.enum(["socio", "abogado", "asistente", "dependiente_judicial"]).default("abogado"),
  permiso: z.enum(["editar", "leer"]).default("leer"),
});

const patchSchema = miembroSchema.partial().extend({
  id: z.string().min(1),
  activo: z.boolean().optional(),
});

export async function GET(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const firmaId = new URL(req.url).searchParams.get("firma_id");
    const firma = await resolverPropietario(auth.id, firmaId);
    if (!firma) return NextResponse.json({ error: "FORBIDDEN", message: "Sin acceso a esa agenda" }, { status: 403 });
    const r = await getDb().execute({
      sql: `SELECT e.*, a.nombre AS nombre_cuenta, a.email AS email_cuenta
            FROM agenda_equipo e
            LEFT JOIN abogados a ON a.id = e.miembro_abogado_id
            WHERE e.abogado_id = ?
            ORDER BY CASE e.rol WHEN 'socio' THEN 0 WHEN 'abogado' THEN 1 WHEN 'asistente' THEN 2 ELSE 3 END, e.nombre ASC`,
      args: [firma.propietarioId],
    });
    const propietario = await getDb().execute({
      sql: "SELECT id, nombre, email FROM abogados WHERE id = ?",
      args: [firma.propietarioId],
    });
    return NextResponse.json(
      {
        success: true,
        permiso: firma.permiso,
        propietario: propietario.rows[0] || null,
        equipo: r.rows,
      },
      { headers: JSON_HEADERS }
    );
  } catch (error: any) {
    console.error("GET agenda equipo:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al obtener el equipo" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const parsed = miembroSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message || "Datos inválidos" },
        { status: 400 }
      );
    }
    const data = parsed.data;
    const firma = await resolverPropietario(auth.id, data.firma_id);
    if (!firma) return NextResponse.json({ error: "FORBIDDEN", message: "Sin acceso a esa agenda" }, { status: 403 });
    if (firma.permiso !== "editar" || firma.propietarioId !== auth.id) {
      return NextResponse.json({ error: "FORBIDDEN", message: "Solo el titular de la agenda puede administrar el equipo" }, { status: 403 });
    }
    const db = getDb();
    let miembroAbogadoId: string | null = null;
    if (data.email) {
      const cuenta = await db.execute({
        sql: "SELECT id FROM abogados WHERE lower(email) = lower(?)",
        args: [data.email],
      });
      if (cuenta.rows.length > 0) {
        const candidato = String((cuenta.rows[0] as any).id);
        if (candidato !== auth.id) miembroAbogadoId = candidato;
      }
    }
    const id = uuidv4();
    await db.execute({
      sql: `INSERT INTO agenda_equipo (id, abogado_id, miembro_abogado_id, nombre, email, rol, permiso)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
      args: [id, auth.id, miembroAbogadoId, data.nombre, data.email, data.rol, data.permiso],
    });
    const r = await db.execute({ sql: "SELECT * FROM agenda_equipo WHERE id = ?", args: [id] });
    return NextResponse.json(
      { success: true, miembro: r.rows[0], vinculado: Boolean(miembroAbogadoId) },
      { status: 201, headers: JSON_HEADERS }
    );
  } catch (error: any) {
    console.error("POST agenda equipo:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al agregar el integrante" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const parsed = patchSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message || "Datos inválidos" },
        { status: 400 }
      );
    }
    const data = parsed.data;
    const db = getDb();
    const actual = await db.execute({ sql: "SELECT * FROM agenda_equipo WHERE id = ? AND abogado_id = ?", args: [data.id, auth.id] });
    if (actual.rows.length === 0) {
      return NextResponse.json({ error: "NOT_FOUND", message: "Integrante no encontrado" }, { status: 404 });
    }
    const sets: string[] = [];
    const args: any[] = [];
    if (data.nombre !== undefined) { sets.push("nombre = ?"); args.push(data.nombre); }
    if (data.email !== undefined) {
      sets.push("email = ?");
      args.push(data.email);
      let vinculado: string | null = null;
      if (data.email) {
        const cuenta = await db.execute({ sql: "SELECT id FROM abogados WHERE lower(email) = lower(?)", args: [data.email] });
        if (cuenta.rows.length > 0) {
          const candidato = String((cuenta.rows[0] as any).id);
          if (candidato !== auth.id) vinculado = candidato;
        }
      }
      sets.push("miembro_abogado_id = ?");
      args.push(vinculado);
    }
    if (data.rol !== undefined) { sets.push("rol = ?"); args.push(data.rol); }
    if (data.permiso !== undefined) { sets.push("permiso = ?"); args.push(data.permiso); }
    if (data.activo !== undefined) { sets.push("activo = ?"); args.push(data.activo ? 1 : 0); }
    if (sets.length === 0) return NextResponse.json({ error: "VALIDATION_ERROR", message: "Nada que actualizar" }, { status: 400 });
    args.push(data.id, auth.id);
    await db.execute({ sql: `UPDATE agenda_equipo SET ${sets.join(", ")} WHERE id = ? AND abogado_id = ?`, args });
    const r = await db.execute({ sql: "SELECT * FROM agenda_equipo WHERE id = ?", args: [data.id] });
    return NextResponse.json({ success: true, miembro: r.rows[0] }, { headers: JSON_HEADERS });
  } catch (error: any) {
    console.error("PATCH agenda equipo:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al actualizar el integrante" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const id = new URL(req.url).searchParams.get("id");
    if (!id) return NextResponse.json({ error: "VALIDATION_ERROR", message: "id requerido" }, { status: 400 });
    const r = await getDb().execute({
      sql: "DELETE FROM agenda_equipo WHERE id = ? AND abogado_id = ?",
      args: [id, auth.id],
    });
    if (Number(r.rowsAffected) === 0) {
      return NextResponse.json({ error: "NOT_FOUND", message: "Integrante no encontrado" }, { status: 404 });
    }
    return NextResponse.json({ success: true }, { headers: JSON_HEADERS });
  } catch (error: any) {
    console.error("DELETE agenda equipo:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al eliminar el integrante" }, { status: 500 });
  }
}
