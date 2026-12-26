"use client";

import { useState } from "react";
import { FileText } from "lucide-react";
import { calcularRetencionHonorarios, ResultadoHonorarios, TARIFAS_HONORARIOS } from "@/lib/calculos/retencion-honorarios";
import MarcoCalculadora, {
  FilaResultado,
  ValorDestacado,
} from "@/components/calculadoras/MarcoCalculadora";
import calc from "@/components/calculadoras/Calculadora.module.css";

const pesos = (n: number) => n.toLocaleString("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const soloNumero = (texto: string) => Number(texto.replace(/\./g, "").replace(/,/g, "")) || 0;

export default function RetencionHonorarios() {
  const [valor, setValor] = useState("");
  const [tarifa, setTarifa] = useState<number>(TARIFAS_HONORARIOS.personaNatural10);
  const [resultado, setResultado] = useState<ResultadoHonorarios | null>(null);

  const calcular = () => {
    setResultado(calcularRetencionHonorarios({ valorBruto: soloNumero(valor), tarifa }));
  };

  return (
    <MarcoCalculadora
      titulo="Retención en la fuente por honorarios"
      area="Tributaria"
      Icono={FileText}
      pantalla={
        resultado ? (
          <>
            <ValorDestacado etiqueta="Retención" valor={pesos(resultado.retencion)} />
            <div className={calc.filasResultado}>
              <FilaResultado etiqueta="Neto a pagar" valor={pesos(resultado.netoAPagar)} total />
            </div>
          </>
        ) : undefined
      }
    >
      <div>
        <label className={calc.etiqueta} htmlFor="retencion-valor">
          Valor bruto de los honorarios (COP)
        </label>
        <input
          id="retencion-valor"
          type="text"
          inputMode="numeric"
          value={valor}
          onChange={(e) => setValor(e.target.value)}
          placeholder="Ej: 2000000"
          className={calc.campo}
        />
      </div>
      <div>
        <label className={calc.etiqueta} htmlFor="retencion-tarifa">Tarifa aplicable</label>
        <select
          id="retencion-tarifa"
          value={tarifa}
          onChange={(e) => setTarifa(Number(e.target.value))}
          className={calc.campo}
        >
          <option value={TARIFAS_HONORARIOS.personaNatural10}>10% (persona natural)</option>
          <option value={TARIFAS_HONORARIOS.personaNatural11}>
            11% (persona natural en los casos del 11%, o persona jurídica)
          </option>
        </select>
      </div>
      <p className={calc.textoAyuda}>
        La tarifa depende de si el beneficiario es declarante y de si los pagos del año superan 3.300 UVT. Confírmala con tu contador antes de usar el resultado en un documento.
      </p>
      <button type="button" onClick={calcular} className={calc.botonCalcular}>
        Calcular retención
      </button>
    </MarcoCalculadora>
  );
}
