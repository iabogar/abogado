import type { ImplementacionHerramienta } from "./tipos";
import {
  caucionMedidasCautelares,
  caducidadMediosControl,
  competenciaCuantia,
  desistimientoTacito,
  duracionMaximaProceso,
  prescripcionAcciones,
  remateJudicial,
  vencimientoTerminosPenal,
} from "./procesal";
import {
  aportesIndependientes,
  apoyoAprendiz,
  costoEmpleado,
  embargoSalario,
  horasExtras,
  incapacidadEnfermedadGeneral,
  licenciaMaternidadPaternidad,
  liquidacionParcial,
  pension049,
  pensionLey797,
  salarioIntegral,
  salarioNeto,
  sancionNoConsignarCesantias,
} from "./laboral";
import {
  agenciasEnDerecho,
  canonesArrendamiento,
  creditos446Cgp,
  ganancialesSociedadConyugal,
  incrementoCanonArrendamiento,
  indexacionIpc,
  lesionEnorme,
  legitimaLibreDisposicion,
  limiteClausulaPenal,
  liquidadorGeneral,
  moraPropiedadHorizontal,
  sentenciaAdministrativa,
  sumaUnica,
  tasaUsuraInteresMoratorio,
  uvtSmlmvPesos,
} from "./civil";
import {
  dosificacionPunitiva,
  libertadCondicional,
  lucroCesanteLesiones,
  lucroCesanteMuerte,
  privacionInjusta,
} from "./penal";
import {
  generadorContratoArrendamiento,
  generadorDerechoPeticion,
  generadorPagare,
  generadorPoder,
  generadorTutela,
} from "./generadores";

export type AreaHerramienta =
  | "procesal"
  | "generadores"
  | "laboral"
  | "civil"
  | "familia"
  | "penal";

export const ETIQUETAS_AREA: Record<AreaHerramienta, string> = {
  procesal: "Procesal",
  generadores: "Generadores",
  laboral: "Laboral",
  civil: "Civil",
  familia: "Familia",
  penal: "Penal",
};

export interface MetaHerramienta {
  id: string;
  area: AreaHerramienta;
  titulo: string;
  descripcion: string;
  norma: string;
  icono: string;
}

export interface HerramientaRegistrada extends MetaHerramienta {
  implementacion: ImplementacionHerramienta;
}

const TERMINOS: ImplementacionHerramienta = { tipo: "terminos" };
const CALENDARIO: ImplementacionHerramienta = { tipo: "calendario" };

