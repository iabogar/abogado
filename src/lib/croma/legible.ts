// Convierte las respuestas de Croma (normalmente con claves en inglés) en
// contenido legible en español, sin depender de IA ni de conexión adicional.
// Lo usan tanto la vista en pantalla como el generador de PDF.
import etiquetasEs from "./etiquetas.es.json";

const CLAVES_ES = (etiquetasEs.claves ?? {}) as Record<string, string>;
const VALORES_ES = (etiquetasEs.valores ?? {}) as Record<string, string>;
const OPCIONES_ES = (etiquetasEs.opciones ?? {}) as Record<string, string>;

export interface CampoLegible {
  etiqueta: string;
  valor: string;
  url?: string;
}

export interface ElementoLegible {
  titulo: string;
  campos: CampoLegible[];
}

export interface SeccionLegible {
  titulo: string;
  tipo: "campos" | "lista" | "listaSimple" | "texto";
  campos?: CampoLegible[];
  elementos?: ElementoLegible[];
  valores?: string[];
  texto?: string;
  nota?: string;
}

export interface OpcionesVista {
  /** Máximo de elementos por lista que se incluyen en la vista. */
  maxElementos?: number;
  /** Máximo de caracteres por valor de texto. */
  maxLongitudTexto?: number;
  /** Claves de primer nivel que no se quieren mostrar (ya aparecen en otro bloque). */
  excluir?: string[];
  /** Si es true, no agrega el mensaje «no devolvió información» cuando no quedan secciones. */
  sinMensajeVacio?: boolean;
}

export interface ActuacionLegible {
  numero: string;
  fecha: string;
  tipo: string;
  nota: string;
}

export interface ResumenRadicadoLegible {
  encontrado: boolean;
  despacho: string;
  departamento: string;
  fechaInicio: string;
  ultimaActuacion: string;
  partes: string;
  actuaciones: ActuacionLegible[];
  totalMostradas: number;
  totalActuaciones: number;
}

