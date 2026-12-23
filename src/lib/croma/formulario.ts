// Utilidades de cliente para construir el formulario dinámico y el cuerpo JSON
// de una consulta a partir del esquema del catálogo de Croma.
import etiquetasEs from "./etiquetas.es.json";
import type { EndpointCroma, EsquemaCampo } from "./tipos";

const CLAVES_ES = (etiquetasEs.claves ?? {}) as Record<string, string>;
const OPCIONES_ES = (etiquetasEs.opciones ?? {}) as Record<string, string>;
const VALORES_ES = (etiquetasEs.valores ?? {}) as Record<string, string>;

export type ValoresFormulario = Record<string, string>;
export type ControlCampo = "select" | "booleano" | "numero" | "fecha" | "json" | "texto" | "textoLargo";

export function tiposDeCampo(esquema: EsquemaCampo): string[] {
  if (Array.isArray(esquema.type)) return esquema.type.filter((t): t is string => typeof t === "string");
  if (typeof esquema.type === "string") return [esquema.type];
  if (esquema.properties || esquema.additionalProperties !== undefined) return ["object"];
  if (esquema.items) return ["array"];
  return [];
}

export function controlDeCampo(esquema: EsquemaCampo): ControlCampo {
  const tipos = tiposDeCampo(esquema);
  if (Array.isArray(esquema.enum) && esquema.enum.length > 0) return "select";
  if (tipos.includes("array") || tipos.includes("object")) return "json";
  if (tipos.includes("boolean") && !tipos.includes("string")) return "booleano";
  if ((tipos.includes("integer") || tipos.includes("number")) && !tipos.includes("string")) return "numero";
  if (esquema.format === "date") return "fecha";
  if (typeof esquema.maxLength === "number" && esquema.maxLength >= 250) return "textoLargo";
  return "texto";
}

export function esCampoRequerido(endpoint: EndpointCroma, clave: string): boolean {
  return Array.isArray(endpoint.required) && endpoint.required.includes(clave);
}

export function crearValoresVacios(endpoint: EndpointCroma): ValoresFormulario {
  const valores: ValoresFormulario = {};
  for (const clave of Object.keys(endpoint.request_schema ?? {})) valores[clave] = "";
  return valores;
}

export function valoresDesdeCuerpo(endpoint: EndpointCroma, cuerpo: Record<string, unknown>): ValoresFormulario {
  const valores: ValoresFormulario = {};
  for (const clave of Object.keys(endpoint.request_schema ?? {})) {
    if (!cuerpo || !Object.prototype.hasOwnProperty.call(cuerpo, clave)) continue;
    const valor = cuerpo[clave];
    if (valor === null || valor === undefined) continue;
    if (typeof valor === "object") {
      try {
        valores[clave] = JSON.stringify(valor, null, 2);
      } catch {
        valores[clave] = "";
      }
    } else {
      valores[clave] = String(valor);
    }
  }
  return valores;
}

export type ResultadoArmado =
  | { ok: true; cuerpo: Record<string, unknown> }
  | { ok: false; error: string };

/** Convierte los valores del formulario (todo texto) al cuerpo JSON que espera Croma. */
export function construirCuerpo(endpoint: EndpointCroma, valores: ValoresFormulario): ResultadoArmado {
  const cuerpo: Record<string, unknown> = {};
  const esquema = endpoint.request_schema ?? {};

  for (const [clave, campo] of Object.entries(esquema)) {
    const bruto = (valores[clave] ?? "").trim();
    if (bruto === "") continue;

    const control = controlDeCampo(campo);

    if (control === "select" && Array.isArray(campo.enum)) {
      const opcion = campo.enum.find((o) => String(o) === bruto);
      if (opcion === undefined) return { ok: false, error: `"${clave}": selecciona una opción válida` };
      cuerpo[clave] = opcion;
      continue;
    }

    if (control === "booleano") {
      if (bruto !== "true" && bruto !== "false") {
        return { ok: false, error: `"${clave}": selecciona Sí o No` };
      }
      cuerpo[clave] = bruto === "true";
      continue;
    }

    if (control === "numero") {
      const numero = Number(bruto);
      if (!Number.isFinite(numero)) return { ok: false, error: `"${clave}": debe ser un número` };
      cuerpo[clave] = numero;
      continue;
    }

    if (control === "json") {
      try {
        cuerpo[clave] = JSON.parse(bruto);
      } catch {
        return { ok: false, error: `"${clave}": debe ser JSON válido (por ejemplo, una lista entre corchetes)` };
      }
      continue;
    }

    cuerpo[clave] = bruto;
  }

  return { ok: true, cuerpo };
}

