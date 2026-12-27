import type { ImplementacionCalculo, ResultadoCalculo } from "./tipos";
import type { Valores } from "./util";
import {
  aNumero,
  aTexto,
  diferenciaDias,
  fechaCortaBonita,
  numeroConFormato,
  parseFecha,
  pesos,
  porcentaje,
  sumarMeses,
} from "./util";
import {
  MESES_ANIO,
  OPCIONES_ANIO_IPC,
  OPCIONES_MES,
  smlmvDe,
  uvtDe,
  valorAnual,
} from "./datos";
import { ANIO_IPC_MIN, ULTIMO_IPC, indiceIpcODisponible } from "./ipc";

function tasaDiariaEquivalente(tasaEA: number): number {
  return Math.pow(1 + tasaEA / 100, 1 / 365) - 1;
}

function interesSimple(capital: number, tasaEA: number, dias: number): number {
  return capital * tasaDiariaEquivalente(tasaEA) * dias;
}

function interesCompuesto(capital: number, tasaEA: number, dias: number): number {
  return capital * (Math.pow(1 + tasaEA / 100, dias / 365) - 1);
}

function valorIpc(anio: number, mes: number): { indice: number; anio: number; mes: number; ajustado: boolean } | null {
  const encontrado = indiceIpcODisponible(anio, mes);
  if (!encontrado) return null;
  return { ...encontrado, ajustado: encontrado.anio !== anio || encontrado.mes !== mes };
}

function etiquetaMes(anio: number, mes: number): string {
  return `${MESES_ANIO[mes - 1] ?? mes} de ${anio}`;
}

function opcionesAnioCivil(desde = 2018) {
  return OPCIONES_ANIO_IPC.filter((o) => Number(o.valor) >= desde);
}

export const sumaUnica: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Calcular valor",
  campos: [
    {
      key: "tipo",
      label: "¿Qué quieres calcular?",
      tipo: "select",
      opciones: [
        { valor: "futuro", texto: "Valor futuro (proyectar a futuro)" },
        { valor: "presente", texto: "Valor presente (traer a hoy)" },
      ],
      defecto: "futuro",
    },
    { key: "valor", label: "Valor de la suma (COP)", tipo: "numero", placeholder: "Ej: 10000000" },
    { key: "tasa", label: "Tasa anual (%)", tipo: "porcentaje", placeholder: "Ej: 12" },
    { key: "periodos", label: "Número de periodos", tipo: "numero", placeholder: "Ej: 12" },
    {
      key: "unidad",
      label: "Unidad de los periodos",
      tipo: "select",
      opciones: [
        { valor: "meses", texto: "Meses" },
        { valor: "anios", texto: "Años" },
      ],
      defecto: "meses",
    },
  ],
  calcular(v: Valores): ResultadoCalculo {
    const valor = aNumero(v.valor);
    const tasa = aNumero(v.tasa);
    const periodos = aNumero(v.periodos);
    const tipo = aTexto(v.tipo) === "presente" ? "presente" : "futuro";
    const unidad = aTexto(v.unidad) === "anios" ? "anios" : "meses";
    if (valor <= 0) return { error: "Ingresa una suma mayor a cero." };
    if (tasa <= -100) return { error: "La tasa anual no puede ser inferior a -100 %." };
    if (periodos <= 0) return { error: "Los periodos deben ser mayores a cero." };
    const i = tasa / 100;
    const n = unidad === "anios" ? periodos : periodos / 12;
    const factor = Math.pow(1 + i, n);
    const resultado = tipo === "futuro" ? valor * factor : valor / factor;
    const interes = tipo === "futuro" ? resultado - valor : valor - resultado;
    return {
      destacado: {
        etiqueta: tipo === "futuro" ? "Valor futuro" : "Valor presente",
        valor: pesos(resultado),
      },
      filas: [
        { etiqueta: "Valor inicial", valor: pesos(valor) },
        { etiqueta: "Tasa anual", valor: porcentaje(tasa, 4) },
        { etiqueta: "Periodo", valor: `${numeroConFormato(periodos, 2)} ${unidad === "anios" ? "años" : "meses"} (${numeroConFormato(n, 4)} años)` },
        { etiqueta: "Interés generado", valor: pesos(interes) },
        { etiqueta: tipo === "futuro" ? "Valor futuro" : "Valor presente", valor: pesos(resultado), total: true },
      ],
      notas: [
        "Valor futuro: VF = valor × (1 + i)^n. Valor presente: VP = valor ÷ (1 + i)^n, donde i = tasa anual ÷ 100 y n se expresa en años (los meses se dividen entre 12).",
        "Herramienta de daño emergente / suma única: la jurisprudencia actualiza o proyecta sumas de dinero con matemática financiera. La tasa, el periodo y el método de actualización dependen del caso concreto y del criterio judicial aplicable.",
      ],
    };
  },
};

function calcularCredito(
  v: Valores,
  contexto: "general" | "cgp"
): ResultadoCalculo {
  const capital = aNumero(v.capital);
  const tasa = aNumero(v.tasa);
  const desde = aTexto(v.desde);
  const hasta = aTexto(v.hasta);
  const modo = aTexto(v.modo) === "compuesto" ? "compuesto" : "simple";
  if (capital <= 0) return { error: "Ingresa un capital mayor a cero." };
  if (tasa < 0) return { error: "La tasa efectiva anual no puede ser negativa." };
  if (!parseFecha(desde) || !parseFecha(hasta)) return { error: "Ingresa fechas válidas de inicio y fin." };
  if (hasta < desde) return { error: "La fecha final no puede ser anterior a la inicial." };
  const dias = diferenciaDias(desde, hasta);
  const intereses = modo === "simple" ? interesSimple(capital, tasa, dias) : interesCompuesto(capital, tasa, dias);
  const total = capital + intereses;
  const notasGenerales = [
    `Cálculo con tasa efectiva anual sobre base de 365 días. La tasa pactada no puede exceder el tope de usura vigente certificado por la Superintendencia Financiera; verifícala antes de aplicarla.`,
    "Interés simple: capital × ((1 + tasa)^(1/365) − 1) × días. Interés compuesto: capital × ((1 + tasa)^(días/365) − 1).",
    "No contempla pagos parciales, abonos, capitalización de intereses ni tasas variables por periodo.",
  ];
  if (contexto === "cgp") {
    notasGenerales.unshift(
      "CGP, art. 446: ejecutoriado el auto que ordena seguir adelante la ejecución, cualquiera de las partes presenta la liquidación de capital e intereses; se corre traslado a la otra por tres días para objetarla con una liquidación alternativa, y el juez la aprueba o la modifica. Las costas se liquidan aparte (art. 366)."
    );
    notasGenerales.push(
      "Capitalizar intereses está prohibido, salvo acuerdo posterior al vencimiento o demanda judicial (Código de Comercio, art. 886; Código Civil, art. 2235)."
    );
  }
  return {
    destacado: { etiqueta: contexto === "cgp" ? "Total liquidado" : "Total a pagar", valor: pesos(total) },
    filas: [
      { etiqueta: "Capital", valor: pesos(capital) },
      { etiqueta: `Intereses (${dias} días · ${modo})`, valor: pesos(intereses) },
      { etiqueta: "Tasa efectiva anual", valor: porcentaje(tasa, 4) },
      { etiqueta: "Días calendario", valor: `${dias}` },
      { etiqueta: contexto === "cgp" ? "Total liquidado" : "Total a pagar", valor: pesos(total), total: true },
    ],
    notas: notasGenerales,
  };
}

