import { getDb } from "@/lib/turso";
import providenciasJson from "../../../data/jurisprudencia/providencias.json";
import fuentesJson from "../../../data/jurisprudencia/fuentes.json";
import { normalizarTexto } from "./texto";
import type {
  DocumentoJurisprudencia,
  FilaInventario,
  FuenteJuridica,
  Providencia,
  RespuestaInventario,
} from "./tipos";

export const PROVIDENCIAS = providenciasJson as unknown as Providencia[];
export const FUENTES = fuentesJson as unknown as FuenteJuridica[];

// Registros de la parte 1 del inventario. Se mantiene para la página de Jurisprudencia.
export const TOTAL_INVENTARIO = 89366;

export interface ConsultaInventario {
  q?: string;
  tipo?: string;
  vigencia?: string;
  sector?: string;
  page?: number;
  pageSize?: number;
}

type Fila = Record<string, unknown>;
type Opciones = RespuestaInventario["opciones"];

// Caché en memoria. Cada instancia de Vercel tiene su propio caché y se reinicia en arranques en frío.
const TTL_OPCIONES_MS = 6 * 60 * 60 * 1000;
const TTL_CONTEO_MS = 60 * 60 * 1000;
const MAX_CONTEOS = 200;

let opcionesCache: { valor: Opciones; expira: number } | null = null;
let opcionesEnCurso: Promise<Opciones> | null = null;
const conteosCache = new Map<string, { total: number; expira: number }>();

function aTexto(valor: unknown): string {
  return valor === null || valor === undefined ? "" : String(valor);
}

function filaAObjeto(fila: Fila): FilaInventario {
  return {
    n: Number(fila.n) || 0,
    tipo: aTexto(fila.tipo),
    numero: aTexto(fila.numero),
    anio: aTexto(fila.anio),
    sector: aTexto(fila.sector),
    subtipo: aTexto(fila.subtipo),
    vigencia: aTexto(fila.vigencia),
    entidad: aTexto(fila.entidad),
    materia: aTexto(fila.materia),
    articulos: aTexto(fila.articulos),
    documento_id: aTexto(fila.documento_id),
  };
}

async function cargarOpciones(): Promise<Opciones> {
  const db = await getDb();

  const valoresDe = async (columna: "tipo" | "vigencia" | "sector") => {
    const res = await db.execute(
      `SELECT DISTINCT ${columna} AS valor FROM jurisprudencia_inventario WHERE ${columna} IS NOT NULL`
    );
    return res.rows
      .map((fila) => String(fila.valor))
      .sort((a, b) => a.localeCompare(b, "es"));
  };

  const [tipos, vigencias, sectores] = await Promise.all([
    valoresDe("tipo"),
    valoresDe("vigencia"),
    valoresDe("sector"),
  ]);

  return { tipos, vigencias, sectores };
}

// Las opciones de los filtros casi no cambian: se consultan como mucho una vez cada seis horas.
async function opcionesInventario(): Promise<Opciones> {
  const ahora = Date.now();
  if (opcionesCache && opcionesCache.expira > ahora) return opcionesCache.valor;

  if (!opcionesEnCurso) {
    opcionesEnCurso = cargarOpciones()
      .then((valor) => {
        opcionesCache = { valor, expira: Date.now() + TTL_OPCIONES_MS };
        return valor;
      })
      .finally(() => {
        opcionesEnCurso = null;
      });
  }
  return opcionesEnCurso;
}

// Cuenta las filas que cumplen un filtro. El resultado se guarda una hora por combinación de filtros.
async function contarInventario(where: string, valores: (string | number)[]): Promise<number> {
  const clave = JSON.stringify([where, valores]);
  const ahora = Date.now();
  const previo = conteosCache.get(clave);
  if (previo && previo.expira > ahora) return previo.total;

  const db = await getDb();
  const conteo = await db.execute({
    sql: `SELECT COUNT(*) AS total FROM jurisprudencia_inventario ${where}`,
    args: valores,
  });
  const total = Number(conteo.rows[0]?.total ?? 0);

  if (conteosCache.size >= MAX_CONTEOS) conteosCache.clear();
  conteosCache.set(clave, { total, expira: ahora + TTL_CONTEO_MS });
  return total;
}

