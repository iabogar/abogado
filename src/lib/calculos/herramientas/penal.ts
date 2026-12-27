import type { ImplementacionCalculo, ResultadoCalculo } from "./tipos";
import type { Valores } from "./util";
import {
  aBooleano,
  aNumero,
  aTexto,
  diferenciaDias,
  edadEnFecha,
  fechaBonita,
  hoyIso,
  mesesConFraccion,
  numeroConFormato,
  parseFecha,
  pesos,
  porcentaje,
  sumarDias,
} from "./util";
import {
  OPCIONES_ANIO_SENTENCIA,
  tasaInteresPuroMensual,
  valorAnual,
  vidaProbableRestante,
} from "./datos";

function formatoPenaMeses(meses: number): string {
  if (!Number.isFinite(meses)) return "—";
  const total = Math.max(0, meses);
  const anios = Math.floor(total / 12);
  const resto = total - anios * 12;
  const partes: string[] = [];
  if (anios > 0) partes.push(`${numeroConFormato(anios, anios % 1 === 0 ? 0 : 1)} año${anios === 1 ? "" : "s"}`);
  if (resto > 0.005 || anios === 0) {
    partes.push(`${numeroConFormato(resto, resto % 1 === 0 ? 0 : 1)} mes${Math.abs(resto - 1) < 0.005 ? "" : "es"}`);
  }
  return `${partes.join(" ")} (${numeroConFormato(total, 2)} meses)`;
}

function etiquetaCuarto(cuarto: number, min: number, q: number, max: number): string {
  const inicio = min + (cuarto - 1) * q;
  const fin = cuarto === 4 ? max : inicio + q;
  return `Cuarto ${cuarto}: de ${formatoPenaMeses(inicio)} a ${formatoPenaMeses(fin)}`;
}

