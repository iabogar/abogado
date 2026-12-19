import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/turso";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";
import { requireAuth } from "@/lib/middleware";
import { obtenerEstadoPlan } from "@/lib/planes";

const createExpedienteSchema = z.object({
  numero: z.string().min(1, "El número de expediente es requerido"),
  cliente: z.string().min(1, "El nombre del cliente es requerido"),
  asunto: z.string().min(1, "El asunto es requerido"),
  juzgado: z.string().optional(),
  ciudad: z.string().optional(),
  radicado: z.string().regex(/^\d{23}$/, "El radicado debe tener 23 dígitos").optional().or(z.literal("")),
  cedula_cliente: z.string().regex(/^\d{6,12}$/, "La cédula debe tener entre 6 y 12 dígitos").optional().or(z.literal("")),
  consentimiento: z.boolean().optional(),
});

// GET: Listar expedientes del abogado autenticado
export async function GET(req: NextRequest) {
  console.log("\n🟢 === GET /api/v1/expedientes ===");
  
  try {
    // Verificar autenticación
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) {
      console.log("❌ No autenticado");
      return auth;
    }

    console.log(`✅ Abogado autenticado: ${auth.id}`);

    const db = getDb();

    // Solo expedientes del abogado autenticado
    const result = await db.execute({
      sql: "SELECT * FROM expedientes WHERE abogado_id = ? ORDER BY created_at DESC",
      args: [auth.id],
    });

    console.log(`📦 ${result.rows.length} expedientes encontrados`);

    return NextResponse.json(
      {
        success: true,
        total: result.rows.length,
        expedientes: result.rows,
      },
      {
        headers: {
          "Content-Type": "application/json; charset=utf-8",
        },
      }
    );
  } catch (error: any) {
    console.error("\n❌ ERROR EN GET EXPEDIENTES:", error.message);
    console.error("Stack:", error.stack);
    
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "Error al obtener expedientes" },
      { status: 500 }
    );
  } finally {
    console.log("🔴 === FIN GET EXPEDIENTES ===\n");
  }
}

// POST: Crear expediente
export async function POST(req: NextRequest) {
  console.log("\n🟢 === POST /api/v1/expedientes ===");
  
  try {
    // Verificar autenticación
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) {
      console.log("❌ No autenticado");
      return auth;
    }

    console.log(`✅ Abogado autenticado: ${auth.id}`);

    const body = await req.json();
    const data = createExpedienteSchema.parse(body);

    const db = getDb();

    // Límite de expedientes según el plan
    const estado = await obtenerEstadoPlan(auth.id);
    const planRes = await db.execute({ sql: "SELECT max_expedientes FROM planes WHERE id = ?", args: [estado?.planId || "free"] });
    const maxExp = Number(planRes.rows[0]?.max_expedientes) || 3;
    const cuenta = await db.execute({ sql: "SELECT COUNT(*) AS c FROM expedientes WHERE abogado_id = ? AND estado != 'archivado'", args: [auth.id] });
    if (Number(cuenta.rows[0]?.c) >= maxExp) {
      return NextResponse.json(
        { error: "LIMIT_EXCEEDED", message: `Tu plan permite ${maxExp} expedientes activos. Archiva alguno o actualiza tu plan.` },
        { status: 429 }
      );
    }

    const id = uuidv4();

    await db.execute({
      sql: `INSERT INTO expedientes (id, abogado_id, numero, cliente, asunto, juzgado, ciudad, radicado, cedula_cliente, consentimiento_fecha)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [id, auth.id, data.numero, data.cliente, data.asunto, data.juzgado || "", data.ciudad || "", data.radicado || "", data.cedula_cliente || "", data.consentimiento ? new Date().toISOString().slice(0, 10) : ""],
    });

    console.log(`✅ Expediente creado: ${data.numero}`);

    return NextResponse.json(
      {
        success: true,
        expediente: {
          id,
          numero: data.numero,
          cliente: data.cliente,
          asunto: data.asunto,
          juzgado: data.juzgado,
          ciudad: data.ciudad,
          radicado: data.radicado || "",
          estado: "activo",
        },
      },
      {
        headers: {
          "Content-Type": "application/json; charset=utf-8",
        },
      }
    );
  } catch (error: any) {
    console.error("\n❌ ERROR EN POST EXPEDIENTES:", error.message);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: "VALIDATION_ERROR",
          details: error.issues.map((i) => ({
            field: i.path.join("."),
            message: i.message,
          })),
        },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "Error al crear el expediente" },
      { status: 500 }
    );
  } finally {
    console.log("🔴 === FIN POST EXPEDIENTES ===\n");
  }
}

// DELETE: Eliminar expediente
export async function DELETE(req: NextRequest) {
  console.log("\n🟢 === DELETE /api/v1/expedientes ===");
  
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) {
      console.log("❌ No autenticado");
      return auth;
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "id es requerido" },
        { status: 400 }
      );
    }

    const db = getDb();

    // Verificar que el expediente pertenece al abogado autenticado
    const expCheck = await db.execute({
      sql: "SELECT id FROM expedientes WHERE id = ? AND abogado_id = ?",
      args: [id, auth.id],
    });

    if (expCheck.rows.length === 0) {
      return NextResponse.json(
        { error: "NOT_FOUND", message: "Expediente no encontrado o no autorizado" },
        { status: 404 }
      );
    }

    // Eliminar fases asociadas
    await db.execute({
      sql: "DELETE FROM expediente_fases WHERE expediente_id = ?",
      args: [id],
    });

    // Eliminar expediente
    await db.execute({
      sql: "DELETE FROM expedientes WHERE id = ?",
      args: [id],
    });

    console.log(`✅ Expediente eliminado: ${id}`);

    return NextResponse.json(
      { success: true, message: "Expediente eliminado correctamente" },
      { headers: { "Content-Type": "application/json; charset=utf-8" } }
    );
  } catch (error: any) {
    console.error("\n❌ ERROR EN DELETE EXPEDIENTES:", error.message);
    
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "Error al eliminar el expediente" },
      { status: 500 }
    );
  } finally {
    console.log("🔴 === FIN DELETE EXPEDIENTES ===\n");
  }
}