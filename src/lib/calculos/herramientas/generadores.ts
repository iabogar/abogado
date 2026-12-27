import type { ImplementacionGenerador } from "./tipos";
import type { Valores } from "./util";
import {
  aBooleano,
  aLista,
  aNumero,
  aTexto,
  fechaBonita,
  numeroConFormato,
  parseFecha,
  pesos,
} from "./util";

function dato(valores: Valores, clave: string, marcador: string): string {
  const texto = aTexto(valores[clave]);
  return texto || marcador;
}

function lugarYFecha(valores: Valores): string {
  const ciudad = aTexto(valores.ciudad);
  const fecha = aTexto(valores.fecha);
  return `${ciudad || "[CIUDAD]"}, ${parseFecha(fecha) ? fechaBonita(fecha) : "[FECHA]"}`;
}

function listaTexto(valores: Valores, clave: string, marcador: string): string[] {
  const lista = aLista(valores[clave]);
  return lista.length > 0 ? lista : [marcador];
}

function enumerar(items: string[], estilo: "numero" | "vineta" = "numero"): string {
  return items
    .map((item, i) => `${estilo === "numero" ? `${i + 1}.` : "–"} ${item}`)
    .join("\n");
}

// Convierte un entero a letras en español para el pagaré. Cubre hasta billones.
function numeroALetras(n: number): string {
  const entero = Math.floor(Math.abs(n));
  if (entero === 0) return "CERO";
  const unidades = [
    "cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve",
    "diez", "once", "doce", "trece", "catorce", "quince", "dieciséis", "diecisiete",
    "dieciocho", "diecinueve", "veinte", "veintiuno", "veintidós", "veintitrés",
    "veinticuatro", "veinticinco", "veintiséis", "veintisiete", "veintiocho", "veintinueve",
  ];
  const decenas = ["", "", "", "treinta", "cuarenta", "cincuenta", "sesenta", "setenta", "ochenta", "noventa"];
  const centenas = [
    "", "ciento", "doscientos", "trescientos", "cuatrocientos", "quinientos",
    "seiscientos", "setecientos", "ochocientos", "novecientos",
  ];
  const hasta999 = (x: number): string => {
    if (x < 30) return unidades[x];
    if (x < 100) {
      const d = Math.floor(x / 10);
      const u = x % 10;
      return u === 0 ? decenas[d] : `${decenas[d]} y ${unidades[u]}`;
    }
    if (x === 100) return "cien";
    const c = Math.floor(x / 100);
    const resto = x % 100;
    return resto === 0 ? centenas[c] : `${centenas[c]} ${hasta999(resto)}`;
  };
  const convertir = (x: number): string => {
    if (x < 1000) return hasta999(x);
    if (x < 1_000_000) {
      const miles = Math.floor(x / 1000);
      const resto = x % 1000;
      const prefijo = miles === 1 ? "mil" : `${convertir(miles)} mil`;
      return resto === 0 ? prefijo : `${prefijo} ${hasta999(resto)}`;
    }
    if (x < 1_000_000_000_000) {
      const millones = Math.floor(x / 1_000_000);
      const resto = x % 1_000_000;
      const prefijo = millones === 1 ? "un millón" : `${convertir(millones)} millones`;
      return resto === 0 ? prefijo : `${prefijo} ${convertir(resto)}`;
    }
    return String(x);
  };
  const texto = convertir(entero).replace(/\buno$/, "un");
  return texto.toUpperCase();
}

function valorEnLetras(n: number): string {
  const entero = Math.floor(Math.abs(n));
  if (entero === 1) return "UN PESO M/CTE";
  return `${numeroALetras(entero)} PESOS M/CTE`;
}

export const FACULTADES_PODER = [
  "Representar al poderdante en todas las actuaciones del proceso.",
  "Recibir notificaciones y enterarse de todos los traslados.",
  "Interponer y sustentar los recursos que procedan y renunciar a ellos.",
  "Solicitar, aportar y controvertir pruebas.",
  "Asistir a audiencias, diligencias e inspecciones.",
  "Sustituir el poder y reasumirlo.",
  "Transigir, conciliar, desistir y recibir.",
  "Cobrar las sumas de dinero que se reconozcan al poderdante.",
  "Notificarse personalmente de las providencias.",
  "Ejercer las demás facultades que la ley le confiere.",
];

