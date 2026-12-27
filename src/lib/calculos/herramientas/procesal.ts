import type { ImplementacionCalculo, ResultadoCalculo } from "./tipos";
import type { Valores } from "./util";
import {
  aBooleano,
  aNumero,
  aTexto,
  diferenciaDias,
  fechaBonita,
  hoyIso,
  pesos,
  porcentaje,
  redondear,
  sumarAnios,
  sumarDias,
  sumarMeses,
} from "./util";
import {
  esInhabilJudicial,
  siguienteDiaHabil,
  sumarDiasHabilesDetalle,
} from "./calendario";
import { OPCIONES_ANIO_IPC, valorAnual } from "./datos";

function ajustarSiInhabil(fecha: string): { fecha: string; ajustada: boolean } {
  if (!fecha) return { fecha: "", ajustada: false };
  if (esInhabilJudicial(fecha)) {
    return { fecha: siguienteDiaHabil(fecha), ajustada: true };
  }
  return { fecha, ajustada: false };
}

function estadoPlazo(fechaFinal: string): string {
  if (!fechaFinal) return "";
  const restantes = diferenciaDias(hoyIso(), fechaFinal);
  if (restantes < 0) return `Vencido hace ${Math.abs(restantes)} días`;
  if (restantes === 0) return "Vence hoy";
  return `Faltan ${restantes} días`;
}

const OPCIONES_PRESCRIPCION = [
  { valor: "ejecutiva", texto: "Acción ejecutiva (cobro de título) — 5 años" },
  { valor: "ordinaria", texto: "Acción ordinaria — 10 años" },
  { valor: "extracontractual", texto: "Daño extracontractual contra terceros civilmente responsables — 3 años" },
  { valor: "real", texto: "Acción reivindicatoria u otra acción real — 10 años" },
  { valor: "laboral", texto: "Acciones derivadas del contrato de trabajo — 3 años" },
  { valor: "mesadas", texto: "Mesadas pensionales (atrasos) — 3 años" },
  { valor: "cambiaria", texto: "Acción cambiaria directa (letra de cambio o pagaré) — 3 años" },
  { valor: "factura", texto: "Acción cambiaria de la factura — 3 años" },
  { valor: "seguro_ordinaria", texto: "Contrato de seguro (prescripción ordinaria) — 2 años" },
  { valor: "seguro_extraordinaria", texto: "Contrato de seguro (prescripción extraordinaria) — 5 años" },
  { valor: "penal", texto: "Acción penal (término mínimo de referencia) — 5 años" },
];

interface DatoPrescripcion {
  anios: number;
  norma: string;
  nota: string;
}

const DATOS_PRESCRIPCION: Record<string, DatoPrescripcion> = {
  ejecutiva: {
    anios: 5,
    norma: "Código Civil, art. 2536",
    nota: "La acción ejecutiva prescribe en 5 años; si prescribe, se convierte en ordinaria por 5 años más (art. 2536).",
  },
  ordinaria: { anios: 10, norma: "Código Civil, art. 2536", nota: "Acción ordinaria: 10 años." },
  extracontractual: {
    anios: 3,
    norma: "Código Civil, art. 2358",
    nota: "Aplica a la acción contra terceros civilmente responsables; contra el autor directo rige la prescripción ordinaria de 10 años.",
  },
  real: { anios: 10, norma: "Código Civil, arts. 2532 y 2536", nota: "Acción reivindicatoria u otra acción real: 10 años." },
  laboral: {
    anios: 3,
    norma: "CST, arts. 488 y 489",
    nota: "Corre desde que cada derecho se hizo exigible; el reclamo escrito al empleador interrumpe el término una sola vez.",
  },
  mesadas: {
    anios: 3,
    norma: "CST, art. 488",
    nota: "Cada mesada pensional prescribe a los 3 años desde que se hizo exigible.",
  },
  cambiaria: {
    anios: 3,
    norma: "Código de Comercio, art. 789",
    nota: "Acción cambiaria directa desde el vencimiento; la de regreso y la del cheque tienen términos especiales.",
  },
  factura: {
    anios: 3,
    norma: "Código de Comercio; Ley 1231 de 2006",
    nota: "Acción cambiaria derivada de la factura: 3 años desde el vencimiento.",
  },
  seguro_ordinaria: {
    anios: 2,
    norma: "Código de Comercio, art. 1081",
    nota: "Corre desde que el interesado conoció o debió conocer el hecho que da origen al derecho.",
  },
  seguro_extraordinaria: {
    anios: 5,
    norma: "Código de Comercio, art. 1081",
    nota: "Corre desde que nace el derecho y obra contra toda clase de personas.",
  },
  penal: {
    anios: 5,
    norma: "Código Penal, art. 83",
    nota: "Referencia mínima. En materia penal el término depende de la pena máxima del delito; usa la calculadora de prescripción penal para el cálculo detallado.",
  },
};