export const liquidadorGeneral: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Liquidar crédito",
  campos: [
    { key: "capital", label: "Capital (COP)", tipo: "numero", placeholder: "Ej: 10000000" },
    {
      key: "tasa",
      label: "Tasa efectiva anual (% E.A.)",
      tipo: "porcentaje",
      placeholder: "Ej: 29,27",
      ayuda: "Consulta la tasa vigente o pactada. No debe superar el tope de usura certificado por la Superintendencia Financiera.",
    },
    { key: "desde", label: "Desde", tipo: "fecha" },
    { key: "hasta", label: "Hasta", tipo: "fecha" },
    {
      key: "modo",
      label: "Modo de interés",
      tipo: "select",
      opciones: [
        { valor: "simple", texto: "Simple (tasa diaria equivalente, sin capitalizar)" },
        { valor: "compuesto", texto: "Compuesto (capitaliza intereses)" },
      ],
      defecto: "simple",
    },
  ],
  calcular(v) {
    return calcularCredito(v, "general");
  },
};

export const creditos446Cgp: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Liquidar crédito",
  campos: [
    { key: "capital", label: "Capital adeudado (COP)", tipo: "numero", placeholder: "Ej: 20000000" },
    {
      key: "tasa",
      label: "Tasa de mora (% efectiva anual)",
      tipo: "porcentaje",
      placeholder: "Ej: 29,27",
      ayuda: "La tasa precargada no se actualiza automáticamente. Consulta las tasas certificadas en superfinanciera.gov.co.",
    },
    { key: "desde", label: "Fecha desde (mora)", tipo: "fecha" },
    { key: "hasta", label: "Fecha hasta (liquidación)", tipo: "fecha" },
    {
      key: "modo",
      label: "Tipo de interés",
      tipo: "select",
      opciones: [
        { valor: "simple", texto: "Simple (como liquidan los juzgados)" },
        { valor: "compuesto", texto: "Compuesto (capitaliza intereses)" },
      ],
      defecto: "simple",
    },
  ],
  calcular(v) {
    return calcularCredito(v, "cgp");
  },
};

function liquidarCuotasEnMora(
  v: Valores,
  etiquetaCuota: string,
  notaBase: string[]
): ResultadoCalculo {
  const cuota = aNumero(v.cuota);
  const cantidad = Math.trunc(aNumero(v.cuotas));
  const tasa = aNumero(v.tasa);
  const primerVencimiento = aTexto(v.primerVencimiento);
  const corte = aTexto(v.corte);
  if (cuota <= 0) return { error: `Ingresa el valor de la ${etiquetaCuota} mayor a cero.` };
  if (cantidad <= 0 || cantidad > 600) return { error: "La cantidad de cuotas debe ser mayor a cero." };
  if (tasa < 0) return { error: "La tasa de mora no puede ser negativa." };
  if (!parseFecha(primerVencimiento) || !parseFecha(corte)) return { error: "Ingresa fechas válidas de vencimiento y corte." };
  if (corte < primerVencimiento) return { error: "La fecha de corte no puede ser anterior al primer vencimiento." };
  const capital = cuota * cantidad;
  const tasaDiaria = tasaDiariaEquivalente(tasa);
  let intereses = 0;
  let diasPrimerCuota = 0;
  for (let i = 0; i < cantidad; i += 1) {
    const vencimiento = sumarMeses(primerVencimiento, i);
    if (vencimiento > corte) {
      return { error: `La fecha de corte es anterior al vencimiento de la cuota ${i + 1} (${fechaCortaBonita(vencimiento)}).` };
    }
    const dias = diferenciaDias(vencimiento, corte);
    if (i === 0) diasPrimerCuota = dias;
    intereses += cuota * tasaDiaria * dias;
  }
  const total = capital + intereses;
  return {
    destacado: { etiqueta: "Total adeudado", valor: pesos(total) },
    filas: [
      { etiqueta: `${cantidad} cuota${cantidad === 1 ? "" : "s"} de ${pesos(cuota)} · capital`, valor: pesos(capital) },
      { etiqueta: "Intereses de mora", valor: pesos(intereses) },
      { etiqueta: "Total", valor: pesos(total), total: true },
      { etiqueta: "Días de mora del primer concepto", valor: `${diasPrimerCuota}` },
    ],
    notas: [
      ...notaBase,
      "Cada cuota causa intereses desde su propio vencimiento hasta la fecha de corte (Código Civil, art. 1608), a la tasa diaria equivalente a la efectiva anual, (1 + tasa)^(1/365) − 1, por los días de mora y sin capitalizar.",
      "La tasa no puede superar la de usura certificada por la Superintendencia Financiera. Verifica la tasa pactada en el reglamento o contrato.",
    ],
  };
}

export const moraPropiedadHorizontal: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Liquidar mora",
  campos: [
    { key: "cuota", label: "Valor de la cuota de administración (COP)", tipo: "numero", placeholder: "Ej: 350000" },
    { key: "cuotas", label: "Número de cuotas en mora", tipo: "numero", placeholder: "Ej: 6" },
    {
      key: "tasa",
      label: "Tasa de mora efectiva anual (%)",
      tipo: "porcentaje",
      placeholder: "Ej: 29,27",
      ayuda: "No puede superar 1,5 veces el interés bancario corriente. Cambia cada mes: consúltala en superfinanciera.gov.co.",
    },
    {
      key: "primerVencimiento",
      label: "Vencimiento de la primera cuota impaga",
      tipo: "fecha",
      ayuda: "Las demás cuotas vencen el mismo día de cada mes siguiente.",
    },
    { key: "corte", label: "Fecha de corte", tipo: "fecha" },
  ],
  calcular(v) {
    return liquidarCuotasEnMora(v, "cuota de administración", [
      "Ley 675 de 2001, art. 30: el interés de mora sobre las cuotas de administración no puede superar 1,5 veces el interés bancario corriente certificado por la Superintendencia Financiera.",
      "El capital corresponde al valor de la cuota multiplicado por el número de cuotas en mora.",
    ]);
  },
};

