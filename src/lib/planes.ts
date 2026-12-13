// =====================================================================
// PLANES Y LÍMITES DE IA — fuente única
// - IDs de plan siempre en minúscula: free | pro | premium
// - Un solo contador: abogados.consultas_ia_usadas
// - El límite sale de la tabla planes (max_llamadas_ia)
// - El contador se reinicia cada 30 días (periodo_inicio)
// - Acceso beta = plan 'pro' con plan_trial = 1 hasta trial_ends_at
// =====================================================================
import { NextResponse } from "next/server";
import { getDb } from "@/lib/turso";
import { requireAuth } from "@/lib/middleware";
import type { TokenPayload } from "@/lib/auth";

const DIAS_PERIODO = 30;

export function normalizarPlanId(plan: unknown): string {
  const p = String(plan || "free").toLowerCase().trim();
  if (p === "empresarial" || p === "bufete") return "premium";
  if (["free", "pro", "premium"].includes(p)) return p;
  return "free";
}

export interface EstadoPlan {
  abogado: any;
  planId: string;
  planNombre: string;
  limite: number;
  usados: number;
  disponibles: number;
  planTrial: boolean;
  diasTrialRestantes: number;
}

function diasEntre(desde: Date, hasta: Date) {
  return Math.ceil((hasta.getTime() - desde.getTime()) / (1000 * 60 * 60 * 24));
}

/**
 * Lee el abogado, aplica vencimientos (beta y plan pagado) y el reinicio
 * mensual del contador, y devuelve el estado efectivo del plan.
 */
export async function obtenerEstadoPlan(abogadoId: string): Promise<EstadoPlan | null> {
  const db = getDb();
  const r = await db.execute({ sql: "SELECT * FROM abogados WHERE id = ?", args: [abogadoId] });
  if (r.rows.length === 0) return null;
  const abogado = r.rows[0] as any;
  const ahora = new Date();

  let planId = normalizarPlanId(abogado.plan_id);
  let planTrial = Number(abogado.plan_trial) === 1;
  const cambios: string[] = [];
  const args: any[] = [];

  // Vencimiento de acceso beta
  if (planTrial && abogado.trial_ends_at && new Date(abogado.trial_ends_at) <= ahora) {
    planId = "free";
    planTrial = false;
    cambios.push("plan_id = 'free'", "plan_trial = 0");
  }
  // Vencimiento de plan pagado
  if (!planTrial && planId !== "free" && abogado.fecha_expiracion && new Date(abogado.fecha_expiracion) <= ahora) {
    planId = "free";
    cambios.push("plan_id = 'free'");
  }
  // Reinicio mensual del contador
  let usados = Number(abogado.consultas_ia_usadas) || 0;
  const inicio = abogado.periodo_inicio ? new Date(abogado.periodo_inicio) : ahora;
  if (diasEntre(inicio, ahora) > DIAS_PERIODO) {
    usados = 0;
    cambios.push("consultas_ia_usadas = 0", "periodo_inicio = ?");
    args.push(ahora.toISOString());
  }
  if (cambios.length > 0) {
    await db.execute({
      sql: `UPDATE abogados SET ${cambios.join(", ")}, updated_at = datetime('now') WHERE id = ?`,
      args: [...args, abogadoId],
    });
  }

  const p = await db.execute({ sql: "SELECT * FROM planes WHERE id = ?", args: [planId] });
  const plan = (p.rows[0] as any) || { nombre: "Free", max_llamadas_ia: 5 };
  const limite = Number(plan.max_llamadas_ia) || 5;

  return {
    abogado: { ...abogado, plan_id: planId, plan_trial: planTrial ? 1 : 0, consultas_ia_usadas: usados },
    planId,
    planNombre: String(plan.nombre || planId),
    limite,
    usados,
    disponibles: Math.max(0, limite - usados),
    planTrial,
    diasTrialRestantes:
      planTrial && abogado.trial_ends_at ? Math.max(0, diasEntre(ahora, new Date(abogado.trial_ends_at))) : 0,
  };
}

