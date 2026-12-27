"use client";

import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import type { ImplementacionCalculo, ResultadoCalculo } from "@/lib/calculos/herramientas/tipos";
import type { Valores } from "@/lib/calculos/herramientas/util";
import type { HerramientaRegistrada } from "@/lib/calculos/herramientas/registro";
import { ETIQUETAS_AREA } from "@/lib/calculos/herramientas/registro";
import MarcoCalculadora, { MensajeError } from "./MarcoCalculadora";
import CamposHerramienta, { valoresIniciales } from "./CamposHerramienta";
import ResultadoCalculoVista from "./ResultadoCalculoVista";
import calc from "./Calculadora.module.css";

interface Props {
  meta: HerramientaRegistrada;
  implementacion: ImplementacionCalculo;
  Icono: LucideIcon;
}

export default function CalculadoraGenerica({ meta, implementacion, Icono }: Props) {
  const [valores, setValores] = useState<Valores>(() => valoresIniciales(implementacion.campos));
  const [resultado, setResultado] = useState<ResultadoCalculo | null>(null);

  const actualizar = (key: string, valor: string | boolean | string[]) => {
    setValores((previo) => ({ ...previo, [key]: valor }));
    setResultado(null);
  };

  const calcular = () => {
    setResultado(implementacion.calcular(valores));
  };

  const resultadoValido = resultado && !resultado.error ? resultado : null;

  return (
    <MarcoCalculadora
      titulo={meta.titulo}
      area={ETIQUETAS_AREA[meta.area]}
      Icono={Icono}
      subtitulo={meta.descripcion}
      amplio={implementacion.campos.length > 3}
      pantalla={
        resultadoValido ? <ResultadoCalculoVista resultado={resultadoValido} /> : undefined
      }
    >
      <CamposHerramienta
        campos={implementacion.campos}
        valores={valores}
        onChange={actualizar}
        idPrefijo={meta.id}
      />
      <button type="button" onClick={calcular} className={calc.botonCalcular}>
        {implementacion.boton ?? "Calcular"}
      </button>
      {resultado?.error && <MensajeError>{resultado.error}</MensajeError>}
    </MarcoCalculadora>
  );
}
