"use client";

import { useState } from "react";
import { Truck } from "lucide-react";
import { calcularAuxilioTransporte, ResultadoAuxilio } from "@/lib/calculos/auxilio-transporte";
import { valorDe } from "@/lib/parametros";
import MarcoCalculadora, {
  MensajeError,
  NotasResultado,
  ValorDestacado,
} from "@/components/calculadoras/MarcoCalculadora";
import calc from "@/components/calculadoras/Calculadora.module.css";

const pesos = (n: number) => n.toLocaleString("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });

export default function AuxilioTransportePage() {
  const [salario, setSalario] = useState<string>("");
  const [dias, setDias] = useState<string>("30");
  const [resultado, setResultado] = useState<ResultadoAuxilio | null>(null);
  const [error, setError] = useState<string>("");

  const calcular = () => {
    const s = Number(salario.replace(/\./g, "").replace(/,/g, ""));
    const d = Number(dias);
    if (!s || s <= 0) {
      setError("Ingrese un salario mensual válido.");
      setResultado(null);
      return;
    }
    if (!d || d < 1 || d > 30) {
      setError("Los días trabajados deben estar entre 1 y 30.");
      setResultado(null);
      return;
    }
    setError("");
    setResultado(calcularAuxilioTransporte({ salarioMensual: s, diasTrabajados: d }));
  };

  return (
    <MarcoCalculadora
      titulo="Auxilio de transporte"
      area="Laboral"
      Icono={Truck}
      pantalla={
        resultado ? (
          <>
            <ValorDestacado etiqueta="Auxilio a pagar" valor={pesos(resultado.auxilio)} />
            <p className={calc.descripcionResultado}>{resultado.motivo}</p>
            <NotasResultado
              notas={[
                `Límite de salario: ${pesos(resultado.limiteSalario)} (2 × salario mínimo ${pesos(valorDe("salarioMinimoMensual2026"))}). Auxilio mensual completo: ${pesos(valorDe("auxilioTransporteMensual2026"))}.`,
                "Fuentes: Decreto 1470 de 2025 (auxilio de transporte) y decreto del salario mínimo 2026, mantenido por el Decreto transitorio 0159 de 2026 tras la suspensión del decreto por el Consejo de Estado.",
              ]}
            />
          </>
        ) : undefined
      }
    >
      <div>
        <label className={calc.etiqueta} htmlFor="auxilio-salario">Salario mensual (COP)</label>
        <input
          id="auxilio-salario"
          type="text"
          inputMode="numeric"
          value={salario}
          onChange={(e) => setSalario(e.target.value)}
          placeholder="Ej: 1500000"
          className={calc.campo}
        />
      </div>
      <div>
        <label className={calc.etiqueta} htmlFor="auxilio-dias">Días trabajados en el mes (1 a 30)</label>
        <input
          id="auxilio-dias"
          type="number"
          min={1}
          max={30}
          value={dias}
          onChange={(e) => setDias(e.target.value)}
          className={calc.campo}
        />
      </div>
      <button type="button" onClick={calcular} className={calc.botonCalcular}>
        Calcular auxilio
      </button>
      {error && <MensajeError>{error}</MensajeError>}
    </MarcoCalculadora>
  );
}