export const canonesArrendamiento: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Liquidar cánones",
  campos: [
    { key: "cuota", label: "Canon mensual (COP)", tipo: "numero", placeholder: "Ej: 1500000" },
    { key: "cuotas", label: "Cánones adeudados", tipo: "numero", placeholder: "Ej: 4" },
    {
      key: "tasa",
      label: "Tasa de mora (% efectiva anual)",
      tipo: "porcentaje",
      placeholder: "Ej: 29,27",
      ayuda: "No puede superar la tasa de usura certificada por la Superintendencia Financiera.",
    },
    {
      key: "primerVencimiento",
      label: "Vencimiento del primer canon impago",
      tipo: "fecha",
      ayuda: "Los demás cánones vencen el mismo día de cada mes siguiente.",
    },
    { key: "corte", label: "Fecha de corte (hasta)", tipo: "fecha" },
  ],
  calcular(v) {
    return liquidarCuotasEnMora(v, "canon", [
      "Ley 820 de 2003: el incumplimiento en el pago de los cánones de arrendamiento de vivienda urbana constituye causal de mora y de terminación del contrato.",
      "El capital es la suma de los cánones no pagados a la fecha de corte.",
    ]);
  },
};

export const indexacionIpc: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Calcular indexación",
  campos: [
    { key: "valor", label: "Valor histórico (COP)", tipo: "numero", placeholder: "Ej: 10000000" },
    {
      key: "anioInicial",
      label: "Año inicial",
      tipo: "select",
      opciones: opcionesAnioCivil(ANIO_IPC_MIN),
    },
    { key: "mesInicial", label: "Mes inicial", tipo: "select", opciones: OPCIONES_MES },
    {
      key: "anioFinal",
      label: "Año final",
      tipo: "select",
      opciones: opcionesAnioCivil(ANIO_IPC_MIN),
    },
    { key: "mesFinal", label: "Mes final", tipo: "select", opciones: OPCIONES_MES },
  ],
  calcular(v: Valores): ResultadoCalculo {
    const valor = aNumero(v.valor);
    if (valor <= 0) return { error: "Ingresa un valor histórico mayor a cero." };
    const anioInicial = Number(aTexto(v.anioInicial));
    const mesInicial = Number(aTexto(v.mesInicial));
    const anioFinal = Number(aTexto(v.anioFinal));
    const mesFinal = Number(aTexto(v.mesFinal));
    if (!anioInicial || !mesInicial || !anioFinal || !mesFinal) {
      return { error: "Selecciona el periodo inicial y el periodo final." };
    }
    const inicial = valorIpc(anioInicial, mesInicial);
    if (!inicial) return { error: "No hay índice IPC disponible para el periodo inicial (la serie disponible comienza en 2000)." };
    const final = valorIpc(anioFinal, mesFinal);
    if (!final) return { error: "No hay índice IPC disponible para el periodo final." };
    if (final.indice <= 0) return { error: "El índice IPC final no es válido." };
    const factor = final.indice / inicial.indice;
    const actualizado = valor * factor;
    const variacion = (factor - 1) * 100;
    const notas = [
      "Fórmula: valor actualizado = valor histórico × (IPC del mes final ÷ IPC del mes inicial). Serie mensual del IPC del DANE, base diciembre de 2018 = 100.",
      "La indexación o actualización de sumas es jurisprudencia reiterada de la Corte Suprema de Justicia y del Consejo de Estado para preservar el poder adquisitivo de las obligaciones dinerarias.",
    ];
    if (inicial.ajustado) {
      notas.push(`El mes inicial solicitado no está publicado; se usó ${etiquetaMes(inicial.anio, inicial.mes)}.`);
    }
    if (final.ajustado) {
      notas.push(
        `El mes final solicitado aún no se publica en la serie; se usó el último dato disponible: ${etiquetaMes(final.anio, final.mes)} (IPC ${numeroConFormato(final.indice, 2)}). Último dato incorporado: ${etiquetaMes(ULTIMO_IPC.anio, ULTIMO_IPC.mes)}.`
      );
    }
    return {
      destacado: { etiqueta: "Valor actualizado", valor: pesos(actualizado) },
      filas: [
        { etiqueta: "Valor histórico", valor: pesos(valor) },
        { etiqueta: `IPC inicial (${etiquetaMes(inicial.anio, inicial.mes)})`, valor: numeroConFormato(inicial.indice, 2) },
        { etiqueta: `IPC final (${etiquetaMes(final.anio, final.mes)})`, valor: numeroConFormato(final.indice, 2) },
        { etiqueta: "Factor de indexación", valor: numeroConFormato(factor, 4) },
        { etiqueta: "Variación acumulada", valor: porcentaje(variacion, 2) },
        { etiqueta: "Valor actualizado", valor: pesos(actualizado), total: true },
      ],
      notas,
    };
  },
};

function segmentoIntereses(
  capital: number,
  tasaEA: number,
  desde: string,
  hasta: string,
  excluirDesde: string | null,
  excluirHasta: string | null
): { dias: number; interes: number } {
  if (hasta <= desde) return { dias: 0, interes: 0 };
  const intervalos: [string, string][] = [];
  if (excluirDesde && excluirHasta && excluirHasta > excluirDesde) {
    if (desde < excluirDesde) intervalos.push([desde, hasta < excluirDesde ? hasta : excluirDesde]);
    if (hasta > excluirHasta) intervalos.push([desde > excluirHasta ? desde : excluirHasta, hasta]);
  } else {
    intervalos.push([desde, hasta]);
  }
  let dias = 0;
  for (const [a, b] of intervalos) {
    if (b > a) dias += diferenciaDias(a, b);
  }
  return { dias, interes: interesSimple(capital, tasaEA, dias) };
}