export const generadorDerechoPeticion: ImplementacionGenerador = {
  tipo: "generador",
  boton: "Generar derecho de petición",
  nombreArchivo: "derecho-peticion",
  campos: [
    { key: "ciudad", label: "Ciudad", tipo: "texto", placeholder: "Ej: Bogotá D.C." },
    { key: "fecha", label: "Fecha", tipo: "fecha" },
    { key: "peticionarioNombre", label: "Nombre del peticionario", tipo: "texto", placeholder: "Nombre completo" },
    { key: "peticionarioDocumento", label: "Documento de identidad", tipo: "texto", placeholder: "C.C. / NIT" },
    { key: "peticionarioDireccion", label: "Dirección de notificaciones", tipo: "texto", placeholder: "Dirección y ciudad" },
    { key: "peticionarioEmail", label: "Correo electrónico", tipo: "texto", placeholder: "correo@ejemplo.com" },
    { key: "entidad", label: "Entidad o autoridad destinataria", tipo: "texto", placeholder: "Ej: Alcaldía Mayor de Bogotá" },
    { key: "destinatarioCargo", label: "Cargo del destinatario", tipo: "texto", placeholder: "Ej: Alcalde Mayor" },
    {
      key: "modalidad",
      label: "Modalidad de la petición",
      tipo: "select",
      opciones: [
        { valor: "interes_general", texto: "Interés general — 15 días hábiles" },
        { valor: "interes_particular", texto: "Interés particular — 15 días hábiles" },
        { valor: "informacion", texto: "Solicitud de información o documentos — 10 días hábiles" },
        { valor: "consulta", texto: "Consulta — 30 días hábiles" },
      ],
      defecto: "interes_particular",
    },
    { key: "asunto", label: "Asunto", tipo: "texto", placeholder: "Resumen breve de lo solicitado" },
    {
      key: "hechos",
      label: "Hechos",
      tipo: "lista",
      placeholderItem: "Describe un hecho",
      ayuda: "Agrega los hechos de forma cronológica.",
    },
    {
      key: "peticiones",
      label: "Peticiones",
      tipo: "lista",
      placeholderItem: "Describe una petición",
      ayuda: "Puedes agregar varias peticiones concretas.",
    },
  ],
  notas: [
    "Ley 1755 de 2015: el derecho de petición debe resolverse en los términos generales (15 días hábiles), 10 días hábiles cuando se trate de información o documentos, y 30 días hábiles en consultas.",
    "La entidad puede solicitar documentos o información complementaria una sola vez; el término se suspende mientras el peticionario responde.",
    "Revisa la competencia de la autoridad, la redacción de los hechos y las peticiones antes de radicar. Este documento es un modelo orientativo.",
  ],
  generar(v: Valores): string {
    const modalidades: Record<string, { nombre: string; plazo: string }> = {
      interes_general: { nombre: "derecho de petición de interés general", plazo: "15 días hábiles" },
      interes_particular: { nombre: "derecho de petición de interés particular", plazo: "15 días hábiles" },
      informacion: { nombre: "solicitud de información o documentos", plazo: "10 días hábiles" },
      consulta: { nombre: "consulta", plazo: "30 días hábiles" },
    };
    const modalidad = modalidades[aTexto(v.modalidad)] ?? modalidades.interes_particular;
    const hechos = listaTexto(v, "hechos", "Describe aquí los hechos de la petición.");
    const peticiones = listaTexto(v, "peticiones", "Formula aquí la petición concreta.");
    const lineas = [
      lugarYFecha(v),
      "",
      "Señor(a)",
      dato(v, "destinatarioCargo", "[CARGO DEL DESTINATARIO]"),
      dato(v, "entidad", "[ENTIDAD O AUTORIDAD DESTINATARIA]"),
      "E. S. D.",
      "",
      `Referencia: ${modalidad.nombre}.`,
      "",
      "Respetado(a) señor(a):",
      "",
      `Yo, ${dato(v, "peticionarioNombre", "[NOMBRE DEL PETICIONARIO]")}, identificado(a) con ${dato(v, "peticionarioDocumento", "[DOCUMENTO]")}, domiciliado(a) en ${dato(v, "peticionarioDireccion", "[DIRECCIÓN]")}, correo electrónico ${dato(v, "peticionarioEmail", "[CORREO ELECTRÓNICO]")}, en ejercicio del derecho fundamental de petición consagrado en el artículo 23 de la Constitución Política y regulado por la Ley 1755 de 2015, me dirijo a usted para formular la siguiente petición:`,
      "",
      "ASUNTO",
      dato(v, "asunto", "[ASUNTO DE LA PETICIÓN]"),
      "",
      "HECHOS",
      enumerar(hechos),
      "",
      "PETICIONES",
      enumerar(peticiones),
      "",
      `Con fundamento en lo expuesto, solicito respetuosamente a la entidad dar respuesta de fondo, clara y oportuna dentro del término legal de ${modalidad.plazo}, notificarme la decisión al correo electrónico indicado y remitirme copia de los documentos que sustenten la respuesta.`,
      "",
      "Cordialmente,",
      "",
      "",
      dato(v, "peticionarioNombre", "[NOMBRE DEL PETICIONARIO]"),
      `C.C. ${dato(v, "peticionarioDocumento", "[DOCUMENTO]")}`,
      `Correo: ${dato(v, "peticionarioEmail", "[CORREO ELECTRÓNICO]")}`,
    ];
    return lineas.join("\n");
  },
};

