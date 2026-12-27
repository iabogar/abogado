export interface DespachoJudicial {
  email: string;
  departamento: string;
  ciudad: string;
  especialidad: string;
  despacho: string;
  despachoCode: string;
  tipoCuenta: string;
}

export interface RespuestaDirectorio {
  items: DespachoJudicial[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface FacetasDirectorio {
  departamentos: string[];
  ciudades: string[];
  especialidades: string[];
  totalCount: number;
  lastSyncDate: string | null;
}
