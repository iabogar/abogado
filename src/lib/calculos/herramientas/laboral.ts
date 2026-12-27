import type { ImplementacionCalculo, ResultadoCalculo } from "./tipos";
import type { Valores } from "./util";
import {
  aBooleano,
  aNumero,
  aTexto,
  dias360,
  fechaBonita,
  hoyIso,
  numeroConFormato,
  pesos,
  porcentaje,
  redondear,
  sumarDias,
} from "./util";
import { OPCIONES_ANIO_IPC, smlmvDe, auxilioDe, valorAnual } from "./datos";

const TASAS_ARL: Record<string, number> = {
  "1": 0.522,
  "2": 1.044,
  "3": 2.436,
  "4": 4.35,
  "5": 6.96,
};

const OPCIONES_ARL = [
  { valor: "0", texto: "Sin ARL / no aplica" },
  { valor: "1", texto: "Clase I (0,522 %)" },
  { valor: "2", texto: "Clase II (1,044 %)" },
  { valor: "3", texto: "Clase III (2,436 %)" },
  { valor: "4", texto: "Clase IV (4,35 %)" },
  { valor: "5", texto: "Clase V (6,96 %)" },
];

function solidaridadPorcentaje(ibc: number, smlmv: number): number {
  const sm = ibc / smlmv;
  if (sm < 4) return 0;
  if (sm < 16) return 1;
  if (sm < 17) return 1.2;
  if (sm < 18) return 1.4;
  if (sm < 19) return 1.6;
  if (sm < 20) return 1.8;
  return 2;
}

function opcionesAnio(desde = 2020): { valor: string; texto: string }[] {
  return OPCIONES_ANIO_IPC.filter((o) => Number(o.valor) >= desde);
}

export const liquidacionParcial: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Calcular liquidación",
  campos: [
    { key: "salario", label: "Salario mensual (COP)", tipo: "numero", placeholder: "Ej: 1750905" },
    {
      key: "dias",
      label: "Días trabajados",
      tipo: "numero",
      placeholder: "Entre 1 y 360",
      ayuda: "Liquida tiempo parcial o fracción de año. El máximo es 360 días (un año).",
    },
    {
      key: "anio",
      label: "Año de referencia",
      tipo: "select",
      opciones: opcionesAnio(2023),
      defecto: "2026",
      ayuda: "Define el salario mínimo y el auxilio de transporte que se usan como referencia.",
    },
  ],
  calcular(v: Valores): ResultadoCalculo {
    const salario = aNumero(v.salario);
    const dias = Math.trunc(aNumero(v.dias));
    const anio = Number(aTexto(v.anio)) || 2026;
    if (salario <= 0) return { error: "Ingresa un salario mensual mayor a cero." };
    if (dias <= 0 || dias > 360) return { error: "Los días trabajados deben estar entre 1 y 360." };
    const valor = valorAnual(anio);
    const smlmv = valor.smlmv;
    const auxilio = valor.auxilioTransporte;
    const aplicaAuxilio = salario <= 2 * smlmv;
    const basePrestaciones = salario + (aplicaAuxilio ? auxilio : 0);
    const cesantias = (basePrestaciones * dias) / 360;
    const intereses = (cesantias * dias * 0.12) / 360;
    const prima = (basePrestaciones * dias) / 360;
    const vacaciones = (salario * dias) / 720;
    const total = cesantias + intereses + prima + vacaciones;
    return {
      destacado: { etiqueta: `Total liquidación · ${dias} días`, valor: pesos(total) },
      filas: [
        { etiqueta: "Cesantías (CST, art. 249)", valor: pesos(cesantias) },
        { etiqueta: "Intereses a las cesantías (12 % anual)", valor: pesos(intereses) },
        { etiqueta: "Prima de servicios (CST, art. 306)", valor: pesos(prima) },
        { etiqueta: "Vacaciones (CST, art. 186)", valor: pesos(vacaciones) },
        { etiqueta: "Total", valor: pesos(total), total: true },
      ],
      notas: [
        `Base de cesantías y prima: ${pesos(basePrestaciones)}${aplicaAuxilio ? ` (incluye auxilio de transporte ${anio} de ${pesos(auxilio)})` : " (sin auxilio de transporte: el salario supera 2 SMLMV)"}. Las vacaciones se liquidan solo sobre el salario.`,
        `SMLMV ${anio}: ${pesos(smlmv)}${valor.publicado ? "" : " (valor no publicado para ese año; se usa el último disponible)"}.`,
        "Fórmulas: cesantías = base × días ÷ 360; intereses = cesantías × días × 12 % ÷ 360; prima = base × días ÷ 360; vacaciones = salario × días ÷ 720.",
        "No incluye deducciones, novedades, salario variable ni indemnizaciones. Verifica siempre la liquidación oficial.",
      ],
    };
  },
};

