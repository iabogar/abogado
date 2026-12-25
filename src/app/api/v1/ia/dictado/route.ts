import { NextRequest, NextResponse } from "next/server";
import { requireAuth, JSON_HEADERS } from "@/lib/middleware";
import {
  ErrorDictado,
  MAX_BYTES_AUDIO_DICTADO,
  tipoAudioDictadoValido,
  transcribirAudio,
} from "@/lib/dictado";

export const maxDuration = 60;

/**
 * Dictado por voz para la app de escritorio (y navegadores sin reconocimiento
 * de voz). Recibe un segmento de audio (multipart/form-data, campo `audio`) y
 * devuelve su transcripción en español.
 *
 * Exige sesión. No consume consultas IA del plan: es una ayuda de captura de
 * texto, no una respuesta jurídica.
 */
export async function POST(req: NextRequest) {
  const auth = requireAuth(req);
  if (auth instanceof NextResponse) return auth;

  let formulario: FormData;
  try {
    formulario = await req.formData();
  } catch {
    return NextResponse.json(
      { error: "VALIDATION_ERROR", message: "Envía el audio como formulario multipart (campo audio)." },
      { status: 400, headers: JSON_HEADERS }
    );
  }

  const campo = formulario.get("audio");
  if (!campo || typeof campo === "string") {
    return NextResponse.json(
      { error: "VALIDATION_ERROR", message: "Falta el audio del dictado." },
      { status: 400, headers: JSON_HEADERS }
    );
  }

  const archivo = campo as File;
  if (archivo.size === 0) {
    return NextResponse.json(
      { error: "VALIDATION_ERROR", message: "El audio del dictado está vacío." },
      { status: 400, headers: JSON_HEADERS }
    );
  }
  if (archivo.size > MAX_BYTES_AUDIO_DICTADO) {
    return NextResponse.json(
      { error: "PAYLOAD_TOO_LARGE", message: "El audio del dictado es demasiado largo." },
      { status: 413, headers: JSON_HEADERS }
    );
  }
  if (!tipoAudioDictadoValido(archivo.type || "")) {
    return NextResponse.json(
      { error: "VALIDATION_ERROR", message: "Formato de audio no soportado. Usa WebM, OGG o MP4." },
      { status: 400, headers: JSON_HEADERS }
    );
  }

  try {
    const resultado = await transcribirAudio(archivo);
    return NextResponse.json(
      { success: true, texto: resultado.texto, modelo: resultado.modelo },
      { headers: JSON_HEADERS }
    );
  } catch (error: any) {
    const esDictado = error instanceof ErrorDictado || typeof error?.status === "number";
    const status = esDictado ? Number(error.status) || 500 : 500;
    const codigo = esDictado ? String(error.codigo || "DICTADO_ERROR") : "DICTADO_ERROR";
    const mensaje = esDictado
      ? String(error.message || "No se pudo transcribir el audio.")
      : "No se pudo transcribir el audio. Intenta de nuevo o escribe manualmente.";
    if (!esDictado) console.error("Error en dictado por voz:", error);
    return NextResponse.json({ error: codigo, message: mensaje }, { status, headers: JSON_HEADERS });
  }
}