const ETIQUETAS: Record<string, string> = {
  // Generales
  data: "Datos",
  result: "Resultado",
  results: "Resultados",
  items: "Elementos",
  records: "Registros",
  entries: "Entradas",
  rows: "Filas",
  list: "Lista",
  values: "Valores",
  fields: "Campos",
  count: "Cantidad",
  total: "Total",
  total_count: "Total de resultados",
  total_pages: "Total de páginas",
  total_is_exact: "Total exacto",
  has_more: "Hay más resultados",
  page: "Página",
  per_page: "Resultados por página",
  page_size: "Tamaño de página",
  offset: "Desplazamiento",
  next_offset: "Siguiente desplazamiento",
  pagination: "Paginación",
  capped: "Resultados limitados",
  found: "Encontrado",
  status: "Estado",
  status_code: "Código de estado",
  status_note: "Nota de estado",
  state: "Estado",
  code: "Código",
  message: "Mensaje",
  error: "Error",
  errors: "Errores",
  type: "Tipo",
  kind: "Clase",
  category: "Categoría",
  categories: "Categorías",
  subtype: "Subtipo",
  type_code: "Código de tipo",
  type_label: "Etiqueta de tipo",
  label: "Etiqueta",
  title: "Título",
  title_name: "Título",
  short_title: "Título corto",
  subtitle: "Subtítulo",
  name: "Nombre",
  full_name: "Nombre completo",
  short_name: "Nombre corto",
  common_name: "Nombre común",
  long_name: "Nombre largo",
  first_name: "Primer nombre",
  middle_name: "Segundo nombre",
  last_name: "Apellidos",
  first_surname: "Primer apellido",
  second_surname: "Segundo apellido",
  surnames: "Apellidos",
  names: "Nombres",
  description: "Descripción",
  summary: "Resumen",
  abstract: "Resumen",
  excerpt: "Extracto",
  thesis: "Tesis",
  text: "Texto",
  content: "Contenido",
  body: "Cuerpo",
  note: "Nota",
  notes: "Notas",
  comment: "Comentario",
  comments: "Comentarios",
  remarks: "Observaciones",
  observations: "Observaciones",
  details: "Detalles",
  detail: "Detalle",
  additional_information: "Información adicional",
  clarification: "Aclaración",
  reference: "Referencia",
  version: "Versión",
  version_number: "Número de versión",
  version_count: "Número de versiones",
  versions: "Versiones",
  version_id: "Id de la versión",
  version_date: "Fecha de la versión",
  version_code: "Código de versión",
  language: "Idioma",
  languages: "Idiomas",
  format: "Formato",
  original_format: "Formato original",
  document_format: "Formato del documento",
  content_type: "Tipo de contenido",
  bytes: "Tamaño (bytes)",
  size: "Tamaño",
  text_length: "Longitud del texto",
  total_length: "Longitud total",
  text_status: "Estado del texto",
  has_text: "Tiene texto",
  text_source: "Origen del texto",
  scanned: "Escaneado",
  pages: "Páginas",
  page_count: "Número de páginas",
  start_page: "Página inicial",
  page_end: "Página final",
  images: "Imágenes",
  attachments: "Anexos",
  attachment: "Anexo",
  tags: "Etiquetas",
  keywords: "Palabras clave",
  heading: "Encabezado",
  headings: "Encabezados",
  line: "Línea",
  lines: "Líneas",
  order: "Orden",
  score: "Puntuación",
  rank: "Posición",
  weight: "Peso",
  active: "Activo",
  is_current: "Es vigente",
  is_historical: "Es histórico",
  is_private: "Es privado",
  preferred: "Preferido",
  current: "Vigente",

  // Identificadores, enlaces y metadatos
  id: "Identificador",
  identifier: "Identificador",
  slug: "Identificador URL",
  url: "URL",
  uri: "URI",
  link: "Enlace",
  links: "Enlaces",
  official_url: "URL oficial",
  source_url: "URL de la fuente",
  document_url: "URL del documento",
  viewer_url: "URL del visor",
  text_url: "URL del texto",
  pdf_url: "URL del PDF",
  source_pdf_url: "URL del PDF original",
  source_document_url: "URL del documento original",
  source_html_url: "URL del HTML original",
  html_url: "URL del HTML",
  xml_url: "URL del XML",
  doc_url: "URL del documento",
  eli_url: "URL ELI",
  filing_url: "URL del radicado",
  geometry_url: "URL de la geometría",
  image_url: "URL de la imagen",
  website: "Sitio web",
  domain: "Dominio",
  source: "Fuente",
  sources: "Fuentes",
  legal_sources: "Fuentes legales",
  validation_sources: "Fuentes de validación",
  hash: "Hash",
  sha256: "SHA-256",
  text_hash: "Hash del texto",
  date: "Fecha",
  created_at: "Fecha de creación",
  updated_at: "Fecha de actualización",
  modified_at: "Fecha de modificación",
  document_modified_at: "Fecha de modificación del documento",
  source_updated_at: "Fecha de actualización en la fuente",
  published_at: "Fecha de publicación",
  published_on: "Fecha de publicación",
  published_date: "Fecha de publicación",
  publication_date: "Fecha de publicación",
  issued_at: "Fecha de expedición",
  issued_on: "Fecha de expedición",
  issued_date: "Fecha de expedición",
  issue_date: "Fecha de expedición",
  filing_date: "Fecha de radicación",
  filed_on: "Fecha de radicación",
  filed_at: "Fecha de radicación",
  filed_date: "Fecha de radicación",
  start_date: "Fecha de inicio",
  end_date: "Fecha de fin",
  start: "Inicio",
  end: "Fin",
  from_date: "Fecha inicial",
  to_date: "Fecha final",
  issued_from: "Expedición desde",
  issued_to: "Expedición hasta",
  published_from: "Publicación desde",
  published_to: "Publicación hasta",
  amended_from: "Modificación desde",
  amended_to: "Modificación hasta",
  filed_from: "Radicación desde",
  filed_to: "Radicación hasta",
  registered_at: "Fecha de registro",
  registered_on: "Fecha de registro",
  registered_date: "Fecha de registro",
  registration_date: "Fecha de registro",
  initial_registration_date: "Fecha de registro inicial",
  last_update_date: "Fecha de última actualización",
  last_amended_at: "Fecha de última modificación",
  report_date: "Fecha del informe",
  reported_on: "Fecha de reporte",
  received_date: "Fecha de recepción",
  request_date: "Fecha de solicitud",
  decision_date: "Fecha de la decisión",
  resolution_date: "Fecha de la resolución",
  expiration_date: "Fecha de vencimiento",
  expiry_date: "Fecha de vencimiento",
  expires_on: "Fecha de vencimiento",
  expires_at: "Fecha de vencimiento",
  due_date: "Fecha de vencimiento",
  next_renewal_date: "Próxima renovación",
  payment_date: "Fecha de pago",
  effective_date: "Fecha de vigencia",
  effective_on: "Fecha de vigencia",
  effective_at: "Fecha de vigencia",
  in_force_from: "Vigente desde",
  in_force_to: "Vigente hasta",
  valid_from: "Válido desde",
  valid_to: "Válido hasta",
  valid_until: "Válido hasta",
  as_of: "Fecha de corte",
  cutoff_date: "Fecha de corte",
  checked_at: "Fecha de verificación",
  measured_at: "Fecha de medición",
  signed_at: "Fecha de firma",
  signed_on: "Fecha de firma",
  sign_date: "Fecha de firma",
  notified_on: "Fecha de notificación",
  annulled_date: "Fecha de anulación",
  cancelled_on: "Fecha de cancelación",
  cancellation_date: "Fecha de cancelación",
  award_date: "Fecha de adjudicación",
  gazette_date: "Fecha de la gaceta",
  release: "Publicación",
  year: "Año",
  month: "Mes",
  day: "Día",
  days: "Días",
  period: "Periodo",
  periods: "Periodos",
  period_start: "Inicio del periodo",
  period_end: "Fin del periodo",
  period_to: "Fin del periodo",
  fiscal_year: "Año fiscal",
  fiscal_year_end: "Cierre del año fiscal",
  term_days: "Plazo (días)",
  duration: "Duración",
  time: "Hora",
  start_time: "Hora de inicio",
  end_time: "Hora de fin",
  window_start: "Inicio de la ventana",
  window_end: "Fin de la ventana",
  year_from: "Año inicial",
  year_to: "Año final",
  year_filter: "Año",

  // Ubicación y contacto
  country: "País",
  countries: "Países",
  country_code: "Código del país",
  state_or_country: "Departamento o país",
  department: "Departamento",
  department_code: "Código del departamento",
  department_name: "Departamento",
  municipality: "Municipio",
  municipality_code: "Código del municipio",
  city: "Ciudad",
  city_key: "Código de la ciudad",
  province: "Provincia",
  region: "Región",
  district: "Distrito",
  county: "Condado",
  locality: "Localidad",
  address: "Dirección",
  addresses: "Direcciones",
  address_1: "Dirección 1",
  address_2: "Dirección 2",
  street: "Calle",
  street_1: "Calle 1",
  street_2: "Calle 2",
  mailing_address: "Dirección postal",
  principal_address: "Dirección principal",
  postal_code: "Código postal",
  zip_code: "Código postal",
  zip: "Código postal",
  phone: "Teléfono",
  phones: "Teléfonos",
  phone_ext: "Extensión",
  fax: "Fax",
  email: "Correo electrónico",
  emails: "Correos electrónicos",
  latitude: "Latitud",
  longitude: "Longitud",
  coordinates: "Coordenadas",
  location: "Ubicación",
  geometry: "Geometría",
  distance_km: "Distancia (km)",
  distance_m: "Distancia (m)",
  radius_km: "Radio (km)",
  radius_m: "Radio (m)",
  zone: "Zona",
  sector: "Sector",
  platform: "Plataforma",
  station: "Estación",
  stations: "Estaciones",

  // Personas y documentos
  person: "Persona",
  person_name: "Nombre de la persona",
  people: "Personas",
  document: "Documento",
  document_number: "Número de documento",
  document_type: "Tipo de documento",
  document_type_label: "Tipo de documento",
  document_id: "Id del documento",
  document_name: "Nombre del documento",
  document_kind: "Clase de documento",
  document_status: "Estado del documento",
  documents_status: "Estado de los documentos",
  document_versions: "Versiones del documento",
  documents: "Documentos",
  document_date: "Fecha del documento",
  document_bytes: "Tamaño del documento",
  id_number: "Número de identificación",
  identification: "Identificación",
  nit: "NIT",
  dv: "Dígito de verificación",
  verification_digit: "Dígito de verificación",
  sex: "Sexo",
  gender: "Género",
  birth_date: "Fecha de nacimiento",
  age: "Edad",
  nationality: "Nacionalidad",
  profession: "Profesión",
  occupation: "Ocupación",
  education: "Formación académica",
  specialty: "Especialidad",
  card_number: "Número de tarjeta profesional",
  license: "Licencia / tarjeta profesional",
  party: "Parte",
  parties: "Partes",
  parties_text: "Partes",
  party_type: "Tipo de parte",
  party_document_number: "Documento de la parte",
  party_document_numbers: "Documentos de las partes",
  plaintiff: "Demandante",
  defendant: "Demandado",
  actor: "Demandante",
  victim: "Víctima",
  accused: "Indiciado",
  convicted: "Condenado",
  lawyer: "Abogado",
  lawyers: "Abogados",
  judge: "Juez",
  judges: "Jueces",
  magistrate: "Magistrado",
  ponente: "Ponente",
  rapporteur: "Ponente",
  reporting_judge: "Juez ponente",
  reporting_judges: "Jueces ponentes",
  reporting_judge_keys: "Códigos de jueces ponentes",
  drafting_judge: "Juez sustanciador",
  judge_name: "Nombre del juez",
  employer: "Empleador",
  representative: "Representante legal",
  legal_representative: "Representante legal",
  legal_rep_name: "Representante legal",
  legal_rep_document: "Documento del representante legal",
  legal_rep_document_type: "Tipo de documento del representante legal",
  owner: "Titular",
  owners: "Titulares",
  owner_names: "Nombres de los titulares",
  owner_document: "Documento del titular",
  owner_document_numbers: "Documentos de los titulares",
  holder: "Titular",
  applicant: "Solicitante",
  recipient: "Destinatario",
  recipients: "Destinatarios",
  signatories: "Firmantes",
  author: "Autor",
  authors: "Autores",
  president: "Presidente",
  auditor: "Revisor fiscal",
  issuer: "Emisor",
  issuer_name: "Nombre del emisor",
  issuer_cik: "CIK del emisor",
  provider: "Proveedor",
  provider_document: "Documento del proveedor",
  provider_code: "Código del proveedor",
  provider_city: "Ciudad del proveedor",
  provider_department: "Departamento del proveedor",
  contractor: "Contratista",
  debtors: "Deudores",
  secured_parties: "Acreedores garantizados",
  beneficiaries: "Beneficiarios",

  // Procesos judiciales y jurisprudencia
  case: "Proceso",
  cases: "Procesos",
  case_number: "Número de proceso",
  case_title: "Título del proceso",
  case_code: "Código del proceso",
  case_year: "Año del proceso",
  case_status: "Estado del proceso",
  process: "Proceso",
  process_id: "Id del proceso",
  processes: "Procesos",
  proceeding_type: "Tipo de actuación procesal",
  procedure: "Procedimiento",
  procedure_code: "Código del procedimiento",
  radicado: "Radicado",
  registration_number: "Número de registro / radicado",
  file_number: "Número de expediente",
  filing_number: "Número de radicado",
  filing_id: "Id del radicado",
  filing: "Radicado",
  filings: "Radicados",
  filing_type: "Tipo de radicado",
  previous_filing_id: "Radicado anterior",
  lower_court: "Juzgado de primera instancia",
  lower_court_case_number: "Radicado de primera instancia",
  primary_case: "Proceso principal",
  court: "Despacho judicial",
  court_code: "Código del despacho",
  court_type: "Tipo de despacho",
  corporacion: "Corporación",
  corporation: "Corporación",
  chamber: "Sala",
  section: "Sección",
  section_number: "Número de sección",
  section_count: "Número de secciones",
  sections: "Secciones",
  sections_count: "Número de secciones",
  jurisdiction: "Jurisdicción",
  office: "Despacho",
  action: "Actuación",
  actions: "Actuaciones",
  action_type: "Tipo de actuación",
  action_date: "Fecha de la actuación",
  last_action_date: "Última actuación",
  sequence: "Número de orden",
  hearing: "Audiencia",
  hearings: "Audiencias",
  hearing_date: "Fecha de la audiencia",
  hearing_type: "Tipo de audiencia",
  audiencia: "Audiencia",
  audiencias: "Audiencias",
  recording: "Grabación",
  recordings: "Grabaciones",
  ruling: "Providencia",
  rulings: "Providencias",
  ruling_id: "Id de la providencia",
  ruling_number: "Número de providencia",
  ruling_date: "Fecha de la providencia",
  ruling_type: "Tipo de providencia",
  sentence: "Sentencia",
  sentence_number: "Número de sentencia",
  decision: "Decisión",
  outcome: "Resultado",
  procedural_status: "Estado procesal",
  stage: "Etapa",
  appeal_type: "Tipo de recurso",
  notice: "Aviso",
  notice_uid: "Id del aviso",
  subject: "Asunto",
  subjects: "Asuntos",
  matter: "Materia",
  matters: "Materias",
  norm: "Norma",
  norms: "Normas",
  norm_id: "Id de la norma",
  law: "Ley",
  law_id: "Id de la ley",
  laws: "Leyes",
  bill: "Proyecto de ley",
  bills: "Proyectos de ley",
  bill_number: "Número del proyecto",
  bill_type: "Tipo de proyecto",
  article: "Artículo",
  articles: "Artículos",
  article_count: "Número de artículos",
  articles_count: "Número de artículos",
  chapter: "Capítulo",
  chapter_id: "Id del capítulo",
  chapter_number: "Número del capítulo",
  paragraph: "Parágrafo",
  citation: "Cita",
  cited_norms: "Normas citadas",
  legal_basis: "Fundamento jurídico",
  concept: "Concepto",
  resolution: "Resolución",
  resolution_number: "Número de resolución",
  gazette: "Gaceta",
  gazette_number: "Número de gaceta",
  publication: "Publicación",
  publication_id: "Id de la publicación",
  publication_condition: "Condición de publicación",
  in_force: "Vigente",
  in_force_status: "Estado de vigencia",
  entry_into_force_at: "Entrada en vigencia",
  repealed: "Derogado",
  annulled: "Anulado",
  annulment_reason: "Motivo de anulación",
  amended_by: "Modificado por",
  amends: "Modifica a",
  modifies: "Modifica a",
  repeals: "Deroga",
  amendments: "Modificaciones",
  changes: "Cambios",
  history: "Historia",
  previous_cadastral_number: "Número catastral anterior",
  lei: "Ley",
  celex: "Código CELEX",
  provisin: "Disposición",

  // Empresas, contratación e insolvencia
  company: "Empresa",
  companies: "Empresas",
  company_name: "Nombre de la empresa",
  company_document_number: "NIT de la empresa",
  business_name: "Razón social",
  legal_name: "Razón social",
  trade_name: "Nombre comercial",
  entity: "Entidad",
  entities: "Entidades",
  entity_name: "Nombre de la entidad",
  entity_id: "Id de la entidad",
  entity_code: "Código de la entidad",
  entity_nit: "NIT de la entidad",
  entity_type: "Tipo de entidad",
  entity_level: "Nivel de la entidad",
  entity_order: "Orden de la entidad",
  institution: "Institución",
  institution_code: "Código de la institución",
  agency: "Agencia",
  dependency: "Dependencia",
  branch: "Sucursal",
  nature: "Naturaleza",
  registration_status: "Estado de registro",
  incorporation_date: "Fecha de constitución",
  incorporated_on: "Fecha de constitución",
  constitution_date: "Fecha de constitución",
  dissolution_date: "Fecha de disolución",
  liquidation_date: "Fecha de liquidación",
  shareholders: "Accionistas",
  shareholder: "Accionista",
  shares: "Acciones",
  participation_pct: "Participación (%)",
  capital: "Capital",
  total_assets: "Total de activos",
  total_liabilities: "Total de pasivos",
  assets: "Activos",
  liabilities: "Pasivos",
  equity: "Patrimonio",
  revenue: "Ingresos",
  net_income: "Utilidad neta",
  cash: "Efectivo",
  debts: "Deudas",
  expenses: "Gastos",
  financial_statements: "Estados financieros",
  financials: "Estados financieros",
  balance: "Balance",
  report: "Informe",
  reports: "Informes",
  activity: "Actividad",
  activities: "Actividades",
  economic_activity: "Actividad económica",
  employees: "Empleados",
  subsidiaries: "Subsidiarias",
  officers: "Directivos",
  contract: "Contrato",
  contracts: "Contratos",
  contract_id: "Id del contrato",
  contract_type: "Tipo de contrato",
  contract_value: "Valor del contrato",
  contracting_entity: "Entidad contratante",
  modality: "Modalidad",
  modality_justification: "Justificación de la modalidad",
  selection_method: "Modalidad de selección",
  tender: "Licitación",
  tender_id: "Id de la licitación",
  sanction: "Sanción",
  sanctions: "Sanciones",
  penalty: "Multa",
  insolvency: "Insolvencia",
  insolvency_type: "Tipo de insolvencia",
  amount: "Valor",
  value: "Valor",
  value_cop: "Valor (COP)",
  currency: "Moneda",
  min_value: "Valor mínimo",
  max_value: "Valor máximo",
  tax: "Impuesto",
  taxes: "Impuestos",
  taxpayer: "Contribuyente",
  regime: "Régimen",
  obligation: "Obligación",
  obligations: "Obligaciones",
  invoice: "Factura",
  invoices: "Facturas",
  cufe: "CUFE",
  cude: "CUDE",
  subtotal: "Subtotal",
  total_amount: "Valor total",
  tax_amount: "Valor del impuesto",
  unspsc_code: "Código UNSPSC",
  naics_code: "Código NAICS",
  soc_code: "Código SOC",
  cusip: "CUSIP",
  cik: "CIK",

  // Vehículos, inmuebles, salud y marcas
  vehicle: "Vehículo",
  vehicles: "Vehículos",
  plate: "Placa",
  vin: "VIN",
  engine_number: "Número de motor",
  chassis_number: "Número de chasis",
  brand: "Marca",
  model: "Modelo",
  color: "Color",
  model_year: "Año del modelo",
  cylinder_capacity: "Cilindrada",
  fuel: "Combustible",
  vehicle_class: "Clase de vehículo",
  vehicle_type: "Tipo de vehículo",
  vehicle_use: "Uso del vehículo",
  service: "Servicio",
  services: "Servicios",
  soat: "SOAT",
  soat_expiration: "Vencimiento del SOAT",
  traffic_authority: "Autoridad de tránsito",
  property: "Predio",
  cadastral_number: "Número catastral",
  cadastral_key: "Clave catastral",
  area: "Área",
  area_m2: "Área (m²)",
  built_area: "Área construida",
  built_area_m2: "Área construida (m²)",
  land_area: "Área del terreno",
  destination: "Destino",
  stratum: "Estrato",
  chip: "CHIP (matrícula inmobiliaria)",
  title_number: "Número de título",
  health: "Salud",
  affiliation: "Afiliación",
  affiliation_status: "Estado de afiliación",
  eps: "EPS",
  insurer: "Aseguradora",
  affiliate: "Afiliado",
  beneficiary: "Beneficiario",
  health_professional: "Profesional de la salud",
  rethus: "ReTHUS",
  trademark: "Marca",
  trademarks: "Marcas",
  application_number: "Número de solicitud",
  nice_class: "Clase de Niza",
  classes: "Clases",
  sign: "Signo",
  distinctiveness: "Distintividad",

  // Trabajos y metadatos de Croma
  job: "Trabajo",
  job_id: "Id del trabajo",
  finished_at: "Fecha de finalización",
  started_at: "Fecha de inicio",
  duration_ms: "Duración (ms)",
  credits: "Créditos",
  credits_used: "Créditos usados",
  credits_remaining: "Créditos disponibles",
  cached: "En caché",
  from_cache: "Desde caché",
  latency_ms: "Latencia (ms)",
  request_id: "Id de la solicitud",
  served_from: "Origen del servicio",

  // Claves frecuentes de entrada y de salida de Croma
  query: "Consulta",
  limit: "Límite de resultados",
  cache: "En caché",
  active_only: "Solo activos",
  connection_id: "Id de conexión",
  station_code: "Código de estación",
  territory_code: "Código de territorio",
  stop_id: "Id de la parada",
  route: "Ruta",
  route_id: "Id de la ruta",
  module: "Módulo",
  unit_id: "Id de la unidad",
  regulation_id: "Id de la regulación",
  indicator_code: "Código del indicador",
  survey: "Encuesta",
  sort: "Criterio de orden",
  subdivision: "Subdivisión",
  territory_level: "Nivel territorial",
  record_id: "Id del registro",
  updated_after: "Actualizado después de",
  variable: "Variable",
  series: "Serie",
  statement_type: "Tipo de declaración",
  form_type: "Tipo de formulario",
  period_from: "Periodo desde",
  abbreviation: "Abreviatura",
  effort: "Esfuerzo",
  from_year: "Año desde",
  to_year: "Año hasta",
  severity: "Severidad",
  group_by: "Agrupar por",
  interval: "Intervalo",
  include_pdf: "Incluir PDF",
  measure: "Medida",
  handle: "Identificador",
  opinion_id: "Id del concepto",
  expires_from: "Vencimiento desde",
  expires_to: "Vencimiento hasta",
  from_time: "Hora desde",
  to_time: "Hora hasta",
  include_geometry: "Incluir geometría",
  ciiu_code: "Código CIIU",
  consecutive: "Consecutivo",
  epoch: "Época",
  instance: "Instancia",
  formation: "Formación",
  activity_code: "Código de actividad",
  registry_area: "Área de registro",
  legal_area: "Área legal",
  page_number: "Número de página",
  supplier_id: "Id del proveedor",
  tariff_code: "Código tarifario",
  block_code: "Código de bloque",
  program_code: "Código del programa",
  act_code: "Código del acto",
  dimension_code: "Código de la dimensión",
  number: "Número",
  matches: "Coincidencias",
  line_1: "Línea 1",
  line_2: "Línea 2",
  part: "Parte",
  parts: "Partes",
  unit: "Unidad",
  units: "Unidades",
  position: "Posición",
  topic: "Tema",
  topics: "Temas",
  subtopic: "Subtema",
  descriptors: "Descriptores",
  role: "Rol",
  level: "Nivel",
  eli: "ELI",
  volume: "Volumen",
  act_id: "Id del acto",
  certificate_number: "Número de certificado",
  act: "Acto",
  book: "Libro",
  provision: "Disposición",
  number_key: "Clave del número",
  suffix: "Sufijo",
  acronym: "Sigla",
  ministry: "Ministerio",
  system: "Sistema",
  type_key: "Clave de tipo",
  fei_number: "Número FEI",
  authority: "Autoridad",
  rin: "RIN",
  listed_on: "Fecha de listado",
  anonymized: "Anonimizado",
  anonymization_status: "Estado de anonimización",
  at: "Momento",
  edition: "Edición",
  policy_number: "Número de póliza",
  classification: "Clasificación",
  dimension: "Dimensión",
  relation: "Relación",
  source_file: "Archivo de origen",
  media: "Medio de comunicación",
  index: "Índice",
  file_name: "Nombre del archivo",
  origin: "Origen",
  events: "Eventos",
  territory_name: "Nombre del territorio",
  part_count: "Número de partes",
  scope: "Alcance",
  form: "Formulario",
  direction: "Dirección",
  updated_date: "Fecha de actualización",
  indicator: "Indicador",
  regulation: "Regulación",
  reserved: "Reservado",
  serial_number: "Número de serie",
  record_status: "Estado del registro",
  center_name: "Nombre del centro",
  request_number: "Número de solicitud",
  accounts_receivable: "Cuentas por cobrar",
  long_term_debt: "Deuda a largo plazo",
  temperature_c: "Temperatura (°C)",
  level_m: "Nivel (m)",
  station_id: "Id de la estación",
};

