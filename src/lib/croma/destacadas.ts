// Consultas destacadas de Croma con títulos y descripciones en español.
// Cada id debe existir en catalogo.json (hay una prueba que lo verifica).

export interface ConsultaDestacada {
  endpointId: string;
  titulo: string;
  descripcion: string;
  etiqueta?: string;
}

export interface CategoriaDestacada {
  id: string;
  titulo: string;
  descripcion: string;
  consultas: ConsultaDestacada[];
}

export const CATEGORIAS_DESTACADAS: CategoriaDestacada[] = [
  {
    id: "procesos",
    titulo: "Procesos judiciales",
    descripcion: "Rama Judicial, audiencias, SAMAI y Fiscalía.",
    consultas: [
      {
        endpointId: "rama-judicial-cases-by-radicado",
        titulo: "Procesos por radicado",
        descripcion:
          "Proceso, partes y actuaciones en la Rama Judicial. Es la misma consulta que usa el monitoreo de expedientes.",
        etiqueta: "Recomendada",
      },
      {
        endpointId: "rama-judicial-cases-by-document",
        titulo: "Procesos por documento",
        descripcion: "Busca todos los procesos judiciales de una persona o empresa por cédula o NIT.",
      },
      {
        endpointId: "rama-judicial-cases-by-entity",
        titulo: "Procesos por entidad",
        descripcion: "Lista los procesos de una entidad por nombre, con filtro de actividad reciente.",
      },
      {
        endpointId: "rama-judicial-audiencias-case",
        titulo: "Audiencias del proceso",
        descripcion: "Audiencias, grabaciones y documentos asociados a un radicado.",
      },
      {
        endpointId: "rama-judicial-audiencias-hearings",
        titulo: "Agenda de audiencias",
        descripcion: "Consulta las audiencias programadas por fecha o por despacho judicial.",
      },
      {
        endpointId: "rama-judicial-emails-search",
        titulo: "Correos de despachos",
        descripcion: "Encuentra correos electrónicos de juzgados y corporaciones.",
      },
      {
        endpointId: "samai-processes",
        titulo: "Procesos en SAMAI",
        descripcion: "Busca procesos ante el Consejo de Estado y tribunales administrativos.",
      },
      {
        endpointId: "samai-actions",
        titulo: "Actuaciones en SAMAI",
        descripcion: "Consulta las actuaciones de un proceso en el sistema SAMAI.",
      },
      {
        endpointId: "fiscalia-case",
        titulo: "Caso penal en Fiscalía",
        descripcion: "Consulta una noticia criminal (SPOA) por su número de 21 dígitos.",
      },
    ],
  },
  {
    id: "jurisprudencia",
    titulo: "Jurisprudencia y normativa",
    descripcion: "Altas cortes, relatorías, doctrina y normas.",
    consultas: [
      {
        endpointId: "corte-constitucional-rulings-search",
        titulo: "Jurisprudencia Corte Constitucional",
        descripcion: "Busca sentencias y autos por palabra clave, tipo, año o magistrado ponente.",
      },
      {
        endpointId: "corte-suprema-rulings-search",
        titulo: "Jurisprudencia Corte Suprema",
        descripcion: "Busca providencias de las salas civil, laboral, penal y plena.",
      },
      {
        endpointId: "consejo-estado-rulings-search",
        titulo: "Jurisprudencia Consejo de Estado",
        descripcion: "Busca providencias por texto, sección, tipo, radicado o fechas.",
      },
      {
        endpointId: "consejo-estado-search",
        titulo: "Providencias por filtros",
        descripcion: "Filtra providencias del Consejo de Estado por sección, tipo, actor o demandado.",
      },
      {
        endpointId: "cndj-rulings-search",
        titulo: "Conceptos de la CNDJ",
        descripcion: "Consulta conceptos de la Comisión Nacional de Disciplina Judicial.",
      },
      {
        endpointId: "procuraduria-relatoria-documents-search",
        titulo: "Relatoría de la Procuraduría",
        descripcion: "Busca conceptos y documentos de la Procuraduría General de la Nación.",
      },
      {
        endpointId: "funcion-publica-norms-search",
        titulo: "Normas (Función Pública)",
        descripcion: "Busca normas por texto, tipo, número, entidad o materia.",
      },
      {
        endpointId: "dian-doctrina-documents-search",
        titulo: "Doctrina DIAN",
        descripcion: "Busca conceptos y doctrina tributaria de la DIAN.",
      },
      {
        endpointId: "sidn-norms-search",
        titulo: "Normas de la Rama Judicial",
        descripcion: "Busca normas y acuerdos del Consejo Superior y la Rama Judicial.",
      },
      {
        endpointId: "ccb-arbitration-awards-search",
        titulo: "Laudos arbitrales CCB",
        descripcion: "Consulta laudos del Centro de Arbitraje de la Cámara de Comercio de Bogotá.",
      },
    ],
  },
  {
    id: "personas",
    titulo: "Personas y profesionales",
    descripcion: "Abogados, antecedentes, PEP y registros civiles.",
    consultas: [
      {
        endpointId: "sirna-lawyer",
        titulo: "Abogado en SIRNA",
        descripcion: "Verifica la inscripción y vigencia de un abogado por cédula.",
      },
      {
        endpointId: "sirna-card",
        titulo: "Tarjeta profesional SIRNA",
        descripcion: "Consulta un abogado por el número de su tarjeta profesional.",
      },
      {
        endpointId: "procuraduria-disciplinary-records",
        titulo: "Antecedentes disciplinarios",
        descripcion: "Consulta los antecedentes disciplinarios de una persona en la Procuraduría.",
      },
      {
        endpointId: "contraloria-fiscal-records",
        titulo: "Antecedentes fiscales",
        descripcion: "Consulta los antecedentes fiscales de una persona en la Contraloría.",
      },
      {
        endpointId: "policia-criminal-records",
        titulo: "Antecedentes judiciales",
        descripcion: "Consulta antecedentes judiciales en la Policía Nacional (consulta asíncrona).",
      },
      {
        endpointId: "funcion-publica-pep-person",
        titulo: "Consulta PEP",
        descripcion: "Verifica si una persona figura como Persona Expuesta Políticamente.",
      },
      {
        endpointId: "registraduria-vital-status",
        titulo: "Estado vital",
        descripcion: "Consulta el estado vital de una persona en la Registraduría.",
      },
      {
        endpointId: "registro-civil-birth-record",
        titulo: "Registro civil de nacimiento",
        descripcion: "Consulta el registro civil de nacimiento por nombre, sexo y fecha.",
      },
      {
        endpointId: "rethus-health-professional",
        titulo: "Profesional de la salud (ReTHUS)",
        descripcion: "Consulta la habilitación de un profesional de la salud por documento.",
      },
      {
        endpointId: "simit-account-status",
        titulo: "Estado de cuenta SIMIT",
        descripcion: "Consulta comparendos y multas por cédula o placa.",
      },
    ],
  },
  {
    id: "empresas",
    titulo: "Empresas y contratación",
    descripcion: "RUES, Supersociedades, SECOP, insolvencia y marcas.",
    consultas: [
      {
        endpointId: "rues-entity-by-nit",
        titulo: "Entidad por NIT (RUES)",
        descripcion: "Consulta una empresa por su NIT en el Registro Único Empresarial.",
      },
      {
        endpointId: "rues-entities-by-name",
        titulo: "Entidades por nombre (RUES)",
        descripcion: "Busca empresas y entidades registradas por nombre.",
      },
      {
        endpointId: "supersociedades-company",
        titulo: "Empresa en Supersociedades",
        descripcion: "Consulta la información de una sociedad por NIT.",
      },
      {
        endpointId: "supersociedades-financial-statements",
        titulo: "Estados financieros",
        descripcion: "Consulta los estados financieros reportados a Supersociedades.",
      },
      {
        endpointId: "supersociedades-shareholders",
        titulo: "Accionistas Supersociedades",
        descripcion: "Consulta la composición accionaria de una sociedad por NIT.",
      },
      {
        endpointId: "secop-processes-search",
        titulo: "Procesos SECOP",
        descripcion: "Busca procesos de contratación pública por texto, entidad, año o valor.",
      },
      {
        endpointId: "secop-contracts-search",
        titulo: "Contratos SECOP",
        descripcion: "Busca contratos estatales por entidad, contratista, modalidad o estado.",
      },
      {
        endpointId: "secop-sanctions-search",
        titulo: "Sanciones SECOP",
        descripcion: "Consulta sanciones e inhabilidades de proveedores del Estado.",
      },
      {
        endpointId: "sicaac-insolvency-cases",
        titulo: "Casos de insolvencia",
        descripcion: "Consulta procesos de insolvencia por número de documento.",
      },
      {
        endpointId: "sic-ip-trademarks-search",
        titulo: "Marcas registradas (SIC)",
        descripcion: "Busca marcas en el registro de propiedad industrial de la SIC.",
      },
    ],
  },
  {
    id: "bienes",
    titulo: "Bienes, tránsito y salud",
    descripcion: "Vehículos, predios, garantías, salud y facturación electrónica.",
    consultas: [
      {
        endpointId: "runt-vehicle-by-plate",
        titulo: "Vehículo por placa (RUNT)",
        descripcion: "Consulta los datos de un vehículo por placa y documento del propietario.",
      },
      {
        endpointId: "runt-vehicle-history-by-plate",
        titulo: "Historia del vehículo",
        descripcion: "Consulta el historial de trámites de un vehículo por placa.",
      },
      {
        endpointId: "garantias-mobiliarias-pledges-by-plate",
        titulo: "Garantías mobiliarias",
        descripcion: "Consulta garantías mobiliarias inscritas sobre un vehículo por placa.",
      },
      {
        endpointId: "igac-property",
        titulo: "Predio por número catastral",
        descripcion: "Consulta la información catastral de un inmueble en el IGAC.",
      },
      {
        endpointId: "adres-affiliation-status",
        titulo: "Afiliación en salud (ADRES)",
        descripcion: "Consulta la afiliación al sistema de salud por número de documento.",
      },
      {
        endpointId: "dian-electronic-document",
        titulo: "Documento electrónico DIAN",
        descripcion: "Valida una factura electrónica por CUFE y NIT del emisor.",
      },
    ],
  },
];
