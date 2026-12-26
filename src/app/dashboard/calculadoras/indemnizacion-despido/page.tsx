"use client";

import { useState } from "react";
import { UserMinus } from "lucide-react";
import { calcularIndemnizacionDespido, ResultadoDespido } from "@/lib/calculos/indemnizacion-despido";
import MarcoCalculadora, {
  FilaResultado,
  MensajeError,
  NotasResultado,
  ValorDestacado,
} from "@/components/calculadoras/MarcoCalculadora";
import calc from "@/components/calculadoras/Calculadora.module.css";

const pesos = (n: number) => n.toLocaleString("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const soloNumero = (texto: string) => Number(texto.replace(/\./g, "").replace(/,/g, "")) || 0;

export default function IndemnizacionDesp() {
  const [tipo, setTipo] = useState<"indefinido" | "fijo">("indefinido");
  const [salario, setSalario] = useState("");
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaTerminacion, setFechaTerminacion] = useState("");
  const [fechaVencimiento, setFechaVencimiento] = useState("");
  const [resultado, setResultado] = useState<ResultadoDespido | null>(null);

  const calcular = () => {
    setResultado(
      calcularIndemnizacionDespido({
        tipo,
        salarioMensual: soloNumero(salario),
        fechaInicio,
        fechaTerminacion,
        fechaVencimiento: tipo === "fijo" ? fechaVencimiento : undefined,
      })
    );
  };

  return (
    <MarcoCalculadora
      titulo="Indemnización por despido sin justa causa"
      area="Laboral"
      Icono={UserMinus}
      pantalla={
        resultado ? (
          resultado.errores.length > 0 ? (
            <MensajeError>{resultado.errores.join(" ")}</MensajeError>
          ) : (
            <>
              <ValorDestacado etiqueta="Indemnización" valor={pesos(resultado.indemnizacion)} />
              <div className={calc.filasResultado}>
                <FilaResultado etiqueta="Días trabajados" valor={resultado.diasTrabajados} />
                <FilaResultado etiqueta="Días de indemnización" valor={resultado.diasIndemnizacion} />
                <FilaResultado etiqueta="Valor por día (salario / 30)" valor={pesos(resultado.valorDia)} />
              </div>
              <NotasResultado notas={resultado.notas} />
            </>
          )
        ) : undefined
      }
    >
      <div>
        <label className={calc.etiqueta} htmlFor="despido-tipo">Tipo de contrato</label>
        <select
          id="despido-tipo"
          value={tipo}
          onChange={(e) => setTipo(e.target.value as "indefinido" | "fijo")}
          className={calc.campo}
        >
          <option value="indefinido">Término indefinido</option>
          <option value="fijo">Término fijo</option>
        </select>
      </div>
      <div>
        <label className={calc.etiqueta} htmlFor="despido-salario">
          Último salario mensual, sin auxilio de transporte (COP)
        </label>
        <input
          id="despido-salario"
          type="text"
          inputMode="numeric"
          value={salario}
          onChange={(e) => setSalario(e.target.value)}
          placeholder="Ej: 1500000"
          className={calc.campo}
        />
      </div>
      <div className={calc.grid2}>
        <div>
          <label className={calc.etiqueta} htmlFor="despido-inicio">Fecha de inicio del contrato</label>
          <input
            id="despido-inicio"
            type="date"
            value={fechaInicio}
            onChange={(e) => setFechaInicio(e.target.value)}
            className={calc.campo}
          />
        </div>
        <div>
          <label className={calc.etiqueta} htmlFor="despido-fin">Fecha de terminación (despido)</label>
          <input
            id="despido-fin"
            type="date"
            value={fechaTerminacion}
            onChange={(e) => setFechaTerminacion(e.target.value)}
            className={calc.campo}
          />
        </div>
      </div>
      {tipo === "fijo" && (
        <div>
          <label className={calc.etiqueta} htmlFor="despido-vencimiento">Fecha de vencimiento pactada</label>
          <input
            id="despido-vencimiento"
            type="date"
            value={fechaVencimiento}
            onChange={(e) => setFechaVencimiento(e.target.value)}
            className={calc.campo}
          />
        </div>
      )}
      <button type="button" onClick={calcular} className={calc.botonCalcular}>
        Calcular indemnización
      </button>
    </MarcoCalculadora>
  );
}
