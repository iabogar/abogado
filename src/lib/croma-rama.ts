// Cliente de la API de Croma para consultar procesos judiciales por radicado (Rama Judicial).
// Solo se usa en el servidor. La clave se lee de CROMA_API_KEY y nunca se escribe en logs.
import { resumirActuacion } from "@/lib/monitoreo-redaccion";

const URL_CONSULTA = "https://api.croma.run/co/rama-judicial/cases-by-radicado/v1";
const TIEMPO_MAXIMO_MS = 20000;

export interface ActuacionCroma {
  id: string;
  secuencia: number;
  fecha: string;
  tipo: string;
  resumen: string;
}

export interface ResultadoRadicado {
  encontrado: boolean;
  radicado: string;
  despacho: string;
  departamento: string;
  fechaInicio: string;
  ultimaActuacion: string;
  partes: string;
  totalActuaciones: number;
  actuaciones: ActuacionCroma[];
}

export class CromaError extends Error {
  status: number;
  constructor(mensaje: string, status: number) {
    super(mensaje);
    this.status = status;
  }
}

export function esRadicadoValido(radicado: string): boolean {
  return /^\d{20,25}$/.test(radicado);
}

export async function consultarRadicado(radicado: string): Promise<ResultadoRadicado> {
  if (!esRadicadoValido(radicado)) throw new CromaError("El radicado debe tener entre 20 y 25 dígitos", 400);

  const clave = process.env.CROMA_API_KEY;
  if (!clave) throw new CromaError("El servicio de consultas no está configurado en el servidor", 500);

  const control = new AbortController();
  const temporizador = setTimeout(() => control.abort(), TIEMPO_MAXIMO_MS);
  let res: Response;
  try {
    res = await fetch(URL_CONSULTA, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${clave}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ registration_number: radicado }),
      cache: "no-store",
      signal: control.signal,
    });
  } catch {
    throw new CromaError("No se pudo conectar con el servicio de consultas", 502);
  } finally {
    clearTimeout(temporizador);
  }

  if (!res.ok) throw new CromaError(`El servicio de consultas respondió con estado ${res.status}`, res.status);

  const json = await res.json();
  const datos = json?.data ?? json;
  const caso = datos?.primary_case ?? null;

  return {
    encontrado: !!datos?.found && !!caso,
    radicado,
    despacho: (caso?.court ?? "").trim(),
    departamento: caso?.department ?? "",
    fechaInicio: caso?.start_date ?? "",
    ultimaActuacion: caso?.last_action_date ?? "",
    partes: caso?.parties_text ?? "",
    totalActuaciones: datos?.pagination?.total ?? datos?.actions?.length ?? 0,
    // Croma devuelve como máximo las primeras 40 actuaciones; totalActuaciones indica el total real.
    actuaciones: (datos?.actions ?? []).map((a: any) => ({
      id: String(a.id),
      secuencia: Number(a.sequence) || 0,
      fecha: a.action_date ?? "",
      tipo: a.action_type ?? "",
      resumen: resumirActuacion(a.action_type, a.note),
    })),
  };
}

// Consulta por lote: hasta 50 radicados por solicitud. Cada radicado cuenta como una solicitud de cuota.
const URL_LOTE = "https://api.croma.run/co/rama-judicial/cases-by-radicado/v1/batch";

export interface ItemLote {
  radicado: string;
  ok: boolean;
  resultado?: ResultadoRadicado;
  error?: string;
}

function construirResultado(datos: any, radicado: string): ResultadoRadicado {
  const caso = datos?.primary_case ?? null;
  return {
    encontrado: !!datos?.found && !!caso,
    radicado,
    despacho: (caso?.court ?? "").trim(),
    departamento: caso?.department ?? "",
    fechaInicio: caso?.start_date ?? "",
    ultimaActuacion: caso?.last_action_date ?? "",
    partes: caso?.parties_text ?? "",
    totalActuaciones: datos?.pagination?.total ?? datos?.actions?.length ?? 0,
    actuaciones: (datos?.actions ?? []).map((a: any) => ({
      id: String(a.id),
      secuencia: Number(a.sequence) || 0,
      fecha: a.action_date ?? "",
      tipo: a.action_type ?? "",
      resumen: resumirActuacion(a.action_type, a.note),
    })),
  };
}

export async function consultarLote(radicados: string[]): Promise<ItemLote[]> {
  if (radicados.length === 0 || radicados.length > 50) {
    throw new CromaError("El lote debe tener entre 1 y 50 radicados", 400);
  }
  if (radicados.some((r) => !esRadicadoValido(r))) {
    throw new CromaError("Hay radicados con formato inválido en el lote", 400);
  }

  const clave = process.env.CROMA_API_KEY;
  if (!clave) throw new CromaError("El servicio de consultas no está configurado en el servidor", 500);

  const control = new AbortController();
  const temporizador = setTimeout(() => control.abort(), TIEMPO_MAXIMO_MS * 3);
  let res: Response;
  try {
    res = await fetch(URL_LOTE, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${clave}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ items: radicados.map((r) => ({ registration_number: r })) }),
      cache: "no-store",
      signal: control.signal,
    });
  } catch {
    throw new CromaError("No se pudo conectar con el servicio de consultas", 502);
  } finally {
    clearTimeout(temporizador);
  }

  if (!res.ok) throw new CromaError(`El servicio de consultas respondió con estado ${res.status}`, res.status);

  const json = await res.json();
  const resultados: any[] = json?.data?.results ?? json?.results ?? [];

  return radicados.map((radicado, i) => {
    const item = resultados.find((x) => x?.index === i) ?? resultados[i];
    if (!item || !item.data) {
      return {
        radicado,
        ok: false,
        error: item?.status ? `El servicio devolvió estado ${item.status}` : "Sin respuesta del servicio",
      };
    }
    return { radicado, ok: true, resultado: construirResultado(item.data, radicado) };
  });
}