const VALORES_INGLES: Record<string, string> = {
  queued: "En cola",
  running: "En proceso",
  pending: "Pendiente",
  completed: "Completado",
  complete: "Completado",
  failed: "Fallido",
  canceled: "Cancelado",
  cancelled: "Cancelado",
  expired: "Expirado",
  active: "Activo",
  inactive: "Inactivo",
  suspended: "Suspendido",
  revoked: "Revocado",
  terminated: "Terminado",
  liquidated: "Liquidado",
  dissolved: "Disuelto",
  yes: "Sí",
  no: "No",
  male: "Masculino",
  female: "Femenino",
  natural: "Persona natural",
  juridical: "Persona jurídica",
  legal: "Persona jurídica",
  found: "Encontrado",
  not_found: "No encontrado",
  open: "Abierto",
  closed: "Cerrado",
  approved: "Aprobado",
  rejected: "Rechazado",
  success: "Correcto",
  ok: "Correcto",
  high: "Alto",
  medium: "Medio",
  low: "Bajo",
  draft: "Borrador",
  published: "Publicado",
  historical: "Histórico",
};

/** Traduce una clave en inglés a una etiqueta en español; si no la conoce, la presenta legible. */
export function traducirClave(clave: string): string {
  const original = String(clave ?? "").trim();
  if (!original) return "";
  const directa = ETIQUETAS[original] ?? ETIQUETAS[original.toLowerCase()];
  if (directa) return directa;
  const traducida = CLAVES_ES[original] ?? CLAVES_ES[original.toLowerCase()];
  if (traducida) return traducida;
  const separada = original
    .replace(/[_-]+/g, " ")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/\s+/g, " ")
    .trim();
  if (!separada) return original;
  return separada.charAt(0).toUpperCase() + separada.slice(1);
}