const DERECHOS_TUTELA = [
  { valor: "salud", texto: "Derecho a la salud" },
  { valor: "peticion", texto: "Derecho de petición" },
  { valor: "debido_proceso", texto: "Debido proceso" },
  { valor: "minimo_vital", texto: "Mínimo vital" },
  { valor: "vida_digna", texto: "Vida digna" },
  { valor: "seguridad_social", texto: "Seguridad social" },
  { valor: "educacion", texto: "Educación" },
  { valor: "igualdad", texto: "Igualdad" },
  { valor: "dignidad_humana", texto: "Dignidad humana" },
];

export const generadorTutela: ImplementacionGenerador = {
  tipo: "generador",
  boton: "Generar acción de tutela",
  nombreArchivo: "accion-tutela",
  campos: [
    { key: "ciudad", label: "Ciudad", tipo: "texto", placeholder: "Ej: Bogotá D.C." },
    { key: "fecha", label: "Fecha", tipo: "fecha" },
    { key: "juzgado", label: "Juzgado (reparto)", tipo: "texto", placeholder: "Ej: Juzgado Penal del Circuito (reparto)" },
    { key: "accionanteNombre", label: "Nombre del accionante", tipo: "texto", placeholder: "Nombre completo" },
    { key: "accionanteDocumento", label: "Documento del accionante", tipo: "texto", placeholder: "C.C. / TI" },
    { key: "accionanteDireccion", label: "Dirección del accionante", tipo: "texto", placeholder: "Dirección y ciudad" },
    { key: "accionanteEmail", label: "Correo electrónico del accionante", tipo: "texto", placeholder: "correo@ejemplo.com" },
    { key: "accionadoEntidad", label: "Entidad o persona accionada", tipo: "texto", placeholder: "Ej: EPS / persona natural" },
    { key: "accionadoCargo", label: "Cargo o representante del accionado", tipo: "texto", placeholder: "Ej: Representante legal" },
    { key: "accionadoDireccion", label: "Dirección del accionado", tipo: "texto", placeholder: "Dirección y ciudad" },
    {
      key: "derechos",
      label: "Derechos fundamentales vulnerados",
      tipo: "multiple",
      opciones: DERECHOS_TUTELA,
      defecto: ["salud"],
    },
    {
      key: "hechos",
      label: "Hechos",
      tipo: "lista",
      placeholderItem: "Describe un hecho",
      ayuda: "Relata los hechos de forma clara y cronológica.",
    },
    {
      key: "pretensiones",
      label: "Pretensiones",
      tipo: "lista",
      placeholderItem: "Describe lo que solicitas al juez",
      ayuda: "Indica de forma concreta la orden que solicita.",
    },
    {
      key: "pruebas",
      label: "Pruebas",
      tipo: "lista",
      placeholderItem: "Ej: incapacidad médica, historia clínica, derecho de petición",
      ayuda: "Enumera los documentos o pruebas que sustentan la tutela.",
    },
    {
      key: "perjuicioIrremediable",
      label: "Solicitar medida provisional por perjuicio irremediable (art. 8, Decreto 2591 de 1991)",
      tipo: "checkbox",
    },
  ],
  notas: [
    "Constitución Política, art. 86 y Decreto 2591 de 1991: acción de tutela para la protección inmediata de los derechos fundamentales. El juez debe resolver dentro de los 10 días siguientes a la admisión.",
    "Si solicitas medida provisional debes acreditar el perjuicio irremediable o la necesidad de protección urgente; el juez puede decretarla en cualquier estado del proceso (Decreto 2591 de 1991, art. 8).",
    "La tutela procede contra autoridades públicas y excepcionalmente contra particulares en los casos del art. 42 del Decreto 2591 de 1991. Revisa término, subsidiariedad, inmediatez y competencia.",
    "Este documento es un modelo orientativo; adáptalo a los hechos y pruebas de tu caso.",
  ],
  generar(v: Valores): string {
    const derechosSeleccionados = aLista(v.derechos);
    const derechos =
      derechosSeleccionados.length > 0
        ? derechosSeleccionados
            .map((id) => DERECHOS_TUTELA.find((d) => d.valor === id)?.texto ?? id)
            .join(", ")
        : "[DERECHOS FUNDAMENTALES VULNERADOS]";
    const hechos = listaTexto(v, "hechos", "Relaciona aquí los hechos que vulneran los derechos fundamentales.");
    const pretensiones = listaTexto(v, "pretensiones", "Formula aquí la pretensión concreta.");
    const pruebas = listaTexto(v, "pruebas", "Enumera las pruebas que aportas.");
    const perjuicio = aBooleano(v.perjuicioIrremediable);
    const lineas = [
      lugarYFecha(v),
      "",
      `Señor(a) Juez(a) ${dato(v, "juzgado", "[JUZGADO DE REPARTO]")}`,
      "E. S. D.",
      "",
      "Referencia: ACCIÓN DE TUTELA.",
      "",
      `Accionante: ${dato(v, "accionanteNombre", "[NOMBRE DEL ACCIONANTE]")}, identificado(a) con ${dato(v, "accionanteDocumento", "[DOCUMENTO]")}.`,
      `Accionado: ${dato(v, "accionadoEntidad", "[ENTIDAD O PERSONA ACCIONADA]")}, ${dato(v, "accionadoCargo", "[CARGO O REPRESENTANTE]")}, con dirección ${dato(v, "accionadoDireccion", "[DIRECCIÓN DEL ACCIONADO]")}.`,
      "",
      "Respetado(a) señor(a) juez:",
      "",
      `Yo, ${dato(v, "accionanteNombre", "[NOMBRE DEL ACCIONANTE]")}, identificado(a) con ${dato(v, "accionanteDocumento", "[DOCUMENTO]")}, domiciliado(a) en ${dato(v, "accionanteDireccion", "[DIRECCIÓN DEL ACCIONANTE]")}, correo electrónico ${dato(v, "accionanteEmail", "[CORREO ELECTRÓNICO]")}, actuando en nombre propio, interpongo acción de tutela en contra de ${dato(v, "accionadoEntidad", "[ENTIDAD O PERSONA ACCIONADA]")}, con fundamento en el artículo 86 de la Constitución Política y en el Decreto 2591 de 1991, por la vulneración de los siguientes derechos fundamentales: ${derechos}.`,
      "",
      "HECHOS",
      enumerar(hechos),
      "",
      "PRETENSIONES",
      enumerar(pretensiones),
      "",
      "PRUEBAS",
      enumerar(pruebas),
      "",
      "FUNDAMENTOS DE DERECHO",
      `La presente acción se fundamenta en el artículo 86 de la Constitución Política, en el Decreto 2591 de 1991 y en la jurisprudencia constitucional sobre protección de los derechos fundamentales invocados (${derechos}).`,
      ...(perjuicio
        ? [
            "",
            "SOLICITUD DE MEDIDA PROVISIONAL",
            "Con fundamento en el artículo 8 del Decreto 2591 de 1991, solicito que se decrete medida provisional de protección mientras se decide la tutela, por existir perjuicio irremediable y urgente que no admite espera, como se desprende de los hechos y pruebas expuestos.",
          ]
        : []),
      "",
      "DECLARACIÓN BAJO JURAMENTO",
      "Bajo la gravedad del juramento manifiesto que no he interpuesto otra acción de tutela por los mismos hechos y derechos, y que los hechos narrados corresponden a la realidad. No se ha presentado otro mecanismo de defensa judicial idóneo y eficaz, o de existir, la tutela procede como mecanismo transitorio para evitar un perjuicio irremediable.",
      "",
      "PETICIÓN",
      "Solicito al juez admitir esta acción, darle el trámite legal, practicar las pruebas pertinentes y proferir sentencia dentro de los diez (10) días siguientes a la admisión, protegiendo los derechos fundamentales invocados y ordenando la medida necesaria para restablecerlos.",
      "",
      "Atentamente,",
      "",
      "",
      dato(v, "accionanteNombre", "[NOMBRE DEL ACCIONANTE]"),
      `C.C. ${dato(v, "accionanteDocumento", "[DOCUMENTO]")}`,
      `Dirección: ${dato(v, "accionanteDireccion", "[DIRECCIÓN DEL ACCIONANTE]")}`,
      `Correo: ${dato(v, "accionanteEmail", "[CORREO ELECTRÓNICO]")}`,
    ];
    return lineas.join("\n");
  },
};

