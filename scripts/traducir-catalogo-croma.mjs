// Genera la capa de traducción al español del catálogo de Croma:
//   - src/lib/croma/catalogo.es.json  (solo servidor: nombres, descripciones, campos, países, fuentes)
//   - src/lib/croma/etiquetas.es.json (cliente: etiquetas de claves, opciones y valores)
//
// Uso: npm run croma:traducir
// Es idempotente: reutiliza lo ya traducido y solo pide a Google Translate lo que falta.
// No traduce en tiempo de ejecución ni envía datos de usuarios: solo el texto público del catálogo.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dirCroma = path.join(raiz, "src", "lib", "croma");
const rutaCatalogo = path.join(dirCroma, "catalogo.json");
const rutaCatalogoEs = path.join(dirCroma, "catalogo.es.json");
const rutaEtiquetasEs = path.join(dirCroma, "etiquetas.es.json");
const rutaDestacadas = path.join(dirCroma, "destacadas.ts");
const rutaLegible = path.join(dirCroma, "legible.ts");
const rutaFormulario = path.join(dirCroma, "formulario.ts");

const URLCATALOGO = "https://api.croma.run/catalog";
const URL_OPENAPI = "https://api.croma.run/openapi";
const URL_TRADUCTOR = "https://translate.googleapis.com/translate_a/single";
const URL_PALABRAS_EN = "https://raw.githubusercontent.com/dwyl/english-words/master/words_dictionary.json";
const URL_PALABRAS_ES = "https://raw.githubusercontent.com/lorenbrichter/Words/master/Words/es.txt";
const MARCA_SEP = "\n<<<CROMA_SEP>>>\n";

// Palabras en inglés/español que no se traducen o que conviene dejar tal cual.
const NO_TRADUCIR_VALOR = new Set([
  "cc",
  "ce",
  "ti",
  "pa",
  "rc",
  "pep",
  "ppt",
  "nit",
  "m",
  "f",
  "n/a",
  "na",
  "null",
  "none",
  "true",
  "false",
  "si",
  "no",
  "primary_case.court",
  "/co/anm/notices-search/v1",
]);

const PAISES = {
  "United States": "Estados Unidos",
  Mexico: "México",
  Peru: "Perú",
  Brazil: "Brasil",
  "United Kingdom": "Reino Unido",
  Japan: "Japón",
  France: "Francia",
  "Dominican Republic": "República Dominicana",
  Spain: "España",
  Germany: "Alemania",
  Netherlands: "Países Bajos",
  Switzerland: "Suiza",
  Poland: "Polonia",
  Ireland: "Irlanda",
  Luxembourg: "Luxemburgo",
  Italy: "Italia",
  "European Union": "Unión Europea",
  Sweden: "Suecia",
  Denmark: "Dinamarca",
  Norway: "Noruega",
  Finland: "Finlandia",
  Canada: "Canadá",
  Global: "Global",
};

const FUENTES = {
  "Policía Nacional RNMC": "Policía Nacional RNMC",
  "ANSV crash victims": "ANSV víctimas de siniestros viales",
  "DIAN Importers and Exporters": "DIAN importadores y exportadores",
  "DANE Microdata (GEIH, EMICRON, ENUT, ENTIC Hogares, Pobreza Monetaria, ECV)":
    "DANE Microdatos (GEIH, EMICRON, ENUT, ENTIC Hogares, Pobreza Monetaria, ECV)",
  "Banco de la República: research and reports": "Banco de la República: investigaciones e informes",
  "Cámara de Comercio de Bogotá: arbitral awards": "Cámara de Comercio de Bogotá: laudos arbitrales",
  "Corte Nacional de Justicia del Ecuador: rulings": "Corte Nacional de Justicia del Ecuador: sentencias",
  "CvLAC: researcher CVs": "CvLAC: hojas de vida de investigadores",
  "DASCD: Bogotá post candidates": "DASCD: candidatos a cargos de Bogotá",
  "IGAC Property Transactions": "IGAC transacciones de predios",
  "UPRA Rural Land Prices": "UPRA precios de tierras rurales",
  "Sunbiz (Florida Division of Corporations)": "Sunbiz (División de Corporaciones de Florida)",
  "Delaware Division of Corporations": "División de Corporaciones de Delaware",
  "SEC Form ADV": "SEC formulario ADV",
  "SEC Form 13F": "SEC formulario 13F",
  "DOL H-1B and PERM": "DOL H-1B y PERM",
  "SEC Crowdfunding and Reg A": "SEC financiación colectiva y Reg A",
  "OFAC Sanctions": "Sanciones OFAC",
  "Consolidated Screening List": "Lista consolidada de control",
  "FinCEN MSB Registrations": "Registros MSB de FinCEN",
  "United States Patent and Trademark Office": "Oficina de Patentes y Marcas de Estados Unidos",
  "World Bank": "Banco Mundial",
  "New York Department of State": "Departamento de Estado de Nueva York",
  "Colorado Secretary of State": "Secretaría de Estado de Colorado",
  "Connecticut Secretary of the State": "Secretaría de Estado de Connecticut",
  "Colorado Secretary of State (UCC)": "Secretaría de Estado de Colorado (UCC)",
  "Connecticut Secretary of the State (UCC)": "Secretaría de Estado de Connecticut (UCC)",
  "National Tax Agency of Japan": "Agencia Tributaria Nacional de Japón",
  "Courts of Japan": "Tribunales de Japón",
  "Justice Laws (Canada)": "Leyes de Canadá (Justice Laws)",
  "legislation.gov.uk": "Legislación del Reino Unido (legislation.gov.uk)",
  "UK Sanctions List": "Lista de sanciones del Reino Unido",
  "Federal Register of Legislation": "Registro Federal de Legislación de Australia",
  "Fedlex (Switzerland)": "Fedlex (Suiza)",
  "Federal Register": "Registro Federal de Estados Unidos",
  "US Code": "Código de Estados Unidos",
  "Federal Rules of Procedure": "Reglas Federales de Procedimiento",
  "Federal local court rules": "Reglas locales de tribunales federales",
  "Irish Statute Book": "Libro de Estatutos de Irlanda",
  "US Constitution": "Constitución de Estados Unidos",
  "Legilux (Luxembourg)": "Legilux (Luxemburgo)",
  "Delaware Code Online": "Código de Delaware en línea",
  "California Codes": "Códigos de California",
  "Normattiva (Italy)": "Normattiva (Italia)",
  "Electronic Code of Federal Regulations (eCFR)": "Código Electrónico de Regulaciones Federales (eCFR)",
  "CFR annual editions (GPO)": "Ediciones anuales del CFR (GPO)",
  "US income tax treaties": "Tratados de impuesto sobre la renta de Estados Unidos",
  Treaties: "Tratados",
  "Texas Constitution and Statutes": "Constitución y estatutos de Texas",
  "New York Consolidated Laws": "Leyes consolidadas de Nueva York",
  "Illinois Compiled Statutes and Constitution": "Estatutos compilados y Constitución de Illinois",
  "US Sentencing Guidelines": "Directrices de sentencia de Estados Unidos",
  "Florida Statutes and Constitution": "Estatutos y Constitución de Florida",
  "Ohio Rev. Code": "Código revisado de Ohio",
  "Pa. Cons. Stat.": "Estatutos consolidados de Pensilvania",
  "Va. Code": "Código de Virginia",
  "Wash. Rev. Code": "Código revisado de Washington",
  "Statute compilations": "Compilaciones de estatutos",
  "EUR-Lex (European Union)": "EUR-Lex (Unión Europea)",
  "Retsinformation (Denmark)": "Retsinformation (Dinamarca)",
  "Federal rulemaking": "Procedimiento normativo federal",
  "Legislative history": "Historia legislativa",
  "Finlex (Finland)": "Finlex (Finlandia)",
  "US Bills": "Proyectos de ley de Estados Unidos",
  "Mintrabajo": "Mintrabajo",
};

