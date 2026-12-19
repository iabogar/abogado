import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { getDb } from "@/lib/turso";
import { requireAuth, obtenerExpedientePropio, noEncontrado, JSON_HEADERS } from "@/lib/middleware";
import { verificarLimiteIA, registrarConsultaIA, limiteRespuesta } from "@/lib/planes";
import { ejecutarAgenteJuridico, contextoExpediente, terminosDelCaso } from "@/lib/agente-juridico";
import { cargarFases } from "@/lib/fases";
import { errorIA } from "@/lib/anthropic";

export const maxDuration = 120;

export async function POST(req: NextRequest) {
  try {
    const limite = await verificarLimiteIA(req);
    if (!limite.ok) return limite.respuesta!;
    const auth = limite.auth!;

    const { expedienteId, pregunta } = await req.json();
    if (!expedienteId || !pregunta || String(pregunta).trim().length < 2) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", message: "expedienteId y pregunta son requeridos" },
        { status: 400 }
      );
    }
    if (String(pregunta).length > 8000) {
      return NextResponse.json({ error: "VALIDATION_ERROR", message: "La pregunta es demasiado larga" }, { status: 400 });
    }

    const expediente = await obtenerExpedientePropio(expedienteId, auth.id);
    if (!expediente) return noEncontrado();

    const db = getDb();
    const fases = await cargarFases(expedienteId);

    // El historial se lee de la base, nunca del navegador
    const hist = await db.execute({
      sql: `SELECT rol, contenido FROM chat_mensajes WHERE expediente_id = ? AND abogado_id = ?
            ORDER BY created_at DESC LIMIT 6`,
      args: [expedienteId, auth.id],
    });
    const historial = hist.rows
      .reverse()
      .map((m: any) => ({ role: m.rol === "user" ? ("user" as const) : ("assistant" as const), content: String(m.contenido) }));
    // la API exige que la conversación empiece con el usuario
    while (historial.length > 0 && historial[0].role !== "user") historial.shift();

    const resultado = await ejecutarAgenteJuridico({
      terminosCaso: await terminosDelCaso(expedienteId),
      instruccionesTarea:
        "Respondes preguntas del abogado sobre su expediente. Usa el contexto del expediente y las herramientas de la base. Sé conciso pero completo.",
      mensajes: [
        ...historial,
        { role: "user", content: `${contextoExpediente(expediente, fases)}\n\n## PREGUNTA DEL ABOGADO\n${pregunta}` },
      ],
      maxTokens: 3000,
    });

    await db.execute({
      sql: `INSERT INTO chat_mensajes (id, expediente_id, abogado_id, rol, contenido) VALUES (?, ?, ?, 'user', ?)`,
      args: [uuidv4(), expedienteId, auth.id, String(pregunta)],
    });
    await db.execute({
      sql: `INSERT INTO chat_mensajes (id, expediente_id, abogado_id, rol, contenido, citas) VALUES (?, ?, ?, 'assistant', ?, ?)`,
      args: [uuidv4(), expedienteId, auth.id, resultado.texto, JSON.stringify(resultado.verificacion)],
    });

    await registrarConsultaIA({
      abogadoId: auth.id,
      expedienteId,
      tipo: "chat",
      modelo: resultado.modelo,
      usage: resultado.uso,
      citasTotal: resultado.verificacion.total,
      citasNoVerificadas: resultado.verificacion.no_encontradas,
    });

    return NextResponse.json(
      {
        success: true,
        respuesta: resultado.texto,
        citas: resultado.verificacion,
        modelo: resultado.modelo,
        limite: limiteRespuesta(limite.estado!),
      },
      { headers: JSON_HEADERS }
    );
  } catch (error: any) {
    console.error("Error en chat IA:", error);
    const e = errorIA(error);
    return NextResponse.json({ error: "IA_ERROR", message: e.message }, { status: e.status });
  }
}

export async function GET(req: NextRequest) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;

    const expedienteId = new URL(req.url).searchParams.get("expedienteId");
    if (!expedienteId) {
      return NextResponse.json({ error: "VALIDATION_ERROR", message: "expedienteId es requerido" }, { status: 400 });
    }
    const db = getDb();
    const result = await db.execute({
      sql: `SELECT id, rol, contenido, citas, created_at FROM chat_mensajes
            WHERE expediente_id = ? AND abogado_id = ? ORDER BY created_at ASC`,
      args: [expedienteId, auth.id],
    });
    return NextResponse.json({ success: true, mensajes: result.rows }, { headers: JSON_HEADERS });
  } catch (error) {
    console.error("Error obteniendo historial:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al obtener historial" }, { status: 500 });
  }
}