export function esUrl(texto: string): boolean {
  return /^https?:\/\/\S+$/i.test(texto.trim());
}

export function limitarTexto(texto: string, maximo: number): string {
  if (maximo <= 0 || texto.length <= maximo) return texto;
  return `${texto.slice(0, maximo).trimEnd()}…`;
}

function esObjetoPlano(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

function esVacio(valor: unknown): boolean {
  if (valor === null || valor === undefined) return true;
  if (typeof valor === "string") return valor.trim() === "";
  if (Array.isArray(valor)) return valor.length === 0;
  if (esObjetoPlano(valor)) return Object.keys(valor).length === 0;
  return false;
}

function fechaCortaValida(anio: number, mes: number, dia: number): boolean {
  if (mes < 1 || mes > 12 || dia < 1 || dia > 31) return false;
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  return fecha.getUTCFullYear() === anio && fecha.getUTCMonth() === mes - 1 && fecha.getUTCDate() === dia;
}

function dosDigitos(n: number): string {
  return String(n).padStart(2, "0");
}

function traducirValorExacto(texto: string): string {
  const limpio = texto.trim();
  if (!limpio || limpio.length > 40) return texto;
  const clave = limpio.toLowerCase();
  const traduccion = VALORES_INGLES[clave] ?? VALORES_ES[clave] ?? OPCIONES_ES[clave];
  return traduccion ?? texto;
}

/** Convierte un valor primitivo en texto en español (fechas, booleanos, números). */
export function formatearValor(valor: unknown): string {
  if (valor === null || valor === undefined) return "—";
  if (typeof valor === "boolean") return valor ? "Sí" : "No";
  if (typeof valor === "number") {
    if (!Number.isFinite(valor)) return "—";
    if (Number.isInteger(valor)) return String(valor);
    return valor.toLocaleString("es-CO", { maximumFractionDigits: 4 });
  }
  if (typeof valor === "bigint") return String(valor);
  if (typeof valor === "string") {
    const texto = valor.trim();
    if (!texto) return "—";

    // Fecha sin hora: se formatea manualmente para no cambiar el día por la zona horaria.
    const soloFecha = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto);
    if (soloFecha) {
      const anio = Number(soloFecha[1]);
      const mes = Number(soloFecha[2]);
      const dia = Number(soloFecha[3]);
      return fechaCortaValida(anio, mes, dia) ? `${dosDigitos(dia)}/${dosDigitos(mes)}/${anio}` : texto;
    }

    // Fecha y hora ISO: se muestra en formato local de Colombia.
    const conHora = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?$/.test(texto);
    if (conHora) {
      const fecha = new Date(texto.replace(" ", "T"));
      if (!Number.isNaN(fecha.getTime())) {
        try {
          return fecha
            .toLocaleString("es-CO", {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
              hour12: false,
            })
            .replace(",", "");
        } catch {
          return texto;
        }
      }
      return texto;
    }

    return traducirValorExacto(texto);
  }
  return String(valor);
}

