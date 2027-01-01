import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { getDb } from "@/lib/turso";
import { requireAuth, obtenerExpedientePropio, noEncontrado, JSON_HEADERS } from "@/lib/middleware";
import { normalizarEntrada } from "@/lib/glosario-expediente";

// Solo un abogado con tarjeta profesional verificada puede confirmar términos.
// Misma regla que confirmar-vigencia y la certificación de plantillas.
async function tarjetaVerificada(abogadoId: string): Promise<boolean> {
  const res = await getDb().execute({
    sql: "SELECT tarjeta_verificada FROM abogados WHERE id = ?",
    args: [abogadoId],
  });
  return Number((res.rows[0] as any)?.tarjeta_verificada) === 1;
}

// GET: términos del glosario del expediente
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const { id } = await params;

    const expediente = await obtenerExpedientePropio(id, auth.id);
    if (!expediente) return noEncontrado();

    const result = await getDb().execute({
      sql: `SELECT id, termino, definicion, origen, fuente, verificado, created_at
            FROM glosario_expediente WHERE expediente_id = ? ORDER BY termino COLLATE NOCASE ASC`,
      args: [id],
    });

    return NextResponse.json(
      { success: true, total: result.rows.length, terminos: result.rows },
      { headers: JSON_HEADERS }
    );
  } catch (error: any) {
    console.error("Error en glosario del expediente:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: error.message }, { status: 500 });
  }
}

// POST: agrega un término (objeto) o varios (terminos: [...]). Ignora duplicados.
// Un término queda verificado solo si lo escribe un abogado con tarjeta verificada.
// Cualquier otro caso queda "Por revisar", aunque el cliente envíe origen "abogado".
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const { id } = await params;

    const expediente = await obtenerExpedientePropio(id, auth.id);
    if (!expediente) return noEncontrado();

    const body = await req.json();
    const { origen, terminos } = normalizarEntrada(body);
    const db = getDb();
    const puedeVerificar = origen === "abogado" && (await tarjetaVerificada(auth.id));
    let insertados = 0;

    for (const t of terminos) {
      const { termino, definicion, fuente } = t;

      const existe = await db.execute({
        sql: "SELECT id FROM glosario_expediente WHERE expediente_id = ? AND termino = ? COLLATE NOCASE",
        args: [id, termino],
      });
      if (existe.rows.length > 0) continue;

      await db.execute({
        sql: `INSERT INTO glosario_expediente (id, expediente_id, termino, definicion, origen, fuente, verificado)
              VALUES (?, ?, ?, ?, ?, ?, ?)`,
        args: [uuidv4(), id, termino, definicion, origen, fuente, puedeVerificar ? 1 : 0],
      });
      insertados++;
    }

    return NextResponse.json({ success: true, insertados }, { status: 201, headers: JSON_HEADERS });
  } catch (error: any) {
    console.error("Error guardando glosario del expediente:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: error.message }, { status: 500 });
  }
}

// DELETE: ?id=<terminoId>
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const { id } = await params;

    const expediente = await obtenerExpedientePropio(id, auth.id);
    if (!expediente) return noEncontrado();

    const terminoId = new URL(req.url).searchParams.get("id");
    if (!terminoId) {
      return NextResponse.json({ error: "VALIDATION_ERROR", message: "Falta el id del término" }, { status: 400 });
    }

    await getDb().execute({
      sql: "DELETE FROM glosario_expediente WHERE id = ? AND expediente_id = ?",
      args: [terminoId, id],
    });

    return NextResponse.json({ success: true }, { headers: JSON_HEADERS });
  } catch (error: any) {
    console.error("Error eliminando término del glosario:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: error.message }, { status: 500 });
  }
}

// PATCH: ?id=<terminoId> confirma un término propuesto por el sistema. Solo abogada verificada.
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = requireAuth(req);
    if (auth instanceof NextResponse) return auth;
    const { id } = await params;

    const expediente = await obtenerExpedientePropio(id, auth.id);
    if (!expediente) return noEncontrado();

    if (!(await tarjetaVerificada(auth.id))) {
      return NextResponse.json(
        { error: "FORBIDDEN", message: "Solo abogados con tarjeta verificada pueden confirmar términos" },
        { status: 403, headers: JSON_HEADERS }
      );
    }

    const terminoId = new URL(req.url).searchParams.get("id");
    if (!terminoId) {
      return NextResponse.json({ error: "VALIDATION_ERROR", message: "Falta el id del término" }, { status: 400 });
    }

    await getDb().execute({
      sql: "UPDATE glosario_expediente SET verificado = 1 WHERE id = ? AND expediente_id = ?",
      args: [terminoId, id],
    });

    return NextResponse.json({ success: true }, { headers: JSON_HEADERS });
  } catch (error: any) {
    console.error("Error confirmando término del glosario:", error);
    return NextResponse.json({ error: "INTERNAL_ERROR", message: error.message }, { status: 500 });
  }
}