/** Datos públicos del abogado + plan, con los mismos nombres que usa el frontend. */
export function abogadoPublico(estado: EstadoPlan) {
  const a = estado.abogado;
  return {
    id: a.id,
    nombre: a.nombre,
    email: a.email,
    especialidad: a.especialidad,
    tarjeta_profesional: a.tarjeta_profesional,
    tarjeta_verificada: Number(a.tarjeta_verificada) === 1,
    rol: a.rol,
    plan_id: estado.planId,
    plan_nombre: estado.planNombre,
    plan_trial: estado.planTrial,
    dias_trial_restantes: estado.diasTrialRestantes,
    trial_ends_at: a.trial_ends_at || null,
    beta_code: a.beta_code || null,
    fecha_expiracion: a.fecha_expiracion || null,
    periodo_inicio: a.periodo_inicio || null,
    consultas_ia_limite: estado.limite,
    consultas_ia_usadas: estado.usados,
    consultas_ia_disponibles: estado.disponibles,
    creditos_disponibles: Number(a.creditos_disponibles) || 0,
    created_at: a.created_at,
  };
}

export interface ResultadoLimite {
  ok: boolean;
  respuesta?: NextResponse;
  auth?: TokenPayload;
  estado?: EstadoPlan;
}

/** Exige sesión y verifica que el abogado tenga consultas IA disponibles. */
export async function verificarLimiteIA(req: Request): Promise<ResultadoLimite> {
  const auth = requireAuth(req);
  if (auth instanceof NextResponse) return { ok: false, respuesta: auth };

  const estado = await obtenerEstadoPlan(auth.id);
  if (!estado) {
    return {
      ok: false,
      respuesta: NextResponse.json({ error: "NOT_FOUND", message: "Usuario no encontrado" }, { status: 404 }),
    };
  }
  if (estado.usados >= estado.limite) {
    return {
      ok: false,
      estado,
      respuesta: NextResponse.json(
        {
          error: "LIMIT_EXCEEDED",
          message: `Has alcanzado el límite de ${estado.limite} consultas IA de tu plan ${estado.planNombre} en este periodo. Actualiza tu plan para continuar.`,
          plan_actual: estado.planId,
          limite: estado.limite,
          usados: estado.usados,
        },
        { status: 429 }
      ),
    };
  }
  return { ok: true, auth, estado };
}

export interface RegistroConsulta {
  abogadoId: string;
  expedienteId?: string | null;
  tipo: string;
  modelo?: string;
  usage?: { input_tokens?: number; output_tokens?: number; cache_read_input_tokens?: number };
  citasTotal?: number;
  citasNoVerificadas?: number;
}

/** Suma 1 al contador y deja registro de auditoría (costos y calidad). */
export async function registrarConsultaIA(r: RegistroConsulta) {
  const db = getDb();
  await db.execute({
    sql: "UPDATE abogados SET consultas_ia_usadas = consultas_ia_usadas + 1, updated_at = datetime('now') WHERE id = ?",
    args: [r.abogadoId],
  });
  try {
    await db.execute({
      sql: `INSERT INTO consultas_ia (abogado_id, expediente_id, tipo, modelo, tokens_entrada, tokens_salida,
              tokens_cache_lectura, citas_total, citas_no_verificadas)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        r.abogadoId,
        r.expedienteId || null,
        r.tipo,
        r.modelo || null,
        r.usage?.input_tokens || 0,
        r.usage?.output_tokens || 0,
        r.usage?.cache_read_input_tokens || 0,
        r.citasTotal || 0,
        r.citasNoVerificadas || 0,
      ],
    });
  } catch (e) {
    console.error("No se pudo registrar la auditoría de IA:", e);
  }
}

export function limiteRespuesta(estado: EstadoPlan) {
  return { usados: estado.usados + 1, maximo: estado.limite };
}