// Descripciones de campos que más se repiten (se usan en cientos de formularios).
const CAMPOS = {
  "Optional date filter in yyyy-mm-dd format.": "Filtro opcional por fecha en formato aaaa-mm-dd.",
  "1-based page number for paginated results.": "Número de página (empieza en 1) para resultados paginados.",
  "Set to `false` to skip any stored result for this lookup and read the source again. The fresh answer replaces the stored one and is charged as a new request. Default `true`.":
    "Usa `false` para omitir un resultado almacenado de esta consulta y leer la fuente de nuevo. La respuesta nueva reemplaza la guardada y se cobra como una solicitud nueva. Valor predeterminado: `true`.",
  "Results per page (1-50).": "Resultados por página (1-50).",
  "Results per page (1-100).": "Resultados por página (1-100).",
  "First character of the range to return. Pass the previous response's `next_offset` to continue reading.":
    "Primer carácter del rango a devolver. Envía el `next_offset` de la respuesta anterior para seguir leyendo.",
  "Maximum characters to return (1000-1000000).": "Máximo de caracteres a devolver (1000-1000000).",
  "Colombian document type. Defaults to `CC`.": "Tipo de documento colombiano. Valor predeterminado: `CC`.",
  "Document number (alphanumeric with hyphens allowed).":
    "Número de documento (alfanumérico, se permiten guiones).",
  "Optional words to find in the indicator's name, in Spanish, e.g. `pobreza multidimensional`, `cobertura neta`, `homicidios`.":
    "Palabras opcionales para buscar en el nombre del indicador, en español; por ejemplo: `pobreza multidimensional`, `cobertura neta`, `homicidios`.",
  "`geih` (Gran Encuesta Integrada de Hogares, monthly), `emicron` (Encuesta de Micronegocios, yearly), `enut` (Encuesta Nacional de Uso del Tiempo, one edition every three years, asked by its first year: `2024` is 2024-2025), `entic` (Encuesta de Tecnologías de la Información y las Comunicaciones en Hogares, yearly), `pobreza` (Medición de Pobreza Monetaria y Desigualdad, yearly, built from the GEIH) or `ecv` (Encuesta Nacional de Calidad de Vida, yearly).":
    "`geih` (Gran Encuesta Integrada de Hogares, mensual), `emicron` (Encuesta de Micronegocios, anual), `enut` (Encuesta Nacional de Uso del Tiempo, una edición cada tres años, identificada por su primer año: `2024` corresponde a 2024-2025), `entic` (Encuesta de Tecnologías de la Información y las Comunicaciones en Hogares, anual), `pobreza` (Medición de Pobreza Monetaria y Desigualdad, anual, elaborada a partir de la GEIH) o `ecv` (Encuesta Nacional de Calidad de Vida, anual).",
  "Optional kind of proceeding by the prefix of the case reference: `TC-01` (acción directa de inconstitucionalidad), `TC-02` (control preventivo), `TC-03` (conflicto de competencia), `TC-04` (revisión jurisdiccional), `TC-05` (revisión de amparo), `TC-06` (amparo directo), `TC-07` (suspensión), `TC-08` (recurso de casación), `TC-09` (solicitud de ejecución), `TC-10` (corrección de error material), `TC-11` (revisión de sentencias del TC), `TC-12` (liquidación de astreinte), `TC-13` (medidas cautelares), `TC-14` (revisión de hábeas corpus).":
    "Tipo de procedimiento opcional según el prefijo de la referencia del caso: `TC-01` (acción directa de inconstitucionalidad), `TC-02` (control previo), `TC-03` (conflicto de competencia), `TC-04` (revisión jurisdiccional), `TC-05` (revisión de amparo), `TC-06` (amparo directo), `TC-07` (suspensión), `TC-08` (recurso de casación), `TC-09` (solicitud de ejecución), `TC-10` (corrección de error material), `TC-11` (revisión de sentencias del TC), `TC-12` (liquidación de astreinte), `TC-13` (medidas cautelares), `TC-14` (revisión de hábeas corpus).",
  "Optional organizer: `biblored` (the public library network), `idartes` (Instituto Distrital de las Artes), `scrd` (Secretaría de Cultura, Recreación y Deporte) or `fuga` (Fundación Gilberto Alzate Avendaño).":
    "Organizador opcional: `biblored` (red de bibliotecas públicas), `idartes` (Instituto Distrital de las Artes), `scrd` (Secretaría de Cultura, Recreación y Deporte) o `fuga` (Fundación Gilberto Alzate Avendaño).",
  "Optional series: `legal_opinions` (Boletín de Conceptos Jurídicos), `accounting` (Boletín de Conceptos Contables), `jurisprudence` (Boletín de Jurisprudencia and Libros de Jurisprudencia Societaria of the mercantile delegatura), or `any`.":
    "Serie opcional: `legal_opinions` (Boletín de Conceptos Jurídicos), `accounting` (Boletín de Conceptos Contables), `jurisprudence` (Boletín de Jurisprudencia y Libros de Jurisprudencia Societaria de la delegatura mercantil), o `any`.",
  "SECOP OpportunityDetail noticeUID, e.g. \"CO1.NTC.9458505\".":
    "Identificador `noticeUID` de OpportunityDetail del SECOP, p. ej. \"CO1.NTC.9458505\".",
};

// Opciones de listas desplegables más frecuentes.
const OPCIONES = {
  any: "Cualquiera",
  all: "Todos",
  yes: "Sí",
  no: "No",
  active: "Activo",
  inactive: "Inactivo",
  both: "Ambos",
  other: "Otro",
  unknown: "Desconocido",
  natural: "Persona natural",
  juridical: "Persona jurídica",
  urban: "Urbano",
  rural: "Rural",
  male: "Masculino",
  female: "Femenino",
  recent: "Más recientes",
  oldest: "Más antiguos",
  value_desc: "Mayor valor",
  value_asc: "Menor valor",
  preferred: "Preferido",
  individual: "Individual",
  consolidated: "Consolidado",
  combined: "Combinado",
  opened: "Abierto",
  closed: "Cerrado",
  min: "Mínimo",
  standard: "Estándar",
  max: "Máximo",
  true: "Sí",
  false: "No",
  en: "Inglés",
  fr: "Francés",
  de: "Alemán",
  it: "Italiano",
  un: "Naciones Unidas",
  uk: "Reino Unido",
  entity: "Entidad",
  company: "Empresa",
  person: "Persona",
  vehicle: "Vehículo",
  ship: "Buque",
  vessel: "Embarcación",
  aircraft: "Aeronave",
  station: "Estación",
  stop: "Parada",
  real_estate: "Bienes raíces",
  non_land_property: "Bienes muebles",
  legal_entities: "Personas jurídicas",
  natural_persons: "Personas naturales",
  vehicles: "Vehículos",
  mining: "Minería",
  vessels: "Embarcaciones",
  aircraft_: "Aeronaves",
  movable_contracts: "Contratos mobiliarios",
  trademarks: "Marcas",
  patents: "Patentes",
  designs: "Diseños",
  sdn: "Lista SDN",
  non_sdn: "Fuera de la lista SDN",
  in_force: "Vigente",
  abrogated: "Derogada",
  reserved: "Reservada",
  transferred: "Transferida",
  section: "Sección",
  appendix: "Apéndice",
  in_force_status: "Estado de vigencia",
};

const VALORES = {
  amount_desc: "Mayor monto",
  amount_asc: "Menor monto",
  count: "Cantidad",
  copy: "Copia",
  fine: "Multa",
  match: "Coincidencia",
  full: "Completo",
  civil: "Civil",
  federal: "Federal",
  domestic: "Nacional",
  foreign: "Extranjero",
  female: "Femenino",
  male: "Masculino",
  day: "Día",
  daily: "Diario",
  daily_digest: "Resumen diario",
  export_and_maquila: "Exportación y maquila",
  historical_ruling: "Fallo histórico",
  in_collection: "En cobro",
  "certified - expired": "Certificado vencido",
  "certified - withdrawn": "Certificado retirado",
  "final rule no material change": "Norma final sin cambios materiales",
  "domestic_profit": "Entidad lucrativa nacional",
  "foreign_profit": "Entidad lucrativa extranjera",
  "domestic_nonprofit": "Entidad sin ánimo de lucro nacional",
  "foreign_nonprofit": "Entidad sin ánimo de lucro extranjera",
  "domestic_limited_partnership": "Sociedad limitada nacional",
  "foreign_limited_partnership": "Sociedad limitada extranjera",
  "domestic_llc": "LLC nacional",
  "foreign_llc": "LLC extranjera",
  "non_land_property": "Bienes muebles",
  "export_and_maquila_": "Exportación y maquila",
  "import_and_export": "Importación y exportación",
  "income_per_capita": "Ingreso per cápita",
  "extreme_poverty_persons": "Personas en pobreza extrema",
  "monetary_poverty_persons": "Personas en pobreza monetaria",
  "in_force": "Vigente",
  "not_in_force": "No vigente",
  "authorized_not_operating": "Autorizado, no operativo",
  "authorized_to_install": "Autorizado para instalar",
  "operating": "Operativo",
  "authorized": "Autorizado",
  "extended": "Prorrogado",
  "suspended": "Suspendido",
  "expired": "Vencido",
  "renewed_expired": "Renovado vencido",
  "extension_expired": "Prorrogado vencido",
  "void": "Anulado",
  "withdrawn": "Retirado",
  "reprimand": "Amonestación",
  "cancellation": "Cancelación",
  "suspension": "Suspensión",
  "alive": "Vivo",
  "deceased": "Fallecido",
  "killed": "Fallecido",
  "injured": "Lesionado",
  "public_server": "Servidor público",
  "public_servant": "Servidor público",
  "contractor": "Contratista",
  "national": "Nacional",
  "territorial": "Territorial",
  "yes": "Sí",
  "no": "No",
  "any": "Cualquiera",
  "all": "Todos",
  "other": "Otro",
  "unknown": "Desconocido",
  "active": "Activo",
  "inactive": "Inactivo",
  "open": "Abierto",
  "closed": "Cerrado",
  "male_": "Masculino",
  "urban": "Urbano",
  "rural": "Rural",
  "local": "Local",
  "state": "Estatal",
  "municipal": "Municipal",
  "dj": "DJ",
  "ln": "LN",
  "r": "R",
  "d": "D",
  "api": "API",
  "pdf": "PDF",
  "json": "JSON",
  "html": "HTML",
  "xml": "XML",
  "csv": "CSV",
  "url": "URL",
  "uri": "URI",
  "id": "ID",
  "ip": "IP",
  "uv": "UV",
  "co2": "CO₂",
  "pm10": "PM10",
  "pm25": "PM2.5",
};

// Etiquetas de claves con contexto jurídico concreto que la traducción automática
// resolvió con una acepción equivocada (p. ej. "bill" como factura en vez de proyecto de ley).
const CLAVES = {
  amount_cop: "Monto de la multa (COP)",
  average_value_cop: "Valor promedio (COP)",
  current_through: "Actualizado hasta",
  deciding_chamber: "Sala que decide",
  hearing_chamber: "Sala que conoce del caso",
  letter_number: "Número de oficio",
  max_price_cop_per_ha: "Precio máximo por hectárea (COP)",
  max_value_cop: "Valor máximo (COP)",
  median_value_cop: "Valor mediano (COP)",
  min_price_cop_per_ha: "Precio mínimo por hectárea (COP)",
  min_value_cop: "Valor mínimo (COP)",
  total_value_cop: "Valor total (COP)",
  value_usd: "Valor (USD)",
  award_amount: "Monto de la adjudicación",
  award_count: "Número de adjudicaciones",
  award_id: "ID de la adjudicación",
  award_number: "Número de adjudicación",
  similar_award_ids: "IDs de adjudicaciones similares",
  bill_id: "ID del proyecto de ley",
  bill_ids: "IDs de proyectos de ley",
  bill_origin: "Origen del proyecto de ley",
  bill_url: "URL del proyecto de ley",
  bill_year: "Año del proyecto de ley",
  originating_bill_url: "URL del proyecto de ley de origen",
  related_bill_count: "Número de proyectos de ley relacionados",
  chamber_key: "Sección normalizada",
  current_flags: "Indicadores actuales",
  degree_title: "Título otorgado",
  documents_capped: "Documentos limitados",
  flag: "Indicador",
  holder_type: "Tipo de titular",
  kind_keys: "Tipos normalizados",
  match: "Coincidencia",
  match_mode: "Modo de coincidencia",
  matches_total: "Total de coincidencias",
  next_run_at: "Próxima ejecución",
  party_name: "Nombre de la parte",
  position_grade: "Grado del cargo",
  previous_flags: "Indicadores anteriores",
  rooms: "Habitaciones",
  state_bar_number: "Número de matrícula estatal de abogado",
  status_flags: "Indicadores de estado",
  suit_type: "Tipo de demanda",
  ticket_id: "ID de la papeleta",
  ticket_number: "Número de papeleta",
};

const TIPOS_DOCUMENTO = new Set(["CC", "NIT", "CE", "TI", "PA", "RC", "PEP", "PPT"]);

