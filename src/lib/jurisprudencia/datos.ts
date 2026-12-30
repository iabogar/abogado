import providenciasJson from "../../../data/jurisprudencia/providencias.json";
import fuentesJson from "../../../data/jurisprudencia/fuentes.json";
import inventarioJson from "../../../data/jurisprudencia/inventario-suin-parte-1.json";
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

type InventarioCompacto = {
  columnas: string[];
  total: number;
  registros: (string | number)[][];
};

const inventario = inventarioJson as unknown as InventarioCompacto;
export const TOTAL_INVENTARIO = inventario.total;
const COLUMNAS = inventario.columnas;
const FILAS = inventario.registros;

const IDX = {
  n: COLUMNAS.indexOf("n"),
  tipo: COLUMNAS.indexOf("tipo"),
  numero: COLUMNAS.indexOf("numero"),
  anio: COLUMNAS.indexOf("anio"),
  sector: COLUMNAS.indexOf("sector"),
  subtipo: COLUMNAS.indexOf("subtipo"),
  vigencia: COLUMNAS.indexOf("vigencia"),
  entidad: COLUMNAS.indexOf("entidad"),
  materia: COLUMNAS.indexOf("materia"),
  articulos: COLUMNAS.indexOf("articulos"),
};

let indiceInventario: string[] | null = null;

function obtenerIndiceInventario(): string[] {
  if (!indiceInventario) {
    indiceInventario = FILAS.map((fila) => normalizarTexto(fila.join(" ")));
  }
  return indiceInventario;
}

function unicos(indice: number): string[] {
  return Array.from(new Set(FILAS.map((fila) => String(fila[indice])))).sort((a, b) =>
    a.localeCompare(b, "es")
  );
}

export const OPCIONES_INVENTARIO = {
  tipos: unicos(IDX.tipo),
  vigencias: unicos(IDX.vigencia),
  sectores: unicos(IDX.sector),
};

function filaAObjeto(fila: (string | number)[]): FilaInventario {
  return {
    n: Number(fila[IDX.n]) || 0,
    tipo: String(fila[IDX.tipo] ?? ""),
    numero: String(fila[IDX.numero] ?? ""),
    anio: String(fila[IDX.anio] ?? ""),
    sector: String(fila[IDX.sector] ?? ""),
    subtipo: String(fila[IDX.subtipo] ?? ""),
    vigencia: String(fila[IDX.vigencia] ?? ""),
    entidad: String(fila[IDX.entidad] ?? ""),
    materia: String(fila[IDX.materia] ?? ""),
    articulos: String(fila[IDX.articulos] ?? ""),
  };
}

export interface ConsultaInventario {
  q?: string;
  tipo?: string;
  vigencia?: string;
  sector?: string;
  page?: number;
  pageSize?: number;
}

export function buscarInventario(params: ConsultaInventario = {}): RespuestaInventario {
  const q = normalizarTexto(params.q || "");
  const tipo = normalizarTexto(params.tipo || "");
  const vigencia = normalizarTexto(params.vigencia || "");
  const sector = normalizarTexto(params.sector || "");
  const palabras = q.split(/\s+/).filter(Boolean);

  const indice = obtenerIndiceInventario();
  const encontradas: (string | number)[][] = [];

  for (let i = 0; i < FILAS.length; i++) {
    const fila = FILAS[i];
    if (tipo && normalizarTexto(fila[IDX.tipo]) !== tipo) continue;
    if (vigencia && normalizarTexto(fila[IDX.vigencia]) !== vigencia) continue;
    if (sector && normalizarTexto(fila[IDX.sector]) !== sector) continue;
    if (palabras.length && !palabras.every((palabra) => indice[i].includes(palabra))) continue;
    encontradas.push(fila);
  }

  const total = encontradas.length;
  const pageSize = Math.min(100, Math.max(1, Math.trunc(params.pageSize || 25)));
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const solicitada = Math.max(1, Math.trunc(params.page || 1));
  const page = Math.min(solicitada, totalPages);
  const inicio = (page - 1) * pageSize;
  const filas = encontradas.slice(inicio, inicio + pageSize).map(filaAObjeto);

  return {
    total,
    page,
    pageSize,
    totalPages,
    filas,
    opciones: OPCIONES_INVENTARIO,
  };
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