export const generadorPoder: ImplementacionGenerador = {
  tipo: "generador",
  boton: "Generar poder",
  nombreArchivo: "poder",
  campos: [
    {
      key: "tipo",
      label: "Tipo de poder",
      tipo: "select",
      opciones: [
        { valor: "especial", texto: "Poder especial" },
        { valor: "general", texto: "Poder general" },
      ],
      defecto: "especial",
    },
    {
      key: "procesoJudicial",
      label: "El poder se otorga para un proceso judicial",
      tipo: "checkbox",
      defecto: true,
    },
    { key: "ciudad", label: "Ciudad", tipo: "texto", placeholder: "Ej: Bogotá D.C." },
    { key: "fecha", label: "Fecha", tipo: "fecha" },
    { key: "poderdanteNombre", label: "Nombre del poderdante", tipo: "texto", placeholder: "Nombre completo" },
    { key: "poderdanteDocumento", label: "Documento del poderdante", tipo: "texto", placeholder: "C.C. / NIT" },
    { key: "poderdanteDomicilio", label: "Domicilio del poderdante", tipo: "texto", placeholder: "Dirección y ciudad" },
    { key: "apoderadoNombre", label: "Nombre del apoderado", tipo: "texto", placeholder: "Nombre completo del abogado" },
    { key: "apoderadoDocumento", label: "Documento del apoderado", tipo: "texto", placeholder: "C.C." },
    { key: "apoderadoTarjeta", label: "Tarjeta profesional del apoderado", tipo: "texto", placeholder: "No. de T.P." },
    { key: "procesoTipo", label: "Tipo de proceso (si es judicial)", tipo: "texto", placeholder: "Ej: Ejecutivo, Ordinario laboral" },
    { key: "procesoRadicado", label: "Radicado del proceso (si es judicial)", tipo: "texto", placeholder: "Ej: 11001-31-03-001-2026-00000-00" },
    { key: "despacho", label: "Despacho o juzgado", tipo: "texto", placeholder: "Ej: Juzgado Civil del Circuito de..." },
    {
      key: "facultades",
      label: "Facultades otorgadas",
      tipo: "lista",
      defecto: FACULTADES_PODER,
      placeholderItem: "Agrega una facultad",
      ayuda: "Puedes quitar o agregar facultades. Para actos de disposición o conciliación se recomienda dejarlas expresas.",
    },
  ],
  notas: [
    "Código General del Proceso, art. 74: el poder especial puede otorgarse para uno o varios procesos determinados; el general faculta al apoderado para ejercer todos los actos comprendidos en el objeto del proceso, salvo aquellos para los que la ley exige facultad expresa.",
    "Para sustituir el poder, transigir, conciliar, desistir, recibir, notificarse personalmente y ejercer otras facultades especiales se requiere que estén expresamente conferidas (CGP, arts. 74 y 77).",
    "En procesos judiciales el apoderado debe ser abogado titulado con tarjeta profesional vigente. Verifica la información y protocoliza el poder cuando la ley lo exija.",
    "Este modelo es orientativo; adáptalo a las facultades y al proceso concreto.",
  ],
  generar(v: Valores): string {
    const tipo = aTexto(v.tipo) === "general" ? "GENERAL" : "ESPECIAL";
    const judicial = aBooleano(v.procesoJudicial);
    const facultades = aLista(v.facultades);
    const listaFacultades = facultades.length > 0 ? facultades : FACULTADES_PODER;
    const encabezado = judicial
      ? [
          "Señor(a) Juez(a)",
          dato(v, "despacho", "[DESPACHO JUDICIAL]"),
          "E. S. D.",
        ]
      : ["A quien corresponda", ""];
    const referencia = judicial
      ? `Referencia: proceso ${dato(v, "procesoTipo", "[TIPO DE PROCESO]")}, radicado ${dato(v, "procesoRadicado", "[RADICADO]")}, que cursa ante ${dato(v, "despacho", "[DESPACHO]")}.`
      : "Referencia: poder para representación.";
    const lineas = [
      ...encabezado,
      "",
      lugarYFecha(v),
      "",
      `Yo, ${dato(v, "poderdanteNombre", "[NOMBRE DEL PODERDANTE]")}, mayor de edad, identificado(a) con ${dato(v, "poderdanteDocumento", "[DOCUMENTO]")}, domiciliado(a) en ${dato(v, "poderdanteDomicilio", "[DOMICILIO]")}, por medio del presente escrito confiero PODER ${tipo} al abogado(a) ${dato(v, "apoderadoNombre", "[NOMBRE DEL APODERADO]")}, identificado(a) con ${dato(v, "apoderadoDocumento", "[DOCUMENTO DEL APODERADO]")} y tarjeta profesional No. ${dato(v, "apoderadoTarjeta", "[TARJETA PROFESIONAL]")}, para que me represente en ${judicial ? "el proceso judicial de la referencia" : "los asuntos y actuaciones que se le encomienden"}, y en ejercicio del mismo le otorgo las siguientes facultades:`,
      "",
      enumerar(listaFacultades, "vineta"),
      "",
      ...(judicial
        ? [referencia, ""]
        : []),
      "El apoderado queda autorizado para actuar con las facultades aquí conferidas, presentar memoriales, asistir a diligencias y ejercer los derechos derivados del presente poder.",
      "",
      "Atentamente,",
      "",
      "",
      "__________________________________",
      "Firma del poderdante",
      dato(v, "poderdanteNombre", "[NOMBRE DEL PODERDANTE]"),
      `C.C. ${dato(v, "poderdanteDocumento", "[DOCUMENTO]")}`,
      "",
      "__________________________________",
      "Acepto:",
      dato(v, "apoderadoNombre", "[NOMBRE DEL APODERADO]"),
      `C.C. ${dato(v, "apoderadoDocumento", "[DOCUMENTO DEL APODERADO]")}`,
      `T.P. No. ${dato(v, "apoderadoTarjeta", "[TARJETA PROFESIONAL]")}`,
    ];
    return lineas.join("\n");
  },
};