export const dosificacionPunitiva: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Estimar la pena",
  campos: [
    {
      key: "penaMinima",
      label: "Pena mínima del delito (meses)",
      tipo: "numero",
      placeholder: "Ej: 48",
      ayuda: "Límite mínimo del tipo penal, en meses. Convierte los años a meses (1 año = 12 meses).",
    },
    {
      key: "penaMaxima",
      label: "Pena máxima del delito (meses)",
      tipo: "numero",
      placeholder: "Ej: 108",
    },
    {
      key: "grado",
      label: "Grado de ejecución o participación",
      tipo: "select",
      opciones: [
        { valor: "autor", texto: "Autor (sin modificación del ámbito)" },
        { valor: "tentativa", texto: "Tentativa (art. 27 C.P.: mínimo × 1/2, máximo × 3/4)" },
        { valor: "complicidad", texto: "Complicidad (art. 30 C.P.: mínimo × 1/2, máximo × 5/6)" },
      ],
      defecto: "autor",
    },
    {
      key: "cuarto",
      label: "Circunstancias y cuarto aplicable (art. 61 C.P.)",
      tipo: "select",
      opciones: [
        { valor: "1", texto: "Primer cuarto: sin agravantes o solo con atenuantes" },
        { valor: "2", texto: "Segundo cuarto: concurren agravantes y atenuantes (preponderan atenuantes)" },
        { valor: "3", texto: "Tercer cuarto: concurren agravantes y atenuantes (preponderan agravantes)" },
        { valor: "4", texto: "Cuarto cuarto: solo existen agravantes" },
      ],
      defecto: "1",
    },
    {
      key: "rebaja",
      label: "Rebaja por allanamiento o preacuerdo",
      tipo: "select",
      opciones: [
        { valor: "ninguna", texto: "Sin rebaja" },
        { valor: "allanamiento_imputacion", texto: "Allanamiento a cargos / preacuerdo antes de la acusación (hasta 50 %)" },
        { valor: "preacuerdo_acusacion", texto: "Preacuerdo después de la acusación y antes de la preparatoria (hasta 1/3)" },
        { valor: "allanamiento_preparatoria", texto: "Allanamiento en audiencia preparatoria (hasta 33,3 %)" },
        { valor: "allanamiento_juicio", texto: "Allanamiento en juicio oral (hasta 16,7 %)" },
      ],
      defecto: "ninguna",
    },
  ],
  calcular(v: Valores): ResultadoCalculo {
    const penaMinima = aNumero(v.penaMinima);
    const penaMaxima = aNumero(v.penaMaxima);
    if (penaMinima <= 0 || penaMaxima <= 0) {
      return { error: "Ingresa la pena mínima y la pena máxima del delito, en meses, mayores a cero." };
    }
    if (penaMaxima < penaMinima) {
      return { error: "La pena máxima no puede ser inferior a la pena mínima." };
    }
    const grado = aTexto(v.grado) || "autor";
    const cuarto = Math.min(4, Math.max(1, Math.trunc(aNumero(v.cuarto) || 1)));
    const rebajaTipo = aTexto(v.rebaja) || "ninguna";
    let min = penaMinima;
    let max = penaMaxima;
    let etiquetaGrado = "Autor: el ámbito no se modifica";
    if (grado === "tentativa") {
      min = penaMinima * 0.5;
      max = penaMaxima * 0.75;
      etiquetaGrado = "Tentativa (art. 27 C.P.): mínimo × 1/2 y máximo × 3/4";
    } else if (grado === "complicidad") {
      min = penaMinima * 0.5;
      max = penaMaxima * (5 / 6);
      etiquetaGrado = "Complicidad (art. 30 C.P.): mínimo × 1/2 y máximo × 5/6";
    }
    const amplitud = max - min;
    const q = amplitud / 4;
    const inicioCuarto = min + (cuarto - 1) * q;
    const finCuarto = cuarto === 4 ? max : inicioCuarto + q;
    const rebajas: Record<string, { fraccion: number; etiqueta: string }> = {
      ninguna: { fraccion: 0, etiqueta: "Sin rebaja" },
      allanamiento_imputacion: { fraccion: 0.5, etiqueta: "Allanamiento o preacuerdo antes de la acusación: hasta 50 %" },
      preacuerdo_acusacion: { fraccion: 1 / 3, etiqueta: "Preacuerdo después de la acusación: hasta 1/3" },
      allanamiento_preparatoria: { fraccion: 1 / 3, etiqueta: "Allanamiento en preparatoria: hasta 33,3 %" },
      allanamiento_juicio: { fraccion: 1 / 6, etiqueta: "Allanamiento en juicio: hasta 16,7 %" },
    };
    const rebaja = rebajas[rebajaTipo] ?? rebajas.ninguna;
    const penaEstimada = inicioCuarto * (1 - rebaja.fraccion);
    return {
      destacado: {
        etiqueta: "Pena estimada en el punto mínimo del cuarto",
        valor: formatoPenaMeses(penaEstimada),
      },
      filas: [
        { etiqueta: "Pena mínima del tipo", valor: formatoPenaMeses(penaMinima) },
        { etiqueta: "Pena máxima del tipo", valor: formatoPenaMeses(penaMaxima) },
        { etiqueta: "Grado de ejecución o participación", valor: etiquetaGrado },
        { etiqueta: "Ámbito ajustado", valor: `De ${formatoPenaMeses(min)} a ${formatoPenaMeses(max)}` },
        { etiqueta: "Amplitud del ámbito", valor: formatoPenaMeses(amplitud) },
        { etiqueta: "Tamaño de cada cuarto", valor: formatoPenaMeses(q) },
        { etiqueta: "Cuarto aplicable", valor: etiquetaCuarto(cuarto, min, q, max) },
        { etiqueta: "Límite inferior del cuarto", valor: formatoPenaMeses(inicioCuarto) },
        { etiqueta: "Rebaja aplicada", valor: rebaja.etiqueta },
        { etiqueta: "Pena estimada", valor: formatoPenaMeses(penaEstimada), total: true },
      ],
      notas: [
        "Código Penal, arts. 60 y 61: el ámbito de movilidad entre el mínimo y el máximo se divide en cuatro cuartos iguales. El primer cuarto se aplica cuando no hay agravantes o solo hay atenuantes; el cuarto cuarto cuando solo hay agravantes; los cuartos segundo y tercero cuando concurren ambos, según cuál prepondere.",
        "Los arts. 27 y 30 del Código Penal reducen el ámbito para la tentativa y la complicidad antes de dividirlo en cuartos. El art. 351 permite rebajar hasta la mitad de la pena mínima por allanamiento o preacuerdo antes de la acusación; el art. 352, hasta un tercio después de la acusación y antes de la preparatoria.",
        "Esta estimación toma el punto mínimo del cuarto aplicable y aplica la rebaja máxima. El juez debe motivar la fijación dentro del cuarto y puede imponer una pena superior; además deben revisarse las circunstancias específicas, la dosificación por delitos concursales y las reglas especiales del tipo penal.",
        "No sustituye la dosificación judicial ni considera circunstancias de mayor punibilidad, delitos conexos, reiteración, ni sistemas especiales de dosificación.",
      ],
    };
  },
};

interface BeneficiarioLucro {
  titulo: string;
  detalle: string;
  rentaMensual: number;
  duracionMeses: number;
  consolidado: number;
  futuro: number;
  total: number;
}

function calcularRentasLucro(
  rentaMensual: number,
  duracionMeses: number,
  mesesConsolidados: number,
  tasaMensual: number
): { consolidado: number; futuro: number; total: number } {
  const totalMeses = Math.max(0, duracionMeses);
  const nConsolidado = Math.min(Math.max(0, mesesConsolidados), totalMeses);
  const nFuturo = Math.max(0, totalMeses - nConsolidado);
  const factorConsolidado = Math.pow(1 + tasaMensual, nConsolidado);
  const consolidado =
    nConsolidado > 0
      ? (rentaMensual * (factorConsolidado - 1)) / tasaMensual
      : 0;
  const futuro =
    nFuturo > 0
      ? (rentaMensual * (Math.pow(1 + tasaMensual, nFuturo) - 1)) /
        (tasaMensual * Math.pow(1 + tasaMensual, nFuturo))
      : 0;
  return { consolidado, futuro, total: consolidado + futuro };
}

function parseEdadesHijos(texto: string): number[] {
  const coincidencias = texto.match(/\d+(?:[.,]\d+)?/g) ?? [];
  return coincidencias
    .map((x) => Number(x.replace(",", ".")))
    .filter((n) => Number.isFinite(n) && n >= 0);
}