export const horasExtras: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Calcular horas y recargos",
  campos: [
    { key: "salario", label: "Salario mensual (COP)", tipo: "numero", placeholder: "Ej: 1750905" },
    { key: "extraDiurnas", label: "Horas extra diurnas", tipo: "numero", placeholder: "0" },
    { key: "extraNocturnas", label: "Horas extra nocturnas", tipo: "numero", placeholder: "0" },
    { key: "recargoNocturno", label: "Horas ordinarias con recargo nocturno", tipo: "numero", placeholder: "0" },
    { key: "dominicales", label: "Horas ordinarias dominicales o festivas", tipo: "numero", placeholder: "0" },
  ],
  calcular(v: Valores): ResultadoCalculo {
    const salario = aNumero(v.salario);
    if (salario <= 0) return { error: "Ingresa un salario mensual mayor a cero." };
    const extraDiurnas = Math.max(0, aNumero(v.extraDiurnas));
    const extraNocturnas = Math.max(0, aNumero(v.extraNocturnas));
    const recargoNocturno = Math.max(0, aNumero(v.recargoNocturno));
    const dominicales = Math.max(0, aNumero(v.dominicales));
    if (extraDiurnas + extraNocturnas + recargoNocturno + dominicales <= 0) {
      return { error: "Ingresa al menos una cantidad de horas mayor a cero." };
    }
    // Jornada de 42 horas semanales desde el 15 de julio de 2026 (Ley 2101 de 2021):
    // 42 / 6 × 30 = 210 horas mensuales.
    const divisor = 210;
    const valorHora = salario / divisor;
    const valorExtraDiurna = valorHora * 1.25 * extraDiurnas;
    const valorExtraNocturna = valorHora * 1.75 * extraNocturnas;
    const valorRecargoNocturno = valorHora * 1.35 * recargoNocturno;
    const valorDominical = valorHora * 1.9 * dominicales;
    const total = valorExtraDiurna + valorExtraNocturna + valorRecargoNocturno + valorDominical;
    return {
      destacado: { etiqueta: "Total a pagar", valor: pesos(total) },
      filas: [
        { etiqueta: `Valor hora ordinaria (÷ ${divisor})`, valor: pesos(valorHora) },
        { etiqueta: `Hora extra diurna (×1,25) · ${numeroConFormato(extraDiurnas, 2)} h`, valor: pesos(valorExtraDiurna) },
        { etiqueta: `Hora extra nocturna (×1,75) · ${numeroConFormato(extraNocturnas, 2)} h`, valor: pesos(valorExtraNocturna) },
        { etiqueta: `Recargo nocturno ordinario (×1,35) · ${numeroConFormato(recargoNocturno, 2)} h`, valor: pesos(valorRecargoNocturno) },
        { etiqueta: `Dominical o festivo ordinario (×1,90) · ${numeroConFormato(dominicales, 2)} h`, valor: pesos(valorDominical) },
        { etiqueta: "Total", valor: pesos(total), total: true },
      ],
      notas: [
        "Se usa la jornada máxima de 42 horas semanales vigente desde el 15 de julio de 2026 (Ley 2101 de 2021): divisor 210 (42 ÷ 6 × 30).",
        "Factores de recargo: hora extra diurna 25 % (×1,25); hora extra nocturna 75 % (×1,75); recargo nocturno ordinario 35 % (×1,35) (CST, art. 168). Dominical o festivo ordinario: 90 % (×1,90) desde el 1 de julio de 2026, según la gradualidad de la Ley 2466 de 2025 (80 % desde julio de 2025; 100 % desde julio de 2027).",
        "Si el trabajo se hizo antes del 15 de julio de 2026 o antes del 1 de julio de 2026, el divisor y el recargo dominical cambian. Verifica la fecha de causación de cada hora.",
        "La hora extra nocturna en día dominical o festivo tiene recargos acumulativos que pueden requerir otra liquidación; este cálculo usa los factores simples indicados.",
      ],
    };
  },
};

function semanasMujerLey797(anio: number): number {
  if (anio <= 2025) return 1300;
  if (anio >= 2036) return 1000;
  return 1250 - (anio - 2026) * 25;
}

export const pensionLey797: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Verificar requisitos",
  campos: [
    {
      key: "sexo",
      label: "Sexo",
      tipo: "select",
      opciones: [
        { valor: "F", texto: "Mujer (57 años)" },
        { valor: "M", texto: "Hombre (62 años)" },
      ],
      defecto: "F",
    },
    {
      key: "anio",
      label: "Año de causación o consulta",
      tipo: "select",
      opciones: OPCIONES_ANIO_IPC.filter((o) => Number(o.valor) >= 2025 && Number(o.valor) <= 2036),
      defecto: "2026",
    },
    { key: "edad", label: "Edad actual (años)", tipo: "numero", placeholder: "Ej: 57" },
    { key: "semanas", label: "Semanas cotizadas", tipo: "numero", placeholder: "Ej: 1250" },
  ],
  calcular(v: Valores): ResultadoCalculo {
    const sexo = aTexto(v.sexo) === "M" ? "M" : "F";
    const anio = Number(aTexto(v.anio)) || 2026;
    const edad = aNumero(v.edad);
    const semanas = aNumero(v.semanas);
    if (edad < 0) return { error: "Ingresa una edad válida." };
    if (semanas < 0) return { error: "Ingresa un número de semanas válido." };
    const edadRequerida = sexo === "M" ? 62 : 57;
    const semanasRequeridas = sexo === "M" ? 1300 : semanasMujerLey797(anio);
    const cumpleEdad = edad >= edadRequerida;
    const cumpleSemanas = semanas >= semanasRequeridas;
    const cumple = cumpleEdad && cumpleSemanas;
    const estado = cumple ? "Cumple los requisitos" : "Aún no cumple los requisitos";
    return {
      destacado: { etiqueta: estado, valor: `${cumple ? "Sí" : "No"} cumple edad y semanas` },
      filas: [
        { etiqueta: "Edad exigida", valor: `${edadRequerida} años` },
        { etiqueta: "Edad aportada", valor: `${numeroConFormato(edad, 0)} años` },
        { etiqueta: "Requisito de edad", valor: cumpleEdad ? "Cumple" : "No cumple" },
        { etiqueta: `Semanas exigidas (${sexo === "M" ? "hombre" : "mujer"}, ${anio})`, valor: `${semanasRequeridas}` },
        { etiqueta: "Semanas aportadas", valor: `${numeroConFormato(semanas, 0)}` },
        { etiqueta: "Requisito de semanas", valor: cumpleSemanas ? "Cumple" : `Faltan ${Math.max(0, semanasRequeridas - semanas)}` },
        { etiqueta: "Resultado", valor: estado, total: true },
      ],
      notas: [
        "Ley 797 de 2003, art. 9 (modifica el art. 33 de la Ley 100 de 1993): pensión de vejez en el Régimen de Prima Media con edad de 57 años para la mujer y 62 para el hombre, y 1.300 semanas para el hombre.",
        "Sentencia C-197 de 2023: semanas de la mujer: 1.300 hasta 2025; 1.250 en 2026; y 25 menos cada 1 de enero desde 2027 hasta llegar a 1.000 en 2036 y siguientes.",
        "Los requisitos de edad y semanas deben cumplirse de forma simultánea. Esta comparación usa el año seleccionado y no determina por sí sola el reconocimiento de la pensión.",
      ],
    };
  },
};