export const generadorPagare: ImplementacionGenerador = {
  tipo: "generador",
  boton: "Generar pagaré",
  nombreArchivo: "pagare",
  campos: [
    { key: "ciudad", label: "Ciudad", tipo: "texto", placeholder: "Ej: Bogotá D.C." },
    { key: "fecha", label: "Fecha de suscripción", tipo: "fecha" },
    { key: "otorganteNombre", label: "Nombre del otorgante o deudor", tipo: "texto", placeholder: "Nombre completo" },
    { key: "otorganteDocumento", label: "Documento del otorgante", tipo: "texto", placeholder: "C.C. / NIT" },
    { key: "otorganteDomicilio", label: "Domicilio del otorgante", tipo: "texto", placeholder: "Dirección y ciudad" },
    { key: "beneficiarioNombre", label: "Nombre del beneficiario o acreedor", tipo: "texto", placeholder: "Nombre o razón social" },
    { key: "beneficiarioDocumento", label: "Documento o NIT del beneficiario", tipo: "texto", placeholder: "C.C. / NIT" },
    {
      key: "capital",
      label: "Capital o valor del pagaré (COP)",
      tipo: "numero",
      placeholder: "Ej: 10000000",
    },
    { key: "fechaVencimiento", label: "Fecha o plazo de vencimiento", tipo: "fecha" },
    {
      key: "tasaMora",
      label: "Intereses de mora (% efectivo anual)",
      tipo: "porcentaje",
      placeholder: "Ej: 29,27",
      ayuda: "No puede superar la tasa de usura vigente certificada por la Superintendencia Financiera.",
    },
    {
      key: "clausulaAceleratoria",
      label: "Incluir cláusula aceleratoria",
      tipo: "checkbox",
    },
  ],
  notas: [
    "Código de Comercio, arts. 621 y 622: el pagaré debe contener la orden incondicional de pagar una suma determinada de dinero, el nombre del beneficiario, la fecha y lugar de vencimiento o la indicación de ser a la vista, el lugar de pago y la fecha y lugar de su expedición, además de la firma del otorgante.",
    "Los intereses de mora no pueden exceder la tasa de usura certificada por la Superintendencia Financiera. Verifica la tasa vigente y el límite de intereses (Código de Comercio, arts. 884 y 709; Código Penal, art. 305).",
    "Este modelo es orientativo. Ajusta las cláusulas de intereses, garantías, aceleración y notificaciones a la negociación concreta y a la normativa aplicable.",
  ],
  generar(v: Valores): string {
    const capital = aNumero(v.capital);
    const capitalTexto = capital > 0 ? pesos(capital) : "$[VALOR]";
    const capitalLetras = capital > 0 ? valorEnLetras(capital) : "[VALOR EN LETRAS]";
    const vencimiento = aTexto(v.fechaVencimiento);
    const fechaVence = parseFecha(vencimiento) ? `el ${fechaBonita(vencimiento)}` : "en la fecha de vencimiento pactada";
    const tasa = aNumero(v.tasaMora);
    const tasaTexto = tasa > 0 ? `${numeroConFormato(tasa, 2)} % efectivo anual` : "[TASA DE INTERESES DE MORA]% efectivo anual";
    const lineas = [
      `PAGARÉ No. ______`,
      "",
      `${lugarYFecha(v)}`,
      "",
      `Valor: ${capitalTexto}`,
      "",
      `Yo, ${dato(v, "otorganteNombre", "[NOMBRE DEL OTORGANTE]")}, identificado(a) con ${dato(v, "otorganteDocumento", "[DOCUMENTO]")}, domiciliado(a) en ${dato(v, "otorganteDomicilio", "[DOMICILIO]")}, prometo pagar incondicionalmente a la orden de ${dato(v, "beneficiarioNombre", "[NOMBRE DEL BENEFICIARIO]")}, identificado(a) con ${dato(v, "beneficiarioDocumento", "[DOCUMENTO O NIT]")}, la suma de ${capitalLetras} (${capitalTexto}), en la ciudad de ${dato(v, "ciudad", "[CIUDAD]")}, ${fechaVence}.`,
      "",
      `El capital devengará intereses de mora a la tasa de ${tasaTexto}, sin exceder la tasa máxima legal permitida certificada por la Superintendencia Financiera de Colombia, desde el día siguiente al vencimiento y hasta el pago total de la obligación.`,
      "",
      ...(aBooleano(v.clausulaAceleratoria)
        ? [
            "Cláusula aceleratoria: en caso de incumplimiento en el pago de cualquier obligación derivada de este pagaré, el beneficiario podrá declarar vencido anticipadamente el plazo y exigir de inmediato el pago total del capital, los intereses y los demás gastos causados.",
            "",
          ]
        : []),
      "Lugar de pago: " + dato(v, "ciudad", "[CIUDAD]") + ".",
      "",
      "El presente pagaré se otorga en los términos de los artículos 621 y siguientes del Código de Comercio, y el otorgante renuncia a la prescripción y a los requerimientos de constitución en mora que la ley permita renunciar.",
      "",
      "Firma del otorgante:",
      "",
      "",
      "__________________________________",
      dato(v, "otorganteNombre", "[NOMBRE DEL OTORGANTE]"),
      `C.C. / NIT: ${dato(v, "otorganteDocumento", "[DOCUMENTO]")}`,
    ];
    return lineas.join("\n");
  },
};