export const HERRAMIENTAS: HerramientaRegistrada[] = [
  // ===== Procesal (10) =====
  {
    id: "calculadora-terminos",
    area: "procesal",
    titulo: "Calculadora de términos procesales",
    descripcion:
      "Suma o resta días hábiles judiciales teniendo en cuenta fines de semana, festivos, vacancia judicial, Semana Santa, Día de la Rama Judicial y suspensiones nacionales.",
    norma: "CGP art. 118; Ley 51 de 1983; Decreto 1660 de 1978; Ley 270 de 1996",
    icono: "Calendar",
    implementacion: TERMINOS,
  },
  {
    id: "calendario-judicial",
    area: "procesal",
    titulo: "Calendario judicial",
    descripcion:
      "Consulta los festivos nacionales, la vacancia judicial, la Semana Santa, el Día de la Rama Judicial y las suspensiones nacionales de términos.",
    norma: "Decreto 1660 de 1978; Ley 270 de 1996; Decreto 2766 de 1980",
    icono: "Calendar",
    implementacion: CALENDARIO,
  },
  {
    id: "calculadora-prescripcion",
    area: "procesal",
    titulo: "Prescripción de acciones",
    descripcion:
      "Calcula la fecha de prescripción según el tipo de acción civil, laboral, cambiaria o de seguro, con ajuste al siguiente día hábil.",
    norma: "Código Civil arts. 2536 y 2537; CST art. 488; Código de Comercio art. 789",
    icono: "Clock",
    implementacion: prescripcionAcciones,
  },
  {
    id: "calculadora-competencia",
    area: "procesal",
    titulo: "Competencia por cuantía",
    descripcion:
      "Determina la competencia civil o laboral según la cuantía en SMLMV y el año de causación.",
    norma: "CGP art. 25; Ley 2452 de 2025",
    icono: "Scale",
    implementacion: competenciaCuantia,
  },
  {
    id: "calculadora-vencimiento-terminos",
    area: "procesal",
    titulo: "Vencimiento de términos penales",
    descripcion:
      "Calcula los términos del proceso penal de la Ley 906 de 2004 según la fase y la regla de libertad.",
    norma: "Ley 906 de 2004, arts. 175 y 317",
    icono: "Clock",
    implementacion: vencimientoTerminosPenal,
  },
  {
    id: "calculadora-caducidad-medios-de-control",
    area: "procesal",
    titulo: "Caducidad de medios de control",
    descripcion:
      "Cuenta el término de caducidad de los medios de control del CPACA y muestra la fecha límite ajustada al día hábil siguiente.",
    norma: "CPACA art. 164 (Ley 1437 de 2011)",
    icono: "Calendar",
    implementacion: caducidadMediosControl,
  },
  {
    id: "calculadora-duracion-maxima-del-proceso",
    area: "procesal",
    titulo: "Duración máxima del proceso",
    descripcion:
      "Calcula la duración máxima de la primera y segunda instancia, con la prórroga opcional y el ajuste al día hábil.",
    norma: "CGP art. 121; Sentencia C-443 de 2019",
    icono: "Clock",
    implementacion: duracionMaximaProceso,
  },
  {
    id: "calculadora-desistimiento-tacito",
    area: "procesal",
    titulo: "Desistimiento tácito",
    descripcion:
      "Calcula los términos del desistimiento tácito por inactividad del proceso o por incumplimiento de la carga procesal.",
    norma: "CGP art. 317",
    icono: "FileText",
    implementacion: desistimientoTacito,
  },
  {
    id: "calculadora-caucion-medidas-cautelares",
    area: "procesal",
    titulo: "Caución para medidas cautelares",
    descripcion:
      "Liquida la caución exigida para medidas cautelares declarativas, ejecutivas o de quien se opone a la ejecución.",
    norma: "CGP arts. 590, 599 y 602",
    icono: "Shield",
    implementacion: caucionMedidasCautelares,
  },
  {
    id: "calculadora-remate-judicial",
    area: "procesal",
    titulo: "Remate judicial",
    descripcion:
      "Calcula el avalúo base, la licitación, el depósito y la aplicación del crédito en un remate judicial.",
    norma: "CGP arts. 444, 448, 451 y 455",
    icono: "Gavel",
    implementacion: remateJudicial,
  },

  // ===== Laboral y pensiones (13) =====
  {
    id: "calculadora-liquidacion-parcial",
    area: "laboral",
    titulo: "Liquidación laboral parcial",
    descripcion:
      "Liquida cesantías, intereses, prima de servicios y vacaciones por días trabajados, con auxilio de transporte cuando aplica.",
    norma: "CST arts. 186, 249 y 306; Ley 52 de 1975",
    icono: "Briefcase",
    implementacion: liquidacionParcial,
  },
  {
    id: "calculadora-horas-extras",
    area: "laboral",
    titulo: "Horas extras y recargos",
    descripcion:
      "Calcula horas extra diurnas, nocturnas, recargo nocturno ordinario y dominical o festivo con el divisor vigente.",
    norma: "CST arts. 168 y 179; Ley 2101 de 2021; Ley 2466 de 2025",
    icono: "Clock",
    implementacion: horasExtras,
  },
  {
    id: "calculadora-pension-ley797",
    area: "laboral",
    titulo: "Pensión de vejez (Ley 797)",
    descripcion:
      "Verifica edad y semanas de pensión de vejez según sexo y año de causación.",
    norma: "Ley 797 de 2003 art. 9; Ley 100 de 1993 art. 33; Sentencia C-197 de 2023",
    icono: "Users",
    implementacion: pensionLey797,
  },
  {
    id: "calculadora-pension-049",
    area: "laboral",
    titulo: "Pensión del Acuerdo 049 de 1990",
    descripcion:
      "Revisa el régimen de transición y las vías de 1.000 semanas en cualquier tiempo o 500 semanas en los últimos 20 años.",
    norma: "Acuerdo 049 de 1990 art. 12; Ley 100 de 1993 art. 36",
    icono: "Users",
    implementacion: pension049,
  },
  {
    id: "calculadora-embargo-de-salario",
    area: "laboral",
    titulo: "Embargo de salario",
    descripcion:
      "Calcula el máximo embargable del salario según se trate de deuda civil, alimentos o cooperativa.",
    norma: "CST arts. 154 a 156",
    icono: "Briefcase",
    implementacion: embargoSalario,
  },
  {
    id: "calculadora-salario-neto",
    area: "laboral",
    titulo: "Salario neto",
    descripcion:
      "Descuenta salud, pensión y solidaridad, y suma el auxilio de transporte para obtener el salario neto.",
    norma: "Ley 100 de 1993 arts. 20, 27 y 204; Decreto 1470 de 2025",
    icono: "Banknote",
    implementacion: salarioNeto,
  },
  {
    id: "calculadora-costo-de-un-empleado",
    area: "laboral",
    titulo: "Costo total de un empleado",
    descripcion:
      "Calcula el costo mensual del empleador con aportes, ARL, caja, parafiscales y provisiones prestacionales.",
    norma: "Ley 100 de 1993; Ley 21 de 1982; Ley 1607 de 2012",
    icono: "Coins",
    implementacion: costoEmpleado,
  },
  {
    id: "calculadora-aportes-independientes",
    area: "laboral",
    titulo: "Aportes de trabajadores independientes",
    descripcion:
      "Calcula salud, pensión, solidaridad y ARL sobre el ingreso base de cotización del 40 %.",
    norma: "Ley 2277 de 2022 art. 89; Ley 100 de 1993",
    icono: "Coins",
    implementacion: aportesIndependientes,
  },
  {
    id: "calculadora-salario-integral",
    area: "laboral",
    titulo: "Salario integral",
    descripcion:
      "Verifica el mínimo de 10 SMLMV más el 30 % prestacional y calcula la base de cotización del 70 %.",
    norma: "CST art. 132 num. 2; Ley 100 de 1993 art. 18",
    icono: "Briefcase",
    implementacion: salarioIntegral,
  },
  {
    id: "calculadora-apoyo-de-sostenimiento-aprendiz",
    area: "laboral",
    titulo: "Apoyo de sostenimiento para aprendices",
    descripcion:
      "Calcula el apoyo mensual mínimo del aprendiz según la etapa de formación y la modalidad.",
    norma: "CST art. 81 lit. d); Ley 2466 de 2025",
    icono: "GraduationCap",
    implementacion: apoyoAprendiz,
  },
  {
    id: "calculadora-licencia-de-maternidad-y-paternidad",
    area: "laboral",
    titulo: "Licencia de maternidad y paternidad",
    descripcion:
      "Liquida el valor de la licencia y calcula la duración, el último día y el regreso al trabajo.",
    norma: "CST art. 236; Ley 2114 de 2021",
    icono: "Baby",
    implementacion: licenciaMaternidadPaternidad,
  },
  {
    id: "calculadora-incapacidad-enfermedad-general",
    area: "laboral",
    titulo: "Incapacidad por enfermedad general",
    descripcion:
      "Liquida hasta 180 días de incapacidad con los porcentajes legales y el pago a cargo del empleador y la EPS.",
    norma: "CST art. 227; Decreto 780 de 2016; Sentencia C-543 de 2007",
    icono: "HeartPulse",
    implementacion: incapacidadEnfermedadGeneral,
  },
  {
    id: "calculadora-sancion-no-consignar-cesantias",
    area: "laboral",
    titulo: "Sanción por no consignar cesantías",
    descripcion:
      "Calcula un día de salario por cada día de retardo en la consignación de las cesantías.",
    norma: "Ley 50 de 1990 art. 99 num. 3",
    icono: "Briefcase",
    implementacion: sancionNoConsignarCesantias,
  },

  // ===== Civil, familia y créditos (15) =====
  {
    id: "calculadora-suma-unica",
    area: "civil",
    titulo: "Valor futuro y presente (suma única)",
    descripcion:
      "Calcula el valor presente o futuro de una suma de dinero con tasa anual y periodos en meses o años.",
    norma: "Matemática financiera; criterios jurisprudenciales de actualización",
    icono: "Scale",
    implementacion: sumaUnica,
  },
  {
    id: "calculadora-liquidador-general",
    area: "civil",
    titulo: "Liquidador general de créditos",
    descripcion:
      "Liquida capital e intereses simples o compuestos entre dos fechas con tasa efectiva anual.",
    norma: "Código Civil art. 1617; Código de Comercio art. 884",
    icono: "Calculator",
    implementacion: liquidadorGeneral,
  },
  {
    id: "calculadora-creditos-446-cgp",
    area: "civil",
    titulo: "Liquidación de créditos (art. 446 CGP)",
    descripcion:
      "Prepara la liquidación de capital e intereses para el traslado del artículo 446 del CGP y una eventual objeción.",
    norma: "CGP art. 446; Código Civil art. 1617",
    icono: "FileText",
    implementacion: creditos446Cgp,
  },
  {
    id: "calculadora-mora-ph",
    area: "civil",
    titulo: "Mora en propiedad horizontal",
    descripcion:
      "Liquida capital e intereses de mora de las cuotas de administración vencidas.",
    norma: "Ley 675 de 2001 art. 30",
    icono: "House",
    implementacion: moraPropiedadHorizontal,
  },
  {
    id: "calculadora-canones-arrendamiento",
    area: "civil",
    titulo: "Mora en cánones de arrendamiento",
    descripcion:
      "Liquida los cánones vencidos y sus intereses de mora desde cada fecha de vencimiento.",
    norma: "Ley 820 de 2003; Código Civil art. 1608",
    icono: "House",
    implementacion: canonesArrendamiento,
  },
  {
    id: "calculadora-indexacion",
    area: "civil",
    titulo: "Indexación con IPC",
    descripcion:
      "Actualiza un valor histórico con la serie mensual del IPC del DANE entre dos periodos.",
    norma: "IPC DANE base diciembre de 2018 = 100; jurisprudencia de indexación",
    icono: "Scale",
    implementacion: indexacionIpc,
  },
  {
    id: "calculadora-sentencia-administrativa",
    area: "civil",
    titulo: "Liquidación de sentencia administrativa",
    descripcion:
      "Actualiza la condena por IPC y liquida intereses DTF y comerciales moratorios desde la ejecutoria.",
    norma: "CPACA arts. 187, 192 y 195",
    icono: "Landmark",
    implementacion: sentenciaAdministrativa,
  },
  {
    id: "calculadora-incremento-canon-arrendamiento",
    area: "civil",
    titulo: "Incremento del canon de arrendamiento",
    descripcion:
      "Calcula el reajuste máximo por IPC y verifica el tope del 1 % del valor comercial del inmueble.",
    norma: "Ley 820 de 2003 arts. 18 y 20",
    icono: "House",
    implementacion: incrementoCanonArrendamiento,
  },
  {
    id: "calculadora-tasa-de-usura-interes-moratorio",
    area: "civil",
    titulo: "Tasa de usura e interés moratorio",
    descripcion:
      "Calcula 1,5 veces el interés bancario corriente y sus equivalencias mensual y diaria.",
    norma: "Código de Comercio art. 884; Código Penal art. 305",
    icono: "Scale",
    implementacion: tasaUsuraInteresMoratorio,
  },
  {
    id: "calculadora-limite-clausula-penal",
    area: "civil",
    titulo: "Límite de la cláusula penal",
    descripcion:
      "Determina el tope civil o comercial de la pena pactada y el exceso que puede pedirse rebajar.",
    norma: "Código Civil art. 1601; Código de Comercio art. 867",
    icono: "FileText",
    implementacion: limiteClausulaPenal,
  },
  {
    id: "calculadora-lesion-enorme",
    area: "civil",
    titulo: "Lesión enorme",
    descripcion:
      "Analiza si el precio de la compraventa configura lesión enorme y calcula el complemento o la restitución.",
    norma: "Código Civil arts. 1947 a 1954",
    icono: "Scale",
    implementacion: lesionEnorme,
  },
  {
    id: "calculadora-legitima-y-libre-disposicion-herencia",
    area: "familia",
    titulo: "Legítima y libre disposición de la herencia",
    descripcion:
      "Distribuye la mitad legitimaria y la mitad de libre disposición, incluyendo la porción conyugal cuando corresponde.",
    norma: "Código Civil arts. 1236, 1242 y 1249; Ley 1934 de 2018",
    icono: "Users",
    implementacion: legitimaLibreDisposicion,
  },
  {
    id: "calculadora-gananciales-sociedad-conyugal",
    area: "familia",
    titulo: "Gananciales de la sociedad conyugal",
    descripcion:
      "Calcula el activo líquido de la sociedad conyugal y la mitad de gananciales de cada cónyuge.",
    norma: "Código Civil arts. 1781, 1796, 1826 y 1830",
    icono: "Users",
    implementacion: ganancialesSociedadConyugal,
  },
  {
    id: "calculadora-agencias-en-derecho",
    area: "civil",
    titulo: "Agencias en derecho",
    descripcion:
      "Calcula el rango de honorarios según la cuantía, la instancia y la existencia de pretensiones en dinero.",
    norma: "Acuerdo PSAA16-10554 de 2016 arts. 2, 3 y 5",
    icono: "Gavel",
    implementacion: agenciasEnDerecho,
  },
  {
    id: "calculadora-uvt-smlmv-a-pesos",
    area: "civil",
    titulo: "Conversor UVT, SMLMV y pesos",
    descripcion:
      "Convierte cantidades entre UVT, salarios mínimos mensuales y pesos colombianos para cada año.",
    norma: "Resolución DIAN 000238 de 2025; Decreto 1469 de 2025",
    icono: "Coins",
    implementacion: uvtSmlmvPesos,
  },

  // ===== Penal y responsabilidad (5) =====
  {
    id: "calculadora-dosificacion-punitiva",
    area: "penal",
    titulo: "Dosificación punitiva",
    descripcion:
      "Estima la pena por cuartos, con tentativa, complicidad y rebajas por allanamiento o preacuerdo.",
    norma: "Código Penal arts. 27, 30, 60, 61, 351 y 352",
    icono: "Gavel",
    implementacion: dosificacionPunitiva,
  },
  {
    id: "calculadora-lucro-cesante-muerte",
    area: "penal",
    titulo: "Lucro cesante por muerte",
    descripcion:
      "Liquida el lucro cesante consolidado y futuro de cónyuge e hijos con la tabla de vida probable RV08.",
    norma: "Consejo de Estado, Sección Tercera; Resolución 1555 de 2010",
    icono: "Gavel",
    implementacion: lucroCesanteMuerte,
  },
  {
    id: "calculadora-lucro-cesante-lesiones",
    area: "penal",
    titulo: "Lucro cesante por lesiones",
    descripcion:
      "Liquida la renta afectada por la pérdida de capacidad laboral, consolidada y futura.",
    norma: "Consejo de Estado, Sección Tercera; Resolución 1555 de 2010",
    icono: "Gavel",
    implementacion: lucroCesanteLesiones,
  },
  {
    id: "calculadora-privacion-injusta",
    area: "penal",
    titulo: "Privación injusta de la libertad",
    descripcion:
      "Calcula los perjuicios morales en SMLMV según el tiempo de privación y los niveles de familiares.",
    norma: "Consejo de Estado, sentencia de unificación de 28 de agosto de 2014 (exp. 36149)",
    icono: "Gavel",
    implementacion: privacionInjusta,
  },
  {
    id: "calculadora-libertad-condicional",
    area: "penal",
    titulo: "Libertad condicional y redención de pena",
    descripcion:
      "Calcula las tres quintas partes de la pena con el tiempo físico y la redención por trabajo, estudio y enseñanza.",
    norma: "Código Penal art. 64; Ley 65 de 1993; Ley 2466 de 2025",
    icono: "Clock",
    implementacion: libertadCondicional,
  },

  // ===== Generadores de documentos (5) =====
  {
    id: "generador-derecho-peticion",
    area: "generadores",
    titulo: "Generador de derecho de petición",
    descripcion:
      "Crea un derecho de petición editable con hechos, peticiones, plazo legal y descarga en Word.",
    norma: "Constitución Política art. 23; Ley 1755 de 2015",
    icono: "FileText",
    implementacion: generadorDerechoPeticion,
  },
  {
    id: "generador-tutela",
    area: "generadores",
    titulo: "Generador de acción de tutela",
    descripcion:
      "Redacta una acción de tutela con derechos, hechos, pretensiones, pruebas y solicitud de medida provisional.",
    norma: "Constitución Política art. 86; Decreto 2591 de 1991",
    icono: "FileText",
    implementacion: generadorTutela,
  },
  {
    id: "generador-poder",
    area: "generadores",
    titulo: "Generador de poder",
    descripcion:
      "Genera un poder general o especial con las facultades y los datos del proceso judicial.",
    norma: "CGP arts. 74 y 77",
    icono: "FileText",
    implementacion: generadorPoder,
  },
  {
    id: "generador-pagare",
    area: "generadores",
    titulo: "Generador de pagaré",
    descripcion:
      "Redacta un pagaré con capital en letras, vencimiento, intereses de mora y cláusula aceleratoria opcional.",
    norma: "Código de Comercio arts. 621 y 622",
    icono: "FileText",
    implementacion: generadorPagare,
  },
  {
    id: "generador-contrato-arrendamiento",
    area: "generadores",
    titulo: "Generador de contrato de arrendamiento",
    descripcion:
      "Crea un contrato de arrendamiento de vivienda urbana con canon, duración, depósito y cláusulas adicionales.",
    norma: "Ley 820 de 2003; Código Civil",
    icono: "FileText",
    implementacion: generadorContratoArrendamiento,
  },
];

const MAPA_HERRAMIENTAS = new Map(HERRAMIENTAS.map((h) => [h.id, h]));

export function obtenerHerramienta(id: string): HerramientaRegistrada | null {
  return MAPA_HERRAMIENTAS.get(id) ?? null;
}
