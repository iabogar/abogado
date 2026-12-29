import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { getDb } from "@/lib/turso";
import { enviarCorreo, escaparHtml } from "@/lib/correo";
import {
  ahoraColombia,
  formatearFechaHora,
  hoyColombia,
  parseFechaColombia,
  parseJSONSeguro,
  Recordatorio,
  sumarDias,
} from "@/lib/agenda";

export const dynamic = "force-dynamic";

// GET /api/cron/agenda-alertas
// Dispara las alertas escalonadas por correo/WhatsApp/SMS. Las notificaciones
// push se muestran en el navegador del abogado con la agenda abierta.
export async function GET(req: NextRequest) {
  const secreto = process.env.CRON_SECRET;
  if (!secreto) {
    return NextResponse.json({ error: "CONFIG", message: "Falta CRON_SECRET en el servidor" }, { status: 500 });
  }
  if (req.headers.get("authorization") !== `Bearer ${secreto}`) {
    return NextResponse.json({ error: "UNAUTHORIZED", message: "No autorizado" }, { status: 401 });
  }
  try {
    const db = getDb();
    const ahora = new Date();
    const hoy = hoyColombia(ahora);
    const eventos = await db.execute({
      sql: `SELECT e.*, c.canales, c.notificar_email, c.telefono_whatsapp, c.telefono_sms,
                   a.email AS abogado_email
            FROM agenda_eventos e
            JOIN agenda_config c ON c.abogado_id = e.abogado_id
            JOIN abogados a ON a.id = e.abogado_id
            WHERE e.estado IN ('pendiente', 'en_curso')
              AND e.fecha_inicio <= ? AND e.fecha_inicio >= ?`,
      // Se revisan eventos de los próximos 60 días: los recordatorios pueden
      // configurarse con varios días de antelación y el cron corre a diario.
      args: [`${sumarDias(hoy, 60)}T23:59`, `${hoy}T00:00`],
    });

    const resultados = { enviadas: 0, omitidas: 0, errores: 0 };
    for (const fila of eventos.rows as any[]) {
      const recordatorios = parseJSONSeguro<Recordatorio[]>(fila.recordatorios, []);
      if (!Array.isArray(recordatorios) || recordatorios.length === 0) continue;
      const inicio = parseFechaColombia(fila.fecha_inicio);
      if (Number.isNaN(inicio.getTime())) continue;
      for (const rec of recordatorios) {
        if (rec.canal === "push") continue;
        const programado = new Date(inicio.getTime() - Number(rec.minutos_antes) * 60000);
        if (programado > ahora) continue;
        const existe = await db.execute({
          sql: "SELECT id FROM agenda_alerta_envios WHERE evento_id = ? AND canal = ? AND minutos_antes = ?",
          args: [fila.id, rec.canal, Number(rec.minutos_antes)],
        });
        if (existe.rows.length > 0) continue;

        const id = uuidv4();
        const programadoLocal = ahoraColombia(programado);
        let estado = "omitido";
        let detalle = "";
        try {
          if (rec.canal === "email") {
            const destino = fila.notificar_email || fila.abogado_email;
            if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
              detalle = "Gmail no configurado (GMAIL_USER / GMAIL_APP_PASSWORD)";
            } else if (!destino) {
              detalle = "Sin correo de destino";
            } else {
              await enviarCorreo({
                para: destino,
                asunto: `Agenda IAbogados · ${fila.titulo}`,
                html: `<p>Recordatorio de tu agenda jurídica:</p>
                       <p><strong>${escaparHtml(fila.titulo)}</strong></p>
                       <p>${escaparHtml(formatearFechaHora(fila.fecha_inicio))}</p>
                       <p>${escaparHtml(fila.descripcion || "")}</p>`,
              });
              estado = "enviado";
            }
          } else if (rec.canal === "whatsapp") {
            const url = process.env.WHATSAPP_WEBHOOK_URL;
            const telefono = fila.telefono_whatsapp;
            if (!url) detalle = "Falta WHATSAPP_WEBHOOK_URL en el servidor";
            else if (!telefono) detalle = "Sin teléfono de WhatsApp configurado";
            else {
              const res = await fetch(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  telefono,
                  mensaje: `Agenda IAbogados: ${fila.titulo} · ${formatearFechaHora(fila.fecha_inicio)}`,
                  evento_id: fila.id,
                }),
              });
              if (!res.ok) throw new Error(`Webhook WhatsApp HTTP ${res.status}`);
              estado = "enviado";
            }
          } else if (rec.canal === "sms") {
            const url = process.env.SMS_WEBHOOK_URL;
            const telefono = fila.telefono_sms;
            if (!url) detalle = "Falta SMS_WEBHOOK_URL en el servidor";
            else if (!telefono) detalle = "Sin teléfono SMS configurado";
            else {
              const res = await fetch(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  telefono,
                  mensaje: `Agenda IAbogados: ${fila.titulo} · ${formatearFechaHora(fila.fecha_inicio)}`,
                  evento_id: fila.id,
                }),
              });
              if (!res.ok) throw new Error(`Webhook SMS HTTP ${res.status}`);
              estado = "enviado";
            }
          }
        } catch (e: any) {
          estado = "error";
          detalle = String(e?.message || e).slice(0, 300);
        }
        if (estado === "enviado") resultados.enviadas++;
        else if (estado === "omitido") resultados.omitidas++;
        else resultados.errores++;
        await db.execute({
          sql: `INSERT OR IGNORE INTO agenda_alerta_envios
                  (id, evento_id, abogado_id, canal, minutos_antes, programado_para, enviado_en, estado, detalle)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          args: [
            id,
            fila.id,
            fila.abogado_id,
            rec.canal,
            Number(rec.minutos_antes),
            programadoLocal,
            estado === "enviado" ? new Date().toISOString() : null,
            estado,
            detalle,
          ],
        });
      }
    }
    return NextResponse.json({ success: true, ...resultados });
  } catch (error: any) {
    console.error("Error cron agenda-alertas:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "No se pudieron procesar las alertas" }, { status: 500 });
  }
}
