import { NextRequest, NextResponse } from "next/server";
import { verifyToken, getTokenFromHeader, TokenPayload } from "@/lib/auth";
import { getDb } from "@/lib/turso";

/**
 * Exige un token válido. Devuelve el usuario o una respuesta 401.
 * El ID del usuario SIEMPRE sale del token, nunca del cuerpo de la petición.
 */
export function requireAuth(req: NextRequest | Request): TokenPayload | NextResponse {
  const token = getTokenFromHeader(req.headers.get("authorization"));
  if (!token) {
    return NextResponse.json({ error: "UNAUTHORIZED", message: "No autenticado" }, { status: 401 });
  }
  const decoded = verifyToken(token);
  if (!decoded) {
    return NextResponse.json(
      { error: "INVALID_TOKEN", message: "Token inválido o expirado" },
      { status: 401 }
    );
  }
  return decoded;
}

/**
 * Devuelve el expediente SOLO si pertenece al abogado autenticado.
 * Úsalo en toda ruta que reciba un expedienteId.
 */
export async function obtenerExpedientePropio(expedienteId: string, abogadoId: string) {
  if (!expedienteId) return null;
  const db = getDb();
  const r = await db.execute({
    sql: "SELECT * FROM expedientes WHERE id = ? AND abogado_id = ?",
    args: [expedienteId, abogadoId],
  });
  return (r.rows[0] as any) || null;
}

export function noEncontrado(mensaje = "Expediente no encontrado") {
  return NextResponse.json({ error: "NOT_FOUND", message: mensaje }, { status: 404 });
}

export const JSON_HEADERS = { "Content-Type": "application/json; charset=utf-8" };