export const prescripcionAcciones: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Calcular prescripción",
  campos: [
    {
      key: "tipo",
      label: "Tipo de acción",
      tipo: "select",
      opciones: OPCIONES_PRESCRIPCION,
      defecto: "ejecutiva",
    },
    {
      key: "fechaInicio",
      label: "Fecha de inicio del plazo",
      tipo: "fecha",
      ayuda: "Fecha en que la obligación se hizo exigible, ocurrió el daño o venció el título.",
    },
  ],
  calcular(v: Valores): ResultadoCalculo {
    const fecha = aTexto(v.fechaInicio);
    if (!fecha) return { error: "Indica la fecha de inicio del plazo." };
    const dato = DATOS_PRESCRIPCION[aTexto(v.tipo)] ?? DATOS_PRESCRIPCION.ejecutiva;
    const vencimiento = sumarAnios(fecha, dato.anios);
    if (!vencimiento) return { error: "La fecha de inicio no es válida." };
    const final = ajustarSiInhabil(vencimiento);
    const filas = [
      { etiqueta: "Plazo", valor: `${dato.anios} años` },
      { etiqueta: "Norma", valor: dato.norma },
      { etiqueta: "Inicio del plazo", valor: fechaBonita(fecha) },
      { etiqueta: "Fecha calculada", valor: fechaBonita(vencimiento) },
    ];
    if (final.ajustada) {
      filas.push({
        etiqueta: "Primer día hábil siguiente (si el último día es inhábil)",
        valor: fechaBonita(final.fecha),
      });
    }
    return {
      destacado: { etiqueta: "Fecha de prescripción", valor: fechaBonita(final.fecha) },
      filas,
      notas: [
        dato.nota,
        estadoPlazo(final.fecha) + ".",
        "No se descuentan interrupciones ni suspensiones. La presentación de la demanda interrumpe solo si se notifica oportunamente (CGP, art. 94).",
        "Los plazos de meses y años vencen el mismo día del mes o año correspondiente; si es inhábil, pasan al primer día hábil siguiente (Ley 4 de 1913, art. 62).",
      ],
    };
  },
};

