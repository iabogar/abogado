"use client";

import { useState } from "react";
import { Clock } from "lucide-react";
import { calcularMoratoriaArt65, ResultadoMoratoria } from "@/lib/calculos/moratoria-art65";
import MarcoCalculadora, {
  FilaResultado,
  MensajeError,
  NotasResultado,
  ValorDestacado,
} from "@/components/calculadoras/MarcoCalculadora";
import calc from "@/components/calculadoras/Calculadora.module.css";

const pesos = (n: number) => n.toLocaleString("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const soloNumero = (texto: string) => Number(texto.replace(/\./g, "").replace(/,/g, "")) || 0;

export default function MoratoriaArt65() {
  const [salario, setSalario] = useState("");
  const [fechaTerminacion, setFechaTerminacion] = useState("");
  const [fechaPagoOCorte, setFechaPagoOCorte] = useState("");
  const [saldo, setSaldo] = useState("");
  const [tasa, setTasa] = useState("");
  const [resultado, setResultado] = useState<ResultadoMoratoria | null>(null);

  const calcular = () => {
    const saldoNum = soloNumero(saldo);
    const tasaNum = Number(tasa.replace(",", ".")) / 100;
    setResultado(
      calcularMoratoriaArt65({
        salarioMensual: soloNumero(salario),
        fechaTerminacion,
        fechaPagoOCorte,
        saldoAdeudado: saldoNum > 0 ? saldoNum : undefined,
        tasaInteresAnual: tasa.trim() !== "" && tasaNum > 0 ? tasaNum : undefined,
      })
    );
  };

  return (
    <MarcoCalculadora
      titulo="Indemnización moratoria (art. 65 CST)"
      area="Laboral"
      Icono={Clock}
      pantalla={
        resultado ? (
          resultado.errores.length > 0 ? (
            <MensajeError>{resultado.errores.join(" ")}</MensajeError>
          ) : (
            <>
              <ValorDestacado etiqueta="Total" valor={pesos(resultado.total)} />
              <div className={calc.filasResultado}>
                <FilaResultado etiqueta="Días de mora" valor={resultado.diasMora} />
                <FilaResultado
                  etiqueta="Días con indemnización por salario"
                  valor={resultado.diasConSalario}
                />
                <FilaResultado etiqueta="Valor por día (salario / 30)" valor={pesos(resultado.valorDia)} />
                <FilaResultado
                  etiqueta="Indemnización por salario"
                  valor={pesos(resultado.indemnizacionDias)}
                />
                <FilaResultado
                  etiqueta="Días con intereses (mes 25 en adelante)"
                  valor={resultado.diasConIntereses}
                />
                <FilaResultado
                  etiqueta="Intereses moratorios"
                  valor={pesos(resultado.interesesMoratorios)}
                />
              </div>
              <NotasResultado notas={resultado.notas} />
            </>
          )
        ) : undefined
      }
    >
      <div>
        <label className={calc.etiqueta} htmlFor="moratoria-salario">
          Último salario mensual, sin auxilio de transporte (COP)
        </label>
        <input
          id="moratoria-salario"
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
          <label className={calc.etiqueta} htmlFor="moratoria-terminacion">
            Fecha de terminación del contrato
          </label>
          <input
            id="moratoria-terminacion"
            type="date"
            value={fechaTerminacion}
            onChange={(e) => setFechaTerminacion(e.target.value)}
            className={calc.campo}
          />
        </div>
        <div>
          <label className={calc.etiqueta} htmlFor="moratoria-pago">
            Fecha en que se pagó lo adeudado, o fecha de corte si sigue sin pagarse
          </label>
          <input
            id="moratoria-pago"
            type="date"
            value={fechaPagoOCorte}
            onChange={(e) => setFechaPagoOCorte(e.target.value)}
            className={calc.campo}
          />
        </div>
      </div>
      <div className={calc.grid2}>
        <div>
          <label className={calc.etiqueta} htmlFor="moratoria-saldo">
            Saldo adeudado de salarios y prestaciones (COP, opcional, para intereses del mes 25)
          </label>
          <input
            id="moratoria-saldo"
            type="text"
            inputMode="numeric"
            value={saldo}
            onChange={(e) => setSaldo(e.target.value)}
            placeholder="Ej: 5000000"
            className={calc.campo}
          />
        </div>
        <div>
          <label className={calc.etiqueta} htmlFor="moratoria-tasa">
            Tasa anual de interés moratorio, en % (opcional, certificada por la Superfinanciera)
          </label>
          <input
            id="moratoria-tasa"
            type="text"
            inputMode="decimal"
            value={tasa}
            onChange={(e) => setTasa(e.target.value)}
            placeholder="Ej: 30"
            className={calc.campo}
          />
        </div>
      </div>
      <button type="button" onClick={calcular} className={calc.botonCalcular}>
        Calcular indemnización moratoria
      </button>
    </MarcoCalculadora>
  );
}
