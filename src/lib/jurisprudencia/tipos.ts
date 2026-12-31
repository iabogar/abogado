export interface Providencia {
  id: string;
  orden: number;
  numero: string;
  numero_oficial: string;
  referencia: string;
  expediente: string;
  relatoria_id: string;
  tipo: string;
  tipo_titulo: string;
  codigo_tipo: string;
  anio: string;
  fecha: string;
  fecha_publicacion: string;
  actuacion: string;
  sala: string;
  ponente: string;
  decision: string;
  derechos: string;
  derechos_invocados: string;
  instancias: string;
  identificadores_relacionados: string;
  fecha_actualizacion: string;
  url_oficial: string;
  fuente: string;
}

export interface FuenteJuridica {
  id: string;
  n: number;
  nombre: string;
  descripcion: string;
  categoria: string;
  url: string;
}

export interface DocumentoJurisprudencia {
  id: string;
  titulo: string;
  descripcion: string;
  archivo: string;
  formato: string;
  paginas: number;
  tamano: string;
  fuente: string;
  fecha?: string;
  etiqueta: string;
  nota?: string;
}

export interface FilaInventario {
  n: number;
  tipo: string;
  numero: string;
  anio: string;
  sector: string;
  subtipo: string;
  vigencia: string;
  entidad: string;
  materia: string;
  articulos: string;
  documento_id: string;
}

export interface RespuestaInventario {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  filas: FilaInventario[];
  opciones: {
    tipos: string[];
    vigencias: string[];
    sectores: string[];
  };
}