export const competenciaCuantia: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Clasificar cuantía",
  campos: [
    {
      key: "jurisdiccion",
      label: "Jurisdicción o asunto",
      tipo: "select",
      opciones: [
        { valor: "civil", texto: "Civil (procesos declarativos y ejecutivos)" },
        { valor: "sucesiones", texto: "Sucesiones (familia)" },
        { valor: "laboral", texto: "Laboral" },
      ],
      defecto: "civil",
    },
    {
      key: "cuantia",
      label: "Cuantía del proceso (COP)",
      tipo: "numero",
      placeholder: "Ej: 80000000",
      ayuda: "Valor de todas las pretensiones al presentar la demanda, sin intereses ni frutos posteriores (CGP, art. 26).",
    },
    {
      key: "anio",
      label: "Año en que presentas la demanda",
      tipo: "select",
      opciones: OPCIONES_ANIO_IPC.filter((o) => Number(o.valor) >= 2018),
      defecto: "2026",
    },
  ],
  calcular(v: Valores): ResultadoCalculo {
    const cuantia = aNumero(v.cuantia);
    if (cuantia <= 0) return { error: "Ingresa una cuantía mayor a cero." };
    const anio = Number(aTexto(v.anio)) || 2026;
    const valor = valorAnual(anio);
    const smlmv = valor.smlmv;
    const enSmlmv = cuantia / smlmv;
    const jurisdiccion = aTexto(v.jurisdiccion);
    const notas: string[] = [
      `SMLMV ${anio}: ${pesos(smlmv)} (${valor.publicado ? "valor publicado" : "se usa el último valor disponible; verifica el decreto del año"}).`,
    ];
    let clasificacion = "";
    let juez = "";
    const filas: { etiqueta: string; valor: string }[] = [];

    if (jurisdiccion === "laboral") {
      if (enSmlmv <= 40) {
        clasificacion = "Mínima cuantía";
        juez = "Juez Laboral Municipal (donde no exista, el del Circuito), en primera instancia";
      } else {
        clasificacion = "Mayor cuantía";
        juez = "Juez Laboral del Circuito, en primera instancia";
      }
      filas.push({ etiqueta: "Umbral", valor: `40 SMLMV = ${pesos(40 * smlmv)}` });
      notas.push(
        "Ley 2452 de 2025, art. 13: mínima cuantía hasta 40 SMLMV ante el Juez Laboral Municipal (o del Circuito donde no exista); mayor cuantía por encima de 40 SMLMV ante el Juez Laboral del Circuito. Los procesos iniciados antes del 2 de abril de 2026 siguen el régimen anterior (límite de 20 SMLMV)."
      );
    } else {
      if (enSmlmv <= 40) clasificacion = "Mínima cuantía";
      else if (enSmlmv <= 150) clasificacion = "Menor cuantía";
      else clasificacion = "Mayor cuantía";

      if (jurisdiccion === "sucesiones") {
        juez =
          clasificacion === "Mayor cuantía"
            ? "Juez de Familia, en primera instancia"
            : "Juez Civil Municipal, en primera instancia";
        notas.push("Sucesiones: CGP, arts. 17 num. 2, 18 num. 4 y 22 num. 9. La mínima y la menor cuantía van al Juez Civil Municipal y la mayor al Juez de Familia.");
      } else if (clasificacion === "Mínima cuantía") {
        juez = "Juez Civil Municipal, o el de Pequeñas Causas y Competencia Múltiple donde exista, en única instancia";
      } else if (clasificacion === "Menor cuantía") {
        juez = "Juez Civil Municipal, en primera instancia";
      } else {
        juez = "Juez Civil del Circuito, en primera instancia";
      }
      filas.push(
        { etiqueta: "40 SMLMV", valor: pesos(40 * smlmv) },
        { etiqueta: "150 SMLMV", valor: pesos(150 * smlmv) }
      );
      notas.push(
        "Clasificación por cuantía: hasta 40 SMLMV mínima; más de 40 y hasta 150 SMLMV menor; más de 150 SMLMV mayor (CGP, art. 25). Reglas de competencia: CGP, arts. 17, 18 y 20."
      );
    }

    return {
      destacado: { etiqueta: clasificacion, valor: juez },
      filas: [
        { etiqueta: "Cuantía", valor: pesos(cuantia) },
        { etiqueta: "Equivalente en SMLMV", valor: `${enSmlmv.toLocaleString("es-CO", { maximumFractionDigits: 2 })} SMLMV` },
        ...filas,
        { etiqueta: "Clasificación", valor: clasificacion },
      ],
      notas: [
        ...notas,
        "No considera factores de competencia por naturaleza, subjetivo, territorial o de conexión, ni asuntos atribuidos a un juez específico con independencia de la cuantía.",
      ],
    };
  },
};

const OPCIONES_TERMINO_PENAL = [
  { valor: "acusacion", texto: "Acusación o preclusión, desde la formulación de imputación (art. 175) — 90 días" },
  { valor: "preparatoria", texto: "Audiencia preparatoria, desde la formulación de acusación (art. 175) — 45 días" },
  { valor: "juicio", texto: "Inicio del juicio oral, desde que termina la audiencia preparatoria (art. 175) — 45 días" },
  { valor: "libertad_acusacion", texto: "Libertad sin escrito de acusación, desde la imputación (art. 317 num. 4) — 60 días" },
  { valor: "libertad_juicio", texto: "Libertad sin inicio del juicio, desde la presentación del escrito de acusación (art. 317 num. 5) — 120 días" },
  { valor: "libertad_fallo", texto: "Libertad sin lectura de fallo, desde el inicio del juicio (art. 317 num. 6) — 150 días" },
];