export const pension049: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Verificar pensión del Acuerdo 049",
  campos: [
    {
      key: "sexo",
      label: "Sexo",
      tipo: "select",
      opciones: [
        { valor: "F", texto: "Mujer (edad mínima 55 años)" },
        { valor: "M", texto: "Hombre (edad mínima 60 años)" },
      ],
      defecto: "F",
    },
    { key: "fechaNacimiento", label: "Fecha de nacimiento", tipo: "fecha" },
    { key: "semanasCualquierTiempo", label: "Semanas cotizadas en cualquier tiempo", tipo: "numero", placeholder: "Ej: 1000" },
    {
      key: "semanasUltimos20",
      label: "Semanas cotizadas en los últimos 20 años antes de la edad mínima",
      tipo: "numero",
      placeholder: "Ej: 500",
      ayuda: "Solo necesarias para acreditar la Vía B (500 semanas).",
    },
    {
      key: "tenia15Al1994",
      label: "Tenía 15 años o más cotizados al 1 de abril de 1994",
      tipo: "checkbox",
    },
    {
      key: "tenia750Al2005",
      label: "Tenía 750 semanas o más al 25 de julio de 2005",
      tipo: "checkbox",
      ayuda: "Quienes tenían 750 semanas a esa fecha conservaron el régimen de transición hasta el 31 de diciembre de 2014.",
    },
    {
      key: "confirmacionSemanas",
      label: "¿Cuándo completaste las 1.000 semanas?",
      tipo: "select",
      opciones: [
        { valor: "sin_confirmar", texto: "No sé / aún no las tenía" },
        { valor: "confirmado_2010", texto: "Ya las tenía al 31 de julio de 2010" },
        { valor: "confirmado_2014", texto: "Las completé entre 2010 y el 31 de diciembre de 2014" },
      ],
      defecto: "sin_confirmar",
    },
  ],
  calcular(v: Valores): ResultadoCalculo {
    const sexo = aTexto(v.sexo) === "M" ? "M" : "F";
    const nacimiento = aTexto(v.fechaNacimiento);
    if (!nacimiento) return { error: "Indica la fecha de nacimiento." };
    const edadMinima = sexo === "M" ? 60 : 55;
    const fechaEdad = sumarDias(nacimiento, 0);
    // Calcular la fecha en que cumple la edad mínima usando años calendario.
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(nacimiento);
    if (!m) return { error: "La fecha de nacimiento no es válida." };
    const anioNac = Number(m[1]);
    const mesNac = Number(m[2]);
    const diaNac = Number(m[3]);
    const fechaCumpleEdad = new Date(Date.UTC(anioNac + edadMinima, mesNac - 1, diaNac));
    const fechaEdadIso = fechaCumpleEdad.toISOString().slice(0, 10);
    const fecha1994 = "1994-04-01";
    const edadEn1994 = Math.max(0, 1994 - anioNac - (mesNac > 4 || (mesNac === 4 && diaNac > 1) ? 1 : 0));
    const edadTransicion = sexo === "M" ? 40 : 35;
    const transicionPorEdad = anioNac <= 1994 && edadEn1994 >= edadTransicion;
    const tenia15 = aBooleano(v.tenia15Al1994);
    const tenia750 = aBooleano(v.tenia750Al2005);
    const enTransicion = tenia15 || tenia750 || transicionPorEdad;
    const corte = tenia750 ? "2014-12-31" : "2010-07-31";
    const cumpleEdadAntesCorte = fechaEdadIso <= corte;
    const semanasCualquier = Math.max(0, aNumero(v.semanasCualquierTiempo));
    const semanas20 = Math.max(0, aNumero(v.semanasUltimos20));
    const confirmacion = aTexto(v.confirmacionSemanas) || "sin_confirmar";
    const semanas1000Oportunas =
      confirmacion === "confirmado_2010" || (confirmacion === "confirmado_2014" && tenia750);
    const viaA = semanasCualquier >= 1000 && semanas1000Oportunas;
    const viaB = semanas20 >= 500 && cumpleEdadAntesCorte;
    const cumple = enTransicion && cumpleEdadAntesCorte && (viaA || viaB);
    let estadoSemanas = "No cumple";
    if (cumple) estadoSemanas = "Cumple";
    else if (!enTransicion) estadoSemanas = "Sin régimen de transición";
    else if (!cumpleEdadAntesCorte) estadoSemanas = "La edad mínima se cumple después del corte";
    else if (confirmacion === "sin_confirmar" && semanasCualquier >= 1000) estadoSemanas = "Falta confirmar la fecha de las 1.000 semanas";
    return {
      destacado: {
        etiqueta: cumple ? "Cumple los requisitos del Acuerdo 049" : "No cumple los requisitos del Acuerdo 049",
        valor: cumple ? `Sí, por ${viaA ? "Vía A" : "Vía B"}` : "No acreditados",
      },
      filas: [
        { etiqueta: "Edad mínima", valor: `${edadMinima} años` },
        { etiqueta: "Cumple la edad mínima el", valor: fechaBonita(fechaEdadIso) },
        { etiqueta: "Corte del régimen de transición", valor: fechaBonita(tenia750 ? "2014-12-31" : "2010-07-31") },
        { etiqueta: "Régimen de transición", valor: enTransicion ? "Sí" : "No" },
        { etiqueta: "Vía A — 1.000 semanas en cualquier tiempo", valor: `${numeroConFormato(semanasCualquier, 0)} / 1.000 · ${viaA ? "Cumple" : "No cumple"}` },
        { etiqueta: "Vía B — 500 semanas en los últimos 20 años", valor: `${numeroConFormato(semanas20, 0)} / 500 · ${viaB ? "Cumple" : "No cumple"}` },
        { etiqueta: "Resultado de semanas", valor: estadoSemanas, total: true },
      ],
      notas: [
        "Acuerdo 049 de 1990 (Decreto 758 de 1990), art. 12: edad de 60 años para hombres y 55 para mujeres; 1.000 semanas cotizadas en cualquier tiempo, o 500 semanas en los últimos 20 años anteriores a la edad mínima.",
        "Régimen de transición: haber tenido 15 años o más cotizados al 1 de abril de 1994, o 35 años (mujer) / 40 años (hombre) de edad a esa fecha, o 750 semanas o más al 25 de julio de 2005 (Ley 100 de 1993, art. 36; Acto Legislativo 01 de 2005).",
        "Para conservar la transición la edad y las semanas deben haberse reunido antes del 31 de julio de 2010; quienes tenían 750 semanas al 25 de julio de 2005 conservaron el régimen hasta el 31 de diciembre de 2014.",
        "Cálculo orientativo: las semanas se acreditan con la historia laboral y la fecha de consolidación debe verificarse ante Colpensiones. La pensión también puede causarse por la Ley 797 de 2003 si no se cumple la transición.",
      ],
    };
  },
};

