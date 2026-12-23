export interface CategoriaPrompt {
  id: string;
  nombre: string;
  icono: string;
  descripcion: string;
}

/** Áreas de Dashboard → Prompts (mismo orden de los grupos de la página de origen). */
export const CATEGORIAS_PROMPT: CategoriaPrompt[] = [
  {
    id: "documento_medida",
    nombre: "Documento a la medida",
    icono: "✍️",
    descripcion:
      "¿No encuentras tu documento? Pídelo con tus palabras y la IA lo redacta para cualquier rama del derecho",
  },
  {
    id: "contratos",
    nombre: "Contratos y negocios",
    icono: "📝",
    descripcion: "Arriendo, compraventa, prestación de servicios, títulos valores, seguros y estatales",
  },
  {
    id: "demandas",
    nombre: "Demandas y procesos judiciales",
    icono: "⚖️",
    descripcion: "Ejecutivos, memoriales, recursos, prueba digital, conciliación e insolvencia",
  },
  {
    id: "laboral",
    nombre: "Laboral y pensiones",
    icono: "👷",
    descripcion: "Despidos, contratos de trabajo, demandas, pensiones, salud ocupacional y régimen docente",
  },
  {
    id: "penal",
    nombre: "Penal y víctimas",
    icono: "🔒",
    descripcion: "Denuncias, audiencias, defensa pública, ejecución de penas y justicia penal militar",
  },
  {
    id: "policia",
    nombre: "Policía y convivencia",
    icono: "👮",
    descripcion:
      "Comparendos, querellas, inspección de policía, convivencia entre vecinos, espacio público y medidas correctivas",
  },
  {
    id: "familia",
    nombre: "Familia y sucesiones",
    icono: "👨‍👩‍👧",
    descripcion: "Divorcio, alimentos, custodia, herencias, testamentos y menores en internet",
  },
  {
    id: "tutela",
    nombre: "Tutela y derechos",
    icono: "🛡️",
    descripcion: "Tutela, derechos de petición, salud, consumidor, datos personales y redes sociales",
  },
  {
    id: "disciplinario",
    nombre: "Derecho disciplinario",
    icono: "⚖️",
    descripcion:
      "Ley 1952 de 2019: queja, indagación, investigación, pliego de cargos, juzgamiento, recursos y control judicial",
  },
  {
    id: "estado",
    nombre: "Estado, impuestos y sanciones",
    icono: "💰",
    descripcion: "Contencioso administrativo, DIAN, multas, disciplinarios, empleo público y municipios",
  },
  {
    id: "empresas",
    nombre: "Empresas, inmuebles y marcas",
    icono: "🏢",
    descripcion: "Sociedades, compliance, cooperativas, registros, propiedad horizontal, propiedad intelectual",
  },
  {
    id: "analizar",
    nombre: "Analizar y decidir",
    icono: "🧠",
    descripcion: "Revisar contratos, resumir sentencias, estrategia y riesgos del caso",
  },
  {
    id: "calculadoras",
    nombre: "Calculadoras",
    icono: "🧮",
    descripcion: "Liquidaciones, intereses, cuotas, indemnizaciones",
  },
  {
    id: "despacho",
    nombre: "Mi despacho",
    icono: "🏛️",
    descripcion: "Honorarios, poderes, ética del abogado, correos, redacción, gestión y tecnología",
  },
  {
    id: "otras",
    nombre: "Otras áreas",
    icono: "🌐",
    descripcion: "Migración, ambiental, sanitario, turismo, transporte, electoral, pueblos indígenas y más",
  },
];

export function obtenerCategoriaPrompt(id: string): CategoriaPrompt | undefined {
  return CATEGORIAS_PROMPT.find((c) => c.id === id);
}

/** Minúsculas y sin tildes, para buscar sin importar cómo se escriba. */
export function normalizarBusqueda(texto: string): string {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}