export const vencimientoTerminosPenal: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Calcular vencimiento",
  campos: [
    { key: "tipo", label: "Tipo de término", tipo: "select", opciones: OPCIONES_TERMINO_PENAL, defecto: "acusacion" },
    {
      key: "fechaInicio",
      label: "Fecha de inicio del término",
      tipo: "fecha",
      ayuda: "Fecha de la imputación, de la audiencia de acusación, de presentación del escrito o del inicio del juicio, según el término.",
    },
    {
      key: "especial",
      label: "Aplica el régimen especial (justicia penal especializada, 3 o más procesados, actos de corrupción o delitos listados)",
      tipo: "checkbox",
      ayuda: "Para acusar (art. 175) pasa de 90 a 120 días; los términos de libertad (art. 317, par. 1) se duplican. Los términos de 45 días no cambian.",
    },
  ],
  calcular(v: Valores): ResultadoCalculo {
    const inicio = aTexto(v.fechaInicio);
    if (!inicio) return { error: "Indica la fecha de inicio del término." };
    const tipo = aTexto(v.tipo);
    const especial = aBooleano(v.especial);
    const basePorTipo: Record<string, { dias: number; duplica: boolean; norma: string }> = {
      acusacion: { dias: 90, duplica: false, norma: "Ley 906 de 2004, art. 175" },
      preparatoria: { dias: 45, duplica: false, norma: "Ley 906 de 2004, art. 175" },
      juicio: { dias: 45, duplica: false, norma: "Ley 906 de 2004, art. 175" },
      libertad_acusacion: { dias: 60, duplica: true, norma: "Ley 906 de 2004, art. 317, num. 4" },
      libertad_juicio: { dias: 120, duplica: true, norma: "Ley 906 de 2004, art. 317, num. 5" },
      libertad_fallo: { dias: 150, duplica: true, norma: "Ley 906 de 2004, art. 317, num. 6" },
    };
    const dato = basePorTipo[tipo] ?? basePorTipo.acusacion;
    let dias = dato.dias;
    if (especial) {
      if (tipo === "acusacion") dias = 120;
      else if (dato.duplica) dias = dato.dias * 2;
    }
    const vence = sumarDias(inicio, dias);
    if (!vence) return { error: "La fecha de inicio no es válida." };
    const faltan = diferenciaDias(hoyIso(), vence);
    return {
      destacado: {
        etiqueta: "Fecha de vencimiento",
        valor: fechaBonita(vence),
      },
      filas: [
        { etiqueta: "Término", valor: `${dias} días corridos` },
        { etiqueta: "Norma", valor: dato.norma },
        { etiqueta: "Inicio", valor: fechaBonita(inicio) },
        { etiqueta: "Fecha calculada", valor: fechaBonita(vence) },
      ],
      notas: [
        faltan >= 0 ? `Faltan ${faltan} días para la fecha calculada.` : `La fecha calculada pasó hace ${Math.abs(faltan)} días.`,
        "El cálculo cuenta días corridos desde la fecha que ingresas; no descuenta maniobras dilatorias ni suspensiones por fuerza mayor (art. 317, parágrafos 2 y 3).",
        "En el régimen especial, para acusar el término pasa a 120 días y los términos de libertad se duplican (120, 240 y 300 días); los términos de 45 días de preparatoria y juicio oral no cambian.",
        "Este resultado es orientativo y no determina por sí solo la libertad; verifica el cómputo con el expediente.",
      ],
    };
  },
};

const OPCIONES_CADUCIDAD = [
  { valor: "nulidad_restablecimiento", texto: "Nulidad y restablecimiento del derecho — 4 meses" },
  { valor: "actos_previos", texto: "Nulidad de actos previos a la celebración del contrato — 4 meses" },
  { valor: "reparacion_directa", texto: "Reparación directa — 2 años" },
  { valor: "contractuales", texto: "Controversias contractuales — 2 años" },
  { valor: "repeticion", texto: "Repetición — 5 años" },
  { valor: "electoral", texto: "Nulidad electoral — 30 días" },
  { valor: "nulidad_simple", texto: "Nulidad simple — en cualquier tiempo" },
];