export const sentenciaAdministrativa: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Liquidar condena",
  campos: [
    { key: "valor", label: "Valor de la condena (COP)", tipo: "numero", placeholder: "Ej: 10000000" },
    {
      key: "fechaValor",
      label: "Fecha a la que está expresado ese valor",
      tipo: "fecha",
      ayuda: "Normalmente la fecha de la sentencia. Para la actualización solo se usan el mes y el año.",
    },
    { key: "fechaEjecutoria", label: "Fecha de ejecutoria", tipo: "fecha" },
    { key: "fechaCorte", label: "Fecha de corte", tipo: "fecha" },
    {
      key: "tasaDtf",
      label: "Tasa DTF (% efectiva anual)",
      tipo: "porcentaje",
      placeholder: "Ej: 9,5",
      ayuda: "Se aplica a los primeros diez meses desde la ejecutoria. La publica el Banco de la República.",
    },
    {
      key: "tasaComercial",
      label: "Tasa comercial moratoria (% efectiva anual)",
      tipo: "porcentaje",
      placeholder: "Ej: 29,27",
      ayuda: "Se aplica después de los diez meses. Es 1,5 veces el interés bancario corriente certificado por la Superintendencia Financiera.",
    },
    {
      key: "fechaSolicitud",
      label: "Fecha de la solicitud de pago (opcional)",
      tipo: "fecha",
      ayuda: "Si la presentaste más de tres meses después de la ejecutoria, no corren intereses entre el mes tres y esa fecha. Si la dejas vacía, se asume que la presentaste a tiempo.",
    },
  ],
  calcular(v: Valores): ResultadoCalculo {
    const valor = aNumero(v.valor);
    const fechaValor = aTexto(v.fechaValor);
    const ejecutoria = aTexto(v.fechaEjecutoria);
    const corte = aTexto(v.fechaCorte);
    const tasaDtf = aNumero(v.tasaDtf);
    const tasaComercial = aNumero(v.tasaComercial);
    const fechaSolicitud = aTexto(v.fechaSolicitud);
    if (valor <= 0) return { error: "Ingresa el valor de la condena." };
    const fv = parseFecha(fechaValor);
    const fe = parseFecha(ejecutoria);
    const fc = parseFecha(corte);
    if (!fv || !fe || !fc) return { error: "Ingresa fechas válidas de valor, ejecutoria y corte." };
    if (ejecutoria < fechaValor) return { error: "La fecha de ejecutoria no puede ser anterior a la fecha del valor de la condena." };
    if (corte < ejecutoria) return { error: "La fecha de corte no puede ser anterior a la ejecutoria." };
    if (tasaDtf < 0 || tasaComercial < 0) return { error: "Las tasas no pueden ser negativas." };
    if (fechaSolicitud && !parseFecha(fechaSolicitud)) return { error: "La fecha de solicitud de pago no es válida." };
    const anioValor = fv.getUTCFullYear();
    const mesValor = fv.getUTCMonth() + 1;
    const anioEjecutoria = fe.getUTCFullYear();
    const mesEjecutoria = fe.getUTCMonth() + 1;
    const ipcValor = valorIpc(anioValor, mesValor);
    if (!ipcValor) return { error: "No hay índice IPC disponible para el mes del valor de la condena." };
    const ipcEjecutoria = valorIpc(anioEjecutoria, mesEjecutoria);
    if (!ipcEjecutoria) return { error: "No hay índice IPC disponible para el mes de la ejecutoria." };
    const sinActualizar = fechaValor.slice(0, 7) >= ejecutoria.slice(0, 7);
    const factor = sinActualizar ? 1 : ipcEjecutoria.indice / ipcValor.indice;
    const actualizado = valor * factor;
    const diezMeses = sumarMeses(ejecutoria, 10);
    const tresMeses = sumarMeses(ejecutoria, 3);
    const haySuspension =
      Boolean(fechaSolicitud) && fechaSolicitud > tresMeses && corte > tresMeses;
    const finSuspension = haySuspension ? (fechaSolicitud < corte ? fechaSolicitud : corte) : null;
    const finDtf = corte < diezMeses ? corte : diezMeses;
    const dtf = segmentoIntereses(
      actualizado,
      tasaDtf,
      ejecutoria,
      finDtf,
      haySuspension ? tresMeses : null,
      finSuspension
    );
    const mora =
      corte > diezMeses
        ? segmentoIntereses(
            actualizado,
            tasaComercial,
            diezMeses,
            corte,
            haySuspension ? tresMeses : null,
            finSuspension
          )
        : { dias: 0, interes: 0 };
    const total = actualizado + dtf.interes + mora.interes;
    const notas = [
      "CPACA, art. 187: las condenas al pago de una cantidad líquida de dinero se ajustan con el IPC. La calculadora actualiza hasta la ejecutoria: valor × IPC del mes de la ejecutoria ÷ IPC del mes al que está expresado el valor.",
      "CPACA, art. 192: las sumas reconocidas devengan intereses moratorios desde la ejecutoria. La entidad tiene un plazo máximo de diez meses para pagar.",
      "CPACA, art. 195, num. 4: durante los primeros diez meses la tasa es la DTF; vencidos esos diez meses sin pago, la tasa es la comercial moratoria (1,5 veces el interés bancario corriente). Los intereses se liquidan sobre el valor actualizado, con la tasa diaria equivalente a la efectiva anual y sin capitalizar.",
      "Si pasan tres meses desde la ejecutoria sin que se presente la solicitud de pago, dejan de causarse intereses desde ese momento y hasta que se presente (CPACA, art. 192).",
    ];
    if (sinActualizar) {
      notas.push("El valor ya está expresado al mes de la ejecutoria (o a uno posterior): no se actualizó por IPC.");
    } else if (ipcEjecutoria.ajustado) {
      notas.push(`El IPC del mes de ejecutoria aún no se publica: se usó el de ${etiquetaMes(ipcEjecutoria.anio, ipcEjecutoria.mes)}, el último disponible.`);
    }
    if (haySuspension && finSuspension) {
      const diasSin = diferenciaDias(tresMeses, finSuspension);
      notas.push(`No se cuentan ${diasSin} días sin intereses, del ${fechaCortaBonita(tresMeses)} al ${fechaCortaBonita(finSuspension)}: pasaron tres meses desde la ejecutoria sin solicitud de pago (CPACA, art. 192).`);
    } else if (!fechaSolicitud) {
      notas.push("Sin fecha de solicitud se supone que se presentó a tiempo y no se suspenden los intereses.");
    }
    notas.push("No se aplica el régimen del Código Contencioso Administrativo anterior a la Ley 1437 de 2011 ni las reglas especiales de pago del Fondo de Contingencias.");
    return {
      destacado: { etiqueta: "Total a pagar", valor: pesos(total) },
      filas: [
        { etiqueta: "Valor de la condena", valor: pesos(valor) },
        { etiqueta: `Valor actualizado a la ejecutoria (factor ${numeroConFormato(factor, 4)})`, valor: pesos(actualizado) },
        { etiqueta: `Intereses a la DTF (${dtf.dias} días)`, valor: pesos(dtf.interes) },
        { etiqueta: `Intereses a la tasa moratoria (${mora.dias} días)`, valor: pesos(mora.interes) },
        { etiqueta: "Total", valor: pesos(total), total: true },
      ],
      notas,
    };
  },
};

