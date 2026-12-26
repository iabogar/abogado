"use client";

import { useState } from "react";
import { Percent } from "lucide-react";
import { calcularInteresesMoratorios, ResultadoMoratorios } from "@/lib/calculos/intereses-moratorios";
import MarcoCalculadora, {
  FilaResultado,
  MensajeError,
  NotasResultado,
  ValorDestacado,
} from "@/components/calculadoras/MarcoCalculadora";
import calc from "@/components/calculadoras/Calculadora.module.css";

const pesos = (n: number) => n.toLocaleString("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const soloNumero = (texto: string) => Number(texto.replace(/\./g, "").replace(/,/g, "")) || 0;

export default function InteresesMoratoriosPage() {
  const [capital, setCapital] = useState<string>("");
  const [fechaVencimiento, setFechaVencimiento] = useState<string>("");
  const [fechaCorte, setFechaCorte] = useState<string>("");
  const [resultado, setResultado] = useState<ResultadoMoratorios | null>(null);
  const [error, setError] = useState<string>("");

  const calcular = () => {
    const c = soloNumero(capital);
    if (!c || c <= 0) {
      setError("Ingrese un capital válido.");
      setResultado(null);
      return;
    }
    if (!fechaVencimiento || !fechaCorte) {
      setError("Ingrese la fecha de vencimiento y la fecha de corte.");
      setResultado(null);
      return;
    }
    if (fechaCorte <= fechaVencimiento) {
      setError("La fecha de corte debe ser posterior a la fecha de vencimiento.");
      setResultado(null);
      return;
    }
    setError("");
    setResultado(calcularInteresesMoratorios({ capital: c, fechaVencimiento, fechaCorte }));
  };

  return (
    <MarcoCalculadora
      titulo="Intereses moratorios civiles"
      area="Civil"
      Icono={Percent}
      pantalla={
        resultado ? (
          <>
            <ValorDestacado
              etiqueta="Interés moratorio (6% anual, simple)"
              valor={pesos(resultado.interes)}
            />
            <div className={calc.filasResultado}>
              <FilaResultado etiqueta="Días de mora" valor={resultado.dias} />
              <FilaResultado
                etiqueta="Total: capital más intereses"
                valor={pesos(resultado.total)}
                total
              />
            </div>
            <NotasResultado
              notas={[
                "Fundamento: interés legal del 6% anual (art. 1617 del Código Civil), sin intereses sobre intereses. Los intereses se cuentan desde el día siguiente al vencimiento sobre días calendario, con base de 365 días.",
                "No incluye pagos parciales ni obligaciones comerciales, que se liquidan con el interés bancario corriente certificado por la Superintendencia Financiera (art. 884 del Código de Comercio).",
              ]}
            />
          </>
        ) : undefined
      }
    >
      <div>
        <label className={calc.etiqueta} htmlFor="intereses-capital">Capital adeudado (COP)</label>
        <input
          id="intereses-capital"
          type="text"
          inputMode="numeric"
          value={capital}
          onChange={(e) => setCapital(e.target.value)}
          placeholder="Ej: 1000000"
          className={calc.campo}
        />
      </div>
      <div className={calc.grid2}>
        <div>
          <label className={calc.etiqueta} htmlFor="intereses-vencimiento">
            Fecha de vencimiento de la obligación
          </label>
          <input
            id="intereses-vencimiento"
            type="date"
            value={fechaVencimiento}
            onChange={(e) => setFechaVencimiento(e.target.value)}
            className={calc.campo}
          />
        </div>
        <div>
          <label className={calc.etiqueta} htmlFor="intereses-corte">Fecha de corte del cálculo</label>
          <input
            id="intereses-corte"
            type="date"
            value={fechaCorte}
            onChange={(e) => setFechaCorte(e.target.value)}
            className={calc.campo}
          />
        </div>
      </div>
      <button type="button" onClick={calcular} className={calc.botonCalcular}>
        Calcular intereses
      </button>
      {error && <MensajeError>{error}</MensajeError>}
    </MarcoCalculadora>
  );
}