const DATOS_CADUCIDAD: Record<string, { meses?: number; dias?: number; literal: string; norma: string; nota: string }> = {
  nulidad_restablecimiento: {
    meses: 4,
    literal: "art. 164, num. 2, lit. d)",
    norma: "CPACA (Ley 1437 de 2011), art. 164",
    nota: "Cuatro meses desde el día siguiente a la comunicación, notificación, ejecución o publicación del acto.",
  },
  actos_previos: {
    meses: 4,
    literal: "art. 164, num. 2, lit. c)",
    norma: "CPACA (Ley 1437 de 2011), art. 164",
    nota: "Cuatro meses desde el día siguiente a la comunicación, notificación, ejecución o publicación del acto previo al contrato.",
  },
  reparacion_directa: {
    meses: 24,
    literal: "art. 164, num. 2, lit. i)",
    norma: "CPACA (Ley 1437 de 2011), art. 164",
    nota: "Dos años desde el día siguiente a la acción u omisión causante del daño, o desde que el demandante tuvo o debió tener conocimiento del mismo si fue posterior.",
  },
  contractuales: {
    meses: 24,
    literal: "art. 164, num. 2, lit. j)",
    norma: "CPACA (Ley 1437 de 2011), art. 164",
    nota: "Dos años desde el día siguiente a los motivos de hecho o de derecho que sirven de fundamento a la demanda. En contratos puede variar según la liquidación o el punto de partida especial.",
  },
  repeticion: {
    meses: 60,
    literal: "art. 164, num. 2, lit. l)",
    norma: "CPACA, art. 164 (modificado por la Ley 2195 de 2022)",
    nota: "Cinco años desde el día siguiente al pago.",
  },
  electoral: {
    dias: 30,
    literal: "art. 164, num. 2, lit. a)",
    norma: "CPACA (Ley 1437 de 2011), art. 164",
    nota: "Treinta días desde el día siguiente a la notificación o publicación del acto electoral, según el caso.",
  },
  nulidad_simple: {
    literal: "art. 164, num. 1, lit. a)",
    norma: "CPACA (Ley 1437 de 2011), art. 164",
    nota: "La nulidad simple puede pedirse en cualquier tiempo.",
  },
};

export const caducidadMediosControl: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Calcular caducidad",
  campos: [
    { key: "medio", label: "Medio de control", tipo: "select", opciones: OPCIONES_CADUCIDAD, defecto: "nulidad_restablecimiento" },
    {
      key: "fechaHecho",
      label: "Fecha del acto, del daño, del hecho o del pago",
      tipo: "fecha",
      ayuda: "Notificación o publicación del acto, día del daño, hecho que origina la controversia o fecha del pago.",
    },
  ],
  calcular(v: Valores): ResultadoCalculo {
    const fecha = aTexto(v.fechaHecho);
    if (!fecha) return { error: "Indica la fecha del acto, del daño, del hecho o del pago." };
    const clave = aTexto(v.medio);
    const dato = DATOS_CADUCIDAD[clave] ?? DATOS_CADUCIDAD.nulidad_restablecimiento;
    if (!dato.meses && !dato.dias) {
      if (dato.literal === "art. 164, num. 1, lit. a)") {
        return {
          destacado: { etiqueta: "No caduca", valor: "Puede demandarse en cualquier tiempo" },
          filas: [
            { etiqueta: "Norma", valor: dato.norma },
            { etiqueta: "Fecha del acto", valor: fechaBonita(fecha) },
          ],
          notas: [dato.nota],
        };
      }
    }
    const inicio = sumarDias(fecha, 1);
    if (!inicio) return { error: "La fecha no es válida." };
    const vencimiento = dato.meses ? sumarMeses(inicio, dato.meses) : sumarDias(inicio, dato.dias ?? 0);
    const final = ajustarSiInhabil(vencimiento);
    const termino = dato.meses
      ? `${dato.meses} meses`
      : `${dato.dias} días`;
    return {
      destacado: { etiqueta: "Último día para demandar", valor: fechaBonita(final.fecha) },
      filas: [
        { etiqueta: "Término", valor: termino },
        { etiqueta: "Norma", valor: `${dato.norma} (${dato.literal})` },
        { etiqueta: "Empieza a correr", valor: fechaBonita(inicio) },
        { etiqueta: "Vencimiento por calendario", valor: fechaBonita(vencimiento) },
        ...(final.ajustada
          ? [{ etiqueta: "Se corre al primer día hábil", valor: fechaBonita(final.fecha) }]
          : []),
      ],
      notas: [
        dato.nota,
        estadoPlazo(final.fecha) + ".",
        "La solicitud de conciliación extrajudicial suspende el término por una sola vez hasta que se firme el acta, se expida la constancia o pasen tres meses (Ley 2220 de 2022, art. 56). Esa suspensión no está aplicada en el cálculo.",
        "Los plazos de meses y años se cuentan según el calendario; si el último día es feriado, fin de semana o de vacancia judicial, se extiende hasta el primer día hábil (Ley 4 de 1913, art. 62).",
      ],
    };
  },
};