export const incrementoCanonArrendamiento: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Calcular incremento máximo",
  campos: [
    { key: "canon", label: "Canon mensual actual (COP)", tipo: "numero", placeholder: "Ej: 1500000" },
    {
      key: "ipc",
      label: "IPC del año calendario anterior (%)",
      tipo: "porcentaje",
      placeholder: "Ej: 5,1",
      ayuda: "Usa la variación anual del IPC del año anterior a aquel en que se hace el reajuste.",
    },
    {
      key: "valorComercial",
      label: "Valor comercial del inmueble (opcional) (COP)",
      tipo: "numero",
      placeholder: "0",
      ayuda: "Déjalo en cero si no lo conoces. El valor comercial no puede estimarse en más de dos veces el avalúo catastral.",
    },
  ],
  calcular(v: Valores): ResultadoCalculo {
    const canon = aNumero(v.canon);
    const ipc = aNumero(v.ipc);
    const valorComercial = aNumero(v.valorComercial);
    if (canon <= 0) return { error: "Ingresa el canon mensual actual." };
    if (ipc < 0) return { error: "La variación del IPC no puede ser negativa." };
    if (valorComercial < 0) return { error: "El valor comercial no puede ser negativo." };
    const conIpc = canon * (1 + ipc / 100);
    const topeComercial = valorComercial > 0 ? valorComercial * 0.01 : null;
    let canonMaximo = conIpc;
    if (topeComercial !== null) canonMaximo = Math.min(conIpc, topeComercial);
    const incremento = Math.max(0, canonMaximo - canon);
    const notas = [
      "Ley 820 de 2003, art. 20: cada doce meses de ejecución del contrato con el mismo precio, el arrendador puede incrementar el canon hasta en el 100 % del incremento del IPC del año calendario inmediatamente anterior.",
      "Ley 820 de 2003, art. 18: el canon mensual no puede exceder el 1 % del valor comercial del inmueble, y ese valor comercial no puede estimarse en más de dos veces el avalúo catastral vigente.",
      "La Ley 820 de 2003 regula el arrendamiento de vivienda urbana; no aplica a locales comerciales, oficinas o bodegas. El arrendador debe informar el monto y la fecha del incremento por correo autorizado o por el medio pactado.",
    ];
    if (topeComercial !== null && topeComercial < canon) {
      notas.push("El canon actual ya supera el 1 % del valor comercial indicado, por lo que no procede un incremento con ese valor.");
    }
    return {
      destacado: { etiqueta: "Canon máximo después del incremento", valor: pesos(canonMaximo) },
      filas: [
        { etiqueta: "Canon actual", valor: pesos(canon) },
        { etiqueta: `Canon con el IPC (${porcentaje(ipc, 2)})`, valor: pesos(conIpc) },
        ...(topeComercial !== null
          ? [{ etiqueta: "Tope del 1 % del valor comercial", valor: pesos(topeComercial) }]
          : []),
        { etiqueta: "Canon máximo", valor: pesos(canonMaximo), total: true },
        { etiqueta: "Incremento máximo mensual", valor: pesos(incremento) },
      ],
      notas,
    };
  },
};

export const tasaUsuraInteresMoratorio: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Calcular tasa máxima",
  campos: [
    {
      key: "ibc",
      label: "Interés bancario corriente certificado (efectivo anual) (%)",
      tipo: "porcentaje",
      placeholder: "Ej: 17",
      ayuda: "Escribe la tasa de la certificación vigente de la Superintendencia Financiera para tu modalidad de crédito.",
    },
  ],
  calcular(v: Valores): ResultadoCalculo {
    const ibc = aNumero(v.ibc);
    if (ibc <= 0) return { error: "Ingresa el interés bancario corriente certificado." };
    const usura = ibc * 1.5;
    const mensual = (Math.pow(1 + usura / 100, 1 / 12) - 1) * 100;
    const diaria = (Math.pow(1 + usura / 100, 1 / 365) - 1) * 100;
    return {
      destacado: { etiqueta: "Tasa máxima (1,5 veces el interés bancario corriente)", valor: porcentaje(usura, 2) },
      filas: [
        { etiqueta: "Interés bancario corriente", valor: porcentaje(ibc, 2) },
        { etiqueta: "Interés moratorio comercial y límite de usura", valor: `${porcentaje(usura, 2)} efectivo anual`, total: true },
        { etiqueta: "Equivalente mensual", valor: porcentaje(mensual, 4) },
        { etiqueta: "Equivalente diario (año de 365 días)", valor: porcentaje(diaria, 5) },
      ],
      notas: [
        "Código de Comercio, art. 884, modificado por la Ley 510 de 1999: en los negocios mercantiles, si no se pactó el interés moratorio, este equivale a una y media veces el interés bancario corriente; si se cobra más, el acreedor pierde todos los intereses.",
        "Código Penal, art. 305: comete usura quien cobre una utilidad que exceda en la mitad el interés bancario corriente certificado para el periodo.",
        "La tasa certificada cambia por periodo y por modalidad de crédito. Debes consultarla y escribirla; esta calculadora no incluye la liquidación de intereses sobre una deuda concreta.",
      ],
    };
  },
};

export const limiteClausulaPenal: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Calcular tope de la pena",
  campos: [
    {
      key: "tipo",
      label: "Tipo de contrato",
      tipo: "select",
      opciones: [
        { valor: "civil", texto: "Civil" },
        { valor: "comercial", texto: "Comercial" },
      ],
      defecto: "civil",
    },
    { key: "principal", label: "Valor de la obligación principal (COP)", tipo: "numero", placeholder: "Ej: 50000000" },
    { key: "pena", label: "Pena pactada (COP)", tipo: "numero", placeholder: "Ej: 120000000" },
  ],
  calcular(v: Valores): ResultadoCalculo {
    const principal = aNumero(v.principal);
    const pena = aNumero(v.pena);
    if (principal <= 0) return { error: "Ingresa una obligación principal mayor a cero." };
    if (pena < 0) return { error: "La pena pactada no puede ser negativa." };
    const comercial = aTexto(v.tipo) === "comercial";
    const tope = principal * (comercial ? 1 : 2);
    const exceso = Math.max(0, pena - tope);
    return {
      destacado: { etiqueta: comercial ? "Tope de la cláusula penal (C. de Comercio)" : "Tope de la cláusula penal (Código Civil)", valor: pesos(tope) },
      filas: [
        { etiqueta: "Obligación principal", valor: pesos(principal) },
        { etiqueta: "Pena pactada", valor: pesos(pena) },
        { etiqueta: "Tope legal", valor: pesos(tope), total: true },
        { etiqueta: "Exceso que se puede pedir rebajar", valor: pesos(exceso) },
      ],
      notas: [
        comercial
          ? "Código de Comercio, art. 867: en los contratos mercantiles, cuando la prestación principal está determinada o es determinable en una suma cierta de dinero, la pena no puede ser superior al monto de aquella."
          : "Código Civil, art. 1601: cuando una parte se obligó a pagar una cantidad determinada como equivalente de lo que la otra debe prestar, y la pena también es una cantidad determinada, se puede pedir que se rebaje todo lo que exceda del duplo de la obligación principal, incluyéndose esta en él.",
        exceso > 0
          ? "La pena pactada supera el tope: el deudor puede pedirle al juez que la rebaje en el exceso."
          : "La pena pactada no supera el tope legal.",
        "No incluye el mutuo de dinero (donde la pena se rebaja al máximo interés permitido), obligaciones de valor indeterminado ni la reducción por cumplimiento parcial.",
      ],
    };
  },
};