export const embargoSalario: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Calcular embargo máximo",
  campos: [
    {
      key: "salario",
      label: "Salario mensual (COP)",
      tipo: "numero",
      placeholder: "Ej: 3000000",
      ayuda: "Salario antes de descuentos. El auxilio de transporte no se embarga.",
    },
    {
      key: "tipo",
      label: "Tipo de deuda",
      tipo: "select",
      opciones: [
        { valor: "civil", texto: "Deuda civil o comercial (banco, particular)" },
        { valor: "alimentos", texto: "Cuota de alimentos" },
        { valor: "cooperativa", texto: "Cooperativa legalmente autorizada" },
      ],
      defecto: "civil",
    },
    {
      key: "anio",
      label: "Año de referencia",
      tipo: "select",
      opciones: opcionesAnio(2023),
      defecto: "2026",
    },
  ],
  calcular(v: Valores): ResultadoCalculo {
    const salario = aNumero(v.salario);
    if (salario <= 0) return { error: "Ingresa un salario mensual mayor a cero." };
    const anio = Number(aTexto(v.anio)) || 2026;
    const smlmv = smlmvDe(anio);
    const tipo = aTexto(v.tipo);
    let maximo = 0;
    let descripcion = "";
    if (tipo === "civil") {
      const excedente = Math.max(0, salario - smlmv);
      maximo = excedente * 0.2;
      descripcion = "Una quinta parte (20 %) del excedente sobre el salario mínimo";
    } else {
      maximo = salario * 0.5;
      descripcion = tipo === "alimentos" ? "Hasta el 50 % del salario por pensiones alimenticias" : "Hasta el 50 % del salario a favor de cooperativas";
    }
    const neto = Math.max(0, salario - maximo);
    const excedente = Math.max(0, salario - smlmv);
    return {
      destacado: { etiqueta: "Máximo embargable al mes", valor: pesos(maximo) },
      filas: [
        { etiqueta: "Salario mensual", valor: pesos(salario) },
        { etiqueta: `Salario mínimo ${anio} (no embargable)`, valor: pesos(smlmv) },
        { etiqueta: "Excedente sobre el mínimo", valor: pesos(excedente) },
        { etiqueta: "Regla aplicada", valor: descripcion },
        { etiqueta: "Máximo embargable", valor: pesos(maximo), total: true },
        { etiqueta: "Lo que recibes después del embargo", valor: pesos(neto) },
      ],
      notas: [
        "CST, art. 154: el salario mínimo legal no es embargable. CST, art. 155: del excedente del salario mínimo solo se puede embargar una quinta parte, salvo las excepciones legales.",
        "CST, art. 156: todo salario puede ser embargado hasta en un 50 % a favor de cooperativas legalmente autorizadas o para cubrir pensiones alimenticias.",
        "El auxilio de transporte no se embarga. Si hay varios embargos, el límite es uno solo y se distribuye en el orden que fije el juez; no se descuentan libranzas, préstamos ni otros descuentos autorizados.",
      ],
    };
  },
};

export const salarioNeto: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Calcular salario neto",
  campos: [
    {
      key: "salario",
      label: "Salario mensual (COP)",
      tipo: "numero",
      placeholder: "Ej: 2500000",
      ayuda: "Salario pactado, sin incluir el auxilio de transporte.",
    },
    {
      key: "anio",
      label: "Año de referencia",
      tipo: "select",
      opciones: opcionesAnio(2023),
      defecto: "2026",
    },
  ],
  calcular(v: Valores): ResultadoCalculo {
    const salario = aNumero(v.salario);
    if (salario <= 0) return { error: "Ingresa un salario mensual mayor a cero." };
    const anio = Number(aTexto(v.anio)) || 2026;
    const valor = valorAnual(anio);
    const smlmv = valor.smlmv;
    const auxilio = salario <= 2 * smlmv ? valor.auxilioTransporte : 0;
    const base = Math.min(salario, 25 * smlmv);
    const salud = base * 0.04;
    const pension = base * 0.04;
    const solidaridad = (base * solidaridadPorcentaje(base, smlmv)) / 100;
    const neto = salario + auxilio - salud - pension - solidaridad;
    return {
      destacado: { etiqueta: "Salario neto al mes", valor: pesos(neto) },
      filas: [
        { etiqueta: "Salario mensual", valor: pesos(salario) },
        { etiqueta: `Auxilio de transporte ${anio}`, valor: pesos(auxilio) },
        { etiqueta: "Aporte a salud (4 %)", valor: `− ${pesos(salud)}` },
        { etiqueta: "Aporte a pensión (4 %)", valor: `− ${pesos(pension)}` },
        ...(solidaridad > 0
          ? [{ etiqueta: `Fondo de solidaridad pensional (${porcentaje(solidaridadPorcentaje(base, smlmv), 1)})`, valor: `− ${pesos(solidaridad)}` }]
          : []),
        { etiqueta: "Salario neto", valor: pesos(neto), total: true },
      ],
      notas: [
        "Salud: 12,5 % del ingreso base; el trabajador aporta el 4 % y el empleador el 8,5 % (Ley 100 de 1993, art. 204, modificado por la Ley 1122 de 2007, art. 10).",
        "Pensión: 16 % del ingreso base; el trabajador aporta el 4 % y el empleador el 12 % (Ley 100 de 1993, art. 20; Decreto 1833 de 2016, art. 2.2.3.1.6). La base no puede superar 25 SMLMV (art. 18).",
        "Solidaridad pensional: 1 % adicional entre 4 y 16 SMLMV, y entre 0,2 % y 1 % adicional desde 16 SMLMV (Ley 100 de 1993, arts. 20 y 27).",
        `Auxilio de transporte: se paga a quienes devengan hasta 2 SMLMV (${pesos(2 * smlmv)} en ${anio}; Decreto 1470 de 2025).`,
        "No incluye retención en la fuente por renta, embargos, libranzas, préstamos, cuotas sindicales, horas extra, recargos, comisiones ni bonificaciones.",
      ],
    };
  },
};