export const lucroCesanteMuerte: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Calcular lucro cesante",
  campos: [
    {
      key: "sexoVictima",
      label: "Sexo de la víctima directa",
      tipo: "select",
      opciones: [
        { valor: "F", texto: "Mujer" },
        { valor: "M", texto: "Hombre" },
      ],
      defecto: "F",
    },
    { key: "fechaNacimientoVictima", label: "Fecha de nacimiento de la víctima", tipo: "fecha" },
    { key: "fechaFallecimiento", label: "Fecha de fallecimiento", tipo: "fecha" },
    {
      key: "fechaCorte",
      label: "Fecha de corte o de liquidación",
      tipo: "fecha",
      ayuda: "Fecha hasta la cual se liquidan los perjuicios. Desde el fallecimiento hasta aquí se calcula el lucro cesante consolidado.",
    },
    {
      key: "ingresoMensual",
      label: "Ingreso mensual de la víctima (COP)",
      tipo: "numero",
      placeholder: "Ej: 1750905",
      ayuda: "Ingreso neto o promedio mensual debidamente acreditado. No se rellena automáticamente con el salario mínimo.",
    },
    {
      key: "incluirPrestaciones",
      label: "Adicionar el 25 % por prestaciones sociales y beneficios",
      tipo: "checkbox",
      ayuda: "Se aplica cuando el ingreso acreditado es el salario base y la jurisprudencia reconoce el factor prestacional; verifica el caso concreto.",
    },
    {
      key: "tieneConyuge",
      label: "La víctima tenía cónyuge o compañero(a) permanente con derecho",
      tipo: "checkbox",
    },
    {
      key: "sexoConyuge",
      label: "Sexo del cónyuge o compañero(a) permanente",
      tipo: "select",
      opciones: [
        { valor: "F", texto: "Mujer" },
        { valor: "M", texto: "Hombre" },
      ],
      defecto: "F",
    },
    {
      key: "fechaNacimientoConyuge",
      label: "Fecha de nacimiento del cónyuge o compañero(a) (si aplica)",
      tipo: "fecha",
    },
    {
      key: "edadesHijos",
      label: "Edades de los hijos al momento del fallecimiento",
      tipo: "textoLargo",
      placeholder: "Ej: 5, 10, 17 (una por línea o separadas por coma)",
      ayuda: "Solo hijos con vocación de dependencia. La liquidación proyecta el apoyo hasta los 25 años de cada hijo; los mayores de 25 no reciben este concepto salvo dependencia acreditada.",
    },
  ],
  calcular(v: Valores): ResultadoCalculo {
    const sexoVictima = aTexto(v.sexoVictima) === "M" ? "M" : "F";
    const nacimiento = aTexto(v.fechaNacimientoVictima);
    const fallecimiento = aTexto(v.fechaFallecimiento);
    const corte = aTexto(v.fechaCorte);
    const ingreso = aNumero(v.ingresoMensual);
    if (!parseFecha(nacimiento)) return { error: "Indica una fecha de nacimiento válida de la víctima." };
    if (!parseFecha(fallecimiento)) return { error: "Indica una fecha de fallecimiento válida." };
    if (!parseFecha(corte)) return { error: "Indica una fecha de corte o liquidación válida." };
    if (fallecimiento < nacimiento) return { error: "La fecha de fallecimiento no puede ser anterior al nacimiento." };
    if (corte < fallecimiento) return { error: "La fecha de corte no puede ser anterior al fallecimiento." };
    if (ingreso <= 0) return { error: "Ingresa un ingreso mensual mayor a cero." };
    const edadVictima = edadEnFecha(nacimiento, fallecimiento);
    const vidaVictima = vidaProbableRestante(edadVictima, sexoVictima);
    const vidaRestanteVictimaMeses = vidaVictima * 12;
    const incluirPrestaciones = aBooleano(v.incluirPrestaciones);
    const factorPrestaciones = incluirPrestaciones ? 1.25 : 1;
    // La víctima directa destina el 25 % de su ingreso a sus propios gastos.
    const rentaBase = ingreso * factorPrestaciones * 0.75;
    const tieneConyuge = aBooleano(v.tieneConyuge);
    const sexoConyuge = aTexto(v.sexoConyuge) === "M" ? "M" : "F";
    const nacimientoConyuge = aTexto(v.fechaNacimientoConyuge);
    const edadesHijos = parseEdadesHijos(aTexto(v.edadesHijos));
    if (tieneConyuge && !parseFecha(nacimientoConyuge)) {
      return { error: "Indica la fecha de nacimiento del cónyuge o compañero(a) permanente." };
    }
    if (tieneConyuge && nacimientoConyuge > fallecimiento) {
      return { error: "La fecha de nacimiento del cónyuge no puede ser posterior al fallecimiento." };
    }
    if (!tieneConyuge && edadesHijos.length === 0) {
      return { error: "Indica al menos un beneficiario: cónyuge o compañero(a), o edades de los hijos." };
    }
    const hijosMenores25 = edadesHijos.filter((edad) => edad < 25);
    if (tieneConyuge && hijosMenores25.length === 0 && edadesHijos.length > 0) {
      // Si todos los hijos superan 25 años, solo queda el cónyuge como beneficiario.
    }
    const tasaMensual = tasaInteresPuroMensual();
    const mesesConsolidados = Math.max(0, mesesConFraccion(fallecimiento, corte));
    const beneficiarios: BeneficiarioLucro[] = [];
    let totalGeneral = 0;

    const rentaConyuge = tieneConyuge
      ? hijosMenores25.length > 0
        ? rentaBase * 0.5
        : rentaBase
      : 0;
    if (tieneConyuge) {
      const edadConyuge = edadEnFecha(nacimientoConyuge, fallecimiento);
      const vidaConyuge = vidaProbableRestante(edadConyuge, sexoConyuge);
      const duracionAnios = Math.min(vidaVictima, vidaConyuge);
      const duracionMeses = duracionAnios * 12;
      const calculo = calcularRentasLucro(rentaConyuge, duracionMeses, mesesConsolidados, tasaMensual);
      beneficiarios.push({
        titulo: "Cónyuge o compañero(a) permanente",
        detalle: `Edad al fallecimiento: ${edadConyuge} años · vida probable ${numeroConFormato(vidaConyuge, 1)} años · duración ${numeroConFormato(duracionAnios, 1)} años (${numeroConFormato(duracionMeses, 1)} meses)`,
        rentaMensual: rentaConyuge,
        duracionMeses,
        ...calculo,
      });
      totalGeneral += calculo.total;
    }

    const rentaHijosTotal = hijosMenores25.length > 0
      ? tieneConyuge
        ? rentaBase * 0.5
        : rentaBase
      : 0;
    const rentaPorHijo = hijosMenores25.length > 0 ? rentaHijosTotal / hijosMenores25.length : 0;
    edadesHijos.forEach((edadHijo, indice) => {
      if (edadHijo >= 25) {
        beneficiarios.push({
          titulo: `Hijo ${indice + 1}`,
          detalle: `Edad al fallecimiento: ${numeroConFormato(edadHijo, 0)} años · sin proyección hasta los 25 años (0 meses); solo procede si se acredita dependencia económica`,
          rentaMensual: 0,
          duracionMeses: 0,
          consolidado: 0,
          futuro: 0,
          total: 0,
        });
        return;
      }
      const duracionAnios = 25 - edadHijo;
      const duracionMeses = duracionAnios * 12;
      const calculo = calcularRentasLucro(rentaPorHijo, duracionMeses, mesesConsolidados, tasaMensual);
      beneficiarios.push({
        titulo: `Hijo ${indice + 1}`,
        detalle: `Edad al fallecimiento: ${numeroConFormato(edadHijo, 0)} años · proyección hasta los 25 años: ${numeroConFormato(duracionAnios, 1)} años (${numeroConFormato(duracionMeses, 1)} meses)`,
        rentaMensual: rentaPorHijo,
        duracionMeses,
        ...calculo,
      });
      totalGeneral += calculo.total;
    });

    if (beneficiarios.length === 0) {
      return { error: "No hay beneficiarios con derecho a la proyección." };
    }

    const bloques = beneficiarios.map((b) => ({
      titulo: b.titulo,
      filas: [
        { etiqueta: "Condición", valor: b.detalle },
        { etiqueta: "Renta mensual asignada", valor: pesos(b.rentaMensual) },
        { etiqueta: "Lucro cesante consolidado", valor: pesos(b.consolidado) },
        { etiqueta: "Lucro cesante futuro", valor: pesos(b.futuro) },
        { etiqueta: "Total beneficiario", valor: pesos(b.total), total: true as const },
      ],
    }));

    return {
      destacado: { etiqueta: "Lucro cesante total", valor: pesos(totalGeneral) },
      filas: [
        { etiqueta: "Ingreso mensual base", valor: pesos(ingreso) },
        { etiqueta: "Factor prestacional aplicado", valor: incluirPrestaciones ? "25 % adicional" : "Sin adicional" },
        { etiqueta: "Deducción por gastos propios de la víctima (25 %)", valor: pesos(-ingreso * factorPrestaciones * 0.25) },
        { etiqueta: "Renta mensual disponible para beneficiarios", valor: pesos(rentaBase) },
        { etiqueta: "Edad de la víctima al fallecimiento", valor: `${edadVictima} años` },
        { etiqueta: "Vida probable restante (RV08)", valor: `${numeroConFormato(vidaVictima, 1)} años (${numeroConFormato(vidaRestanteVictimaMeses, 1)} meses)` },
        { etiqueta: "Periodo consolidado (fallecimiento a corte)", valor: `${numeroConFormato(mesesConsolidados, 2)} meses` },
        { etiqueta: "Tasa de interés puro mensual (6 % E.A.)", valor: porcentaje(tasaMensual * 100, 4) },
        { etiqueta: "Total lucro cesante", valor: pesos(totalGeneral), total: true },
      ],
      bloques,
      notas: [
        "Metodología actuarial de la jurisprudencia de la Sección Tercera del Consejo de Estado: se liquida el lucro cesante consolidado entre el fallecimiento y la fecha de corte, y el futuro desde esa fecha hasta el término de la vida probable de la víctima, con interés técnico puro del 6 % efectivo anual (i = (1,06)^(1/12) − 1 ≈ 0,004867 mensual).",
        "Se descuenta el 25 % que la víctima destinaba a sus propios gastos. Si se marca el factor prestacional se adiciona el 25 % al ingreso base, conforme a la jurisprudencia laboral y de responsabilidad aplicable al caso.",
        "Vida probable restante tomada de la tabla RV08 (Resolución 1555 de 2010). La duración para el cónyuge o compañero(a) es la menor entre su vida probable y la de la víctima; para los hijos se proyecta hasta los 25 años, salvo dependencia acreditada.",
        "Con cónyuge e hijos menores de 25 años la renta se distribuye 50 % para el cónyuge y 50 % entre los hijos; si solo hay uno de esos grupos, recibe el 100 %. La existencia de compañero(a) permanente, la dependencia económica y el reconocimiento de beneficiarios deben probarse.",
        "No incluye daño emergente, perjuicios morales, daño a la vida en relación ni gastos médicos o funerarios. Es un cálculo orientativo y no sustituye la liquidación judicial pericial.",
      ],
    };
  },
};

