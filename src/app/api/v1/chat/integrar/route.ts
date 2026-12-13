import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/turso";
import { requireAuth } from "@/lib/middleware";
import { v4 as uuidv4 } from "uuid";
import { FASES_VALIDAS } from "@/lib/fases";

export async function POST(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;

    const body = await req.json();
    const { expedienteId, fase, contenido, titulo } = body;

    if (fase && !FASES_VALIDAS.includes(String(fase))) {
      return NextResponse.json({ error: "VALIDATION_ERROR", message: "Fase no válida" }, { status: 400 });
    }
    if (!expedienteId || !fase || !contenido) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "expedienteId, fase y contenido son requeridos" },
        { status: 400 }
      );
    }

    const db = getDb();

    // Verificar que el expediente pertenece al abogado
    const expResult = await db.execute({
      sql: "SELECT id FROM expedientes WHERE id = ? AND abogado_id = ?",
      args: [expedienteId, auth.id],
    });

    if (expResult.rows.length === 0) {
      return NextResponse.json(
        { error: "NOT_FOUND", message: "Expediente no encontrado" },
        { status: 404 }
      );
    }

    // 🔑 Verificar si ya existe la fase (SELECT primero)
    const faseExistente = await db.execute({
      sql: "SELECT datos FROM expediente_fases WHERE expediente_id = ? AND fase = ?",
      args: [expedienteId, fase],
    });

    let datosExistentes: any = {};
    if (faseExistente.rows.length > 0) {
      try {
        datosExistentes = JSON.parse(String(faseExistente.rows[0].datos));
      } catch {
        datosExistentes = { contenido: String(faseExistente.rows[0].datos) };
      }
    }

    // Agregar el contenido del chat a la fase
    const timestamp = new Date().toLocaleString("es-CO");
    const contenidoIntegrado = `## 📎 Integrado desde Chat IA (${timestamp})\n\n${contenido}`;

    // Merge según la fase
    let nuevosDatos: any;
    if (fase === "investigacion" || fase === "analisis") {
      nuevosDatos = {
        ...datosExistentes,
        contenido: `${datosExistentes.contenido || ""}\n\n${contenidoIntegrado}`.trim(),
      };
    } else if (fase === "redaccion") {
      nuevosDatos = {
        ...datosExistentes,
        cuerpo: `${datosExistentes.cuerpo || ""}\n\n${contenidoIntegrado}`.trim(),
      };
    } else if (fase === "revision") {
      nuevosDatos = {
        ...datosExistentes,
        observaciones: `${datosExistentes.observaciones || ""}\n\n${contenidoIntegrado}`.trim(),
      };
    } else if (fase === "presentacion") {
      nuevosDatos = {
        ...datosExistentes,
        notasFinales: `${datosExistentes.notasFinales || ""}\n\n${contenidoIntegrado}`.trim(),
      };
    } else {
      nuevosDatos = {
        ...datosExistentes,
        contenido: `${datosExistentes.contenido || ""}\n\n${contenidoIntegrado}`.trim(),
      };
    }

    // 🔑 INSERT o UPDATE según si existe
    if (faseExistente.rows.length > 0) {
      // Ya existe → UPDATE
      await db.execute({
        sql: `UPDATE expediente_fases SET datos = ?, updated_at = datetime('now') WHERE expediente_id = ? AND fase = ?`,
        args: [JSON.stringify(nuevosDatos), expedienteId, fase],
      });
      console.log(`✅ Fase "${fase}" actualizada para expediente ${expedienteId}`);
    } else {
      // No existe → INSERT
      await db.execute({
        sql: `INSERT INTO expediente_fases (id, expediente_id, fase, datos) VALUES (?, ?, ?, ?)`,
        args: [uuidv4(), expedienteId, fase, JSON.stringify(nuevosDatos)],
      });
      console.log(`✅ Fase "${fase}" creada para expediente ${expedienteId}`);
    }

    return NextResponse.json(
      {
        success: true,
        message: `Contenido integrado en la fase "${fase}" del expediente`,
        fase,
      },
      { headers: { "Content-Type": "application/json; charset=utf-8" } }
    );
  } catch (error: any) {
    console.error("Error integrando al expediente:", error);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: error.message || "Error al integrar al expediente" },
      { status: 500 }
    );
  }
}