function aplanarCampos(
  objeto: Record<string, unknown>,
  prefijo: string,
  opciones: OpcionesVista,
  profundidad: number
): CampoLegible[] {
  const campos: CampoLegible[] = [];
  const maxTexto = opciones.maxLongitudTexto ?? 2000;

  for (const [clave, valor] of Object.entries(objeto)) {
    if (esVacio(valor)) continue;
    const etiqueta = prefijo ? `${prefijo} · ${traducirClave(clave)}` : traducirClave(clave);

    if (esObjetoPlano(valor)) {
      if (profundidad >= 2) {
        let texto: string;
        try {
          texto = JSON.stringify(valor);
        } catch {
          texto = String(valor);
        }
        campos.push({ etiqueta, valor: limitarTexto(texto, Math.min(maxTexto, 600)) });
      } else {
        campos.push(...aplanarCampos(valor, etiqueta, opciones, profundidad + 1));
      }
      continue;
    }

    if (Array.isArray(valor)) {
      const primitivos = valor.every((v) => !esObjetoPlano(v) && !Array.isArray(v));
      if (primitivos) {
        const texto = valor
          .filter((v) => !esVacio(v))
          .map((v) => formatearValor(v))
          .join(", ");
        if (texto && texto !== "—") {
          campos.push({ etiqueta, valor: limitarTexto(texto, maxTexto) });
        }
      } else {
        let texto: string;
        try {
          texto = JSON.stringify(valor);
        } catch {
          texto = `${valor.length} elemento(s)`;
        }
        campos.push({
          etiqueta,
          valor: limitarTexto(texto, Math.min(maxTexto, 600)),
        });
      }
      continue;
    }

    const texto = limitarTexto(formatearValor(valor), maxTexto);
    if (!texto || texto === "—") continue;
    campos.push({
      etiqueta,
      valor: texto,
      ...(esUrl(texto) ? { url: texto } : {}),
    });
  }

  return campos;
}