export const lesionEnorme: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Analizar la compraventa",
  campos: [
    { key: "justoPrecio", label: "Justo precio del inmueble al momento del contrato (COP)", tipo: "numero", placeholder: "Ej: 400000000" },
    { key: "precioPactado", label: "Precio pactado (COP)", tipo: "numero", placeholder: "Ej: 180000000" },
  ],
  calcular(v: Valores): ResultadoCalculo {
    const justo = aNumero(v.justoPrecio);
    const precio = aNumero(v.precioPactado);
    if (justo <= 0 || precio <= 0) return { error: "Ingresa el justo precio y el precio pactado, ambos mayores a cero." };
    const mitadJusto = justo / 2;
    const dobleJusto = justo * 2;
    const vendedor = precio < mitadJusto;
    const comprador = justo < precio / 2;
    const filas = [
      { etiqueta: "Justo precio", valor: pesos(justo) },
      { etiqueta: "Precio pactado", valor: pesos(precio) },
      { etiqueta: "El vendedor sufre lesión si recibe menos de", valor: pesos(mitadJusto) },
      { etiqueta: "El comprador sufre lesión si paga más de", valor: pesos(dobleJusto) },
    ];
    if (vendedor) {
      const complete = Math.max(0, justo * 0.9 - precio);
      filas.push(
        { etiqueta: "Para mantener la venta, el comprador completa", valor: pesos(complete) },
        { etiqueta: "O el comprador acepta la rescisión y devuelve el inmueble", valor: "—" }
      );
      return {
        destacado: { etiqueta: "Lesión enorme", valor: "Sí, para el vendedor" },
        filas,
        notas: [
          "Código Civil, art. 1947: el vendedor sufre lesión enorme cuando el precio que recibe es inferior a la mitad del justo precio; el comprador, cuando el justo precio es inferior a la mitad del precio que paga.",
          "Código Civil, art. 1948: el comprador puede consentir en la rescisión o completar el justo precio con deducción de una décima parte; el vendedor puede consentir en ella o restituir el exceso del precio recibido sobre el justo precio aumentado en una décima parte.",
          "Código Civil, art. 1954: la acción por lesión enorme expira en cuatro años contados desde la fecha del contrato. No procede en ventas de bienes muebles ni en ventas hechas por ministerio de la justicia (art. 1949).",
        ],
      };
    }
    if (comprador) {
      const devolver = Math.max(0, precio - justo * 1.1);
      filas.push({ etiqueta: "Para mantener la venta, el vendedor restituye el exceso", valor: pesos(devolver) });
      return {
        destacado: { etiqueta: "Lesión enorme", valor: "Sí, para el comprador" },
        filas,
        notas: [
          "Código Civil, art. 1947: el comprador sufre lesión enorme cuando el justo precio es inferior a la mitad del precio que paga.",
          "Código Civil, art. 1948: el comprador puede consentir en la rescisión o completar el justo precio con deducción de una décima parte; el vendedor puede consentir en ella o restituir el exceso del precio recibido sobre el justo precio aumentado en una décima parte.",
          "Código Civil, art. 1954: la acción expira en cuatro años desde la fecha del contrato. No procede en bienes muebles ni en ventas hechas por ministerio de la justicia (art. 1949).",
        ],
      };
    }
    return {
      destacado: { etiqueta: "Lesión enorme", valor: "No se configura" },
      filas,
      notas: [
        "Código Civil, art. 1947: no hay lesión enorme si el precio equivale al menos a la mitad del justo precio y el justo precio no es inferior a la mitad del precio pagado.",
        "El justo precio se refiere al tiempo del contrato. La acción expira en cuatro años desde el contrato (art. 1954).",
      ],
    };
  },
};