export const lucroCesanteLesiones: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Calcular lucro cesante",
  campos: [
    {
      key: "sexo",
      label: "Sexo de la víctima",
      tipo: "select",
      opciones: [
        { valor: "F", texto: "Mujer" },
        { valor: "M", texto: "Hombre" },
      ],
      defecto: "F",
    },
    { key: "fechaNacimiento", label: "Fecha de nacimiento", tipo: "fecha" },
    { key: "fechaAccidente", label: "Fecha del accidente o del daño", tipo: "fecha" },
    { key: "fechaLiquidacion", label: "Fecha de corte o liquidación", tipo: "fecha" },
    {
      key: "pcl",
      label: "Porcentaje de pérdida de capacidad laboral (PCL) (%)",
      tipo: "porcentaje",
      placeholder: "Ej: 30",
      ayuda: "Porcentaje de incapacidad permanente reconocido por la junta o el perito.",
    },
    {
      key: "ingresoMensual",
      label: "Ingreso mensual de la víctima (COP)",
      tipo: "numero",
      placeholder: "Ej: 1750905",
    },
    {
      key: "incluirPrestaciones",
      label: "Adicionar el 25 % por prestaciones sociales",
      tipo: "checkbox",
      ayuda: "Aplica cuando el ingreso acreditado es salario base y se reconoce el factor prestacional.",
    },
  ],
  calcular(v: Valores): ResultadoCalculo {
    const sexo = aTexto(v.sexo) === "M" ? "M" : "F";
    const nacimiento = aTexto(v.fechaNacimiento);
    const accidente = aTexto(v.fechaAccidente);
    const liquidacion = aTexto(v.fechaLiquidacion);
    const pcl = aNumero(v.pcl);
    const ingreso = aNumero(v.ingresoMensual);
    if (!parseFecha(nacimiento)) return { error: "Indica una fecha de nacimiento válida." };
    if (!parseFecha(accidente)) return { error: "Indica una fecha válida del accidente o daño." };
    if (!parseFecha(liquidacion)) return { error: "Indica una fecha de corte o liquidación válida." };
    if (accidente < nacimiento) return { error: "La fecha del accidente no puede ser anterior al nacimiento." };
    if (liquidacion < accidente) return { error: "La fecha de liquidación no puede ser anterior al accidente." };
    if (pcl <= 0 || pcl > 100) return { error: "El porcentaje de PCL debe ser mayor a 0 y no superar 100 %." };
    if (ingreso <= 0) return { error: "Ingresa un ingreso mensual mayor a cero." };
    const edadAccidente = edadEnFecha(nacimiento, accidente);
    const vidaProbable = vidaProbableRestante(edadAccidente, sexo);
    const vidaMeses = vidaProbable * 12;
    const incluirPrestaciones = aBooleano(v.incluirPrestaciones);
    const factorPrestaciones = incluirPrestaciones ? 1.25 : 1;
    const rentaAfectada = ingreso * factorPrestaciones * (pcl / 100);
    const tasaMensual = tasaInteresPuroMensual();
    const mesesConsolidados = Math.max(0, mesesConFraccion(accidente, liquidacion));
    const nConsolidado = Math.min(mesesConsolidados, vidaMeses);
    const nFuturo = Math.max(0, vidaMeses - nConsolidado);
    const factorConsolidado = Math.pow(1 + tasaMensual, nConsolidado);
    const consolidado =
      nConsolidado > 0
        ? (rentaAfectada * (factorConsolidado - 1)) / tasaMensual
        : 0;
    const futuro =
      nFuturo > 0
        ? (rentaAfectada * (Math.pow(1 + tasaMensual, nFuturo) - 1)) /
          (tasaMensual * Math.pow(1 + tasaMensual, nFuturo))
        : 0;
    const total = consolidado + futuro;
    return {
      destacado: { etiqueta: "Lucro cesante total", valor: pesos(total) },
      filas: [
        { etiqueta: "Ingreso mensual base", valor: pesos(ingreso) },
        { etiqueta: "Factor prestacional", valor: incluirPrestaciones ? "25 % adicional" : "Sin adicional" },
        { etiqueta: "Pérdida de capacidad laboral (PCL)", valor: porcentaje(pcl, 1) },
        { etiqueta: "Renta mensual afectada", valor: pesos(rentaAfectada) },
        { etiqueta: "Edad al accidente", valor: `${edadAccidente} años` },
        { etiqueta: "Vida probable restante (RV08)", valor: `${numeroConFormato(vidaProbable, 1)} años (${numeroConFormato(vidaMeses, 1)} meses)` },
        { etiqueta: "Periodo consolidado (accidente a liquidación)", valor: `${numeroConFormato(nConsolidado, 2)} meses` },
        { etiqueta: "Periodo futuro", valor: `${numeroConFormato(nFuturo, 2)} meses` },
        { etiqueta: "Tasa de interés puro mensual (6 % E.A.)", valor: porcentaje(tasaMensual * 100, 4) },
        { etiqueta: "Lucro cesante consolidado", valor: pesos(consolidado) },
        { etiqueta: "Lucro cesante futuro", valor: pesos(futuro) },
        { etiqueta: "Total", valor: pesos(total), total: true },
      ],
      notas: [
        "Fórmulas de la jurisprudencia de la Sección Tercera del Consejo de Estado: consolidado = S × ((1 + i)^n − 1) ÷ i y futuro = S × ((1 + i)^n − 1) ÷ (i × (1 + i)^n), con i = 0,004867 mensual (6 % efectivo anual).",
        "S es la renta mensual afectada: ingreso acreditado × factor prestacional (si aplica) × porcentaje de pérdida de capacidad laboral.",
        "La vida probable restante se toma de la tabla RV08 (Resolución 1555 de 2010) según la edad y el sexo al momento del accidente o daño. El periodo futuro se calcula hasta agotar esa vida probable.",
        "El porcentaje de PCL debe estar debidamente certificado y corresponder a la incapacidad permanente que afecta la capacidad productiva. No incluye daño emergente, perjuicios morales, daño fisiológico ni gastos médicos.",
      ],
    };
  },
};

