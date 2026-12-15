import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import mammoth from "mammoth";
import { extractText, getDocumentProxy } from "unpdf";
import { getDb } from "@/lib/turso";
import { requireAuth, obtenerExpedientePropio, noEncontrado, JSON_HEADERS } from "@/lib/middleware";

export const runtime = "nodejs";

const MAX_BYTES_ARCHIVO = 4 * 1024 * 1024; // 4 MB (límite de la función en Vercel)
const MAX_CHARS_TEXTO = 500_000;

const TIPOS_VALIDOS = ["pdf", "docx", "txt"] as const;
type TipoDoc = (typeof TIPOS_VALIDOS)[number];

function tipoDesdeNombre(nombre: string): TipoDoc | null {
  const ext = nombre.toLowerCase().split(".").pop() || "";
  return (TIPOS_VALIDOS as readonly string[]).includes(ext) ? (ext as TipoDoc) : null;
}

async function extraerTexto(buffer: Buffer, tipo: TipoDoc): Promise<string> {
  if (tipo === "pdf") {
    const pdf = await getDocumentProxy(new Uint8Array(buffer));
    const { text } = await extractText(pdf, { mergePages: true });
    return text || "";
  }
  if (tipo === "docx") {
    const result = await mammoth.extractRawText({ buffer });
    return result.value || "";
  }
  return buffer.toString("utf8");
}

// GET: lista de documentos del expediente (sin el texto completo)
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const { id } = await params;

    const expediente = await obtenerExpedientePropio(id, auth.id);
    if (!expediente) return noEncontrado();

    const db = getDb();
    const docId = new URL(req.url).searchParams.get("docId");
    if (docId) {
      const doc = await db.execute({
        sql: "SELECT id, nombre, tipo, texto FROM expediente_documentos WHERE id = ? AND expediente_id = ?",
        args: [docId, id],
      });
      if (doc.rows.length === 0) return noEncontrado();
      return NextResponse.json({ success: true, documento: doc.rows[0] }, { headers: JSON_HEADERS });
    }
    const result = await db.execute({
      sql: `SELECT id, expediente_id, nombre, tipo, tamano_bytes, LENGTH(texto) AS caracteres, created_at
            FROM expediente_documentos WHERE expediente_id = ? ORDER BY created_at ASC`,
      args: [id],
    });
    return NextResponse.json({ success: true, total: result.rows.length, documentos: result.rows }, { headers: JSON_HEADERS });
  } catch (error) {
    console.error("Get documentos error:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al obtener documentos" }, { status: 500 });
  }
}

// POST: sube un archivo (pdf, docx o txt) y guarda solo su texto extraído
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const { id } = await params;

    const expediente = await obtenerExpedientePropio(id, auth.id);
    if (!expediente) return noEncontrado();

    const form = await req.formData();
    const archivo = form.get("archivo");
    if (!(archivo instanceof File)) {
      return NextResponse.json({ error: "VALIDATION_ERROR", message: "Debes adjuntar un archivo en el campo 'archivo'" }, { status: 400 });
    }

    const tipo = tipoDesdeNombre(archivo.name);
    if (!tipo) {
      return NextResponse.json({ error: "VALIDATION_ERROR", message: "Solo se aceptan archivos PDF, DOCX o TXT" }, { status: 400 });
    }
    if (archivo.size > MAX_BYTES_ARCHIVO) {
      return NextResponse.json({ error: "VALIDATION_ERROR", message: "El archivo supera 4 MB" }, { status: 413 });
    }

    const buffer = Buffer.from(await archivo.arrayBuffer());
    let texto: string;
    try {
      texto = (await extraerTexto(buffer, tipo)).trim();
    } catch (err) {
      console.error("Extraer texto error:", err);
      return NextResponse.json({ error: "EXTRACTION_ERROR", message: "No se pudo leer el archivo. Revisa que no esté dañado o protegido con contraseña" }, { status: 422 });
    }

    if (!texto) {
      return NextResponse.json({ error: "EXTRACTION_ERROR", message: "El archivo no tiene texto legible (¿es un escaneo sin OCR?)" }, { status: 422 });
    }
    if (texto.length > MAX_CHARS_TEXTO) {
      texto = texto.slice(0, MAX_CHARS_TEXTO);
    }

    const db = getDb();
    const docId = uuidv4();
    await db.execute({
      sql: `INSERT INTO expediente_documentos (id, expediente_id, nombre, tipo, tamano_bytes, texto) VALUES (?, ?, ?, ?, ?, ?)`,
      args: [docId, id, archivo.name, tipo, archivo.size, texto],
    });
    await db.execute({ sql: "UPDATE expedientes SET updated_at = datetime('now') WHERE id = ?", args: [id] });

    return NextResponse.json(
      { success: true, documento: { id: docId, nombre: archivo.name, tipo, caracteres: texto.length } },
      { status: 201, headers: JSON_HEADERS }
    );
  } catch (error) {
    console.error("Post documento error:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al subir el documento" }, { status: 500 });
  }
}

// DELETE: elimina un documento del expediente (?docId=...)
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const { id } = await params;

    const expediente = await obtenerExpedientePropio(id, auth.id);
    if (!expediente) return noEncontrado();

    const docId = new URL(req.url).searchParams.get("docId") || "";
    if (!docId) {
      return NextResponse.json({ error: "VALIDATION_ERROR", message: "docId es requerido" }, { status: 400 });
    }

    const db = getDb();
    await db.execute({
      sql: "DELETE FROM expediente_documentos WHERE id = ? AND expediente_id = ?",
      args: [docId, id],
    });
    return NextResponse.json({ success: true }, { headers: JSON_HEADERS });
  } catch (error) {
    console.error("Delete documento error:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: "Error al eliminar el documento" }, { status: 500 });
  }
}
