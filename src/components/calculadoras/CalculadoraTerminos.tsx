"use client";

import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import type { Campo, ResultadoCalculo } from "@/lib/calculos/herramientas/tipos";
import type { Valores } from "@/lib/calculos/herramientas/util";
import {
  aNumero,
  aTexto,
  diaSemana,
  fechaBonita,
  parseFecha,
} from "@/lib/calculos/herramientas/util";
import { sumarDiasHabilesDetalle } from "@/lib/calculos/herramientas/calendario";
import type { HerramientaRegistrada } from "@/lib/calculos/herramientas/registro";
import { ETIQUETAS_AREA } from "@/lib/calculos/herramientas/registro";
import MarcoCalculadora, { MensajeError } from "./MarcoCalculadora";
import CamposHerramienta, { valoresIniciales } from "./CamposHerramienta";
import ResultadoCalculoVista from "./ResultadoCalculoVista";
import calc from "./Calculadora.module.css";

const CAMPOS: Campo[] = [
  {
    key: "fechaInicial",
    label: "Fecha inicial",
    tipo: "fecha",
    ayuda: "El día inicial no se cuenta: el término empieza a correr desde el siguiente día hábil.",
  },
  {
    key: "dias",
    label: "Número de días hábiles",
    tipo: "numero",
    placeholder: "Ej: 10",
  },
  {
    key: "direccion",
    label: "Sentido del conteo",
    tipo: "select",
    opciones: [
      { valor: "adelante", texto: "Hacia adelante (contar desde la fecha inicial)" },
      { valor: "atras", texto: "Hacia atrás (descontar desde la fecha inicial)" },
    ],
    defecto: "adelante",
  },
];

interface Props {
  meta: HerramientaRegistrada;
  Icono: LucideIcon;
}

export default function CalculadoraTerminos({ meta, Icono }: Props) {
  const [valores, setValores] = useState<Valores>(() => valoresIniciales(CAMPOS));
  const [resultado, setResultado] = useState<ResultadoCalculo | null>(null);

  const actualizar = (key: string, valor: string | boolean | string[]) => {
    setValores((previo) => ({ ...previo, [key]: valor }));
    setResultado(null);
  };

  const calcular = () => {
    const fechaInicial = aTexto(valores.fechaInicial);
    const dias = Math.trunc(aNumero(valores.dias));
    const direccion = aTexto(valores.direccion) === "atras" ? "atras" : "adelante";
    if (!parseFecha(fechaInicial)) {
      setResultado({ error: "Ingresa una fecha inicial válida." });
      return;
    }
    if (dias <= 0) {
      setResultado({ error: "Ingresa un número de días hábiles mayor a cero." });
      return;
    }
    const detalle = sumarDiasHabilesDetalle(fechaInicial, dias, direccion);
    setResultado({
      destacado: {
        etiqueta: "Fecha final del término",
        valor: `${fechaBonita(detalle.fecha)} (${diaSemana(detalle.fecha)})`,
      },
      filas: [
        {
          etiqueta: "Fecha inicial",
          valor: `${fechaBonita(fechaInicial)} (${diaSemana(fechaInicial)})`,
        },
        {
          etiqueta: "Días hábiles",
          valor: `${dias} ${direccion === "atras" ? "hacia atrás" : "hacia adelante"}`,
        },
        {
          etiqueta: "Fecha final",
          valor: `${fechaBonita(detalle.fecha)} (${diaSemana(detalle.fecha)})`,
          total: true,
        },
        { etiqueta: "Fecha final en formato ISO", valor: detalle.fecha },
        { etiqueta: "Días inhábiles saltados", valor: `${detalle.saltados}` },
        { etiqueta: "Fines de semana", valor: `${detalle.finDeSemana}` },
        {
          etiqueta: "Festivos, Semana Santa y Día de la Rama Judicial",
          valor: `${detalle.festivos}`,
        },
        { etiqueta: "Vacancia judicial (20 dic a 10 ene)", valor: `${detalle.vacancia}` },
        { etiqueta: "Suspensiones nacionales y otros", valor: `${detalle.otros}` },
      ],
      notas: [
        "CGP, art. 118: los términos de días que establezcan las leyes procesales solo corren en días hábiles, salvo disposición legal en contrario. El día inicial no se cuenta y el término vence el último día hábil siguiente al del inicio del cómputo.",
        "Se excluyen sábados, domingos, festivos nacionales (Ley 51 de 1983), la vacancia judicial del 20 de diciembre al 10 de enero (Decreto 1660 de 1978, art. 107), los días lunes a miércoles de Semana Santa (Ley 270 de 1996, art. 146), el Día de la Rama Judicial el 17 de diciembre (Decreto 2766 de 1980) y las suspensiones nacionales conocidas.",
        "No incluye cierres locales, paros, medidas de fuerza, suspensión de términos por orden particular del juez ni términos que la ley contabilice en días calendario. Verifica siempre la providencia que fija el término.",
      ],
    });
  };

  const resultadoValido = resultado && !resultado.error ? resultado : null;

  return (
    <MarcoCalculadora
      titulo={meta.titulo}
      area={ETIQUETAS_AREA[meta.area]}
      Icono={Icono}
      subtitulo={meta.descripcion}
      pantalla={
        resultadoValido ? <ResultadoCalculoVista resultado={resultadoValido} /> : undefined
      }
    >
      <CamposHerramienta
        campos={CAMPOS}
        valores={valores}
        onChange={actualizar}
        idPrefijo={meta.id}
      />
      <button type="button" onClick={calcular} className={calc.botonCalcular}>
        Calcular fecha del término
      </button>
      {resultado?.error && <MensajeError>{resultado.error}</MensajeError>}
    </MarcoCalculadora>
  );
}