function tituloDeElemento(elemento: Record<string, unknown>, indice: number): string {
  const candidatas = [
    "title",
    "name",
    "full_name",
    "case_title",
    "case_number",
    "registration_number",
    "document_number",
    "ruling_number",
    "short_title",
    "heading",
    "id",
  ];
  for (const clave of candidatas) {
    const valor = elemento[clave];
    if (esVacio(valor) || esObjetoPlano(valor) || Array.isArray(valor)) continue;
    const texto = formatearValor(valor);
    if (texto && texto !== "—") return limitarTexto(texto, 130);
  }
  return `Elemento ${indice}`;
}

function crearSeccionLista(titulo: string, arreglo: unknown[], opciones: OpcionesVista): SeccionLegible {
  const maxElementos = Math.max(1, opciones.maxElementos ?? 60);
  const maxTexto = opciones.maxLongitudTexto ?? 2000;
  const total = arreglo.length;
  const mostrados = arreglo.slice(0, maxElementos);
  const nota =
    total > mostrados.length
      ? `Se muestran ${mostrados.length} de ${total} elementos. El resto está disponible en el JSON original.`
      : undefined;

  if (mostrados.every((v) => !esObjetoPlano(v) && !Array.isArray(v))) {
    return {
      titulo,
      tipo: "listaSimple",
      valores: mostrados.filter((v) => !esVacio(v)).map((v) => limitarTexto(formatearValor(v), maxTexto)),
      nota,
    };
  }

  const elementos: ElementoLegible[] = [];
  mostrados.forEach((elemento, indice) => {
    if (esObjetoPlano(elemento)) {
      elementos.push({
        titulo: tituloDeElemento(elemento, indice + 1),
        campos: aplanarCampos(elemento, "", opciones, 0),
      });
    } else {
      elementos.push({
        titulo: `Elemento ${indice + 1}`,
        campos: [{ etiqueta: "Valor", valor: limitarTexto(formatearValor(elemento), maxTexto) }],
      });
    }
  });

  return { titulo, tipo: "lista", elementos, nota };
}