const EN_LEXICO = new Set(
  `the a an and or of to in on for with by from as at is are be been being this that these those it its if when not no yes all any each per via into over under between up out about after before than then so can could will would may might must should has have had having do does did done use used using user users return returns returned returning search searches searched searching find finds finding list lists listed get gets fetch fetches retrieve retrieves read reads lookup lookups check checks verify verifies query queries filter filters filtered optional required require requires default defaults value values number numbers string strings boolean array object results result result_count page pages per_page page_size page_token next_page next_cursor records record data name names type types status statuses code codes date dates year years month months day days address addresses email emails phone phones identifier identifiers id ids document documents company companies entity entities person persons people court courts case cases law laws legal registry registries register registers registered registration source sources field fields format formats range ranges maximum minimum limit limits offset order sort true false null unknown other others active inactive open closed pending completed failed canceled cancelled expired male female natural juridical urban rural both single multiple full short first second last new old recent oldest highest lowest include includes included including whether only more most less least exactly such like same different based given provided contains contain containing matching matches match searching looking look also where which who what how why there their them they you your our we us my me he she his her one two three four five six seven eight nine ten hundred thousand million billion free text plain written report reports summary details detail description descriptions title names label labels note notes message messages error errors success successful valid invalid input output request requests response responses endpoint endpoints service services available available_from since until before after within across through without inside outside above below left right top bottom start end begin finish create creates created creating update updates updated delete deletes remove removes add adds added list_by group_by sort_by order_by country countries state states city cities region regions district districts county counties province provinces municipality municipalities department departments language languages currency currencies amount amounts price prices total totals count counts average sum weight score rank position index length size width height latitude longitude coordinates geometry location locations time times timestamp timestamps published issued filed started ended last current previous next original external internal public private official primary secondary main alternate alternate_name short_name full_name legal_name trade_name first_name last_name middle_name document_number registration_number phone_number email_address postal_code zip_code street city_name country_code state_code status_code type_code category categories kind kinds class classes group groups level levels parent children child source_url website url uri link links path file files version versions hash checksum signature signed signer issuer authority agency agencies organization organisations organization_name alive deceased operating authorized unauthorized extended suspended renewed withdrawn void reprimand fine cancellation copy upstream stale green yellow orange red killed injured pedestrian cyclist motorcyclist car freight transport river sewer normal elevated caution minor major flood temperature humidity rainfall wind speed hour reading paid unpaid dissolved liquidated terminated revoked approved rejected draft historical domestic foreign corporation limited liability partnership nonprofit sole proprietor proprietorship trust association cooperative government federal local resolved dismissed acquitted convicted appealed affirmed reversed remanded settled interim provisional permanent temporary mandatory voluntary civil criminal labor administrative constitutional family commercial customs immigration bankruptcy insolvency single married divorced widowed valid invalid verified unverified available unavailable enabled disabled visible hidden required optional primary secondary tertiary low medium high critical severe mild moderate positive negative neutral accepted declined accept decline increase decrease increased decreased fixed variable annual monthly weekly daily quarterly yearly
`
    .split(/\s+/)
    .filter(Boolean)
);

const ES_LEXICO = new Set(
  `el la los las un una unos unas de del al a en y e o u que por para con sin se su sus lo le les es son fue ser está están este esta estos estas ese esa como más según entre desde hasta sobre también no sí número números fecha fechas opcional obligatorio obligatoria resultados resultado página páginas valor valores tipo tipos estado estados nombre nombres documento documentos empresa empresas persona personas consulta consultas búsqueda búsquedas retorna devuelve busca lista campo campos fuente fuentes registrados registradas registro registros tribunal tribunales juzgado juzgados proceso procesos caso casos corte cortes año años mes meses día días dirección correo teléfono código códigos predeterminado máximo mínimo límite límites filtro filtros permite usar usando solicitud solicitudes respuesta respuestas carácter caracteres rango datos información información devuelto devuelta obtiene obtener indica indicar cuando donde todos todas cada entre contiene`
    .split(/\s+/)
    .filter(Boolean)
);

const ACROMS = new Set(
  `NIT CC CE TI PA RC PEP PPT DNI RUC RUT CUIT RFC CURP CPF CNPJ VAT EIN SSN ITIN USCIS SEC FINRA OFAC LEI BIC ISIN CUSIP SIC NAICS USD EUR COP MXN PEN CLP BRL GBP JPY PDF URL URI API HTTP HTTPS JSON XML HTML CSV XSD UCC SDN UN UK US USA EU USAID OAS WHO OMS DANE DIAN IGAC RUES SIRNA RNMC RUNT SIMIT ADRES SISPRO SISBEN SISBEN IV CIIU CNAE NACE SOCIAS SAS EIRL SA SAE LTD INC LLC LLP LP PLC AG GmbH BV NV AB AS OY APS SARL SASU SCI GMBH CORP CO PLLC PC LC TRUST BANK NA FSB FCA ESMA MAS FINTRAC AUSTRAC`
    .split(/\s+/)
    .filter(Boolean)
);

const sg = (p) => path.join(raiz, p);

function leerJson(ruta, defecto) {
  try {
    return JSON.parse(fs.readFileSync(ruta, "utf8"));
  } catch {
    return defecto;
  }
}