export const costoEmpleado: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Calcular costo total",
  campos: [
    { key: "salario", label: "Salario mensual (COP)", tipo: "numero", placeholder: "Ej: 2500000" },
    {
      key: "arl",
      label: "Clase de riesgo (ARL)",
      tipo: "select",
      opciones: OPCIONES_ARL.slice(1),
      defecto: "1",
    },
    {
      key: "exonerado",
      label: "El empleador está exonerado de salud, SENA e ICBF",
      tipo: "checkbox",
      ayuda: "Sociedades y personas jurídicas que declaran renta, y personas naturales con dos o más trabajadores (Ley 1607 de 2012; Ley 1819 de 2016).",
      defecto: true,
    },
    {
      key: "anio",
      label: "Año de referencia",
      tipo: "select",
      opciones: opcionesAnio(2023),
      defecto: "2026",
    },
  ],
  calcular(v: Valores): ResultadoCalculo {
    const salario = aNumero(v.salario);
    if (salario <= 0) return { error: "Ingresa un salario mensual mayor a cero." };
    const anio = Number(aTexto(v.anio)) || 2026;
    const valor = valorAnual(anio);
    const smlmv = valor.smlmv;
    const auxilio = salario <= 2 * smlmv ? valor.auxilioTransporte : 0;
    const exonerado = aBooleano(v.exonerado);
    const arlPct = TASAS_ARL[aTexto(v.arl)] ?? 0.522;
    const salud = exonerado ? 0 : salario * 0.085;
    const pension = salario * 0.12;
    const arl = (salario * arlPct) / 100;
    const caja = salario * 0.04;
    const senaIcb = exonerado ? 0 : salario * 0.05;
    const basePrestaciones = salario + auxilio;
    const cesantias = basePrestaciones / 12;
    const intereses = cesantias * 0.12;
    const prima = basePrestaciones / 12;
    const vacaciones = salario / 24;
    const total = salario + auxilio + salud + pension + arl + caja + senaIcb + cesantias + intereses + prima + vacaciones;
    return {
      destacado: { etiqueta: "Costo total al mes", valor: pesos(total) },
      filas: [
        { etiqueta: "Salario mensual", valor: pesos(salario) },
        { etiqueta: `Auxilio de transporte ${anio}`, valor: pesos(auxilio) },
        { etiqueta: "Salud (8,5 %)", valor: exonerado ? "Exonerado" : pesos(salud) },
        { etiqueta: "Pensión (12 %)", valor: pesos(pension) },
        { etiqueta: `Riesgos laborales (${porcentaje(arlPct, 3)})`, valor: pesos(arl) },
        { etiqueta: "Caja de compensación (4 %)", valor: pesos(caja) },
        { etiqueta: "SENA e ICBF (5 %)", valor: exonerado ? "Exonerado" : pesos(senaIcb) },
        { etiqueta: "Cesantías (provisión mensual)", valor: pesos(cesantias) },
        { etiqueta: "Intereses sobre cesantías (12 % anual)", valor: pesos(intereses) },
        { etiqueta: "Prima de servicios (provisión mensual)", valor: pesos(prima) },
        { etiqueta: "Vacaciones (provisión mensual)", valor: pesos(vacaciones) },
        { etiqueta: "Costo total al mes", valor: pesos(total), total: true },
      ],
      notas: [
        "Aportes del empleador: salud 8,5 % (Ley 100 de 1993, art. 204), pensión 12 % (art. 20; Decreto 1833 de 2016, art. 2.2.3.1.6), ARL según clase de riesgo (Decreto 1072 de 2015, art. 2.2.4.3.5), caja de compensación 4 % (Ley 21 de 1982, art. 12), SENA 2 % (Ley 21 de 1982) e ICBF 3 % (Ley 89 de 1988, art. 1).",
        "La exoneración de salud, SENA e ICBF aplica a sociedades y personas jurídicas que declaran renta y a personas naturales con dos o más trabajadores (Ley 1607 de 2012; Ley 1819 de 2016). Verifica si tu caso cumple los requisitos.",
        "Provisiones: cesantías y prima se calculan sobre salario más auxilio de transporte (cuando aplica); intereses sobre cesantías al 12 % anual; vacaciones sobre salario sin auxilio (15 días hábiles al año).",
        "No incluye dotación, horas extra, recargos, comisiones, bonificaciones, retención en la fuente ni aportes parafiscales distintos de los indicados.",
      ],
    };
  },
};