export const legitimaLibreDisposicion: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Calcular la herencia",
  campos: [
    {
      key: "bienes",
      label: "Bienes del fallecido, descontadas las deudas (COP)",
      tipo: "numero",
      placeholder: "Ej: 600000000",
      ayuda: "Sin la mitad de gananciales que le corresponde al cónyuge sobreviviente.",
    },
    {
      key: "legitimarios",
      label: "Legitimarios",
      tipo: "select",
      opciones: [
        { valor: "descendientes", texto: "Descendientes (hijos)" },
        { valor: "ascendientes", texto: "Ascendientes (padres)" },
      ],
      defecto: "descendientes",
    },
    {
      key: "numero",
      label: "Número de legitimarios",
      tipo: "numero",
      placeholder: "Ej: 3",
      ayuda: "Hijos o padres que heredan por partes iguales.",
    },
    {
      key: "conyuge",
      label: "El cónyuge sobreviviente reclama porción conyugal",
      tipo: "checkbox",
    },
  ],
  calcular(v: Valores): ResultadoCalculo {
    const bienes = aNumero(v.bienes);
    const numero = Math.trunc(aNumero(v.numero));
    if (bienes <= 0) return { error: "Ingresa los bienes del fallecido mayores a cero." };
    if (numero <= 0) return { error: "Ingresa el número de legitimarios." };
    const esDescendientes = aTexto(v.legitimarios) !== "ascendientes";
    const conyuge = aBoolean(v.conyuge);
    let porcionConyuge = 0;
    let baseRepartible = bienes;
    let mitadLegitimaria = bienes / 2;
    let mitadLibre = bienes / 2;
    let legitimaCada = mitadLegitimaria / numero;
    const filas: { etiqueta: string; valor: string; total?: boolean }[] = [];
    if (conyuge && esDescendientes) {
      // Con descendientes, el cónyuge se cuenta entre los hijos y recibe la
      // legítima rigurosa de un hijo (C. Civil, art. 1236).
      const partes = numero + 1;
      legitimaCada = mitadLegitimaria / partes;
      porcionConyuge = legitimaCada;
      filas.push(
        { etiqueta: "Bienes del fallecido", valor: pesos(bienes) },
        { etiqueta: "Mitad legitimaria", valor: pesos(mitadLegitimaria) },
        { etiqueta: `Legítima rigurosa de cada hijo (${partes} partes, incluido el cónyuge)`, valor: pesos(legitimaCada) },
        { etiqueta: "Porción conyugal (como un hijo)", valor: pesos(porcionConyuge) },
        { etiqueta: "Mitad de libre disposición", valor: pesos(mitadLibre) }
      );
    } else if (conyuge && !esDescendientes) {
      // Fuera del orden de los descendientes la porción conyugal es la cuarta
      // parte de los bienes y se deduce del acervo antes de repartir (art. 1016, num. 5).
      porcionConyuge = bienes * 0.25;
      baseRepartible = bienes - porcionConyuge;
      mitadLegitimaria = baseRepartible / 2;
      mitadLibre = baseRepartible / 2;
      legitimaCada = mitadLegitimaria / numero;
      filas.push(
        { etiqueta: "Bienes del fallecido", valor: pesos(bienes) },
        { etiqueta: "Porción conyugal (25 % de los bienes)", valor: pesos(porcionConyuge) },
        { etiqueta: "Acervo después de la porción conyugal", valor: pesos(baseRepartible) },
        { etiqueta: "Mitad legitimaria", valor: pesos(mitadLegitimaria) },
        { etiqueta: `Legítima de cada legitimario (${numero} partes)`, valor: pesos(legitimaCada) },
        { etiqueta: "Mitad de libre disposición", valor: pesos(mitadLibre) }
      );
    } else {
      filas.push(
        { etiqueta: "Bienes del fallecido", valor: pesos(bienes) },
        { etiqueta: "Mitad legitimaria", valor: pesos(mitadLegitimaria) },
        { etiqueta: `Legítima de cada legitimario (${numero} partes)`, valor: pesos(legitimaCada) },
        { etiqueta: "Mitad de libre disposición", valor: pesos(mitadLibre) }
      );
    }
    const totalLegitimas = legitimaCada * numero + porcionConyuge;
    filas.push({ etiqueta: "Total asignado a legitimarios y cónyuge", valor: pesos(totalLegitimas + 0) });
    return {
      destacado: {
        etiqueta: "Legítima de cada legitimario",
        valor: pesos(legitimaCada),
      },
      filas,
      notas: [
        "Código Civil, art. 1242 (modificado por la Ley 1934 de 2018): habiendo legitimarios, la mitad de los bienes se divide por cabezas o estirpes entre ellos (legítima rigurosa) y la otra mitad es de libre disposición del testador.",
        "Código Civil, art. 1240: son legitimarios los descendientes y los ascendientes. Art. 1249: la parte de libre disposición de la que no se dispuso acrece a las legítimas.",
        "Código Civil, art. 1236: la porción conyugal es la cuarta parte de los bienes en todos los órdenes menos en el de los descendientes; habiendo descendientes, el cónyuge se cuenta entre los hijos y recibe la legítima rigurosa de un hijo. Fuera de los descendientes se deduce del acervo antes de repartir (art. 1016, num. 5).",
        "No incluye la liquidación previa de la sociedad conyugal, donaciones que se acumulen a la herencia, asignaciones alimenticias forzosas, representación de nietos ni herencias sin descendientes ni ascendientes.",
      ],
    };
  },
};

function aBoolean(valor: unknown): boolean {
  return valor === true || valor === "true" || valor === "1";
}

export const ganancialesSociedadConyugal: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Liquidar gananciales",
  campos: [
    {
      key: "bienes",
      label: "Bienes sociales (COP)",
      tipo: "numero",
      placeholder: "Ej: 500000000",
      ayuda: "Lo adquirido a título oneroso durante el matrimonio, más salarios y frutos. No incluyas herencias, legados ni donaciones.",
    },
    {
      key: "deudas",
      label: "Deudas sociales (COP)",
      tipo: "numero",
      placeholder: "Ej: 100000000",
      ayuda: "Las contraídas durante la sociedad que no sean personales de uno de los cónyuges.",
    },
  ],
  calcular(v: Valores): ResultadoCalculo {
    const bienes = aNumero(v.bienes);
    const deudas = aNumero(v.deudas);
    if (bienes < 0 || deudas < 0) return { error: "Los valores no pueden ser negativos." };
    if (bienes <= 0) return { error: "Ingresa los bienes sociales." };
    const activoLiquido = bienes - deudas;
    const gananciales = activoLiquido > 0 ? activoLiquido / 2 : 0;
    return {
      destacado: {
        etiqueta: "Gananciales de cada cónyuge",
        valor: pesos(gananciales),
      },
      filas: [
        { etiqueta: "Bienes sociales", valor: pesos(bienes) },
        { etiqueta: "Deudas sociales", valor: pesos(deudas) },
        { etiqueta: "Activo líquido por repartir", valor: pesos(activoLiquido) },
        { etiqueta: "Gananciales de cada cónyuge", valor: pesos(gananciales), total: true },
      ],
      notas: [
        "Código Civil, art. 1781: el haber de la sociedad conyugal se compone, entre otros, de los salarios devengados durante el matrimonio, de los frutos de los bienes sociales y propios, y de los bienes que cualquiera de los cónyuges adquiera durante el matrimonio a título oneroso.",
        "Código Civil, art. 1782: lo que un cónyuge adquiere por donación, herencia o legado no aumenta el haber social, sino el suyo propio. Art. 1796: la sociedad paga las deudas contraídas durante su existencia que no sean personales de uno de los cónyuges.",
        "Código Civil, arts. 1826 y 1830: cada cónyuge saca de la masa sus bienes propios y, hechas las deducciones, el residuo se divide por mitad entre los dos.",
        "No incluye recompensas, capitulaciones matrimoniales, clasificación de bienes propios y sociales, sociedad patrimonial entre compañeros permanentes (Ley 54 de 1990), renuncia a gananciales ni impuestos y gastos de la liquidación.",
      ],
    };
  },
};