export async function buscarInventario(
  params: ConsultaInventario = {}
): Promise<RespuestaInventario> {
  const q = normalizarTexto(params.q || "");
  const tipo = (params.tipo || "").trim();
  const vigencia = (params.vigencia || "").trim();
  const sector = (params.sector || "").trim();
  const palabras = q.split(/\s+/).filter(Boolean);

  const condiciones: string[] = [];
  const valores: (string | number)[] = [];

  if (tipo) {
    condiciones.push("tipo = ?");
    valores.push(tipo);
  }
  if (vigencia) {
    condiciones.push("vigencia = ?");
    valores.push(vigencia);
  }
  if (sector) {
    condiciones.push("sector = ?");
    valores.push(sector);
  }
  for (const palabra of palabras) {
    condiciones.push("texto_busqueda LIKE ?");
    valores.push(`%${palabra}%`);
  }

  const where = condiciones.length ? `WHERE ${condiciones.join(" AND ")}` : "";
  const pageSize = Math.min(100, Math.max(1, Math.trunc(params.pageSize || 25)));

  // Sin filtros el total es fijo: no hace falta contar las 89 mil filas.
  const total = where ? await contarInventario(where, valores) : TOTAL_INVENTARIO;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, Math.trunc(params.page || 1)), totalPages);
  const offset = (page - 1) * pageSize;

  const db = await getDb();
  const res = await db.execute({
    sql: `SELECT n, tipo, numero, anio, sector, subtipo, vigencia, entidad, materia, articulos, documento_id
          FROM jurisprudencia_inventario ${where}
          ORDER BY parte, id
          LIMIT ? OFFSET ?`,
    args: [...valores, pageSize, offset],
  });

  return {
    total,
    page,
    pageSize,
    totalPages,
    filas: res.rows.map((fila) => filaAObjeto(fila as unknown as Fila)),
    opciones: await opcionesInventario(),
  };
}

export async function obtenerFilaInventario(n: number): Promise<FilaInventario | undefined> {
  if (!Number.isSafeInteger(n) || n < 1) return undefined;
  const db = await getDb();
  const res = await db.execute({
    sql: `SELECT n, tipo, numero, anio, sector, subtipo, vigencia, entidad, materia, articulos, documento_id
          FROM jurisprudencia_inventario
          WHERE n = ?
          LIMIT 1`,
    args: [n],
  });
  const fila = res.rows[0];
  return fila ? filaAObjeto(fila as unknown as Fila) : undefined;
}

export const DOCUMENTOS: DocumentoJurisprudencia[] = [
  {
    id: "reporte-corte-constitucional-2026-12-25",
    titulo: "Reporte de búsqueda de sentencias de la Corte Constitucional",
    descripcion:
      "Reporte de consulta de la Relatoría con 20 providencias de la Corte Constitucional: autos y sentencias de tutela con su identificación, fecha, magistrado ponente, decisión y enlace oficial.",
    archivo: "/jurisprudencia/reporte-corte-constitucional-2026-12-25.pdf",
    formato: "PDF",
    paginas: 41,
    tamano: "470 KB",
    fuente: "Corte Constitucional de Colombia — Relatoría",
    fecha: "25/12/2026",
    etiqueta: "Providencias",
    nota: "El texto de cada decisión se conserva tal como aparece en el reporte de consulta. Para el texto íntegro y oficial, abre el enlace de la relatoría en la ficha de cada providencia.",
  },
  {
    id: "catalogo-fuentes-juridicas-colombia",
    titulo: "Catálogo de fuentes jurídicas para Colombia",
    descripcion:
      "Compilación de 94 fuentes jurídicas públicas organizadas en cinco categorías: jurisdicción y cortes, arbitraje y organismos internacionales, control fiscal y disciplinario, regulación y superintendencias, y entidades públicas y conceptos.",
    archivo: "/jurisprudencia/catalogo-fuentes-juridicas-colombia.pdf",
    formato: "PDF",
    paginas: 9,
    tamano: "36 KB",
    fuente: "Catálogo de fuentes jurídicas públicas de Colombia",
    etiqueta: "Fuentes",
    nota: "Cada ficha incluye la entidad o fuente, su descripción y el enlace a su portal oficial cuando está disponible.",
  },
  {
    id: "inventario-suin-juriscol-parte-1",
    titulo: "Inventario legislativo de Colombia: normas cargadas en SUIN-Juriscol (Parte 1 de 15)",
    descripcion:
      "Registros 1 a 6.000 del inventario de normas cargadas en el Sistema Único de Información Normativa — SUIN-Juriscol. Incluye tipo, número, año, sector, subtipo, vigencia, entidad, materia y artículos.",
    archivo: "/jurisprudencia/inventario-suin-juriscol-parte-01.pdf",
    formato: "PDF",
    paginas: 110,
    tamano: "253 KB",
    fuente:
      "Portal Nacional de Datos Abiertos, conjunto «Lista de normas cargadas en SUIN-Juriscol», ID fiev-nid6. Ministerio de Justicia y del Derecho. Licencia CC BY-SA 4.0.",
    fecha: "08/07/2026",
    etiqueta: "Inventario normativo",
    nota: "Es un inventario de registros del conjunto de datos; no es un inventario certificado de vigencia ni del contenido exacto indexado. Los campos sin dato figuran como NULL en el origen.",
  },
];

export function obtenerProvidencia(id: string): Providencia | undefined {
  return PROVIDENCIAS.find((item) => item.id === id);
}

export function obtenerFuente(id: string): FuenteJuridica | undefined {
  return FUENTES.find((item) => item.id === id);
}

export function obtenerDocumento(id: string): DocumentoJurisprudencia | undefined {
  return DOCUMENTOS.find((item) => item.id === id);
}