function agregarValor(
  titulo: string,
  valor: unknown,
  secciones: SeccionLegible[],
  opciones: OpcionesVista
): void {
  if (esVacio(valor)) return;
  const maxTexto = opciones.maxLongitudTexto ?? 2000;

  if (Array.isArray(valor)) {
    secciones.push(crearSeccionLista(titulo, valor, opciones));
    return;
  }
  if (esObjetoPlano(valor)) {
    const campos = aplanarCampos(valor, "", opciones, 0);
    if (campos.length > 0) secciones.push({ titulo, tipo: "campos", campos });
    return;
  }
  const texto = formatearValor(valor);
  if (texto && texto !== "—") {
    secciones.push({ titulo, tipo: "texto", texto: limitarTexto(texto, maxTexto) });
  }
}

/** Devuelve el contenido útil de una respuesta de Croma (quitando el envoltorio `data`). */
export function extraerDatosRespuesta(response: unknown): unknown {
  if (!esObjetoPlano(response)) return response;
  if (response.data !== undefined) return response.data;
  return response;
}

/** Construye secciones legibles en español a partir del contenido de una respuesta. */
export function construirVistaLegible(datos: unknown, opciones: OpcionesVista = {}): SeccionLegible[] {
  const secciones: SeccionLegible[] = [];
  const excluir = new Set(opciones.excluir ?? []);
  const maxTexto = opciones.maxLongitudTexto ?? 2000;

  if (esObjetoPlano(datos)) {
    const camposRaiz: CampoLegible[] = [];
    for (const [clave, valor] of Object.entries(datos)) {
      if (excluir.has(clave) || esVacio(valor)) continue;
      if (esObjetoPlano(valor) || Array.isArray(valor)) continue;
      const texto = limitarTexto(formatearValor(valor), maxTexto);
      if (!texto || texto === "—") continue;
      camposRaiz.push({
        etiqueta: traducirClave(clave),
        valor: texto,
        ...(esUrl(texto) ? { url: texto } : {}),
      });
    }
    if (camposRaiz.length > 0) {
      secciones.push({ titulo: "Información general", tipo: "campos", campos: camposRaiz });
    }
    for (const [clave, valor] of Object.entries(datos)) {
      if (excluir.has(clave) || esVacio(valor)) continue;
      if (esObjetoPlano(valor) || Array.isArray(valor)) {
        agregarValor(traducirClave(clave), valor, secciones, opciones);
      }
    }
  } else if (Array.isArray(datos)) {
    agregarValor("Resultados", datos, secciones, opciones);
  } else if (!esVacio(datos)) {
    secciones.push({ titulo: "Resultado", tipo: "texto", texto: limitarTexto(formatearValor(datos), maxTexto) });
  }

  if (secciones.length === 0 && !opciones.sinMensajeVacio) {
    secciones.push({
      titulo: "Resultado",
      tipo: "texto",
      texto: "La consulta no devolvió información para mostrar.",
    });
  }
  return secciones;
}