export const agenciasEnDerecho: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Calcular rango de agencias",
  campos: [
    {
      key: "caso",
      label: "Cuantía e instancia",
      tipo: "select",
      opciones: [
        { valor: "minima_unica", texto: "Mínima cuantía (única instancia)" },
        { valor: "menor_primera", texto: "Menor cuantía (primera instancia)" },
        { valor: "mayor_primera", texto: "Mayor cuantía (primera instancia)" },
        { valor: "sin_dinero_unica", texto: "Sin pretensiones en dinero, única instancia" },
        { valor: "sin_dinero_primera", texto: "Sin pretensiones en dinero, primera instancia" },
        { valor: "segunda", texto: "Segunda instancia" },
      ],
      defecto: "menor_primera",
    },
    {
      key: "valor",
      label: "Valor de las pretensiones (COP)",
      tipo: "numero",
      placeholder: "Ej: 80000000",
      ayuda: "Lo pedido en la demanda o, en el ejecutivo, la suma por la que se ordenó seguir la ejecución. No aplica a las opciones sin pretensiones en dinero.",
    },
  ],
  calcular(v: Valores): ResultadoCalculo {
    const caso = aTexto(v.caso) || "menor_primera";
    const valor = aNumero(v.valor);
    const smlmv = smlmvDe();
    const filas: { etiqueta: string; valor: string; total?: boolean }[] = [];
    const notas = [
      "Acuerdo PSAA16-10554 de 2016, art. 5: en procesos declarativos con pretensiones en dinero, las agencias van del 5 % al 15 % en única instancia, del 4 % al 10 % en primera instancia de menor cuantía y del 3 % al 7,5 % en primera instancia de mayor cuantía.",
      "Sin pretensiones en dinero: de 1 a 8 SMLMV en única instancia, de 1 a 10 SMLMV en primera instancia y de 1 a 6 SMLMV en segunda instancia. En procesos ejecutivos por sumas de dinero se aplican los mismos porcentajes según la cuantía (art. 5, num. 4).",
      "El juez fija las agencias dentro del rango según la naturaleza, la calidad y la duración de la gestión y la cuantía del proceso; entre más alto es el valor pedido, más cerca del porcentaje mínimo debe quedar la tarifa (arts. 2 y 3).",
      "No incluye tarifas de procesos especiales (expropiación, divisorios, monitorio, sucesión, liquidaciones, insolvencia, recursos extraordinarios e incidentes), las tarifas de lo contencioso administrativo del Acuerdo PCSJA25-12355, ni gastos del proceso, honorarios de peritos y secuestres.",
    ];
    let destacado = "";
    let detalle = "";
    if (caso === "sin_dinero_unica" || caso === "sin_dinero_primera") {
      const max = caso === "sin_dinero_unica" ? 8 : 10;
      const minVal = smlmv;
      const maxVal = smlmv * max;
      destacado = "Rango de agencias en derecho";
      detalle = `${pesos(minVal)} a ${pesos(maxVal)} (${max} SMLMV)`;
      filas.push(
        { etiqueta: "Salario mínimo 2026", valor: pesos(smlmv) },
        { etiqueta: `Mínimo (1 SMLMV)`, valor: pesos(minVal) },
        { etiqueta: `Máximo (${max} SMLMV)`, valor: pesos(maxVal), total: true }
      );
    } else {
      if (valor <= 0) return { error: "Ingresa el valor de las pretensiones para este caso." };
      const rangos: Record<string, { min: number; max: number; nombre: string }> = {
        minima_unica: { min: 5, max: 15, nombre: "Única instancia (mínima cuantía)" },
        menor_primera: { min: 4, max: 10, nombre: "Menor cuantía (primera instancia)" },
        mayor_primera: { min: 3, max: 7.5, nombre: "Mayor cuantía (primera instancia)" },
        segunda: { min: 3, max: 7.5, nombre: "Segunda instancia" },
      };
      const rango = rangos[caso] ?? rangos.menor_primera;
      const minVal = (valor * rango.min) / 100;
      const maxVal = (valor * rango.max) / 100;
      destacado = "Rango de agencias en derecho";
      detalle = `${pesos(minVal)} a ${pesos(maxVal)} (entre el ${rango.min} % y el ${rango.max} % de lo pedido)`;
      filas.push(
        { etiqueta: "Valor de las pretensiones", valor: pesos(valor) },
        { etiqueta: "Caso", valor: rango.nombre },
        { etiqueta: `Mínimo (${rango.min} %)`, valor: pesos(minVal) },
        { etiqueta: `Máximo (${rango.max} %)`, valor: pesos(maxVal), total: true }
      );
    }
    return {
      destacado: { etiqueta: destacado, valor: detalle },
      filas,
      notas,
    };
  },
};

export const uvtSmlmvPesos: ImplementacionCalculo = {
  tipo: "calculo",
  boton: "Convertir",
  campos: [
    { key: "cantidad", label: "Cantidad", tipo: "numero", placeholder: "Ej: 100" },
    {
      key: "unidad",
      label: "Unidad de la cantidad",
      tipo: "select",
      opciones: [
        { valor: "uvt", texto: "UVT" },
        { valor: "smlmv", texto: "Salarios mínimos mensuales (SMLMV)" },
        { valor: "pesos", texto: "Pesos colombianos" },
      ],
      defecto: "uvt",
    },
    {
      key: "anio",
      label: "Año de los valores",
      tipo: "select",
      opciones: opcionesAnioCivil(2018),
      defecto: "2026",
    },
  ],
  calcular(v: Valores): ResultadoCalculo {
    const cantidad = aNumero(v.cantidad);
    if (cantidad <= 0) return { error: "Ingresa una cantidad mayor a cero." };
    const unidad = aTexto(v.unidad) || "uvt";
    const anio = Number(aTexto(v.anio)) || 2026;
    const valor = valorAnual(anio);
    const smlmv = valor.smlmv;
    const uvt = valor.uvt ?? uvtDe(anio);
    if (!uvt || !smlmv) return { error: "No hay valores publicados para el año seleccionado." };
    let pesosResultado = cantidad;
    if (unidad === "uvt") pesosResultado = cantidad * uvt;
    else if (unidad === "smlmv") pesosResultado = cantidad * smlmv;
    const enUvt = pesosResultado / uvt;
    const enSmlmv = pesosResultado / smlmv;
    return {
      destacado: { etiqueta: "Equivale a", valor: pesos(pesosResultado) },
      filas: [
        { etiqueta: "Cantidad ingresada", valor: `${numeroConFormato(cantidad, 2)} ${unidad === "uvt" ? "UVT" : unidad === "smlmv" ? "SMLMV" : "COP"}` },
        { etiqueta: `En pesos (${anio})`, valor: pesos(pesosResultado), total: true },
        { etiqueta: `En UVT (${anio})`, valor: numeroConFormato(enUvt, 2) },
        { etiqueta: `En salarios mínimos (${anio})`, valor: numeroConFormato(enSmlmv, 2) },
        { etiqueta: `Valor de la UVT ${anio}`, valor: pesos(uvt) },
        { etiqueta: `Salario mínimo mensual ${anio}`, valor: pesos(smlmv) },
      ],
      notas: [
        "La DIAN fijó en $52.374 el valor de la UVT para 2026 (Resolución 000238 de 2025). El salario mínimo legal mensual para 2026 es de $1.750.905 (Decreto 1469 de 2025; fijado de forma transitoria con el mismo valor por el Decreto 159 de 2026).",
        "No incluye el salario mínimo diario, el auxilio de transporte ni el redondeo que cada norma ordene para su multa o tarifa.",
        `Valores usados para ${anio}: UVT ${pesos(uvt)}, SMLMV ${pesos(smlmv)}${valor.publicado ? "" : " (el año no tiene valor propio publicado; se usó el último disponible)"}.`,
      ],
    };
  },
};