const ETIQUETAS_CAMPO: Record<string, string> = {
  registration_number: "Número de radicado",
  radicado: "Radicado",
  document_number: "Número de documento",
  document_type: "Tipo de documento",
  first_surname: "Primer apellido",
  second_surname: "Segundo apellido",
  first_name: "Primer nombre",
  second_name: "Segundo nombre",
  birth_date: "Fecha de nacimiento",
  issue_date: "Fecha de expedición",
  sex: "Sexo",
  name: "Nombre",
  query: "Término de búsqueda",
  cache: "Usar resultado guardado (caché)",
  page: "Página",
  per_page: "Resultados por página",
  limit: "Límite de resultados",
  offset: "Desplazamiento",
  year: "Año",
  month: "Mes",
  period: "Periodo",
  from_date: "Fecha inicial",
  to_date: "Fecha final",
  year_from: "Año inicial",
  year_to: "Año final",
  court_code: "Código del despacho",
  entity_type: "Tipo de entidad",
  active_only: "Solo procesos activos",
  entity_nit: "NIT de la entidad",
  department: "Departamento",
  municipality: "Municipio",
  department_code: "Código del departamento",
  municipality_code: "Código del municipio",
  corporation: "Corporación",
  corporacion: "Corporación",
  section: "Sección / Sala",
  search_type: "Tipo de búsqueda",
  type: "Tipo",
  status: "Estado",
  court: "Juzgado",
  title_number: "Número de título",
  plate: "Placa",
  vin: "VIN",
  cadastral_number: "Número catastral",
  chip: "CHIP (matrícula inmobiliaria)",
  cufe: "CUFE / CUDE",
  nit: "NIT",
  process_id: "Id del proceso",
  contract_id: "Id del contrato",
  notice_uid: "Id del aviso",
  ruling_id: "Id de la providencia",
  id: "Identificador",
  email: "Correo electrónico",
  phone: "Teléfono",
  address: "Dirección",
  items: "Lista de elementos (JSON)",
  filters: "Filtros (JSON)",
  ranges: "Rangos (JSON)",
  group_by: "Agrupar por (JSON)",
  include_pdf: "Incluir PDF",
};

export function etiquetaCampo(clave: string): string {
  return ETIQUETAS_CAMPO[clave] ?? CLAVES_ES[clave] ?? clave.replace(/_/g, " ");
}

const ETIQUETAS_DOCUMENTO: Record<string, string> = {
  CC: "Cédula de ciudadanía (CC)",
  NIT: "NIT",
  CE: "Cédula de extranjería (CE)",
  TI: "Tarjeta de identidad (TI)",
  PA: "Pasaporte (PA)",
  RC: "Registro civil (RC)",
  PEP: "PEP",
  PPT: "PPT",
};

export function etiquetaOpcion(clave: string, opcion: unknown): string {
  const texto = String(opcion);
  if (texto === "") return "(vacío)";
  if (clave === "document_type" || clave === "documentType") {
    return ETIQUETAS_DOCUMENTO[texto] ?? texto;
  }
  if (clave === "sex") {
    if (texto === "M") return "Masculino (M)";
    if (texto === "F") return "Femenino (F)";
  }
  return OPCIONES_ES[texto] ?? VALORES_ES[texto.toLowerCase()] ?? texto;
}

export function textoPredeterminado(valor: unknown): string {
  if (valor === undefined || valor === null) return "";
  if (typeof valor === "boolean") return valor ? "Sí" : "No";
  if (typeof valor === "object") {
    try {
      return JSON.stringify(valor);
    } catch {
      return "";
    }
  }
  return String(valor);
}

export function ejemploCampo(endpoint: EndpointCroma, clave: string): unknown {
  return endpoint.example_request?.[clave];
}

export function marcadorCampo(endpoint: EndpointCroma, clave: string, campo: EsquemaCampo): string {
  const ejemplo = ejemploCampo(endpoint, clave);
  const control = controlDeCampo(campo);
  if (control === "json") {
    if (ejemplo !== undefined) {
      try {
        return JSON.stringify(ejemplo, null, 2);
      } catch {
        return "{}";
      }
    }
    if (campo.type === "array" || campo.items) {
      const item = campo.items?.properties
        ? Object.fromEntries(Object.keys(campo.items.properties).map((k) => [k, ""]))
        : "";
      return JSON.stringify(campo.items?.properties ? [item] : [""], null, 2);
    }
    return "{}";
  }
  if (ejemplo !== undefined && typeof ejemplo !== "object") {
    return String(ejemplo);
  }
  if (ejemplo !== undefined) {
    try {
      return JSON.stringify(ejemplo);
    } catch {
      return "";
    }
  }
  return textoPredeterminado(campo.default);
}

/** Devuelve una descripción corta de los campos obligatorios para las tarjetas. */
export function resumenRequeridos(endpoint: EndpointCroma): string {
  const req = Array.isArray(endpoint.required) ? endpoint.required : [];
  if (req.length === 0) return "Sin campos obligatorios";
  return req.map((clave) => etiquetaCampo(clave).toLowerCase()).join(" · ");
}