export const duracionMaximaProceso: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Calcular término",
  campos: [
    {
      key: "instancia",
      label: "Instancia",
      tipo: "select",
      opciones: [
        { valor: "primera", texto: "Primera o única instancia — 1 año" },
        { valor: "segunda", texto: "Segunda instancia — 6 meses" },
      ],
      defecto: "primera",
    },
    {
      key: "fechaInicio",
      label: "Fecha de inicio",
      tipo: "fecha",
      ayuda: "Primera instancia: notificación del auto admisorio o del mandamiento ejecutivo al demandado. Segunda: recepción del expediente en la secretaría.",
    },
    {
      key: "prorroga",
      label: "El juez prorrogó el término por seis meses",
      tipo: "checkbox",
      ayuda: "La prórroga es excepcional, por una sola vez y hasta por seis meses más, mediante auto que no admite recurso.",
    },
  ],
  calcular(v: Valores): ResultadoCalculo {
    const fecha = aTexto(v.fechaInicio);
    if (!fecha) return { error: "Indica la fecha de inicio del término." };
    const esSegunda = aTexto(v.instancia) === "segunda";
    const baseMeses = esSegunda ? 6 : 12;
    const meses = baseMeses + (aBooleano(v.prorroga) ? 6 : 0);
    const inicio = sumarDias(fecha, 1);
    const vencimiento = sumarMeses(inicio, meses);
    if (!vencimiento) return { error: "La fecha de inicio no es válida." };
    const final = ajustarSiInhabil(vencimiento);
    return {
      destacado: { etiqueta: "Vencimiento del término para decidir", valor: fechaBonita(final.fecha) },
      filas: [
        { etiqueta: "Término total", valor: `${meses} meses` },
        { etiqueta: "Empieza a correr", valor: fechaBonita(inicio) },
        { etiqueta: "Vencimiento por calendario", valor: fechaBonita(vencimiento) },
        ...(final.ajustada ? [{ etiqueta: "Se corre al primer día hábil", valor: fechaBonita(final.fecha) }] : []),
      ],
      notas: [
        "CGP, art. 121: un año para sentencia de primera o única instancia desde la notificación del auto admisorio o mandamiento ejecutivo; seis meses en segunda instancia desde la recepción del expediente. El juez puede prorrogar una sola vez hasta por seis meses más.",
        estadoPlazo(final.fecha) + ".",
        "No incluye interrupciones ni suspensiones del proceso por causa legal. Tampoco aplica el plazo de seis meses del juez que recibe el proceso después de la pérdida de competencia.",
        "La pérdida de competencia no opera de forma automática: conforme a la sentencia C-443 de 2019, una parte debe solicitarla y la nulidad debe alegarse antes de la sentencia.",
        "Los términos de meses y años vencen el mismo día en que empezaron a correr; si es inhábil, se extienden al primer día hábil siguiente (CGP, art. 118).",
      ],
    };
  },
};