export const generadorContratoArrendamiento: ImplementacionGenerador = {
  tipo: "generador",
  boton: "Generar contrato de arrendamiento",
  nombreArchivo: "contrato-arrendamiento",
  campos: [
    { key: "ciudad", label: "Ciudad de suscripción", tipo: "texto", placeholder: "Ej: Bogotá D.C." },
    { key: "fecha", label: "Fecha", tipo: "fecha" },
    { key: "arrendadorNombre", label: "Nombre del arrendador", tipo: "texto", placeholder: "Nombre completo" },
    { key: "arrendadorDocumento", label: "Documento del arrendador", tipo: "texto", placeholder: "C.C. / NIT" },
    { key: "arrendadorDomicilio", label: "Domicilio del arrendador", tipo: "texto", placeholder: "Dirección y ciudad" },
    { key: "arrendatarioNombre", label: "Nombre del arrendatario", tipo: "texto", placeholder: "Nombre completo" },
    { key: "arrendatarioDocumento", label: "Documento del arrendatario", tipo: "texto", placeholder: "C.C. / NIT" },
    { key: "arrendatarioDomicilio", label: "Domicilio del arrendatario", tipo: "texto", placeholder: "Dirección y ciudad" },
    { key: "direccionInmueble", label: "Dirección del inmueble", tipo: "texto", placeholder: "Calle, carrera, apartamento, ciudad" },
    {
      key: "tipoInmueble",
      label: "Tipo de inmueble",
      tipo: "select",
      opciones: [
        { valor: "apartamento", texto: "Apartamento" },
        { valor: "casa", texto: "Casa" },
        { valor: "habitacion", texto: "Habitación" },
        { valor: "apartaestudio", texto: "Apartaestudio" },
      ],
      defecto: "apartamento",
    },
    { key: "canon", label: "Canon mensual de arrendamiento (COP)", tipo: "numero", placeholder: "Ej: 1500000" },
    { key: "diaPago", label: "Día de pago (dentro de los primeros ___ días del mes)", tipo: "numero", placeholder: "Ej: 5", defecto: "5" },
    { key: "duracionMeses", label: "Duración inicial (meses)", tipo: "numero", placeholder: "Ej: 12", defecto: "12" },
    { key: "deposito", label: "Depósito o garantía (COP) — opcional", tipo: "numero", placeholder: "0" },
    { key: "canonIncluyeServicios", label: "El canon incluye servicios públicos", tipo: "checkbox" },
    { key: "canonIncluyeAdministracion", label: "El canon incluye cuota de administración", tipo: "checkbox" },
    {
      key: "clausulasAdicionales",
      label: "Cláusulas adicionales",
      tipo: "lista",
      placeholderItem: "Ej: prohibición de subarrendar, inventario, mascotas",
      ayuda: "Las cláusulas adicionales no pueden contrariar las normas imperativas de la Ley 820 de 2003.",
    },
  ],
  notas: [
    "Ley 820 de 2003: regula el arrendamiento de vivienda urbana, los derechos y obligaciones de arrendador y arrendatario, el precio, la prórroga, la terminación y las causales de restitución.",
    "Las cláusulas que impongan al arrendatario el pago de servicios públicos o administración deben estar claramente pactadas; la ley prohíbe cláusulas abusivas y exige que el depósito o garantía se restituya en los términos legales.",
    "Verifica la identificación de las partes, el estado del inmueble, la existencia de codeudor si se requiere y la entrega de inventario. Este modelo es orientativo y no sustituye la revisión del caso concreto.",
  ],
  generar(v: Valores): string {
    const canon = aNumero(v.canon);
    const canonTexto = canon > 0 ? pesos(canon) : "$[CANON MENSUAL]";
    const diaPago = Math.max(1, Math.min(28, Math.trunc(aNumero(v.diaPago)) || 5));
    const duracion = Math.max(1, Math.trunc(aNumero(v.duracionMeses)) || 12);
    const deposito = aNumero(v.deposito);
    const incluyeServicios = aBooleano(v.canonIncluyeServicios);
    const incluyeAdministracion = aBooleano(v.canonIncluyeAdministracion);
    const adicionales = aLista(v.clausulasAdicionales);
    const tipoInmueble = aTexto(v.tipoInmueble) || "apartamento";
    const lineas = [
      "CONTRATO DE ARRENDAMIENTO DE VIVIENDA URBANA",
      "(Ley 820 de 2003)",
      "",
      `${lugarYFecha(v)}`,
      "",
      "PARTES",
      "",
      `ARRENDADOR: ${dato(v, "arrendadorNombre", "[NOMBRE DEL ARRENDADOR]")}, identificado(a) con ${dato(v, "arrendadorDocumento", "[DOCUMENTO]")}, domiciliado(a) en ${dato(v, "arrendadorDomicilio", "[DOMICILIO]")}.`,
      "",
      `ARRENDATARIO: ${dato(v, "arrendatarioNombre", "[NOMBRE DEL ARRENDATARIO]")}, identificado(a) con ${dato(v, "arrendatarioDocumento", "[DOCUMENTO]")}, domiciliado(a) en ${dato(v, "arrendatarioDomicilio", "[DOMICILIO]")}.`,
      "",
      "Entre las partes arriba identificadas se celebra el presente contrato de arrendamiento de vivienda urbana, que se regirá por las siguientes cláusulas:",
      "",
      "PRIMERA. OBJETO. El arrendador entrega en arrendamiento al arrendatario el inmueble ubicado en " + dato(v, "direccionInmueble", "[DIRECCIÓN DEL INMUEBLE]") + ", identificado como " + tipoInmueble + ", destinado exclusivamente a vivienda urbana del arrendatario y de su núcleo familiar.",
      "",
      `SEGUNDA. PRECIO Y FORMA DE PAGO. El canon mensual de arrendamiento es de ${canonTexto}, que el arrendatario pagará al arrendador dentro de los primeros ${diaPago} días de cada mes, en la ciudad de ${dato(v, "ciudad", "[CIUDAD]")}, en la forma que acuerden las partes.`,
      "",
      `TERCERA. SERVICIOS PÚBLICOS Y ADMINISTRACIÓN. ${incluyeServicios ? "El canon mensual incluye el valor de los servicios públicos domiciliarios del inmueble, sin perjuicio de los consumos extraordinarios que las partes acuerden." : "Los servicios públicos domiciliarios del inmueble estarán a cargo del arrendatario."} ${incluyeAdministracion ? "El canon mensual incluye la cuota de administración del inmueble." : "La cuota de administración, si existe, estará a cargo del arrendatario."}`,
      "",
      `CUARTA. DURACIÓN Y PRÓRROGA. El término inicial del contrato es de ${duracion} meses, contados desde la entrega del inmueble. Si ninguna de las partes da aviso a la otra con la anticipación legal, el contrato se prorrogará en los términos de la Ley 820 de 2003.`,
      "",
      `QUINTA. DEPÓSITO O GARANTÍA. ${deposito > 0 ? `El arrendatario entrega al arrendador la suma de ${pesos(deposito)} como depósito o garantía del cumplimiento de sus obligaciones, que se restituirá en los términos legales una vez terminado el contrato y verificado el estado del inmueble.` : "Las partes no pactan depósito o garantía en dinero."}`,
      "",
      "SEXTA. OBLIGACIONES DE LAS PARTES. El arrendador se obliga a entregar el inmueble en buen estado de conservación y a garantizar el uso pacífico del mismo. El arrendatario se obliga a pagar el canon en la forma pactada, a cuidar el inmueble, a no subarrendar ni ceder el contrato sin autorización escrita del arrendador y a restituirlo en el mismo estado en que lo recibió, salvo el deterioro por el uso normal.",
      "",
      `SÉPTIMA. CLÁUSULAS ADICIONALES. ${
        adicionales.length > 0 ? `\n${enumerar(adicionales, "numero")}` : "No se pactan cláusulas adicionales."
      }`,
      "",
      "OCTAVA. NORMATIVIDAD APLICABLE. El presente contrato se rige por la Ley 820 de 2003, el Código Civil y las demás normas concordantes. Las cláusulas que resulten contrarias a normas imperativas se entenderán ajustadas a la ley.",
      "",
      "En constancia, las partes firman el presente contrato en dos ejemplares del mismo tenor y valor.",
      "",
      "",
      "__________________________________",
      "ARRENDADOR",
      dato(v, "arrendadorNombre", "[NOMBRE DEL ARRENDADOR]"),
      `C.C. / NIT: ${dato(v, "arrendadorDocumento", "[DOCUMENTO]")}`,
      "",
      "__________________________________",
      "ARRENDATARIO",
      dato(v, "arrendatarioNombre", "[NOMBRE DEL ARRENDATARIO]"),
      `C.C. / NIT: ${dato(v, "arrendatarioDocumento", "[DOCUMENTO]")}`,
    ];
    return lineas.join("\n");
  },
};
