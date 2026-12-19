// Envío de correos desde el servidor con una cuenta de Gmail.
// Solo para pruebas con pocos envíos: usa GMAIL_USER y GMAIL_APP_PASSWORD.
import nodemailer, { Transporter } from "nodemailer";

let transporte: Transporter | null = null;

function obtenerTransporte(): Transporter {
  if (transporte) return transporte;
  const usuario = process.env.GMAIL_USER;
  const clave = process.env.GMAIL_APP_PASSWORD;
  if (!usuario || !clave) {
    throw new Error("Faltan GMAIL_USER o GMAIL_APP_PASSWORD en el servidor");
  }
  transporte = nodemailer.createTransport({
    service: "gmail",
    auth: { user: usuario, pass: clave },
  });
  return transporte;
}

// Escapa texto para usarlo dentro de HTML, así los datos del expediente no rompen el correo.
export function escaparHtml(texto: string | null | undefined): string {
  return (texto ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function enviarCorreo(params: { para: string; asunto: string; html: string }): Promise<void> {
  const remitente = process.env.GMAIL_USER;
  await obtenerTransporte().sendMail({
    from: `IAbogados <${remitente}>`,
    to: params.para,
    subject: params.asunto,
    html: params.html,
  });
}