export const desistimientoTacito: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Calcular plazo",
  campos: [
    {
      key: "caso",
      label: "Caso del artículo 317 del CGP",
      tipo: "select",
      opciones: [
        { valor: "carga", texto: "El juez requirió cumplir una carga procesal — 30 días" },
        { valor: "inactivo", texto: "Proceso inactivo en la secretaría — 1 año" },
        { valor: "sentencia", texto: "Inactivo con sentencia ejecutoriada o auto que ordena seguir adelante la ejecución — 2 años" },
      ],
      defecto: "inactivo",
    },
    {
      key: "fechaInicio",
      label: "Fecha de inicio",
      tipo: "fecha",
      ayuda: "Con requerimiento: fecha de notificación por estado. Por inactividad: última notificación, diligencia o actuación.",
    },
  ],
  calcular(v: Valores): ResultadoCalculo {
    const fecha = aTexto(v.fechaInicio);
    if (!fecha) return { error: "Indica la fecha de inicio del plazo." };
    const caso = aTexto(v.caso);
    if (caso === "carga") {
      const detalle = sumarDiasHabilesDetalle(fecha, 30, "adelante");
      if (!detalle.fecha) return { error: "La fecha de inicio no es válida." };
      return {
        destacado: { etiqueta: "Vencimiento del término de 30 días hábiles", valor: fechaBonita(detalle.fecha) },
        filas: [
          { etiqueta: "Término", valor: "30 días hábiles" },
          { etiqueta: "Inicio", valor: fechaBonita(fecha) },
          { etiqueta: "Vencimiento", valor: fechaBonita(detalle.fecha) },
          { etiqueta: "Días saltados", valor: `${detalle.saltados} (${detalle.finDeSemana} fines de semana, ${detalle.festivos} festivos, ${detalle.vacancia} vacancia, ${detalle.otros} otros)` },
        ],
        notas: [
          "CGP, art. 317, num. 1: el juez ordena cumplir la carga dentro de los treinta (30) días siguientes mediante providencia notificada por estado; vencido el término sin cumplirla, declara el desistimiento tácito y condena en costas.",
          estadoPlazo(detalle.fecha) + ".",
          "El requerimiento no procede para iniciar las diligencias de notificación del auto admisorio o del mandamiento de pago cuando estén pendientes las medidas cautelares previas.",
        ],
      };
    }
    const anios = caso === "sentencia" ? 2 : 1;
    const inicio = sumarDias(fecha, 1);
    const vencimiento = sumarAnios(inicio, anios);
    const final = ajustarSiInhabil(vencimiento);
    return {
      destacado: { etiqueta: "El plazo de inactividad se cumple el", valor: fechaBonita(final.fecha) },
      filas: [
        { etiqueta: "Término", valor: `${anios} año${anios > 1 ? "s" : ""}` },
        { etiqueta: "Empieza a correr", valor: fechaBonita(inicio) },
        { etiqueta: "Vencimiento por calendario", valor: fechaBonita(vencimiento) },
        ...(final.ajustada ? [{ etiqueta: "Se corre al primer día hábil", valor: fechaBonita(final.fecha) }] : []),
      ],
      notas: [
        "CGP, art. 317, num. 2: el proceso o actuación que permanezca inactivo durante un año en primera o única instancia se termina por desistimiento tácito sin requerimiento previo. Si hay sentencia ejecutoriada a favor del demandante o auto que ordena seguir adelante la ejecución, el plazo es de dos años.",
        "Cualquier actuación, de oficio o a petición de parte, interrumpe el término y lo hace empezar de nuevo. No se cuenta el tiempo de suspensión por acuerdo de las partes.",
        estadoPlazo(final.fecha) + ".",
      ],
    };
  },
};

