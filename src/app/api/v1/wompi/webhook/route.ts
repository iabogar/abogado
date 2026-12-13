import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getDb } from "@/lib/turso";

// =====================================================================
// Webhook de eventos de Wompi.
// La firma es OBLIGATORIA. Según la documentación de eventos de Wompi:
//   checksum = SHA256( valores de signature.properties (en orden)
//                      + timestamp + WOMPI_EVENTS_SECRET )
// Verifica este esquema contra la documentación vigente de Wompi antes de
// salir a producción y prueba primero en el ambiente sandbox.
// =====================================================================

function leerRuta(obj: any, ruta: string) {
  return ruta.split(".").reduce((o, k) => (o == null ? undefined : o[k]), obj);
}

function firmaValida(body: any, secreto: string): boolean {
  const props: string[] = body?.signature?.properties;
  const checksum: string = body?.signature?.checksum;
  const timestamp = body?.timestamp;
  if (!Array.isArray(props) || !checksum || timestamp == null) return false;
  const concatenado = props.map((p) => String(leerRuta(body.data, p) ?? "")).join("") + String(timestamp) + secreto;
  const esperado = crypto.createHash("sha256").update(concatenado).digest("hex");
  const a = Buffer.from(esperado.toLowerCase());
  const b = Buffer.from(String(checksum).toLowerCase());
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function POST(req: NextRequest) {
  try {
    const secreto = process.env.WOMPI_EVENTS_SECRET;
    if (!secreto) {
      console.error("WOMPI_EVENTS_SECRET no está configurado: se rechaza el evento");
      return NextResponse.json({ error: "CONFIG_ERROR" }, { status: 500 });
    }

    const body = await req.json();
    if (!firmaValida(body, secreto)) {
      console.error("⚠️ Evento de Wompi con firma inválida o ausente");
      return NextResponse.json({ error: "INVALID_SIGNATURE" }, { status: 401 });
    }

    if (body.event !== "transaction.updated") {
      return NextResponse.json({ success: true, message: "Evento ignorado" });
    }

    const tx = body?.data?.transaction;
    if (!tx?.reference) return NextResponse.json({ success: true, message: "Sin referencia" });

    const db = getDb();
    const sus = await db.execute({ sql: "SELECT * FROM suscripciones WHERE wompi_reference = ?", args: [tx.reference] });
    if (sus.rows.length === 0) {
      console.warn("Suscripción no encontrada para la referencia", tx.reference);
      return NextResponse.json({ success: true, message: "Suscripción no encontrada" });
    }
    const suscripcion = sus.rows[0] as any;

    // Idempotencia: solo se procesa una suscripción pendiente
    if (suscripcion.estado !== "pendiente") {
      return NextResponse.json({ success: true, message: "Ya procesada" });
    }

    if (tx.status === "APPROVED") {
      if (Number(tx.amount_in_cents) !== Number(suscripcion.precio_cents) || tx.currency !== "COP") {
        console.error("⚠️ Monto o moneda no coinciden para", tx.reference);
        await db.execute({
          sql: "UPDATE suscripciones SET estado = 'revision_manual', wompi_tx_id = ?, updated_at = datetime('now') WHERE id = ?",
          args: [tx.id || null, suscripcion.id],
        });
        return NextResponse.json({ success: true, message: "Requiere revisión manual" });
      }

      const inicio = new Date();
      const fin = new Date();
      fin.setDate(fin.getDate() + 30);

      await db.execute({
        sql: `UPDATE suscripciones SET estado = 'activa', wompi_tx_id = ?, metodo_pago = ?, fecha_inicio = ?, fecha_fin = ?,
                updated_at = datetime('now') WHERE id = ?`,
        args: [tx.id || null, tx.payment_method_type || "", inicio.toISOString(), fin.toISOString(), suscripcion.id],
      });
      await db.execute({
        sql: `UPDATE abogados SET plan_id = ?, plan_trial = 0, trial_ends_at = NULL, fecha_expiracion = ?,
                consultas_ia_usadas = 0, periodo_inicio = ?, updated_at = datetime('now') WHERE id = ?`,
        args: [suscripcion.plan, fin.toISOString(), inicio.toISOString(), suscripcion.abogado_id],
      });
      return NextResponse.json({ success: true, message: "Suscripción activada" });
    }

    if (["DECLINED", "VOIDED", "ERROR"].includes(tx.status)) {
      await db.execute({
        sql: "UPDATE suscripciones SET estado = 'rechazada', wompi_tx_id = ?, updated_at = datetime('now') WHERE id = ?",
        args: [tx.id || null, suscripcion.id],
      });
      return NextResponse.json({ success: true, message: "Pago no aprobado" });
    }

    return NextResponse.json({ success: true, message: "Evento procesado" });
  } catch (error) {
    console.error("Error en webhook de Wompi:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR" }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ success: true, message: "Webhook activo" });
}
