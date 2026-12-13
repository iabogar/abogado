import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/turso";
import { requireAuth } from "@/lib/middleware";

// GET: Obtener configuración del abogado autenticado
export async function GET(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;

    const db = getDb();
    const result = await db.execute({
      sql: `SELECT whatsapp, instagram, facebook, linkedin, tiktok 
            FROM abogados WHERE id = ?`,
      args: [auth.id],
    });

    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: "NOT_FOUND", message: "Abogado no encontrado" },
        { status: 404 }
      );
    }

    const config = result.rows[0] as any;
    return NextResponse.json({
      success: true,
      configuracion: {
        whatsapp: config.whatsapp || "",
        instagram: config.instagram || "",
        facebook: config.facebook || "",
        linkedin: config.linkedin || "",
        tiktok: config.tiktok || "",
      },
    });
  } catch (error: any) {
    console.error("Error obteniendo configuración:", error);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "Error al obtener configuración" },
      { status: 500 }
    );
  }
}

// PUT: Guardar configuración del abogado autenticado
export async function PUT(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;

    const body = await req.json();
    const { whatsapp, instagram, facebook, linkedin, tiktok } = body;

    const db = getDb();
    await db.execute({
      sql: `UPDATE abogados 
            SET whatsapp = ?, instagram = ?, facebook = ?, linkedin = ?, tiktok = ?,
                updated_at = ?
            WHERE id = ?`,
      args: [
        whatsapp || null,
        instagram || null,
        facebook || null,
        linkedin || null,
        tiktok || null,
        new Date().toISOString(),
        auth.id,
      ],
    });

    return NextResponse.json({
      success: true,
      message: "Configuración guardada correctamente",
    });
  } catch (error: any) {
    console.error("Error guardando configuración:", error);
    return NextResponse.json(
      { error: "INTERNAL_ERROR", message: "Error al guardar configuración" },
      { status: 500 }
    );
  }
}