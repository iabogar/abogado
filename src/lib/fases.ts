import { getDb } from "@/lib/turso";

export const FASES_VALIDAS = ["investigacion", "analisis", "redaccion", "revision", "presentacion"];

/** Lee las fases de un expediente (verifica la propiedad ANTES de llamar a esta función). */
export async function cargarFases(expedienteId: string): Promise<Record<string, any>> {
  const db = getDb();
  const r = await db.execute({
    sql: "SELECT fase, datos FROM expediente_fases WHERE expediente_id = ?",
    args: [expedienteId],
  });
  const fases: Record<string, any> = {};
  for (const row of r.rows) {
    const fase = String(row.fase || "");
    if (!fase) continue;
    try {
      fases[fase] = JSON.parse(String(row.datos || "{}"));
    } catch {
      fases[fase] = { contenido: String(row.datos || "") };
    }
  }
  return fases;
}