export const aportesIndependientes: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Calcular aportes",
  campos: [
    {
      key: "ingresos",
      label: "Ingresos del mes (COP)",
      tipo: "numero",
      placeholder: "Ej: 5000000",
      ayuda: "Valor mensual del contrato o de los ingresos del mes, sin IVA.",
    },
    {
      key: "arl",
      label: "Riesgos laborales (ARL)",
      tipo: "select",
      opciones: OPCIONES_ARL,
      defecto: "0",
    },
    {
      key: "anio",
      label: "Año de referencia",
      tipo: "select",
      opciones: opcionesAnio(2023),
      defecto: "2026",
    },
  ],
  calcular(v: Valores): ResultadoCalculo {
    const ingresos = aNumero(v.ingresos);
    if (ingresos <= 0) return { error: "Ingresa ingresos mensuales mayores a cero." };
    const anio = Number(aTexto(v.anio)) || 2026;
    const smlmv = smlmvDe(anio);
    const ibc = Math.max(smlmv, Math.min(25 * smlmv, ingresos * 0.4));
    const salud = ibc * 0.125;
    const pension = ibc * 0.16;
    const arlClase = aTexto(v.arl) || "0";
    const arlPct = TASAS_ARL[arlClase] ?? 0;
    const aplicaArl = ["1", "2", "3"].includes(arlClase);
    const arl = aplicaArl ? (ibc * arlPct) / 100 : 0;
    const solidaridad = (ibc * solidaridadPorcentaje(ibc, smlmv)) / 100;
    const total = salud + pension + arl + solidaridad;
    const notas = [
      "Ley 2277 de 2022, art. 89: los independientes con ingresos netos mensuales iguales o superiores a un salario mínimo cotizan sobre una base mínima del 40 % del valor mensualizado del contrato o de sus ingresos, sin incluir el IVA.",
      "El ingreso base de cotización (IBC) no puede ser inferior a un salario mínimo ni superior a 25 SMLMV. Salud: 12,5 % (Ley 100 de 1993, art. 204); pensión: 16 % (Decreto 1833 de 2016, art. 2.2.3.1.6).",
      "Riesgos laborales: la tarifa depende de la clase de riesgo (0,522 %, 1,044 %, 2,436 %, 4,35 % o 6,96 %; Decreto 1072 de 2015, art. 2.2.4.3.5). En las clases I, II y III la paga el contratista; en las clases IV y V la paga el contratante.",
    ];
    if (["4", "5"].includes(arlClase)) {
      notas.push("Elegiste una clase IV o V: la ARL no se sumó al total a tu cargo porque en esos casos corresponde al contratante.");
    }
    if (solidaridad > 0) {
      notas.push(`Fondo de solidaridad pensional: ${porcentaje(solidaridadPorcentaje(ibc, smlmv), 1)} adicional sobre el IBC (Ley 100 de 1993, arts. 20 y 27).`);
    }
    return {
      destacado: { etiqueta: "Total de aportes al mes", valor: pesos(total) },
      filas: [
        { etiqueta: "Ingresos del mes", valor: pesos(ingresos) },
        { etiqueta: "Ingreso base de cotización (40 %)", valor: pesos(ibc) },
        { etiqueta: "Salud (12,5 %)", valor: pesos(salud) },
        { etiqueta: "Pensión (16 %)", valor: pesos(pension) },
        { etiqueta: `Riesgos laborales (${porcentaje(arlPct, 3)})`, valor: aplicaArl ? pesos(arl) : "A cargo del contratante / no aplica" },
        ...(solidaridad > 0
          ? [{ etiqueta: `Solidaridad pensional (${porcentaje(solidaridadPorcentaje(ibc, smlmv), 1)})`, valor: pesos(solidaridad) }]
          : []),
        { etiqueta: "Total a tu cargo", valor: pesos(total), total: true },
      ],
      notas,
    };
  },
};

export const salarioIntegral: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Calcular salario integral",
  campos: [
    {
      key: "salarioIntegral",
      label: "Salario integral mensual (COP) — opcional",
      tipo: "numero",
      placeholder: "Ej: 22761765",
      ayuda: "Valor total pactado por escrito, con el factor prestacional incluido. Déjalo vacío para ver solo el mínimo del año.",
    },
    {
      key: "anio",
      label: "Año de referencia",
      tipo: "select",
      opciones: opcionesAnio(2023),
      defecto: "2026",
    },
  ],
  calcular(v: Valores): ResultadoCalculo {
    const anio = Number(aTexto(v.anio)) || 2026;
    const smlmv = smlmvDe(anio);
    const diez = smlmv * 10;
    const factor = diez * 0.3;
    const minimo = diez + factor;
    const salario = aNumero(v.salarioIntegral);
    const tieneSalario = aTexto(v.salarioIntegral) !== "";
    if (tieneSalario && salario < 0) return { error: "El salario integral no puede ser negativo." };
    const base = salario > 0 ? salario * 0.7 : minimo * 0.7;
    const cumple = !tieneSalario ? null : salario >= minimo;
    return {
      destacado: {
        etiqueta: tieneSalario ? (cumple ? "Cumple el salario integral mínimo" : "No cumple el salario integral mínimo") : `Salario integral mínimo ${anio}`,
        valor: tieneSalario ? (cumple ? pesos(salario) : `Mínimo: ${pesos(minimo)}`) : pesos(minimo),
      },
      filas: [
        { etiqueta: "10 salarios mínimos", valor: pesos(diez) },
        { etiqueta: "Factor prestacional mínimo (30 %)", valor: pesos(factor) },
        { etiqueta: "Salario integral mínimo", valor: pesos(minimo), total: !tieneSalario },
        ...(tieneSalario
          ? [
              { etiqueta: "Tu salario integral", valor: pesos(salario), total: true },
              { etiqueta: "¿Cumple el mínimo?", valor: cumple ? "Sí" : `No, faltan ${pesos(Math.max(0, minimo - salario))}` },
            ]
          : []),
        { etiqueta: `Base de cotización a seguridad social (70 %${tieneSalario && salario > 0 ? " de tu salario" : " del mínimo"})`, valor: pesos(base) },
      ],
      notas: [
        `Salario mínimo ${anio}: ${pesos(smlmv)}. El salario integral no puede ser inferior a 10 SMLMV más un factor prestacional del 30 % de esa cuantía (CST, art. 132, num. 2), es decir, ${pesos(minimo)}.`,
        "Quien devenga salario integral cotiza a seguridad social sobre el 70 % de ese salario (Ley 100 de 1993, art. 18).",
        "El salario integral compensa prestaciones, recargos y beneficios, excepto las vacaciones, que no se compensan y se pagan aparte. No incluye el factor prestacional real superior al 30 %, retención en la fuente ni aportes.",
      ],
    };
  },
};

