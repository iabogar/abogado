"use client";

import { useState } from "react";
import { Receipt } from "lucide-react";
import { calcularIVA, TARIFAS_IVA, ResultadoIVA } from "@/lib/calculos/iva-bimestral";
import MarcoCalculadora, {
  FilaResultado,
  NotasResultado,
  ValorDestacado,
} from "@/components/calculadoras/MarcoCalculadora";
import calc from "@/components/calculadoras/Calculadora.module.css";

const pesos = (n: number) => n.toLocaleString("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const soloNumero = (texto: string) => Number(texto.replace(/\./g, "").replace(/,/g, "")) || 0;

export default function IvaBimestralPage() {
  const [base, setBase] = useState<string>("");
  const [tarifa, setTarifa] = useState<number>(TARIFAS_IVA[0].valor);
  const [descontable, setDescontable] = useState<string>("");
  const [resultado, setResultado] = useState<ResultadoIVA | null>(null);

  const calcular = () => {
    setResultado(
      calcularIVA({
        baseVentas: soloNumero(base),
        tarifa,
        ivaDescontable: soloNumero(descontable),
      })
    );
  };

  return (
    <MarcoCalculadora
      titulo="IVA bimestral"
      area="Tributaria"
      Icono={Receipt}
      pantalla={
        resultado ? (
          <>
            <ValorDestacado
              etiqueta={resultado.saldoPagar > 0 ? "Saldo a pagar" : "Saldo a favor"}
              valor={pesos(resultado.saldoPagar > 0 ? resultado.saldoPagar : resultado.saldoFavor)}
            />
            <div className={calc.filasResultado}>
              <FilaResultado etiqueta="IVA generado en ventas" valor={pesos(resultado.ivaGenerado)} />
              <FilaResultado etiqueta="IVA descontable" valor={pesos(resultado.ivaDescontable)} />
            </div>
            <NotasResultado
              notas={[
                "Cálculo simplificado: no incluye exclusiones, exentos de bienes distintos a la tarifa elegida, ni ajustes por devoluciones o retenciones. Revise el caso concreto antes de presentar la declaración.",
              ]}
            />
          </>
        ) : undefined
      }
    >
      <div>
        <label className={calc.etiqueta} htmlFor="iva-base">
          Base gravable de ventas del periodo (COP)
        </label>
        <input
          id="iva-base"
          type="text"
          inputMode="numeric"
          value={base}
          onChange={(e) => setBase(e.target.value)}
          placeholder="Ej: 10000000"
          className={calc.campo}
        />
      </div>
      <div>
        <label className={calc.etiqueta} htmlFor="iva-tarifa">Tarifa</label>
        <select
          id="iva-tarifa"
          value={tarifa}
          onChange={(e) => setTarifa(Number(e.target.value))}
          className={calc.campo}
        >
          {TARIFAS_IVA.map((t) => (
            <option key={t.valor} value={t.valor}>
              {t.etiqueta}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className={calc.etiqueta} htmlFor="iva-descontable">
          IVA descontable en compras del periodo (COP)
        </label>
        <input
          id="iva-descontable"
          type="text"
          inputMode="numeric"
          value={descontable}
          onChange={(e) => setDescontable(e.target.value)}
          placeholder="Ej: 700000"
          className={calc.campo}
        />
      </div>
      <button type="button" onClick={calcular} className={calc.botonCalcular}>
        Calcular IVA
      </button>
    </MarcoCalculadora>
  );
}
