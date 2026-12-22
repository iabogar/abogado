// Validación del cuerpo de una consulta contra el esquema del catálogo de Croma.
// Se ejecuta en el servidor antes de reenviar la solicitud, para dar mensajes
// claros en español y evitar peticiones inválidas que gasten cuota.
import type { EndpointCroma, EsquemaCampo } from "./tipos";

export type ResultadoValidacion =
  | { ok: true; cuerpo: Record<string, unknown> }
  | { ok: false; errores: string[] };

const MAX_PROFUNDIDAD = 8;
const MAX_ERRORES = 12;
const CLAVES_PROHIBIDAS = new Set(["__proto__", "constructor", "prototype"]);

const cachePatrones = new Map<string, RegExp | null>();

function esObjetoPlano(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

function tiposDe(esquema: EsquemaCampo): string[] {
  if (Array.isArray(esquema.type)) return esquema.type.filter((t): t is string => typeof t === "string");
  if (typeof esquema.type === "string") return [esquema.type];
  if (esquema.properties || esquema.additionalProperties !== undefined) return ["object"];
  if (esquema.items) return ["array"];
  return [];
}

function coincidirTipo(tipo: string, valor: unknown): boolean {
  switch (tipo) {
    case "string":
      return typeof valor === "string";
    case "integer":
      return typeof valor === "number" && Number.isInteger(valor);
    case "number":
      return typeof valor === "number" && Number.isFinite(valor);
    case "boolean":
      return typeof valor === "boolean";
    case "array":
      return Array.isArray(valor);
    case "object":
      return esObjetoPlano(valor);
    case "null":
      return valor === null;
    default:
      return true;
  }
}

function nombreTipo(tipo: string): string {
  switch (tipo) {
    case "string":
      return "texto";
    case "integer":
      return "número entero";
    case "number":
      return "número";
    case "boolean":
      return "verdadero o falso";
    case "array":
      return "lista (JSON)";
    case "object":
      return "objeto (JSON)";
    case "null":
      return "nulo";
    default:
      return tipo;
  }
}

function describirTipos(tipos: string[]): string {
  return tipos.map(nombreTipo).join(" o ");
}

function obtenerRegex(patron: string): RegExp | null {
  if (cachePatrones.has(patron)) return cachePatrones.get(patron) ?? null;
  let regex: RegExp | null = null;
  try {
    regex = new RegExp(patron);
  } catch {
    regex = null;
  }
  cachePatrones.set(patron, regex);
  return regex;
}

function esFechaValida(texto: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;
  const [anio, mes, dia] = texto.split("-").map(Number);
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  return (
    fecha.getUTCFullYear() === anio &&
    fecha.getUTCMonth() === mes - 1 &&
    fecha.getUTCDate() === dia
  );
}

function validarTexto(esquema: EsquemaCampo, valor: string, ruta: string, errores: string[]): boolean {
  if (typeof esquema.minLength === "number" && valor.length < esquema.minLength) {
    errores.push(`${ruta}: debe tener al menos ${esquema.minLength} caracteres`);
    return false;
  }
  if (typeof esquema.maxLength === "number" && valor.length > esquema.maxLength) {
    errores.push(`${ruta}: debe tener como máximo ${esquema.maxLength} caracteres`);
    return false;
  }
  if (typeof esquema.pattern === "string" && esquema.pattern.length > 0) {
    const regex = obtenerRegex(esquema.pattern);
    if (regex && !regex.test(valor)) {
      errores.push(`${ruta}: el formato no es válido`);
      return false;
    }
  }
  if (esquema.format === "date" && !esFechaValida(valor)) {
    errores.push(`${ruta}: usa una fecha válida con formato AAAA-MM-DD`);
    return false;
  }
  if (esquema.format === "date-time" && Number.isNaN(Date.parse(valor))) {
    errores.push(`${ruta}: usa una fecha y hora válidas (ISO 8601)`);
    return false;
  }
  if (esquema.format === "uri") {
    try {
      new URL(valor);
    } catch {
      errores.push(`${ruta}: debe ser una URL válida`);
      return false;
    }
  }
  return true;
}

function validarValor(
  esquema: EsquemaCampo,
  valor: unknown,
  ruta: string,
  errores: string[],
  profundidad: number
): { incluir: boolean; valor: unknown } {
  if (valor === undefined) return { incluir: false, valor: undefined };
  if (profundidad > MAX_PROFUNDIDAD) {
    errores.push(`${ruta}: la estructura es demasiado profunda`);
    return { incluir: false, valor: undefined };
  }

  const tipos = tiposDe(esquema);

  if (valor === null) {
    if (tipos.length === 0 || tipos.includes("null")) return { incluir: true, valor: null };
    errores.push(`${ruta}: no puede ser nulo`);
    return { incluir: true, valor: null };
  }

  if (tipos.length > 0 && !tipos.some((t) => coincidirTipo(t, valor))) {
    errores.push(`${ruta}: se esperaba ${describirTipos(tipos)}`);
    return { incluir: true, valor };
  }

  if (Array.isArray(esquema.enum) && esquema.enum.length > 0) {
    const permitido = esquema.enum.some((opcion) => opcion === valor);
    if (!permitido) {
      errores.push(`${ruta}: valor no permitido (opciones: ${esquema.enum.map((o) => String(o) || '""').join(", ")})`);
      return { incluir: true, valor };
    }
  }

  if (typeof valor === "string") {
    validarTexto(esquema, valor, ruta, errores);
    return { incluir: true, valor };
  }

  if (typeof valor === "number") {
    if (esquema.type === "integer" && !Number.isInteger(valor)) {
      errores.push(`${ruta}: debe ser un número entero`);
    }
    if (typeof esquema.minimum === "number" && valor < esquema.minimum) {
      errores.push(`${ruta}: debe ser mayor o igual a ${esquema.minimum}`);
    }
    if (typeof esquema.maximum === "number" && valor > esquema.maximum) {
      errores.push(`${ruta}: debe ser menor o igual a ${esquema.maximum}`);
    }
    return { incluir: true, valor };
  }

  if (typeof valor === "boolean") {
    return { incluir: true, valor };
  }

  if (Array.isArray(valor)) {
    if (typeof esquema.minItems === "number" && valor.length < esquema.minItems) {
      errores.push(`${ruta}: debe tener al menos ${esquema.minItems} elementos`);
    }
    if (typeof esquema.maxItems === "number" && valor.length > esquema.maxItems) {
      errores.push(`${ruta}: debe tener como máximo ${esquema.maxItems} elementos`);
    }
    if (!esquema.items || typeof esquema.items !== "object") {
      return { incluir: true, valor };
    }
    const limpios: unknown[] = [];
    valor.forEach((elemento, indice) => {
      const resultado = validarValor(esquema.items as EsquemaCampo, elemento, `${ruta}[${indice}]`, errores, profundidad + 1);
      if (resultado.incluir) limpios.push(resultado.valor);
    });
    return { incluir: true, valor: limpios };
  }

  if (esObjetoPlano(valor)) {
    return validarObjeto(esquema, valor, ruta, errores, profundidad + 1);
  }

  return { incluir: true, valor };
}

function validarObjeto(
  esquema: EsquemaCampo,
  valor: Record<string, unknown>,
  ruta: string,
  errores: string[],
  profundidad: number
): { incluir: boolean; valor: unknown } {
  const propiedades = esquema.properties ?? {};
  const requeridos = Array.isArray(esquema.required) ? esquema.required : [];
  const tienePropiedades = Object.keys(propiedades).length > 0;
  const extra = esquema.additionalProperties;
  const limpio: Record<string, unknown> = {};

  for (const clave of requeridos) {
    const actual = valor[clave];
    const vacio =
      actual === undefined ||
      actual === null ||
      (typeof actual === "string" && actual.trim() === "");
    if (vacio) {
      errores.push(`${ruta}.${clave}: es obligatorio`);
    }
  }

  for (const [clave, actual] of Object.entries(valor)) {
    if (CLAVES_PROHIBIDAS.has(clave)) {
      errores.push(`${ruta}: campo no permitido`);
      continue;
    }
    const subruta = `${ruta}.${clave}`;
    if (tienePropiedades && Object.prototype.hasOwnProperty.call(propiedades, clave)) {
      if (actual === undefined) continue;
      if (typeof actual === "string" && actual.trim() === "") {
        if (!requeridos.includes(clave)) continue;
        continue; // ya se reportó como obligatorio vacío
      }
      const resultado = validarValor(propiedades[clave], actual, subruta, errores, profundidad);
      if (resultado.incluir) limpio[clave] = resultado.valor;
      continue;
    }
    // Campo adicional (no declarado en properties).
    if (extra === false) {
      errores.push(`${subruta}: campo no permitido`);
      continue;
    }
    if (extra && typeof extra === "object") {
      const resultado = validarValor(extra, actual, subruta, errores, profundidad);
      if (resultado.incluir) limpio[clave] = resultado.valor;
      continue;
    }
    // Sin additionalProperties definido: se conserva el campo tal cual.
    limpio[clave] = actual;
  }

  return { incluir: true, valor: limpio };
}

export function validarCuerpo(endpoint: EndpointCroma, cuerpo: unknown): ResultadoValidacion {
  const errores: string[] = [];

  if (!esObjetoPlano(cuerpo)) {
    return { ok: false, errores: ["El cuerpo de la consulta debe ser un objeto JSON"] };
  }

  const esquema = endpoint.request_schema ?? {};
  const requeridos = new Set(Array.isArray(endpoint.required) ? endpoint.required : []);
  const limpio: Record<string, unknown> = {};

  for (const clave of Object.keys(cuerpo)) {
    if (CLAVES_PROHIBIDAS.has(clave) || !Object.prototype.hasOwnProperty.call(esquema, clave)) {
      errores.push(`El campo "${clave}" no existe en este servicio`);
    }
  }

  for (const clave of requeridos) {
    const valor = cuerpo[clave];
    const vacio =
      valor === undefined ||
      valor === null ||
      (typeof valor === "string" && valor.trim() === "");
    if (vacio) {
      errores.push(`${clave}: es obligatorio`);
    }
  }

  for (const [clave, campo] of Object.entries(esquema)) {
    const valor = cuerpo[clave];
    if (valor === undefined) continue;

    if (typeof valor === "string") {
      const recortado = valor.trim();
      if (recortado === "") {
        if (requeridos.has(clave)) continue; // ya reportado
        const admiteVacio = Array.isArray(campo.enum) && campo.enum.includes("");
        if (admiteVacio) limpio[clave] = "";
        continue;
      }
      if (valor !== recortado) {
        const resultado = validarValor(campo, recortado, clave, errores, 0);
        if (resultado.incluir) limpio[clave] = resultado.valor;
        continue;
      }
    }

    const resultado = validarValor(campo, valor, clave, errores, 0);
    if (resultado.incluir) limpio[clave] = resultado.valor;
  }

  if (errores.length > MAX_ERRORES) errores.length = MAX_ERRORES;

  if (errores.length > 0) return { ok: false, errores };
  return { ok: true, cuerpo: limpio };
}