export const apoyoAprendiz: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Calcular apoyo de sostenimiento",
  campos: [
    {
      key: "etapa",
      label: "Etapa del contrato de aprendizaje",
      tipo: "select",
      opciones: [
        { valor: "tradicional_lectiva", texto: "Formación tradicional: fase lectiva — 75 %" },
        { valor: "tradicional_practica", texto: "Formación tradicional: fase práctica — 100 %" },
        { valor: "dual_1", texto: "Formación dual: primer año — 75 %" },
        { valor: "dual_2", texto: "Formación dual: segundo año — 100 %" },
        { valor: "universitario", texto: "Estudiante universitario — 100 %" },
      ],
      defecto: "tradicional_lectiva",
    },
    {
      key: "anio",
      label: "Año de referencia",
      tipo: "select",
      opciones: opcionesAnio(2023),
      defecto: "2026",
    },
  ],
  calcular(v: Valores): ResultadoCalculo {
    const anio = Number(aTexto(v.anio)) || 2026;
    const smlmv = smlmvDe(anio);
    const etapa = aTexto(v.etapa);
    const porcentajeApoyo = etapa.endsWith("practica") || etapa === "dual_2" || etapa === "universitario" ? 100 : 75;
    const apoyo = (smlmv * porcentajeApoyo) / 100;
    return {
      destacado: { etiqueta: "Apoyo de sostenimiento mínimo al mes", valor: pesos(apoyo) },
      filas: [
        { etiqueta: `Salario mínimo ${anio}`, valor: pesos(smlmv) },
        { etiqueta: "Porcentaje de la etapa", valor: `${porcentajeApoyo} %` },
        { etiqueta: "Apoyo mensual mínimo", valor: pesos(apoyo), total: true },
      ],
      notas: [
        "CST, art. 81, literal d), modificado por la Ley 2466 de 2025, art. 21: en formación tradicional el aprendiz recibe como mínimo el 75 % de un salario mínimo en la fase lectiva y el 100 % en la fase práctica; en formación dual, el 75 % durante el primer año y el 100 % durante el segundo.",
        "Si el aprendiz es estudiante universitario, el apoyo de sostenimiento no puede ser inferior a un salario mínimo legal vigente, sea o no dual la formación (CST, art. 81).",
        "No incluye prestaciones, auxilios y aportes a pensión de la fase práctica o de la formación dual, ni los aportes a salud y riesgos laborales que paga la empresa. La empresa puede pagar un apoyo superior al mínimo.",
      ],
    };
  },
};

export const licenciaMaternidadPaternidad: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Calcular licencia",
  campos: [
    {
      key: "tipo",
      label: "Tipo de licencia",
      tipo: "select",
      opciones: [
        { valor: "maternidad", texto: "Maternidad (18 semanas)" },
        { valor: "paternidad", texto: "Paternidad (2 semanas)" },
      ],
      defecto: "maternidad",
    },
    { key: "salario", label: "Salario mensual (COP)", tipo: "numero", placeholder: "Ej: 2500000", ayuda: "Salario devengado al iniciar la licencia." },
    { key: "fechaInicio", label: "Fecha de inicio de la licencia", tipo: "fecha" },
    {
      key: "multiple",
      label: "Parto múltiple o hijo con discapacidad (2 semanas más)",
      tipo: "checkbox",
      ayuda: "Aplica únicamente a la licencia de maternidad.",
    },
    {
      key: "semanasAnticipacion",
      label: "Semanas de anticipación de un parto prematuro",
      tipo: "numero",
      placeholder: "0",
      ayuda: "Diferencia entre la edad gestacional y el nacimiento a término (40 semanas). Si no fue prematuro, deja 0. Aplica solo a maternidad.",
    },
  ],
  calcular(v: Valores): ResultadoCalculo {
    const salario = aNumero(v.salario);
    if (salario <= 0) return { error: "Ingresa un salario mensual mayor a cero." };
    const fecha = aTexto(v.fechaInicio);
    if (!fecha) return { error: "Indica la fecha de inicio de la licencia." };
    const tipo = aTexto(v.tipo) === "paternidad" ? "paternidad" : "maternidad";
    const anticipacion = Math.max(0, aNumero(v.semanasAnticipacion));
    let semanas = tipo === "paternidad" ? 2 : 18;
    if (tipo === "maternidad") {
      if (aBooleano(v.multiple)) semanas += 2;
      semanas += anticipacion;
    }
    const dias = Math.round(semanas * 7);
    const valorDia = salario / 30;
    const valor = valorDia * dias;
    const ultimoDia = sumarDias(fecha, dias - 1);
    const regreso = sumarDias(fecha, dias);
    return {
      destacado: { etiqueta: `Valor de la licencia de ${tipo}`, valor: pesos(valor) },
      filas: [
        { etiqueta: "Duración", valor: `${numeroConFormato(semanas, 0)} semanas (${dias} días)` },
        { etiqueta: "Salario diario (salario ÷ 30)", valor: pesos(valorDia) },
        { etiqueta: "Primer día de licencia", valor: fechaBonita(fecha) },
        { etiqueta: "Último día de licencia", valor: fechaBonita(ultimoDia) },
        { etiqueta: "Regreso al trabajo", valor: fechaBonita(regreso) },
        { etiqueta: "Valor de la licencia", valor: pesos(valor), total: true },
      ],
      notas: [
        "CST, art. 236, numeral 1, modificado por la Ley 2114 de 2021: licencia de maternidad de 18 semanas, remunerada con el salario que devengue al iniciar la licencia.",
        "En partos prematuros se suma la diferencia entre la edad gestacional y el nacimiento a término; en partos múltiples o de un hijo con discapacidad la licencia se amplía en dos semanas (CST, art. 236, numeral 5).",
        "El padre tiene derecho a dos semanas de licencia remunerada de paternidad, a cargo de la EPS (CST, art. 236, parágrafo 2).",
        "No incluye salario variable (se liquida con el promedio del último año de servicio), reducción de la licencia por acuerdo, ni las semanas adicionales por adopción u otras reglas especiales.",
      ],
    };
  },
};

