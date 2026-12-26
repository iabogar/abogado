/**
 * Dictado por voz de IAbogados (transcripción de audio a texto).
 *
 * En el navegador (Chrome / Edge) el dictado usa el reconocimiento de voz del
 * propio navegador. La app de escritorio (Electron) no tiene acceso a ese
 * servicio, así que graba segmentos cortos con MediaRecorder y los envía a
 * esta transcripción en el servidor (Groq Whisper).
 *
 * La clave GROQ_API_KEY vive solo en el servidor (variable de entorno).
 */

export const GROQ_TRANSCRIPCION_URL = "https://api.groq.com/openai/v1/audio/transcriptions";
export const GROQ_MODELO_DICTADO_POR_DEFECTO = "whisper-large-v3-turbo";
/** Modelo de respaldo cuando el principal agota su límite diario en Groq. */
export const GROQ_MODELO_RESPALDO_DICTADO = "whisper-large-v3";

/** Tamaño máximo de cada segmento de audio (el cliente envía segmentos de ~6 s). */
export const MAX_BYTES_AUDIO_DICTADO = 10 * 1024 * 1024; // 10 MB

/** Tipos de audio aceptados (se comparan sin parámetros como `;codecs=opus`). */
export const TIPOS_AUDIO_DICTADO = [
  "audio/webm",
  "audio/ogg",
  "audio/wav",
  "audio/x-wav",
  "audio/mpeg",
  "audio/mp3",
  "audio/mp4",
  "audio/m4a",
  "audio/x-m4a",
  "audio/aac",
  "audio/flac",
] as const;

export class ErrorDictado extends Error {
  codigo: string;
  status: number;

  constructor(codigo: string, mensaje: string, status = 500) {
    super(mensaje);
    this.name = "ErrorDictado";
    this.codigo = codigo;
    this.status = status;
  }
}

export function tipoAudioDictadoValido(tipo: string): boolean {
  const base = String(tipo || "").split(";")[0].trim().toLowerCase();
  return (TIPOS_AUDIO_DICTADO as readonly string[]).includes(base);
}

export interface ResultadoTranscripcion {
  texto: string;
  modelo: string;
}

export type TranscriptorDictado = (audio: File) => Promise<ResultadoTranscripcion>;

let transcriptorDePrueba: TranscriptorDictado | null = null;

/** Solo para pruebas automáticas: sustituye la llamada real a Groq. */
export function __usarTranscriptorDePrueba(transcriptor: TranscriptorDictado | null) {
  transcriptorDePrueba = transcriptor;
}

function formularioTranscripcion(audio: File, modelo: string): FormData {
  const formulario = new FormData();
  formulario.append("file", audio, audio.name || "dictado.webm");
  formulario.append("model", modelo);
  formulario.append("language", "es");
  formulario.append("response_format", "json");
  formulario.append("temperature", "0");
  return formulario;
}

function solicitarTranscripcionGroq(apiKey: string, modelo: string, audio: File): Promise<Response> {
  return fetch(GROQ_TRANSCRIPCION_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}` },
    body: formularioTranscripcion(audio, modelo),
  });
}

/**
 * Transcribe un segmento de audio a texto en español.
 * Lanza ErrorDictado con código y estado HTTP cuando falla.
 */
export async function transcribirAudio(audio: File): Promise<ResultadoTranscripcion> {
  if (transcriptorDePrueba) return transcriptorDePrueba(audio);

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new ErrorDictado(
      "DICTADO_NO_DISPONIBLE",
      "El dictado por voz no está configurado en este servidor. Puedes escribir manualmente.",
      503
    );
  }

  const modelo = process.env.GROQ_MODELO_DICTADO || GROQ_MODELO_DICTADO_POR_DEFECTO;
  let modeloUsado = modelo;
  let respuesta: Response;
  try {
    respuesta = await solicitarTranscripcionGroq(apiKey, modelo, audio);
    // Cada modelo de Groq tiene su propio cupo diario: si el principal lo agotó,
    // se intenta con el modelo de respaldo antes de mostrar un error.
    if (respuesta.status === 429 && modelo !== GROQ_MODELO_RESPALDO_DICTADO) {
      try {
        await respuesta.text();
      } catch {
        /* sin detalle */
      }
      console.error(
        `Dictado: ${modelo} alcanzó el límite de Groq; se intenta con ${GROQ_MODELO_RESPALDO_DICTADO}`
      );
      respuesta = await solicitarTranscripcionGroq(apiKey, GROQ_MODELO_RESPALDO_DICTADO, audio);
      modeloUsado = GROQ_MODELO_RESPALDO_DICTADO;
    }
  } catch {
    throw new ErrorDictado(
      "DICTADO_ERROR",
      "No se pudo conectar con el servicio de dictado. Revisa tu conexión e intenta de nuevo.",
      502
    );
  }

  if (!respuesta.ok) {
    let detalle = "";
    try {
      detalle = (await respuesta.text()).slice(0, 500);
    } catch {
      /* sin detalle */
    }
    console.error(`Dictado: Groq respondió ${respuesta.status} (${modeloUsado})`, detalle);
    if (respuesta.status === 401 || respuesta.status === 403) {
      throw new ErrorDictado(
        "DICTADO_NO_DISPONIBLE",
        "El servicio de dictado por voz no está disponible en este momento. Puedes escribir manualmente.",
        503
      );
    }
    if (respuesta.status === 429) {
      const limiteDiario = /per day|\bRPD\b/i.test(detalle);
      throw new ErrorDictado(
        "DICTADO_LIMITE",
        limiteDiario
          ? "Se alcanzó el límite diario del dictado por voz. Intenta de nuevo más tarde o escribe manualmente."
          : "El servicio de dictado por voz está saturado. Espera unos minutos e intenta de nuevo o escribe manualmente.",
        429
      );
    }
    throw new ErrorDictado(
      "DICTADO_ERROR",
      "No se pudo transcribir el audio. Intenta de nuevo o escribe manualmente.",
      502
    );
  }

  let datos: any = {};
  try {
    datos = await respuesta.json();
  } catch {
    throw new ErrorDictado(
      "DICTADO_ERROR",
      "El servicio de dictado devolvió una respuesta inválida.",
      502
    );
  }

  return { texto: String(datos?.text || "").trim(), modelo: modeloUsado };
}