/** Estructura legible del resumen de la consulta por radicado. */
export function construirResumenRadicado(datos: unknown): ResumenRadicadoLegible | null {
  if (!esObjetoPlano(datos)) return null;
  const caso = esObjetoPlano(datos.primary_case) ? datos.primary_case : null;
  const actuacionesRaw = Array.isArray(datos.actions) ? datos.actions : [];
  const paginacion = esObjetoPlano(datos.pagination) ? datos.pagination : null;
  const totalReal =
    typeof paginacion?.total === "number" && Number.isFinite(paginacion.total)
      ? paginacion.total
      : actuacionesRaw.length;

  const actuaciones: ActuacionLegible[] = actuacionesRaw.slice(0, 200).map((a, i) => {
    const registro = esObjetoPlano(a) ? a : {};
    const numero = !esVacio(registro.sequence) ? formatearValor(registro.sequence) : String(i + 1);
    const fecha = !esVacio(registro.action_date) ? formatearValor(registro.action_date) : "";
    const tipo = !esVacio(registro.action_type) ? String(registro.action_type) : "";
    const nota = !esVacio(registro.note) ? limitarTexto(String(registro.note), 4000) : "";
    return { numero, fecha, tipo, nota };
  });

  const texto = (valor: unknown): string => {
    if (esVacio(valor) || esObjetoPlano(valor) || Array.isArray(valor)) return "";
    return limitarTexto(formatearValor(valor), 4000);
  };

  return {
    encontrado: Boolean(caso) && datos.found !== false,
    despacho: texto(caso?.court),
    departamento: texto(caso?.department),
    fechaInicio: texto(caso?.start_date),
    ultimaActuacion: texto(caso?.last_action_date),
    partes: texto(caso?.parties_text),
    actuaciones,
    totalMostradas: actuaciones.length,
    totalActuaciones: totalReal,
  };
}

/** Resumen de los parámetros de entrada para el PDF. */
export function construirCamposParametros(parametros: Record<string, unknown>): CampoLegible[] {
  return aplanarCampos(parametros ?? {}, "", { maxLongitudTexto: 4000 }, 0);
}

/** Convierte los parámetros en una línea corta para la cabecera del PDF. */
export function resumenParametros(parametros: Record<string, unknown>): string {
  const campos = construirCamposParametros(parametros);
  if (campos.length === 0) return "Sin parámetros";
  return campos
    .map((c) => `${c.etiqueta}: ${c.valor}`)
    .join(" · ")
    .slice(0, 400);
}