export const incapacidadEnfermedadGeneral: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Calcular incapacidad",
  campos: [
    { key: "salario", label: "Salario mensual (COP)", tipo: "numero", placeholder: "Ej: 1750905" },
    {
      key: "dias",
      label: "Días de incapacidad",
      tipo: "numero",
      placeholder: "Entre 1 y 180",
      ayuda: "Días seguidos de la incapacidad, contando sus prórrogas, hasta 180.",
    },
    {
      key: "anio",
      label: "Año de referencia",
      tipo: "select",
      opciones: opcionesAnio(2023),
      defecto: "2026",
    },
  ],
  calcular(v: Valores): ResultadoCalculo {
    const salario = aNumero(v.salario);
    const dias = Math.trunc(aNumero(v.dias));
    const anio = Number(aTexto(v.anio)) || 2026;
    if (salario <= 0) return { error: "Ingresa un salario mensual mayor a cero." };
    if (dias <= 0 || dias > 180) return { error: "Los días de incapacidad deben estar entre 1 y 180." };
    const smlmv = smlmvDe(anio);
    const salarioDiario = salario / 30;
    const minimoDiario = smlmv / 30;
    const valorDia1 = Math.max((salarioDiario * 2) / 3, minimoDiario);
    const valorDia2 = Math.max(salarioDiario / 2, minimoDiario);
    const diasTramo1 = Math.min(dias, 90);
    const diasTramo2 = Math.max(0, dias - 90);
    const diasEmpleador = Math.min(dias, 2);
    const diasEps = Math.max(0, dias - 2);
    // Valor del auxilio por día según el tramo (1-90 o 91-180).
    const valorDiaEmpleador =
      diasEmpleador <= 90 ? valorDia1 : valorDia2;
    const empleador = valorDiaEmpleador * diasEmpleador;
    let eps = 0;
    if (dias > 2) {
      const diasEpsTramo1 = Math.max(0, Math.min(dias, 90) - 2);
      const diasEpsTramo2 = diasTramo2;
      eps = diasEpsTramo1 * valorDia1 + diasEpsTramo2 * valorDia2;
    }
    const total = empleador + eps;
    const filas: { etiqueta: string; valor: string; total?: boolean }[] = [
      { etiqueta: "Salario diario (salario ÷ 30)", valor: pesos(salarioDiario) },
      { etiqueta: `Valor diario hasta el día 90 (2/3, mínimo ${pesos(minimoDiario)})`, valor: pesos(valorDia1) },
      ...(diasTramo2 > 0
        ? [{ etiqueta: `Valor diario desde el día 91 (1/2, mínimo ${pesos(minimoDiario)})`, valor: pesos(valorDia2) }]
        : []),
      { etiqueta: `A cargo del empleador (${diasEmpleador} día${diasEmpleador === 1 ? "" : "s"})`, valor: pesos(empleador) },
      { etiqueta: `A cargo de la EPS (${diasEps} día${diasEps === 1 ? "" : "s"})`, valor: pesos(eps) },
      { etiqueta: `Total (${dias} días)`, valor: pesos(total), total: true },
    ];
    const auxilioSubido = salarioDiario * (2 / 3) < minimoDiario || salarioDiario / 2 < minimoDiario;
    return {
      destacado: { etiqueta: `Valor de la incapacidad · ${dias} días`, valor: pesos(total) },
      filas,
      notas: [
        "CST, art. 227: en incapacidad por enfermedad no profesional el trabajador tiene derecho a un auxilio monetario hasta por 180 días: las dos terceras partes del salario durante los primeros 90 días y la mitad del salario por el tiempo restante.",
        `El auxilio no puede ser inferior al salario mínimo diario (${pesos(minimoDiario)} en ${anio}; Corte Constitucional, sentencia C-543 de 2007).${auxilioSubido ? " En este caso se aplicó el piso del salario mínimo diario." : ""}`,
        "Los dos primeros días de incapacidad por enfermedad general están a cargo del empleador y, a partir del tercer día, de la EPS (Decreto 780 de 2016, art. 3.2.1.10, parágrafo 1).",
        "No incluye incapacidades de más de 180 días, incapacidades por accidente de trabajo o enfermedad laboral (ARL) ni salario variable (se usa el promedio del último año de servicio).",
      ],
    };
  },
};

export const sancionNoConsignarCesantias: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Calcular sanción",
  campos: [
    { key: "salario", label: "Salario mensual (COP)", tipo: "numero", placeholder: "Ej: 3000000" },
    {
      key: "anioCesantias",
      label: "Año de las cesantías que no se consignaron",
      tipo: "select",
      opciones: opcionesAnio(2018),
      defecto: "2025",
      ayuda: "Las cesantías de un año se consignan antes del 15 de febrero del año siguiente.",
    },
    {
      key: "fechaPago",
      label: "Fecha de consignación o pago (opcional)",
      tipo: "fecha",
      ayuda: "Si siguen sin consignarse, deja este campo vacío para usar la fecha de hoy.",
    },
  ],
  calcular(v: Valores): ResultadoCalculo {
    const salario = aNumero(v.salario);
    if (salario <= 0) return { error: "Ingresa un salario mensual mayor a cero." };
    const anio = Number(aTexto(v.anioCesantias)) || 2025;
    const fechaPago = aTexto(v.fechaPago) || hoyIso();
    // El plazo se toma como el 14 de febrero del año siguiente, como lo hace
    // la calculadora de referencia (las cesantías se consignan antes del 15 de febrero).
    const limite = `${anio + 1}-02-14`;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaPago)) return { error: "La fecha de pago no es válida." };
    if (fechaPago <= limite) {
      return {
        destacado: { etiqueta: "Sin sanción", valor: pesos(0) },
        filas: [
          { etiqueta: "Plazo de consignación", valor: fechaBonita(limite) },
          { etiqueta: "Fecha de pago", valor: fechaBonita(fechaPago) },
          { etiqueta: "Días de retardo", valor: "0" },
          { etiqueta: "Sanción", valor: pesos(0), total: true },
        ],
        notas: ["El pago o consignación se realizó dentro del plazo, por lo que no hay sanción por no consignar las cesantías (Ley 50 de 1990, art. 99, num. 3)."],
      };
    }
    const diasRetardo = Math.max(0, dias360(limite, fechaPago));
    const salarioDiario = salario / 30;
    const sancion = salarioDiario * diasRetardo;
    return {
      destacado: { etiqueta: "Sanción por no consignar cesantías", valor: pesos(sancion) },
      filas: [
        { etiqueta: "Salario diario (salario ÷ 30)", valor: pesos(salarioDiario) },
        { etiqueta: "Plazo de consignación", valor: fechaBonita(limite) },
        { etiqueta: "Fecha de pago o corte", valor: fechaBonita(fechaPago) },
        { etiqueta: "Días de retardo (meses de 30 días)", valor: `${diasRetardo}` },
        { etiqueta: "Sanción (un día de salario por día de retardo)", valor: pesos(sancion), total: true },
      ],
      notas: [
        "Ley 50 de 1990, art. 99, numeral 3: el empleador que no consigne las cesantías en el fondo antes del plazo debe pagar un día de salario por cada día de retardo.",
        "Las cesantías causadas a 31 de diciembre se consignan antes del 15 de febrero del año siguiente. Para este cálculo el plazo se toma el 14 de febrero y los días de retardo se cuentan con meses comerciales de 30 días.",
        "No incluye las cesantías ni sus intereses, que se cobran aparte, ni la sanción moratoria por no pagar salarios y prestaciones a la terminación del contrato. Un solo salario se aplica a todos los días de retardo.",
      ],
    };
  },
};