export const caucionMedidasCautelares: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Calcular caución",
  campos: [
    {
      key: "tipo",
      label: "Quién presta la caución",
      tipo: "select",
      opciones: [
        { valor: "declarativo", texto: "Demandante que pide medidas cautelares en proceso declarativo — 20 %" },
        { valor: "ejecutante", texto: "Ejecutante a quien le piden caución por las medidas (art. 599) — hasta 10 %" },
        { valor: "ejecutado", texto: "Ejecutado que quiere impedir o levantar embargos (art. 602) — 150 %" },
      ],
      defecto: "declarativo",
    },
    {
      key: "valor",
      label: "Valor de las pretensiones o de la ejecución (COP)",
      tipo: "numero",
      placeholder: "Ej: 100000000",
      ayuda: "En el ejecutivo, el valor actual de la ejecución: capital, intereses y costas a la fecha.",
    },
  ],
  calcular(v: Valores): ResultadoCalculo {
    const valor = aNumero(v.valor);
    if (valor <= 0) return { error: "Ingresa el valor de las pretensiones o de la ejecución." };
    const tipo = aTexto(v.tipo);
    const porcentajeAplicado = tipo === "ejecutante" ? 10 : tipo === "ejecutado" ? 150 : 20;
    const monto = (valor * porcentajeAplicado) / 100;
    let titulo = "Caución";
    let nota = "";
    if (tipo === "declarativo") {
      titulo = "Caución del 20 %";
      nota =
        "CGP, art. 590, num. 2: el demandante debe prestar caución equivalente al 20 % del valor de las pretensiones estimadas en la demanda. El juez puede aumentarla o disminuirla cuando lo considere razonable. No se requiere caución para embargos y secuestros después de la sentencia favorable de primera instancia.";
    } else if (tipo === "ejecutante") {
      titulo = "Caución de hasta el 10 %";
      nota =
        "CGP, art. 599: el ejecutado que proponga excepciones de mérito o el tercero afectado puede pedir que el ejecutante preste caución hasta por el 10 % del valor actual de la ejecución, dentro de los 15 días siguientes a la notificación del auto que la ordene. No procede cuando el ejecutante es entidad financiera, vigilada por la Superintendencia Financiera o entidad de derecho público.";
    } else {
      titulo = "Caución del 150 %";
      nota =
        "CGP, art. 602: el ejecutado puede evitar o levantar embargos y secuestros si presta caución por el valor actual de la ejecución aumentado en un 50 %, es decir, el 150 % de ese valor.";
    }
    return {
      destacado: { etiqueta: titulo, valor: pesos(monto) },
      filas: [
        { etiqueta: "Valor base", valor: pesos(valor) },
        { etiqueta: "Porcentaje", valor: porcentaje(porcentajeAplicado) },
        { etiqueta: "Valor de la caución", valor: pesos(monto), total: true },
      ],
      notas: [
        nota,
        "No incluye el costo de la póliza judicial, que depende de la aseguradora.",
        "El juez puede modular el monto en los casos en que la ley lo autoriza; verifica la providencia que fija la caución.",
      ],
    };
  },
};

export const remateJudicial: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Calcular base y depósito",
  campos: [
    {
      key: "tipoAvaluo",
      label: "Valor que conoces",
      tipo: "select",
      opciones: [
        { valor: "catastral", texto: "Avalúo catastral del inmueble" },
        { valor: "aprobado", texto: "Avalúo aprobado en el proceso" },
      ],
      defecto: "catastral",
    },
    {
      key: "valor",
      label: "Valor (COP)",
      tipo: "numero",
      placeholder: "Ej: 200000000",
    },
  ],
  calcular(v: Valores): ResultadoCalculo {
    const valor = aNumero(v.valor);
    if (valor <= 0) return { error: "Ingresa un avalúo mayor a cero." };
    const esCatastral = aTexto(v.tipoAvaluo) === "catastral";
    const avaluo = esCatastral ? valor * 1.5 : valor;
    const base = avaluo * 0.7;
    const deposito = avaluo * 0.4;
    return {
      destacado: { etiqueta: "Depósito para hacer postura (40 %)", valor: pesos(deposito) },
      filas: [
        ...(esCatastral
          ? [
              { etiqueta: "Avalúo catastral", valor: pesos(valor) },
              { etiqueta: "Avalúo para el remate (catastral + 50 %)", valor: pesos(avaluo) },
            ]
          : [{ etiqueta: "Avalúo aprobado en el proceso", valor: pesos(avaluo) }]),
        { etiqueta: "Base de la licitación (70 % del avalúo)", valor: pesos(base) },
        { etiqueta: "Depósito para hacer postura (40 % del avalúo)", valor: pesos(deposito), total: true },
      ],
      notas: [
        "CGP, art. 444, num. 4: en inmuebles el avalúo es el catastral incrementado en un 50 %, salvo que quien lo aporta presente un dictamen idóneo para establecer el precio real.",
        "CGP, arts. 448 y 451: la base de la licitación es el 70 % del avalúo; quien pretenda hacer postura consigna previamente el 40 % del avalúo a órdenes del juzgado. El único ejecutante o acreedor de mejor derecho puede rematar por cuenta de su crédito sin consignar, si el crédito equivale al menos al 40 % del avalúo; si no, consigna la diferencia.",
        "No incluye licitaciones posteriores si la primera queda desierta, ni el saldo del precio, impuestos y gastos de quien se adjudica el bien.",
      ],
    };
  },
};