const NIVELES_PRIVACION: { nivel: number; etiqueta: string; porcentaje: number }[] = [
  { nivel: 1, etiqueta: "Nivel 1: víctima directa, cónyuge o compañero(a) permanente y familiares en primer grado (padres, hijos)", porcentaje: 100 },
  { nivel: 2, etiqueta: "Nivel 2: familiares en segundo grado (abuelos, nietos, hermanos)", porcentaje: 50 },
  { nivel: 3, etiqueta: "Nivel 3: familiares en tercer grado (tíos, sobrinos)", porcentaje: 35 },
  { nivel: 4, etiqueta: "Nivel 4: familiares en cuarto grado (primos) y afines en segundo grado", porcentaje: 25 },
  { nivel: 5, etiqueta: "Nivel 5: terceros damnificados", porcentaje: 15 },
];

function topeSmlmvPrivacion(meses: number): number {
  if (meses > 18) return 100;
  if (meses > 12) return 90;
  if (meses > 9) return 80;
  if (meses > 6) return 70;
  if (meses > 3) return 50;
  if (meses > 1) return 35;
  return 15;
}

export const privacionInjusta: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Calcular perjuicios morales",
  campos: [
    {
      key: "anioSentencia",
      label: "Año de la sentencia",
      tipo: "select",
      opciones: OPCIONES_ANIO_SENTENCIA,
      defecto: "2026",
      ayuda: "Los perjuicios se expresan en salarios mínimos del año de la sentencia.",
    },
    { key: "fechaInicio", label: "Fecha de inicio de la privación de la libertad", tipo: "fecha" },
    { key: "fechaFin", label: "Fecha de libertad o cesación de la privación", tipo: "fecha" },
    {
      key: "domiciliaria",
      label: "La privación fue en modalidad domiciliaria o con detención domiciliaria",
      tipo: "checkbox",
      ayuda: "La jurisprudencia ha discutido si la modalidad domiciliaria reduce o no el perjuicio moral; el cálculo lo deja como nota para el caso concreto.",
    },
    {
      key: "nivel1",
      label: "Personas en nivel 1 (incluida la víctima directa)",
      tipo: "numero",
      placeholder: "1",
      defecto: "1",
      ayuda: "Cuenta a la víctima directa y a cónyuge, compañero(a) permanente, padres e hijos. Mínimo 1.",
    },
    { key: "nivel2", label: "Personas en nivel 2", tipo: "numero", placeholder: "0", ayuda: "Abuelos, nietos y hermanos." },
    { key: "nivel3", label: "Personas en nivel 3", tipo: "numero", placeholder: "0", ayuda: "Tíos y sobrinos." },
    { key: "nivel4", label: "Personas en nivel 4", tipo: "numero", placeholder: "0", ayuda: "Primos y afines en segundo grado." },
    { key: "nivel5", label: "Personas en nivel 5", tipo: "numero", placeholder: "0", ayuda: "Terceros damnificados." },
  ],
  calcular(v: Valores): ResultadoCalculo {
    const anio = Math.trunc(aNumero(v.anioSentencia)) || 2026;
    const inicio = aTexto(v.fechaInicio);
    const fin = aTexto(v.fechaFin);
    if (!parseFecha(inicio)) return { error: "Indica una fecha de inicio válida." };
    if (!parseFecha(fin)) return { error: "Indica una fecha de libertad o cesación válida." };
    if (fin < inicio) return { error: "La fecha de cesación no puede ser anterior al inicio de la privación." };
    const valor = valorAnual(anio);
    const smlmv = valor.smlmv;
    const dias = diferenciaDias(inicio, fin);
    const meses = dias / 30.4167;
    const topeVictima = topeSmlmvPrivacion(meses);
    const valorVictima = topeVictima * smlmv;
    const conteo: Record<number, number> = {
      1: Math.max(1, Math.trunc(aNumero(v.nivel1))),
      2: Math.max(0, Math.trunc(aNumero(v.nivel2))),
      3: Math.max(0, Math.trunc(aNumero(v.nivel3))),
      4: Math.max(0, Math.trunc(aNumero(v.nivel4))),
      5: Math.max(0, Math.trunc(aNumero(v.nivel5))),
    };
    const filas: { etiqueta: string; valor: string; total?: boolean }[] = [
      { etiqueta: "Duración de la privación", valor: `${dias} días · ${numeroConFormato(meses, 2)} meses` },
      { etiqueta: "Salario mínimo del año de la sentencia", valor: pesos(smlmv) },
      { etiqueta: "Víctima directa (nivel 1)", valor: `${topeVictima} SMLMV · ${pesos(valorVictima)}` },
    ];
    let totalSmlmv = 0;
    for (const nivel of NIVELES_PRIVACION) {
      const personas = conteo[nivel.nivel];
      const valorPersona = topeVictima * (nivel.porcentaje / 100);
      const subtotalSmlmv = valorPersona * personas;
      totalSmlmv += subtotalSmlmv;
      filas.push({
        etiqueta: nivel.etiqueta,
        valor: `${personas} persona${personas === 1 ? "" : "s"} × ${nivel.porcentaje} % = ${numeroConFormato(valorPersona, 1)} SMLMV c/u · ${pesos(subtotalSmlmv * smlmv)}`,
      });
    }
    const totalCop = totalSmlmv * smlmv;
    filas.push({ etiqueta: "Total perjuicios morales", valor: `${numeroConFormato(totalSmlmv, 1)} SMLMV · ${pesos(totalCop)}`, total: true });
    return {
      destacado: {
        etiqueta: "Perjuicios morales totales",
        valor: pesos(totalCop),
      },
      filas,
      notas: [
        "Consejo de Estado, Sección Tercera, sentencia de unificación del 28 de agosto de 2014 (exp. 36149): por privación injusta de la libertad, el perjuicio moral de la víctima directa se reconoce en salarios mínimos según el tiempo de privación: más de 18 meses, 100 SMLMV; más de 12 y hasta 18, 90; más de 9 y hasta 12, 80; más de 6 y hasta 9, 70; más de 3 y hasta 6, 50; más de 1 y hasta 3, 35; y hasta 1 mes, 15.",
        "Por cada familiar o tercero damnificado se reconoce un porcentaje del monto de la víctima directa según el nivel de cercanía: 100 % nivel 1; 50 % nivel 2; 35 % nivel 3; 25 % nivel 4; y 15 % nivel 5. El nivel 1 incluye a la víctima directa.",
        "La tabla se expresa en SMLMV del año de la sentencia. Los montos están sujetos a la prueba del daño, al parentesco o relación afectiva y al arbitrio judicial; no se incluyen lucro cesante, daño emergente ni daño a la salud.",
        ...(aBooleano(v.domiciliaria)
          ? ["Se marcó que la privación fue domiciliaria: revisa la jurisprudencia aplicable sobre la intensidad del perjuicio moral en esa modalidad."]
          : []),
        ...(valor.publicado ? [] : [`No hay salario mínimo publicado para ${anio}; se usó el último valor disponible.`]),
      ],
    };
  },
};

