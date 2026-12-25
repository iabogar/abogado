/**
 * Archivos de soporte o de prueba que el abogado adjunta en el chat de la
 * Firma Jurídica IA. Viajan en la misma petición como base64 y no se guardan:
 * el historial solo conserva una nota de texto con los nombres.
 */

export const MAX_ARCHIVOS_FIRMA = 3;
export const MAX_BYTES_ARCHIVOS_FIRMA = 3 * 1024 * 1024; // total decodificado

export const TIPOS_ARCHIVO_FIRMA = ["application/pdf", "image/jpeg", "image/png"] as const;
export type TipoArchivoFirma = (typeof TIPOS_ARCHIVO_FIRMA)[number];

export interface ArchivoFirma {
  nombre: string;
  tipo: TipoArchivoFirma;
  datos: string; // base64 sin prefijo data:
}

// Firmas de archivo (magic bytes) para comprobar que el contenido coincide con el tipo declarado.
const FIRMAS: Record<TipoArchivoFirma, number[]> = {
  "application/pdf": [0x25, 0x50, 0x44, 0x46], // %PDF
  "image/jpeg": [0xff, 0xd8, 0xff],
  "image/png": [0x89, 0x50, 0x4e, 0x47],
};

const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/;

function bytesDecodificados(base64: string): number {
  const padding = base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0;
  return Math.floor((base64.length * 3) / 4) - padding;
}

function nombreSeguro(nombre: string): string {
  return nombre
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .replace(/[<>"`]/g, "")
    .trim()
    .slice(0, 120);
}

export type ResultadoArchivosFirma =
  | { ok: true; archivos: ArchivoFirma[] }
  | { ok: false; mensaje: string };

/** Valida la lista que manda el navegador. Sin archivos devuelve una lista vacía. */
export function validarArchivosFirma(raw: unknown): ResultadoArchivosFirma {
  if (raw === undefined || raw === null) return { ok: true, archivos: [] };
  if (!Array.isArray(raw)) return { ok: false, mensaje: "Los archivos deben enviarse como lista" };
  if (raw.length > MAX_ARCHIVOS_FIRMA) {
    return { ok: false, mensaje: `Puedes adjuntar máximo ${MAX_ARCHIVOS_FIRMA} archivos` };
  }

  const archivos: ArchivoFirma[] = [];
  let total = 0;

  for (const item of raw) {
    if (!item || typeof item !== "object") {
      return { ok: false, mensaje: "Archivo adjunto inválido" };
    }
    const { nombre, tipo, datos } = item as Record<string, unknown>;

    if (typeof nombre !== "string" || !nombreSeguro(nombre)) {
      return { ok: false, mensaje: "Cada archivo necesita un nombre" };
    }
    if (typeof tipo !== "string" || !(TIPOS_ARCHIVO_FIRMA as readonly string[]).includes(tipo)) {
      return { ok: false, mensaje: "Solo se aceptan archivos PDF, JPG o PNG" };
    }
    if (typeof datos !== "string" || datos.length === 0 || !BASE64.test(datos)) {
      return { ok: false, mensaje: `El archivo ${nombreSeguro(nombre)} no es válido` };
    }

    const tipoArchivo = tipo as TipoArchivoFirma;
    const cabecera = Buffer.from(datos.slice(0, 16), "base64");
    const firma = FIRMAS[tipoArchivo];
    const coincide = firma.every((byte, i) => cabecera[i] === byte);
    if (!coincide) {
      return { ok: false, mensaje: `El contenido de ${nombreSeguro(nombre)} no corresponde a su tipo` };
    }

    total += bytesDecodificados(datos);
    if (total > MAX_BYTES_ARCHIVOS_FIRMA) {
      return { ok: false, mensaje: "Los archivos superan 3 MB en total" };
    }

    archivos.push({ nombre: nombreSeguro(nombre), tipo: tipoArchivo, datos });
  }

  return { ok: true, archivos };
}

/** Bloques de contenido de Claude (PDF como documento, imágenes como imagen). */
export function bloquesDeArchivos(archivos: ArchivoFirma[]): unknown[] {
  return archivos.map((a) =>
    a.tipo === "application/pdf"
      ? {
          type: "document",
          title: a.nombre,
          source: { type: "base64", media_type: a.tipo, data: a.datos },
        }
      : {
          type: "image",
          source: { type: "base64", media_type: a.tipo, data: a.datos },
        }
  );
}

/** Nota que se guarda en el historial del chat, sin el contenido de los archivos. */
export function notaArchivosHistorial(archivos: { nombre: string }[]): string {
  if (archivos.length === 0) return "";
  return `[Adjuntos: ${archivos.map((a) => a.nombre).join(", ")}]`;
}

/**
 * Reemplaza el contenido del último mensaje del usuario por bloques de archivo
 * seguidos del texto de la consulta. Los mensajes anteriores quedan como texto.
 */
export function anexarArchivosAlUltimoMensaje<T extends { role: string; content: unknown }>(
  mensajes: T[],
  archivos: ArchivoFirma[],
  instruccion: string
): T[] {
  if (archivos.length === 0 || mensajes.length === 0) return mensajes;
  const copia = mensajes.slice();
  const ultimo = copia[copia.length - 1];
  if (ultimo.role !== "user" || typeof ultimo.content !== "string") return mensajes;
  copia[copia.length - 1] = {
    ...ultimo,
    content: [
      ...bloquesDeArchivos(archivos),
      { type: "text", text: `${instruccion}\n\n${ultimo.content}` },
    ],
  } as T;
  return copia;
}