function escaparRegex(texto) {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function humanizar(clave) {
  return String(clave)
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

let PALABRAS_EN = null;
let PALABRAS_ES = null;

async function cargarDiccionarios() {
  const dir = path.join(os.tmpdir(), "iabogados-croma");
  fs.mkdirSync(dir, { recursive: true });
  const rutaEn = path.join(dir, "en-words.json");
  const rutaEs = path.join(dir, "es-words.txt");
  try {
    if (!fs.existsSync(rutaEn) || fs.statSync(rutaEn).size < 1_000_000) {
      console.log("Descargando diccionario de palabras en inglés…");
      const res = await fetch(URL_PALABRAS_EN);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      fs.writeFileSync(rutaEn, await res.text(), "utf8");
    }
    if (!fs.existsSync(rutaEs) || fs.statSync(rutaEs).size < 1_000_000) {
      console.log("Descargando diccionario de palabras en español…");
      const res = await fetch(URL_PALABRAS_ES);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      fs.writeFileSync(rutaEs, await res.text(), "utf8");
    }
    const en = new Set(Object.keys(JSON.parse(fs.readFileSync(rutaEn, "utf8"))));
    const es = new Set();
    for (const linea of fs.readFileSync(rutaEs, "utf8").split(/\r?\n/)) {
      const palabra = linea.trim().toLowerCase();
      if (palabra && /^[a-záéíóúüñ]+$/.test(palabra)) es.add(palabra);
    }
    PALABRAS_EN = en;
    PALABRAS_ES = es;
  } catch (error) {
    console.warn("Sin diccionarios de palabras; se usa el léxico interno:", error?.message || error);
  }
}

function sinTildes(texto) {
  return String(texto).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function analizarIdioma(texto) {
  const limpio = String(texto ?? "");
  if (!limpio.trim()) return { en: 0, es: 0, acentos: 0 };
  const palabras = limpio.toLowerCase().match(/[a-záéíóúüñç]+/gi) ?? [];
  let en = 0;
  let es = 0;
  let acentos = 0;
  for (const original of palabras) {
    const base = sinTildes(original);
    const conAcento = /[áéíóúüñ]/.test(original);
    if (conAcento) acentos++;
    if (base.length <= 2 && !EN_LEXICO.has(base) && !ES_LEXICO.has(base)) continue;
    const enLexico = EN_LEXICO.has(base);
    const esLexico = ES_LEXICO.has(base);
    const enDic = PALABRAS_EN?.has(base) ?? false;
    const esDic = (PALABRAS_ES?.has(original) || PALABRAS_ES?.has(base)) ?? false;
    const esPorAcento = conAcento && !enDic;
    const inEn = enLexico || enDic;
    const inEs = esLexico || esDic || esPorAcento;
    if (inEn && !inEs) en++;
    else if (inEs && !inEn) es++;
  }
  return { en, es, acentos };
}

function detectarIngles(texto) {
  const { en, es, acentos } = analizarIdioma(texto);
  if (en === 0) return false;
  if (en > es) return true;
  if (en === es && acentos > 0) return true;
  return false;
}

function esSoloCodigo(texto) {
  const t = String(texto).trim();
  if (!t) return true;
  if (/^[\d\s.,\-/:()+%]+$/.test(t)) return true;
  if (t.length <= 2) return true;
  if (/[\/@]/.test(t) && !/\s/.test(t)) return true;
  if (/^[a-z0-9]+(-[a-z0-9]+)+$/i.test(t) && /\d/.test(t)) return true;
  if (/^[A-Z0-9_.-]+$/.test(t) && !/\s/.test(t) && (t.length <= 4 || ACROMS.has(t))) return true;
  if (ACROMS.has(t.toUpperCase())) return true;
  if (/^[a-z0-9]+([._-][a-z0-9]+)*$/.test(t) && /\d/.test(t)) return true;
  return false;
}

// ---------- Protección de tokens técnicos ----------
function proteger(texto) {
  const tokens = [];
  const guardar = (token) => {
    const i = tokens.length;
    tokens.push(token);
    return `⟦T${i}⟧`;
  };
  let out = String(texto).replace(/`[^`]+`|https?:\/\/\S+|\{[^{}]+\}|\b(?:true|false|null|undefined)\b/g, (m) =>
    guardar(m)
  );
  out = out.replace(/(^|[\s(])(\/[a-z0-9][a-z0-9/_-]*(?:\/v\d+)?)/gi, (m, pre, ruta) => `${pre}${guardar(ruta)}`);
  return { out, tokens };
}

function restaurar(texto, tokens) {
  let out = texto;
  tokens.forEach((token, i) => {
    out = out.split(`⟦T${i}⟧`).join(token);
  });
  return out;
}

// ---------- Traductor con caché y lotes ----------
const cache = new Map();
let peticiones = 0;
let errores = 0;

async function traducirLote(textos) {
  const cuerpo = new URLSearchParams();
  cuerpo.append("client", "gtx");
  cuerpo.append("sl", "en");
  cuerpo.append("tl", "es");
  cuerpo.append("dt", "t");
  const contenido = textos.map((t, i) => `[[[${i}]]]\n${t}`).join(MARCA_SEP);
  cuerpo.append("q", contenido);
  const res = await fetch(URL_TRADUCTOR, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
    body: cuerpo,
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  const partes = (json?.[0] ?? []).map((x) => x?.[0] ?? "").join("");
  const segmentos = partes.split(new RegExp(`\\n?${escaparRegex(MARCA_SEP.trim())}\\n?`));
  if (segmentos.length !== textos.length) {
    throw new Error(`segmentos ${segmentos.length}/${textos.length}`);
  }
  return segmentos.map((seg, i) => seg.replace(new RegExp(`^\\[\\[\\[${i}\\]\\]\\]\\n?`), "").trim());
}

async function traducirUno(texto) {
  const cuerpo = new URLSearchParams();
  cuerpo.append("client", "gtx");
  cuerpo.append("sl", "en");
  cuerpo.append("tl", "es");
  cuerpo.append("dt", "t");
  cuerpo.append("q", texto);
  const res = await fetch(URL_TRADUCTOR, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
    body: cuerpo,
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  return (json?.[0] ?? []).map((x) => x?.[0] ?? "").join("").trim();
}

async function traducirTexto(original) {
  if (cache.has(original)) return cache.get(original);
  const { out, tokens } = proteger(original);
  if (!out.trim()) {
    cache.set(original, original);
    return original;
  }
  for (let intento = 0; intento < 4; intento++) {
    try {
      peticiones++;
      let traducido;
      try {
        const [t] = await traducirLote([out]);
        traducido = t;
      } catch {
        traducido = await traducirUno(out);
      }
      if (!traducido) throw new Error("respuesta vacía");
      const final = restaurar(traducido, tokens);
      cache.set(original, final);
      return final;
    } catch (error) {
      if (intento === 3) {
        errores++;
        console.warn("  No se pudo traducir:", String(original).slice(0, 90), "-", error?.message || error);
        return original;
      }
      await new Promise((r) => setTimeout(r, 800 * (intento + 1)));
    }
  }
  return original;
}

async function traducirVarios(origenes) {
  const unicos = [...new Set(origenes.filter((t) => typeof t === "string" && t.trim()))];
  const pendientes = unicos.filter((t) => !cache.has(t));
  const lotes = [];
  let actual = [];
  let largo = 0;
  for (const texto of pendientes) {
    const { out } = proteger(texto);
    const tam = out.length + 20;
    if (actual.length >= 40 || (actual.length > 0 && largo + tam > 3800)) {
      lotes.push(actual);
      actual = [];
      largo = 0;
    }
    actual.push({ texto, out });
    largo += tam;
  }
  if (actual.length > 0) lotes.push(actual);

  let procesados = 0;
  const concurrencia = 3;
  async function trabajador() {
    while (lotes.length > 0) {
      const lote = lotes.shift();
      if (!lote) return;
      for (let intento = 0; intento < 4; intento++) {
        try {
          peticiones++;
          const salidas = await traducirLote(lote.map((x) => x.out));
          lote.forEach((item, i) => {
            const tokens = proteger(item.texto).tokens;
            cache.set(item.texto, restaurar(salidas[i] ?? item.out, tokens));
          });
          procesados += lote.length;
          if (procesados % 300 < lote.length) {
            console.log(`  traducidos ${procesados}/${pendientes.length}…`);
          }
          break;
        } catch (error) {
          if (intento === 3) {
            // Fallar el lote completo: se traduce uno a uno para no dejar huecos.
            for (const item of lote) {
              if (!cache.has(item.texto)) {
                cache.set(item.texto, await traducirTexto(item.texto));
              }
            }
          } else {
            await new Promise((r) => setTimeout(r, 700 * (intento + 1)));
          }
        }
      }
    }
  }
  await Promise.all(Array.from({ length: concurrencia }, () => trabajador()));
}

function capitalizar(texto) {
  const t = String(texto ?? "").trim();
  if (!t) return t;
  return t.charAt(0).toUpperCase() + t.slice(1);
}

// Limpieza final de los textos visibles: quita la marca Croma de la interfaz,
// normaliza abreviaturas y corrige giros de la traducción automática.
function limpiarTexto(texto, opciones = {}) {
  let t = String(texto ?? "");
  if (opciones.laudos) {
    t = t.replace(/\b([Pp])remios?\b/g, (m, p) => (p === "P" ? "L" : "l") + (m.endsWith("s") ? "audos" : "audo"));
  }
  return t
    .replace(/en Croma Viewer/g, "en el visor de IAbogados")
    .replace(/de Croma Viewer/g, "del visor de IAbogados")
    .replace(/copia del propio Croma/g, "copia de IAbogados")
    .replace(/CV Croma/g, "CV de IAbogados")
    .replace(/Croma Viewer/g, "visor de IAbogados")
    .replace(/Croma/g, "IAbogados")
    .replace(/\be\.g\.,?\s*/gi, "p. ej. ")
    .replace(/\bp\.\s*ej\.\s*/gi, "p. ej. ")
    .replace(/\bp\.\s*e\.\s*/gi, "p. ej. ")
    .replace(/para regalar al lector/g, "para entregar al lector")
    .replace(/regalar al lector/g, "entregar al lector")
    .replace(/taladre/g, "profundice")
    .replace(/cada fichaje/g, "cada registro")
    .replace(/Programe datos actualizados/g, "Datos actualizados")
    .replace(
      /Alrededor de 69 anchos de vía en todas las localidades\./g,
      "Alrededor de 69 tramos viales en todas las localidades."
    )
    .replace(/\bBilletes\b/g, "Proyectos de ley")
    .replace(/\bbilletes\b/g, "proyectos de ley")
    .replace(/\bBillete\b/g, "Proyecto de ley")
    .replace(/\bbillete\b/g, "proyecto de ley")
    .replace(/ventana de fecha/g, "rango de fechas")
    .replace(/\bPapel de la empresa\b/g, "Rol de la empresa")
    .replace(/\bpapel de la empresa\b/g, "rol de la empresa")
    .replace(/\bTipo de partido\b/g, "Tipo de parte")
    .replace(/\btipo de partido\b/g, "tipo de parte")
    .replace(/Búsqueda Premios COMPRASAL/g, "Búsqueda de adjudicaciones COMPRASAL")
    .replace(/Búsqueda de premios SECOP/g, "Búsqueda de adjudicaciones SECOP")
    .replace(/El premio es /g, "La adjudicación es ")
    .replace(/del premio/g, "de la adjudicación")
    .replace(/un premio/g, "una adjudicación")
    .replace(/\bPremios\b/g, "Adjudicaciones")
    .replace(/\bPremio\b/g, "Adjudicación")
    .replace(/\bpremios\b/g, "adjudicaciones")
    .replace(/\bpremio\b/g, "adjudicación")
    .replace(/para partidos y acciones/g, "para coincidencias y acciones")
    .replace(/da al partido\b/g, "da a la parte")
    .replace(/ponente, partido o norma/g, "ponente, parte o norma")
    .replace(/por nombre del partido\b/g, "por nombre de la parte")
    .replace(/el partido, sus identificadores/g, "la parte, sus identificadores")
    .replace(/el partido, el lugar y área/g, "la parte, el lugar y área")
    .replace(/cualquier partido o representante/g, "cualquier parte o representante")
    .replace(/coincide con el partido\b/g, "coincide con la parte")
    .replace(/hasta 30 partidos\b/g, "hasta 30 coincidencias")
    .replace(/los partidos y las fechas/g, "las partes y las fechas")
    .replace(/un partido fija la puntuación/g, "una coincidencia fija la puntuación")
    .replace(/encuentra el partido cualquiera/g, "encuentra a la parte cualquiera")
    .replace(/Partido patrocinador principal opcional/g, "Partido del patrocinador principal (opcional)")
    .replace(/mejor partido primero/g, "mejor coincidencia primero")
    .replace(/Cédula ecuatoriana del partido/g, "Cédula ecuatoriana de la parte")
    .replace(
      /La lista de sanciones del Reino Unido del partido UniqueID/,
      "Identificador UniqueID de la parte en la lista de sanciones del Reino Unido"
    )
    .replace(/Del lado del partido:/g, "Lado de la parte:")
    .replace(/Los nombres de los partidos aparecen/g, "Los nombres de las partes aparecen")
    .replace(/números de identificación de partidos/g, "números de identificación de las partes")
    .replace(/ocurre en partidos con muchos miles de casos/g, "ocurre en búsquedas con muchos miles de casos")
    .replace(/Sin nombres de partidos/g, "Sin nombres de las partes")
    .replace(/los partidos que puedan ser iguales/g, "las coincidencias que puedan ser iguales")
    .replace(/Un partido es un punto de partida/g, "Una coincidencia es un punto de partida")
    .replace(/el partido, sus nombres/g, "la coincidencia, sus nombres")
    .replace(/cada partido lleva/g, "cada coincidencia lleva")
    .replace(/cada partido/g, "cada coincidencia")
    .replace(/de un partido/g, "de una coincidencia")
    .replace(/del partido como/g, "de la coincidencia como")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function normalizarNombre(texto) {
  const t = capitalizar(texto);
  return t
    .replace(/\b(De|Del|La|Las|Los|El|En|Por|Para|Con|Y|E|O|U|A|Al|Un|Una|Que|Su|Sus|Se)\b/g, (m, _g, offset) =>
      offset === 0 ? m : m.toLowerCase()
    )
    .replace(/\s+/g, " ");
}

async function main() {
  await cargarDiccionarios();
  const catalogo = leerJson(rutaCatalogo, null);
  if (!catalogo?.endpoints) throw new Error("Falta src/lib/croma/catalogo.json (ejecuta npm run croma:catalogo)");
  const catalogoEsPrevio = leerJson(rutaCatalogoEs, {});
  const etiquetasEsPrevio = leerJson(rutaEtiquetasEs, {});

  // Caché: lo ya guardado no se vuelve a pedir.
  if (catalogoEsPrevio.fuentes) {
    for (const [k, v] of Object.entries(catalogoEsPrevio.fuentes)) cache.set(k, v);
  }
  if (catalogoEsPrevio.campos) {
    for (const [k, v] of Object.entries(catalogoEsPrevio.campos)) cache.set(k, v);
  }
  if (etiquetasEsPrevio.opciones) {
    for (const [k, v] of Object.entries(etiquetasEsPrevio.opciones)) {
      cache.set(k, v);
      cache.set(humanizar(k), v);
    }
  }
  if (etiquetasEsPrevio.claves) {
    for (const [k, v] of Object.entries(etiquetasEsPrevio.claves)) {
      cache.set(humanizar(k), v);
    }
  }
  if (etiquetasEsPrevio.valores) {
    for (const [k, v] of Object.entries(etiquetasEsPrevio.valores)) {
      cache.set(k, v);
      cache.set(humanizar(k).toLowerCase(), v);
    }
  }
  for (const v of Object.values(OPCIONES)) cache.set(v, v);
  for (const v of Object.values(PAISES)) cache.set(v, v);
  for (const v of Object.values(CAMPOS)) cache.set(v, v);
  // Traducciones adicionales revisadas (p. ej. generadas sin conexión con un modelo local).
  const rutaCacheLocal = process.env.LOCAL_CACHE;
  if (rutaCacheLocal) {
    const extra = leerJson(path.resolve(rutaCacheLocal), {});
    for (const [k, v] of Object.entries(extra)) {
      cache.set(k, v);
      cache.set(humanizar(k), v);
    }
  }

  // Títulos en español de las consultas destacadas.
  const nombresDestacados = {};
  try {
    const fuente = fs.readFileSync(rutaDestacadas, "utf8");
    const re = /endpointId:\s*"([^"]+)"[\s\S]*?titulo:\s*"([^"]+)"/g;
    let m;
    while ((m = re.exec(fuente))) nombresDestacados[m[1]] = m[2];
  } catch {
    // sin destacadas
  }
  const NOMBRES = {
    ...nombresDestacados,
    "rama-judicial-cases-by-radicado": "Procesos por radicado",
    "consejo-estado-providencia": "Providencia del Consejo de Estado",
    "planalto-law": "Ley federal de Brasil (Planalto)",
    "ny-statutes-sections-search": "Búsqueda de leyes consolidadas de Nueva York",
    research: "Investigación abierta",
    // Títulos que la traducción automática dejó en inglés o con giros poco naturales.
    "ancp-cce-concepto": "Concepto de la ANCP-CCE",
    "ansv-camera-documents": "Normativa y formularios de cámaras de tráfico ANSV",
    "asamblea-sv-decree": "Decreto de la Asamblea Legislativa de El Salvador",
    "banrep-series": "Series del Banco de la República",
    "banxico-circular": "Circular de Banxico",
    "bogota-agenda-events-search": "Búsqueda de eventos de la agenda de Bogotá",
    "ccb-arbitration-awards-search": "Búsqueda de laudos arbitrales de la CCB",
    "cfr-annual-section": "Sección de una edición anual del CFR",
    "cfr-annual-sections-search": "Búsqueda de secciones de las ediciones anuales del CFR",
    "cjf-sentencias-ruling": "Documento y texto de una sentencia federal del CJF",
    "cjf-sentencias-sentencia": "Ficha de una sentencia federal del CJF",
    "cjf-sentencias-search": "Búsqueda de sentencias del CJF",
    "cnr-sv-company": "Presentaciones de una empresa de El Salvador por número de expediente",
    "cmf-opinion": "Dictamen de la CMF",
    "cmf-opinions-search": "Búsqueda de dictámenes de la CMF",
    "cndj-ruling": "Providencia disciplinaria de la CNDJ",
    "cndj-rulings-search": "Búsqueda de providencias disciplinarias de la CNDJ",
    "cnsf-provision": "Disposición de la CNSF",
    "cnsf-provisions-search": "Búsqueda de disposiciones de la CNSF",
    "colorado-ucc-lien": "Gravamen UCC de Colorado",
    "colorado-ucc-secured-parties-search": "Búsqueda de acreedores garantizados de la UCC de Colorado",
    "comprasal-sv-award": "Informe de adjudicación COMPRASAL de El Salvador",
    "comprasal-sv-awards-search": "Búsqueda de adjudicaciones COMPRASAL",
    "comprasal-sv-suppliers-search": "Búsqueda de proveedores de COMPRASAL El Salvador",
    "comprasal-sv-tenders-for-supplier": "Licitaciones de COMPRASAL para un proveedor (El Salvador)",
    "comprasal-sv-tenders-search": "Búsqueda de licitaciones abiertas de COMPRASAL El Salvador",
    "consejo-estado-ruling": "Providencia del Consejo de Estado",
    "consejo-estado-rulings-search": "Búsqueda de providencias del Consejo de Estado",
    "consejo-estado-search": "Búsqueda de providencias del Consejo de Estado por filtros",
    "contaduria-state-delinquent-debtors": "Deudores morosos del Estado (Contaduría General)",
    "contraloria-cl-dictamen": "Dictamen de la Contraloría de Chile",
    "contraloria-fiscal-records": "Antecedentes de responsabilidad fiscal (Contraloría)",
    "contraloria-cl-dictamenes-search": "Búsqueda de dictámenes de la Contraloría de Chile",
    "corte-constitucional-ruling": "Sentencia de la Corte Constitucional",
    "corte-constitucional-rulings-search": "Búsqueda de sentencias de la Corte Constitucional",
    "corte-nacional-ec-ruling": "Sentencia de la Corte Nacional de Justicia del Ecuador",
    "corte-nacional-ec-rulings-search": "Búsqueda de sentencias de la Corte Nacional de Justicia del Ecuador",
    "corte-suprema-ruling": "Sentencia de la Corte Suprema",
    "corte-suprema-rulings-search": "Búsqueda de sentencias de la Corte Suprema",
    "courts-jp-ruling": "Sentencia de los tribunales de Japón",
    "creg-act": "Acto regulatorio de la CREG",
    "creg-acts-search": "Búsqueda de actos regulatorios de la CREG",
    "csl-parties-search": "Búsqueda en la Lista Consolidada de Selección (CSL)",
    "csl-party": "Entrada en la Lista Consolidada de Selección (CSL)",
    "csj-sv-law": "Ley de la Corte Suprema de Justicia de El Salvador",
    "csj-sv-laws-search": "Búsqueda de leyes de la Corte Suprema de Justicia de El Salvador",
    "csj-sv-ruling": "Sentencia de la Corte Suprema de Justicia de El Salvador",
    "csj-sv-rulings-search": "Búsqueda de sentencias de la Corte Suprema de Justicia de El Salvador",
    "ct-sos-principals-search": "Búsqueda de directivos de empresas de Connecticut",
    "dane-labour-market": "Mercado laboral del DANE",
    "dane-microdata-ecv": "Microdatos ECV del DANE",
    "dane-microdata-emicron": "Microdatos EMICRON del DANE",
    "dane-microdata-entic": "Microdatos ENTIC Hogares del DANE",
    "dane-microdata-enut": "Microdatos ENUT del DANE",
    "dane-microdata-geih": "Microdatos GEIH del DANE",
    "dane-microdata-pobreza": "Microdatos de pobreza monetaria del DANE",
    "dane-microdata-variables": "Variables de microdatos del DANE",
    "dane-municipal-ipm": "IPM municipal del DANE",
    "delcode-chapters-search": "Búsqueda de capítulos del Código de Delaware",
    "dian-arancel-tariff": "Tarifas arancelarias de la DIAN por subpartida",
    "dian-doctrina-document": "Documento de doctrina de la DIAN",
    "dian-doctrina-document-text": "Texto completo de un documento de doctrina de la DIAN",
    "dian-doctrina-documents-search": "Búsqueda de doctrina de la DIAN",
    "dian-facturacion-access-requests": "Solicitudes de acceso a facturación electrónica DIAN",
    "dian-facturacion-issued-documents": "Documentos electrónicos emitidos por la DIAN",
    "dian-facturacion-monthly-reports": "Informe mensual de facturación electrónica DIAN",
    "dian-facturacion-received-documents": "Documentos electrónicos recibidos por la DIAN",
    "dian-trade-profile": "Perfil comercial de empresa (DIAN)",
    "dila-jorf-texts-search": "Búsqueda de textos de DILA JORF",
    "dila-legi-texts-search": "Búsqueda de textos de DILA LEGI",
    "diputados-federal-law": "Ley federal mexicana",
    "diputados-federal-laws": "Leyes federales mexicanas",
    "diputados-federal-regulations": "Reglamentos federales mexicanos",
    "dol-oflc-lca-case": "Caso LCA del DOL H-1B",
    "dol-oflc-lca-search": "Búsqueda de casos LCA del DOL H-1B",
    "dol-oflc-lca-worksites-search": "Búsqueda de lugares de trabajo de casos LCA H-1B del DOL",
    "dol-oflc-perm-case": "Caso PERM del DOL",
    "dol-oflc-perm-search": "Búsqueda de casos PERM del DOL",
    "dt-cl-pronouncement": "Dictamen de la Dirección del Trabajo de Chile",
    "federal-local-rules-rule": "Regla local de tribunal federal",
    "federal-register-rule": "Norma de una agencia del Registro Federal",
    "federal-register-rules-search": "Búsqueda de normas de agencias del Registro Federal",
    "fiscalia-case": "Caso penal de la Fiscalía por número de noticia criminal",
    "fiscalia-nuevoleon-bulletins": "Boletines de la Fiscalía de Nuevo León",
    "fiscalia-puebla-bulletins": "Boletines de la Fiscalía de Puebla",
    "fiscalia-zacatecas-bulletins": "Boletines de la Fiscalía de Zacatecas",
    "funcion-judicial-ec-case": "Caso de la Función Judicial de Ecuador",
    "funcion-judicial-ec-cases-search": "Búsqueda de casos de la Función Judicial de Ecuador",
    "funcion-publica-norm": "Norma de la Función Pública",
    "funcion-publica-norms-search": "Búsqueda de normas de la Función Pública",
    "funcion-publica-pep-declarations-search": "Búsqueda de declaraciones de personas expuestas políticamente (PEP)",
    "funcion-publica-pep-person": "Consulta de persona expuesta políticamente (PEP)",
    "funcion-publica-pep-positions-search": "Búsqueda de cargos de personas expuestas políticamente (PEP)",
    "garantias-mobiliarias-pledges-by-plate": "Garantías mobiliarias por placa",
    "gesetze-laws-search": "Búsqueda de leyes federales alemanas (Gesetze im Internet)",
    "gov-pages-page": "Página de trámites de una entidad (Colombia)",
    "iapd-adviser": "Asesor registrado (Formulario ADV de la SEC)",
    "iapd-advisers-search": "Búsqueda de asesores registrados (Formulario ADV de la SEC)",
    "iapd-private-fund": "Fondo privado (Formulario ADV de la SEC)",
    "iapd-private-funds-search": "Búsqueda de fondos privados (Formulario ADV de la SEC)",
    "icfes-saber11-schools-search": "Resultados ICFES Saber 11 por establecimiento educativo",
    "icfes-saber11-strata-search": "Resultados ICFES Saber 11 por estrato",
    "ideam-stations-search": "Búsqueda de estaciones del IDEAM",
    "idiger-sab-rainfall": "Precipitaciones de Bogotá (IDIGER SAB)",
    "idiger-sab-river-levels": "Niveles del río Bogotá (IDIGER SAB)",
    "igac-address-plates-by-property": "Placas de dirección del IGAC por predio",
    "igac-buildings-by-property": "Edificios del IGAC por predio",
    "igac-parcels-search": "Búsqueda de predios del IGAC",
    "igac-properties-search": "Búsqueda de predios del IGAC",
    "igac-property": "Predio del IGAC por número catastral",
    "igac-property-by-point": "Predio del IGAC por punto",
    "imprenta-diarios-search": "Ediciones del Diario Oficial",
    "imprenta-gaceta-documents-search": "Búsqueda de documentos de la Gaceta del Congreso",
    "imprenta-gacetas-search": "Ediciones de la Gaceta del Congreso",
    "invima-medicine": "Medicamentos INVIMA",
    "invima-medicines-search": "Búsqueda de medicamentos del INVIMA",
    "invima-registrations-search": "Búsqueda de registros del INVIMA",
    "isap-act": "Acto del Diario de Leyes de Polonia (ISAP)",
    "isap-acts-search": "Búsqueda de actos del Diario de Leyes de Polonia (ISAP)",
    "justice-laws-instrument": "Instrumento legal de Justice Laws (Canadá)",
    "justice-laws-instruments-search": "Búsqueda de instrumentos legales de Justice Laws (Canadá)",
    "legislative-history-committee-report": "Informe o impreso de un comité del Congreso de EE. UU.",
    "legislative-history-committee-reports-search": "Búsqueda de informes e impresos de comités del Congreso de EE. UU.",
    "legislative-history-congressional-record": "Artículo del Congressional Record (Diario del Congreso de EE. UU.)",
    "legislative-history-congressional-record-search": "Búsqueda en el Congressional Record (Diario del Congreso de EE. UU.)",
    "legislative-history-early-debate": "Volumen de debates antiguos del Congreso de EE. UU. (Annals of Congress)",
    "legislative-history-early-debates-search": "Búsqueda de debates antiguos del Congreso de EE. UU.",
    "leychile-articles-search": "Búsqueda de artículos de Ley Chile",
    "leychile-norms-search": "Búsqueda de normas de Ley Chile",
    "metro-bogota-network-relocation-search": "Búsqueda de reubicación de redes del Metro de Bogotá",
    "mintrabajo-gt-child-labour-risk": "Riesgo de trabajo infantil (Mintrabajo Guatemala)",
    "mintrabajo-gt-minimum-wage": "Salario mínimo (Mintrabajo Guatemala)",
    "minenergia-regulations-search": "Búsqueda de reglamentos técnicos de MinEnergía",
    "mitur-sv-places-search": "Búsqueda de lugares turísticos de El Salvador",
    "mte-employer": "Empleador en el Registro de Trabajo Esclavo del MTE",
    "normattiva-acts-search": "Búsqueda de actos normativos de Normattiva (Italia)",
    "nta-companies-search": "Búsqueda de empresas de la Agencia Tributaria Nacional de Japón",
    "nta-company": "Empresa de la Agencia Tributaria Nacional de Japón",
    "ohio-revised-code-chapter": "Capítulo del Código Revisado de Ohio",
    "ohio-revised-code-chapters-search": "Búsqueda de capítulos del Código Revisado de Ohio",
    "pa-cons-stat-chapter": "Capítulo de los estatutos consolidados de Pensilvania",
    "pa-cons-stat-chapters-search": "Búsqueda de capítulos de los estatutos consolidados de Pensilvania",
    "pgfn-debts-search": "Búsqueda de deudas de la PGFN",
    "pjud-appeals-court-ruling": "Sentencia de las Cortes de Apelaciones de Chile",
    "pjud-appeals-court-rulings-search": "Búsqueda de sentencias de las Cortes de Apelaciones de Chile",
    "pjud-civil-court-rulings-search": "Búsqueda de sentencias de los Tribunales Civiles del Poder Judicial",
    "pjud-criminal-court-rulings-search": "Búsqueda de sentencias de los Tribunales Penales del Poder Judicial",
    "pjud-family-court-rulings-search": "Búsqueda de sentencias de los Tribunales de Familia del Poder Judicial",
    "pjud-labor-collection-court-rulings-search": "Búsqueda de sentencias de los Tribunales de Cobranza Laboral del Poder Judicial",
    "pjud-labor-court-ruling": "Sentencia de los Tribunales Laborales del Poder Judicial",
    "pjud-labor-court-rulings-search": "Búsqueda de sentencias de los Tribunales Laborales del Poder Judicial",
    "pjud-supreme-court-ruling": "Sentencia de la Corte Suprema de Chile",
    "pjud-supreme-court-rulings-search": "Búsqueda de sentencias de la Corte Suprema de Chile",
    "policia-rnmc-case": "Caso de medidas correctivas de la Policía (RNMC)",
    "procuraduria-relatoria-document": "Documento de la Relatoría de la Procuraduría",
    "procuraduria-relatoria-documents-search": "Búsqueda de documentos de la Relatoría de la Procuraduría",
    "rama-judicial-cases-by-radicado-batch": "Casos de la Rama Judicial por radicado (lote)",
    "rama-judicial-emails-by-court": "Correos electrónicos de la Rama Judicial por tribunal",
    "rama-judicial-emails-search": "Búsqueda de correos de despachos judiciales",
    "red-movilidad-route": "Ruta de Red Movilidad",
    "red-movilidad-stop": "Parada de Red Movilidad",
    "red-movilidad-stop-arrivals": "Llegadas en vivo de Red Movilidad",
    "red-movilidad-stop-departures": "Salidas por parada de Red Movilidad",
    "red-movilidad-stops-search": "Búsqueda de paradas de Red Movilidad",
    "reginfo-agenda-entry": "Entrada en la Agenda Regulatoria Unificada",
    "reginfo-agenda-search": "Búsqueda en la Agenda Regulatoria Unificada",
    "reginfo-review": "Revisión de la OIRA de una norma",
    "reginfo-reviews-search": "Búsqueda de revisiones de la OIRA",
    "retsinformation-acts-search": "Búsqueda de actos de Retsinformation (Dinamarca)",
    "riksdagen-statute": "Ley SFS del Riksdag (Suecia)",
    "riksdagen-statutes-search": "Búsqueda de leyes SFS del Riksdag (Suecia)",
    "runt-citizen-by-document": "Ciudadano en RUNT por documento",
    "runt-citizen-by-plate": "Ciudadano en RUNT por placa",
    "samai-corporaciones": "Corporaciones SAMAI",
    "samai-rulings-search": "Búsqueda de providencias de la SAMAI (Consejo de Estado)",
    "samai-secciones": "Secciones SAMAI",
    "sat-lima-capturas": "Órdenes de captura de vehículos del SAT Lima",
    "sbs-soat": "Informe de SOAT, CAT y seguros vehiculares de la SBS",
    "scjn-tesis": "Tesis de la SCJN",
    "scjn-tesis-browse": "Explorar tesis de la SCJN",
    "sec-companies-search": "Búsqueda de empresas en SEC EDGAR",
    "sec-company": "Empresa en SEC EDGAR",
    "sec-filing-event": "Evento de presentación en SEC EDGAR",
    "sec-filing-events-search": "Búsqueda de eventos de presentación en SEC EDGAR",
    "sec-offerings-crowdfunding-filing": "Presentación de financiación colectiva de la SEC",
    "sec-offerings-crowdfunding-offering": "Oferta de financiación colectiva de la SEC",
    "sec-offerings-crowdfunding-search": "Búsqueda de ofertas de financiación colectiva de la SEC",
    "sec-offerings-reg-a-search": "Búsqueda de ofertas del Reglamento A de la SEC",
    "secop-awards-search": "Búsqueda de adjudicaciones SECOP",
    "secop-contracts-search": "Búsqueda de contratos SECOP",
    "secop-processes-search": "Búsqueda de procesos SECOP",
    "secop-sanctions-search": "Búsqueda de sanciones SECOP",
    "seniat-rif": "RIF del SENIAT",
    "servir-tsc-resolution": "Resolución del Tribunal del Servicio Civil",
    "siata-geoportal-cameras": "Cámaras SIATA",
    "siata-geoportal-rainfall": "Precipitaciones de SIATA",
    "siata-geoportal-river-levels": "Niveles del río de SIATA",
    "sic-actos-act": "Acto administrativo de la SIC",
    "sic-actos-acts-search": "Búsqueda de actos administrativos de la SIC",
    "sic-gazette-entries-search": "Búsqueda de entradas en la Gaceta de Propiedad Industrial de la SIC",
    "sic-gazette-issue": "Edición de la Gaceta de Propiedad Industrial de la SIC",
    "sic-gazette-issues-search": "Búsqueda de ediciones de la Gaceta de Propiedad Industrial de la SIC",
    "sic-ip-design": "Diseño industrial de la SIC",
    "sic-ip-designs-search": "Búsqueda de diseños industriales de la SIC",
    "sic-ip-patent": "Patente de la SIC",
    "sic-ip-patents-search": "Búsqueda de patentes de la SIC",
    "sic-ip-resolutions-search": "Búsqueda de resoluciones de propiedad industrial de la SIC",
    "sic-ip-trademark": "Marca de la SIC",
    "sic-ip-trademarks-by-owner": "Marcas de la SIC por propietario",
    "sic-ip-trademarks-search": "Búsqueda de marcas de la SIC",
    "sic-normativa-bulletin": "Entrada del Boletín Legal de la SIC",
    "sic-normativa-bulletins-search": "Búsqueda en el Boletín Legal de la SIC",
    "sic-normativa-regulation": "Normativa de la SIC",
    "sic-normativa-regulations-search": "Búsqueda de normas de la SIC",
    "sic-relatoria-ruling": "Providencia de la Relatoría de la SIC",
    "sic-relatoria-rulings-search": "Búsqueda de providencias de la Relatoría de la SIC",
    "sic-sanctions-sanctions-search": "Búsqueda de sanciones de la SIC",
    "sic-sentencias-ruling": "Sentencia de la SIC",
    "sic-sentencias-rulings-search": "Búsqueda de sentencias de la SIC",
    "sidn-norm": "Norma de la Rama Judicial (SIDN)",
    "sidn-norms-search": "Búsqueda de normas de la Rama Judicial (SIDN)",
    "sigep-servant": "Servidor público en SIGEP II",
    "sigep-servants-search": "Búsqueda de servidores públicos en SIGEP II",
    "sii-circular": "Circular del SII",
    "sii-oficio": "Oficio del SII",
    "sii-ruling": "Sentencia judicial del SII",
    "sii-rulings-search": "Búsqueda de sentencias judiciales del SII",
    "sinalevi-norm": "Norma de Costa Rica",
    "sinalevi-opinion": "Dictamen de la PGR de Costa Rica",
    "sinalevi-opinions-search": "Búsqueda de dictámenes de la PGR de Costa Rica",
    "sunbiz-entity": "Entidad de Sunbiz por número de documento",
    "sunbiz-federal-lien": "Gravamen federal de Sunbiz",
    "sunbiz-general-partnership": "Sociedad colectiva de Sunbiz",
    "sunbiz-general-partnerships-search": "Búsqueda de sociedades colectivas de Sunbiz",
    "statute-compilations-act": "Compilación de estatutos (EE. UU.)",
    "sunbiz-mark": "Marca registrada en Sunbiz",
    "sunbiz-marks-search": "Búsqueda de marcas registradas en Sunbiz",
    "superfinanciera-doctrine-entry": "Concepto de la Superfinanciera",
    "superfinanciera-doctrine-search": "Búsqueda de doctrina de la Superfinanciera",
    "superfinanciera-regulations-search": "Búsqueda de normas de la Superfinanciera",
    "supersociedades-baranda-company-file": "Ficha de empresa de Supersociedades Baranda Virtual",
    "supersociedades-baranda-company-search": "Búsqueda de empresas en Supersociedades Baranda Virtual",
    "supersociedades-baranda-decision": "Decisión de Supersociedades Baranda Virtual",
    "supersociedades-baranda-decisions-search": "Búsqueda de decisiones de Supersociedades Baranda Virtual",
    "supersociedades-baranda-filing": "Presentación de Supersociedades por radicado",
    "supersociedades-baranda-publication": "Publicación de Supersociedades Baranda Virtual",
    "supersociedades-baranda-publications-search": "Búsqueda de publicaciones de Supersociedades Baranda Virtual",
    "supersociedades-companies-search": "Búsqueda de empresas de Supersociedades",
    "supersociedades-filing-disclosures": "Notas de divulgación de Supersociedades",
    "supersociedades-filing-ownership": "Composición societaria de Supersociedades",
    "supersociedades-filing-statements": "Estados financieros de Supersociedades",
    "supersociedades-financial-statements": "Estados financieros de Supersociedades",
    "supersociedades-relatoria-notices-search": "Búsqueda de avisos de Supersociedades",
    "supersociedades-relatoria-opinion-files-search": "Búsqueda de archivos de conceptos de Supersociedades",
    "supersociedades-shareholders": "Accionistas de Supersociedades",
    "supersociedades-insolvency-processes-search": "Búsqueda de procesos de insolvencia de Supersociedades",
    "supersociedades-largest-companies-search": "Búsqueda de las empresas más grandes de Supersociedades",
    "supersociedades-ownership-search": "Búsqueda de composición societaria de Supersociedades",
    "supersociedades-relatoria-bulletins-search": "Búsqueda de boletines de Supersociedades",
    "supersociedades-relatoria-document": "Documento de la Relatoría de Supersociedades",
    "supersociedades-relatoria-documents-search": "Búsqueda de documentos de la Relatoría de Supersociedades",
    "supersociedades-relatoria-historical-ruling": "Fallo histórico de Supersociedades",
    "supersociedades-relatoria-historical-rulings-search": "Búsqueda de fallos históricos de Supersociedades",
    "supersociedades-relatoria-notice": "Aviso de Supersociedades",
    "supersociedades-relatoria-opinion-file": "Archivo de concepto de Supersociedades",
    "supersociedades-relatoria-opinion-files-search": "Búsqueda de archivos de conceptos de Supersociedades",
    "supersociedades-supervised-entities-search": "Búsqueda de entidades supervisadas por Supersociedades",
    "suseso-dictamen": "Dictamen de SUSESO",
    "suseso-dictamenes-search": "Búsqueda de dictámenes de SUSESO",
    "tc-cl-ruling": "Sentencia del Tribunal Constitucional de Chile",
    "terridata-series": "Series de TerriData por territorio",
    "tc-cl-rulings-search": "Búsqueda de sentencias del Tribunal Constitucional de Chile",
    "tc-do-ruling": "Sentencia de la Corte Constitucional de República Dominicana",
    "tcp-bo-ruling": "Sentencia del Tribunal Constitucional Plurinacional de Bolivia",
    "transmilenio-stop-departures": "Salidas por parada de TransMilenio",
    "transmilenio-stops-search": "Búsqueda de paradas de TransMilenio",
    "tribunal-constitucional-ruling": "Sentencia del Tribunal Constitucional",
    "tsj-bo-ruling": "Sentencia del Tribunal Supremo de Justicia de Bolivia",
    "upra-land-price-by-point": "Precio de predios rurales de la UPRA por punto",
    "upra-land-prices-search": "Búsqueda de precios de predios rurales de la UPRA",
    "us-bills-batch": "Consulta por lote de proyectos de ley de EE. UU.",
    "us-bills-bill": "Detalle de un proyecto de ley de EE. UU.",
    "us-bills-changes": "Novedades de proyectos de ley de EE. UU.",
    "us-bills-search": "Búsqueda de proyectos de ley de EE. UU.",
    "us-code-section": "Sección del Código de Estados Unidos (estatutos federales)",
    "us-code-sections-search": "Búsqueda de secciones del Código de Estados Unidos (estatutos federales)",
    "us-sentencing-guidelines-section": "Sección de las Directrices de Sentencia de EE. UU.",
    "us-sentencing-guidelines-sections-search": "Búsqueda de secciones de las Directrices de Sentencia de EE. UU.",
    "us-tax-treaties-document": "Documento de tratado fiscal de EE. UU.",
    "us-tax-treaties-documents-search": "Búsqueda de tratados fiscales de EE. UU.",
    "us-treaties-tias": "Tratados de EE. UU. (T.I.A.S.)",
    "us-treaties-tias-search": "Búsqueda de tratados de EE. UU. (T.I.A.S.)",
    "us-treaties-treaty-document": "Documento de tratado del Senado de EE. UU.",
    "us-treaties-treaty-documents-search": "Búsqueda de documentos de tratados del Senado de EE. UU.",
    "uspto-trademark": "Marca de la USPTO",
    "uspto-trademarks-search": "Búsqueda de marcas de la USPTO",
    "virginia-code-chapter": "Capítulo del Código de Virginia",
    "virginia-code-chapters-search": "Búsqueda de capítulos del Código de Virginia",
    "wash-rev-code-chapter": "Capítulo del Código Revisado de Washington",
    "wash-rev-code-chapters-search": "Búsqueda de capítulos del Código Revisado de Washington",
    "wetten-norm": "Norma de los Países Bajos",
    "wetten-norms-search": "Búsqueda de legislación de los Países Bajos",
  };

  // Etiquetas ya existentes en legible.ts y formulario.ts para no duplicarlas.
  const etiquetasLegible = new Set();
  try {
    const fuente = fs.readFileSync(rutaLegible, "utf8");
    const bloque = fuente.slice(fuente.indexOf("const ETIQUETAS"), fuente.indexOf("const VALORES_INGLES"));
    for (const m of bloque.matchAll(/^\s{2}"?([A-Za-z0-9_]+)"?:\s*"/gm)) etiquetasLegible.add(m[1]);
  } catch {
    // sin legible
  }
  const etiquetasFormulario = new Set();
  try {
    const fuente = fs.readFileSync(rutaFormulario, "utf8");
    const bloque = fuente.slice(fuente.indexOf("const ETIQUETAS_CAMPO"), fuente.indexOf("export function etiquetaCampo"));
    for (const m of bloque.matchAll(/^\s{2}"?([A-Za-z0-9_]+)"?:\s*"/gm)) etiquetasFormulario.add(m[1]);
  } catch {
    // sin formulario
  }

  // Claves de respuesta desde el OpenAPI público (para traducir las etiquetas del resultado).
  let clavesOpenApi = [];
  let valoresOpenApi = [];
  const rutaClaves = path.join(raiz, "scripts", ".cache-openapi-claves.json");
  try {
    let openapi = leerJson(rutaClaves, null);
    if (!openapi) {
      console.log("Descargando OpenAPI público de Croma para extraer claves de respuesta…");
      const res = await fetch(URL_OPENAPI, { headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      openapi = await res.json();
    }
    const claves = new Set();
    const valores = new Set();
    const vistos = new Set();
    const recorrer = (s, profundidad = 0) => {
      if (!s || typeof s !== "object" || profundidad > 40) return;
      if (Array.isArray(s)) {
        s.forEach((x) => recorrer(x, profundidad + 1));
        return;
      }
      if (vistos.has(s)) return;
      vistos.add(s);
      if (s.properties) {
        for (const [k, v] of Object.entries(s.properties)) {
          claves.add(k);
          recorrer(v, profundidad + 1);
        }
      }
      if (s.items) recorrer(s.items, profundidad + 1);
      if (typeof s.additionalProperties === "object") recorrer(s.additionalProperties, profundidad + 1);
      for (const comb of ["allOf", "anyOf", "oneOf", "prefixItems"]) {
        if (Array.isArray(s[comb])) s[comb].forEach((x) => recorrer(x, profundidad + 1));
      }
      if (s.enum) for (const v of s.enum) if (typeof v === "string" && v.length <= 40) valores.add(v);
      for (const f of ["example", "const", "default"]) {
        if (typeof s[f] === "string" && s[f].length <= 40) valores.add(s[f]);
      }
    };
    Object.values(openapi.components?.schemas ?? {}).forEach((s) => recorrer(s));
    clavesOpenApi = [...claves];
    valoresOpenApi = [...valores];
  } catch (error) {
    console.warn("No se pudo leer el OpenAPI; se usan solo claves del catálogo:", error?.message || error);
  }

  // ---- Recolectar todo lo que hay que traducir ----
  const endpoints = catalogo.endpoints;

  const fuentes = { ...FUENTES };
  const nombres = {};
  const descripciones = {};
  const campos = { ...CAMPOS };
  const opciones = { ...OPCIONES };
  const claves = {};
  const valores = {};

  const pendientesFuentes = [];
  const pendientesNombres = [];
  const pendientesDescripciones = [];
  const pendientesCampos = [];
  const pendientesOpciones = [];
  const pendientesClaves = [];
  const pendientesValores = [];

  const fuentesUnicas = [...new Set(endpoints.map((e) => e.source))];
  for (const fuente of fuentesUnicas) {
    if (FUENTES[fuente]) {
      fuentes[fuente] = FUENTES[fuente];
      continue;
    }
    const previo = catalogoEsPrevio.fuentes?.[fuente];
    if (previo && previo !== fuente) {
      fuentes[fuente] = previo;
      continue;
    }
    if (!detectarIngles(fuente)) {
      fuentes[fuente] = fuente;
      continue;
    }
    pendientesFuentes.push(fuente);
  }

  const clavesEsquema = new Set();
  const opcionesUnicas = new Set();
  for (const ep of endpoints) {
    for (const [clave, campo] of Object.entries(ep.request_schema ?? {})) {
      clavesEsquema.add(clave);
      if (campo?.description && campos[campo.description] === undefined) {
        const previo = catalogoEsPrevio.campos?.[campo.description];
        if (previo && previo !== campo.description) campos[campo.description] = previo;
        else if (!detectarIngles(campo.description)) campos[campo.description] = campo.description;
        else if (!pendientesCampos.includes(campo.description)) pendientesCampos.push(campo.description);
      }
      if (Array.isArray(campo?.enum)) {
        for (const opcion of campo.enum) {
          const texto = String(opcion);
          if (texto === "" || opciones[texto] !== undefined) continue;
          opcionesUnicas.add(texto);
        }
      }
    }
    const nombrePrevio = catalogoEsPrevio.nombres?.[ep.id];
    if (NOMBRES[ep.id]) nombres[ep.id] = NOMBRES[ep.id];
    else if (nombrePrevio && nombrePrevio !== ep.name) nombres[ep.id] = nombrePrevio;
    else if (!detectarIngles(ep.name)) nombres[ep.id] = ep.name;
    else pendientesNombres.push({ id: ep.id, texto: ep.name });

    const descPrevia = catalogoEsPrevio.descripciones?.[ep.id];
    if (descPrevia && descPrevia !== ep.description) descripciones[ep.id] = descPrevia;
    else if (!detectarIngles(ep.description)) descripciones[ep.id] = ep.description;
    else pendientesDescripciones.push({ id: ep.id, texto: ep.description });
  }

  for (const texto of opcionesUnicas) {
    const previo = etiquetasEsPrevio.opciones?.[texto];
    if (previo !== undefined && previo.toLowerCase() !== texto.toLowerCase()) {
      opciones[texto] = previo;
      continue;
    }
    if (TIPOS_DOCUMENTO.has(texto) || esSoloCodigo(texto) || !detectarIngles(humanizar(texto))) {
      opciones[texto] = texto;
      continue;
    }
    pendientesOpciones.push(texto);
  }

  // Claves: request_schema + OpenAPI + claves conocidas de legible.ts
  const clavesValores = new Set([...clavesEsquema, ...clavesOpenApi]);
  for (const clave of clavesValores) {
    if (etiquetasFormulario.has(clave)) continue;
    const previa = etiquetasEsPrevio.claves?.[clave];
    if (previa) {
      claves[clave] = previa;
      continue;
    }
    const humano = humanizar(clave);
    if (etiquetasLegible.has(clave)) continue;
    if (esSoloCodigo(humano) || !detectarIngles(humano)) continue;
    pendientesClaves.push(clave);
  }

  // Valores: enum del catálogo + OpenAPI + valores comunes.
  const valoresUnicos = new Set([...opcionesUnicas, ...valoresOpenApi]);
  for (const valor of valoresUnicos) {
    const texto = String(valor);
    const normalizado = texto.trim().toLowerCase();
    if (!normalizado || normalizado.length > 40 || valores[normalizado] !== undefined) continue;
    if (NO_TRADUCIR_VALOR.has(normalizado)) continue;
    const previo = etiquetasEsPrevio.valores?.[normalizado];
    if (previo !== undefined && previo.toLowerCase() !== normalizado) {
      valores[normalizado] = previo;
      continue;
    }
    if (esSoloCodigo(texto)) continue;
    if (!detectarIngles(humanizar(texto))) continue;
    pendientesValores.push(texto);
  }

  console.log(
    `Pendientes: ${pendientesNombres.length} nombres, ${pendientesDescripciones.length} descripciones, ` +
      `${pendientesCampos.length} campos, ${pendientesFuentes.length} fuentes, ` +
      `${pendientesOpciones.length} opciones, ${pendientesClaves.length} claves, ${pendientesValores.length} valores`
  );
  console.log(`  (catálogo: ${endpoints.length} servicios; claves OpenAPI: ${clavesOpenApi.length})`);
  if (process.env.DRY === "1") {
    const muestra = (titulo, lista, n = 30) => {
      console.log(`\n-- ${titulo} (${lista.length}) --`);
      console.log(lista.slice(0, n).map((x) => (typeof x === "string" ? x : x.texto)).join("\n"));
    };
    muestra("nombres", pendientesNombres.map((x) => `${x.id} :: ${x.texto}`), 200);
    muestra("campos", pendientesCampos, 100);
    muestra("fuentes", pendientesFuentes, 100);
    muestra("opciones", pendientesOpciones, 400);
    muestra("claves", pendientesClaves, 1400);
    muestra("valores", pendientesValores, 500);
    if (process.env.DRY_OUT) {
      const salida = {
        nombres: pendientesNombres.map((x) => x.texto),
        fuentes: pendientesFuentes,
        campos: pendientesCampos,
        opciones: pendientesOpciones.map(humanizar),
        claves: pendientesClaves.map(humanizar),
        valores: pendientesValores.map((v) => humanizar(v).toLowerCase()),
      };
      fs.writeFileSync(path.resolve(process.env.DRY_OUT), JSON.stringify(salida, null, 1), "utf8");
      console.log(`\nEscrito ${process.env.DRY_OUT}`);
    }
    return;
  }

  // ---- Traducir ----
  await traducirVarios(pendientesFuentes);
  for (const f of pendientesFuentes) fuentes[f] = cache.get(f) ?? f;

  await traducirVarios(pendientesNombres.map((x) => x.texto));
  for (const n of pendientesNombres) nombres[n.id] = capitalizar(cache.get(n.texto) ?? n.texto);

  await traducirVarios(pendientesDescripciones.map((x) => x.texto));
  for (const d of pendientesDescripciones) descripciones[d.id] = cache.get(d.texto) ?? d.texto;

  await traducirVarios(pendientesCampos);
  for (const c of pendientesCampos) campos[c] = cache.get(c) ?? c;

  await traducirVarios(pendientesOpciones.map(humanizar));
  for (const o of pendientesOpciones) {
    const t = cache.get(humanizar(o)) ?? humanizar(o);
    opciones[o] = capitalizar(t);
  }

  await traducirVarios(pendientesClaves.map(humanizar));
  for (const c of pendientesClaves) claves[c] = capitalizar(cache.get(humanizar(c)) ?? humanizar(c));

  await traducirVarios(pendientesValores.map((v) => humanizar(v).toLowerCase()));
  for (const v of pendientesValores) {
    const t = cache.get(humanizar(v).toLowerCase()) ?? humanizar(v).toLowerCase();
    valores[v.trim().toLowerCase()] = capitalizar(t);
  }

  // ---- Ajustes manuales finales ----
  for (const [clave, valor] of Object.entries(VALORES)) {
    valores[clave.trim().toLowerCase()] = valor;
  }
  for (const clave of Object.keys(opciones)) {
    const override = VALORES[clave.trim().toLowerCase()];
    if (override && opciones[clave] !== override) opciones[clave] = override;
  }
  for (const [clave, valor] of Object.entries(OPCIONES)) {
    if (opciones[clave] !== undefined) opciones[clave] = valor;
  }
  for (const [clave, valor] of Object.entries(CLAVES)) {
    if (claves[clave] !== undefined) claves[clave] = valor;
  }
  for (const [id, nombre] of Object.entries(NOMBRES)) {
    if (nombres[id] !== undefined) nombres[id] = nombre;
  }

  // ---- Limpieza final y escritura de archivos ----
  const nombresFinal = {};
  for (const [id, valor] of Object.entries(nombres)) nombresFinal[id] = limpiarTexto(valor);
  const descripcionesFinal = {};
  for (const [id, valor] of Object.entries(descripciones)) {
    descripcionesFinal[id] = limpiarTexto(valor, { laudos: id.startsWith("ccb-arbitration-") });
  }
  const camposFinal = {};
  for (const [clave, valor] of Object.entries(campos)) camposFinal[clave] = limpiarTexto(valor);

  const catalogoEs = {
    generado: new Date().toISOString().slice(0, 10),
    paises: PAISES,
    fuentes: Object.fromEntries(Object.entries(fuentes).sort(([a], [b]) => a.localeCompare(b))),
    nombres: Object.fromEntries(Object.entries(nombresFinal).sort(([a], [b]) => a.localeCompare(b))),
    descripciones: Object.fromEntries(Object.entries(descripcionesFinal).sort(([a], [b]) => a.localeCompare(b))),
    campos: Object.fromEntries(Object.entries(camposFinal).sort(([a], [b]) => a.localeCompare(b))),
  };
  const etiquetasEs = {
    generado: catalogoEs.generado,
    opciones: Object.fromEntries(Object.entries(opciones).sort(([a], [b]) => a.localeCompare(b))),
    claves: Object.fromEntries(Object.entries(claves).sort(([a], [b]) => a.localeCompare(b))),
    valores: Object.fromEntries(Object.entries(valores).sort(([a], [b]) => a.localeCompare(b))),
  };

  fs.writeFileSync(rutaCatalogoEs, JSON.stringify(catalogoEs), "utf8");
  fs.writeFileSync(rutaEtiquetasEs, JSON.stringify(etiquetasEs), "utf8");
  try {
    fs.rmSync(rutaClaves, { force: true });
  } catch {
    // ignorar
  }
  console.log(
    `Listo: catalogo.es.json (${(fs.statSync(rutaCatalogoEs).size / 1024).toFixed(0)} KB) y ` +
      `etiquetas.es.json (${(fs.statSync(rutaEtiquetasEs).size / 1024).toFixed(0)} KB). ` +
      `Peticiones: ${peticiones}, errores: ${errores}.`
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