export const libertadCondicional: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Calcular libertad condicional",
  campos: [
    {
      key: "penaMeses",
      label: "Pena impuesta (meses)",
      tipo: "numero",
      placeholder: "Ej: 60",
      ayuda: "Convierte años a meses: 1 año = 12 meses. La pena se toma en días a razón de 30 días por mes.",
    },
    {
      key: "fechaInicio",
      label: "Fecha desde la que está privado de la libertad",
      tipo: "fecha",
      ayuda: "Si hubo interrupciones, usa una fecha que refleje solo el tiempo efectivo de privación.",
    },
    {
      key: "diasTrabajo",
      label: "Días de trabajo certificados",
      tipo: "numero",
      placeholder: "0",
      ayuda: "Jornadas de hasta 8 horas. La redención depende del régimen aplicable.",
    },
    {
      key: "esquemaTrabajo",
      label: "Regla de redención por trabajo",
      tipo: "select",
      opciones: [
        { valor: "nueva", texto: "Dos días por cada tres de trabajo (Ley 2466 de 2025)" },
        { valor: "antigua", texto: "Un día por cada dos de trabajo (regla anterior)" },
      ],
      defecto: "nueva",
    },
    {
      key: "diasEstudio",
      label: "Días de estudio certificados",
      tipo: "numero",
      placeholder: "0",
      ayuda: "Cada 6 horas de estudio cuentan como un día. Se abona un día de reclusión por cada dos días de estudio.",
    },
    {
      key: "horasEnsenanza",
      label: "Horas de enseñanza certificadas",
      tipo: "numero",
      placeholder: "0",
      ayuda: "Cada 4 horas de enseñanza equivalen a un día de estudio para efectos de la redención.",
    },
  ],
  calcular(v: Valores): ResultadoCalculo {
    const penaMeses = aNumero(v.penaMeses);
    const inicio = aTexto(v.fechaInicio);
    if (penaMeses <= 0) return { error: "Ingresa una pena impuesta mayor a cero." };
    if (!parseFecha(inicio)) return { error: "Indica una fecha válida de inicio de la privación." };
    const hoy = hoyIso();
    if (inicio > hoy) return { error: "La fecha de inicio de la privación no puede ser futura." };
    const diasPena = penaMeses * 30;
    const tresQuintas = diasPena * (3 / 5);
    const tiempoFisico = Math.max(0, diferenciaDias(inicio, hoy));
    const esquema = aTexto(v.esquemaTrabajo) === "antigua" ? "antigua" : "nueva";
    const diasTrabajo = Math.max(0, aNumero(v.diasTrabajo));
    const redencionTrabajo =
      esquema === "nueva" ? Math.floor((diasTrabajo * 2) / 3) : Math.floor(diasTrabajo / 2);
    const diasEstudio = Math.max(0, aNumero(v.diasEstudio));
    const horasEnsenanza = Math.max(0, aNumero(v.horasEnsenanza));
    const diasEnsenanzaEquivalentes = horasEnsenanza / 4;
    const diasEstudioTotales = diasEstudio + diasEnsenanzaEquivalentes;
    const redencionEstudio = Math.floor(diasEstudioTotales / 2);
    const redencionTotal = redencionTrabajo + redencionEstudio;
    const totalCumplido = tiempoFisico + redencionTotal;
    const faltan = Math.max(0, tresQuintas - totalCumplido);
    const diasRestantes = Math.ceil(faltan);
    const fechaCumplimiento = sumarDias(hoy, diasRestantes);
    const yaCumple = faltan <= 0;
    return {
      destacado: {
        etiqueta: yaCumple ? "Ya cumple las tres quintas partes" : "Cumple las tres quintas partes el",
        valor: yaCumple ? `${fechaBonita(hoy)} (según el tiempo acreditado)` : fechaBonita(fechaCumplimiento),
      },
      filas: [
        { etiqueta: "Pena impuesta", valor: `${numeroConFormato(penaMeses, 2)} meses (${numeroConFormato(diasPena, 0)} días)` },
        { etiqueta: "Tres quintas partes de la pena", valor: `${numeroConFormato(tresQuintas, 1)} días` },
        { etiqueta: "Tiempo físico de privación hasta hoy", valor: `${numeroConFormato(tiempoFisico, 0)} días` },
        { etiqueta: `Redención por trabajo (${esquema === "nueva" ? "2 por cada 3" : "1 por cada 2"})`, valor: `${numeroConFormato(redencionTrabajo, 0)} días (${numeroConFormato(diasTrabajo, 0)} días certificados)` },
        { etiqueta: "Redención por estudio y enseñanza", valor: `${numeroConFormato(redencionEstudio, 0)} días (${numeroConFormato(diasEstudioTotales, 2)} días de estudio equivalentes)` },
        { etiqueta: "Redención total", valor: `${numeroConFormato(redencionTotal, 0)} días` },
        { etiqueta: "Total cumplido", valor: `${numeroConFormato(totalCumplido, 1)} días` },
        { etiqueta: "Falta para las tres quintas partes", valor: `${numeroConFormato(faltan, 1)} días` },
        { etiqueta: "Fecha estimada de cumplimiento", valor: yaCumple ? "Ya se cumple" : fechaBonita(fechaCumplimiento), total: true },
      ],
      notas: [
        "Código Penal, art. 64 (modificado por la Ley 1709 de 2014): la libertad condicional procede cuando se ha cumplido al menos las tres quintas partes de la pena impuesta.",
        "Redención por trabajo: la Ley 2466 de 2025, art. 19, establece dos días de redención por cada tres días de trabajo (vigente desde el 25 de junio de 2025; revisar C-030 de 2026). La regla anterior de la Ley 65 de 1993, art. 82, reconocía un día por cada dos días de trabajo, con jornadas de hasta 8 horas.",
        "Redención por estudio: un día de reclusión por cada dos días de estudio, entendiendo por día de estudio 6 horas; cada 4 horas de enseñanza equivalen a un día de estudio (Ley 65 de 1993, arts. 82 y 85; Decreto 1142 de 1979; Ley 2466 de 2025).",
        "Cumplir las tres quintas partes es solo el primer requisito: también deben cumplirse las demás condiciones del art. 64 (buena conducta, ausencia de condenas pendientes, reparación a las víctimas, etc.). La redención requiere reconocimiento del juez de ejecución de penas y no se aplica automáticamente.",
        "El cálculo toma el tiempo físico transcurrido desde la fecha indicada hasta hoy y supone continuidad sin interrupciones. No sustituye la liquidación oficial de penas ni el cómputo judicial.",
      ],
    };
  },
};
