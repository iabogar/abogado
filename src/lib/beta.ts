import { getDb } from "@/lib/turso";

export interface ResultadoCanje {
  ok: boolean;
  mensaje: string;
  dias?: number;
  plan?: "pro" | "premium";
}

/**
 * Canjea un código beta para un abogado (el ID sale SIEMPRE del token).
 * Otorga plan 'pro' temporal. Cada código tiene un máximo de usos y un
 * mismo abogado no puede canjear el mismo código dos veces.
 */
export async function canjearCodigoBeta(codigoTexto: string, abogadoId: string): Promise<ResultadoCanje> {
  const codigo = String(codigoTexto || "").trim().toUpperCase();
  if (codigo.length < 6) return { ok: false, mensaje: "Código no válido." };

  const db = getDb();
  const r = await db.execute({ sql: "SELECT * FROM codigos_beta WHERE codigo = ? AND activo = 1", args: [codigo] });
  if (r.rows.length === 0) return { ok: false, mensaje: "Código no válido." };
  const c = r.rows[0] as any;

  // Reserva atómica de un uso: solo suma si aún hay cupo
  const upd = await db.execute({
    sql: "UPDATE codigos_beta SET usos_actuales = usos_actuales + 1 WHERE codigo = ? AND usos_actuales < usos_maximos",
    args: [codigo],
  });
  if (upd.rowsAffected === 0) return { ok: false, mensaje: "Este código ya fue utilizado." };

  try {
    await db.execute({
      sql: "INSERT INTO codigos_beta_canjes (codigo, abogado_id) VALUES (?, ?)",
      args: [codigo, abogadoId],
    });
  } catch {
    await db.execute({ sql: "UPDATE codigos_beta SET usos_actuales = usos_actuales - 1 WHERE codigo = ?", args: [codigo] });
    return { ok: false, mensaje: "Ya canjeaste este código." };
  }

  const dias = Number(c.dias_acceso) || 90;
  const plan: "pro" | "premium" = String(c.plan_id || "pro").toLowerCase() === "premium" ? "premium" : "pro";
  const fin = new Date();
  fin.setDate(fin.getDate() + dias);
  await db.execute({
    sql: `UPDATE abogados SET plan_id = ?, plan_trial = 1, trial_ends_at = ?, beta_code = ?,
            consultas_ia_usadas = 0, periodo_inicio = ?, updated_at = datetime('now')
          WHERE id = ?`,
    args: [plan, fin.toISOString(), codigo, new Date().toISOString(), abogadoId],
  });

  return {
    ok: true,
    mensaje: `¡Código canjeado! Tienes ${dias} días de acceso ${plan.toUpperCase()}.`,
    dias,
    plan,
  };
}
