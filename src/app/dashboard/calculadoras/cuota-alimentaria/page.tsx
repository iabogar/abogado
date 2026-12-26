"use client";

import { useState } from "react";
import { HeartHandshake } from "lucide-react";
import { calcularCuotaAlimentaria, ResultadoCuota } from "@/lib/calculos/cuota-alimentaria";
import MarcoCalculadora, {
  FilaResultado,
  MensajeError,
  NotasResultado,
  ValorDestacado,
} from "@/components/calculadoras/MarcoCalculadora";
import calc from "@/components/calculadoras/Calculadora.module.css";

const pesos = (n: number) => n.toLocaleString("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const soloNumero = (texto: string) => Number(texto.replace(/\./g, "").replace(/,/g, "")) || 0;
const porcentajeDecimal = (texto: string) => (Number(texto.replace(",", ".")) || 0) / 100;

export default function CuotaAlimentaria() {
  const [ingreso, setIngreso] = useState("");
  const [porcentaje, setPorcentaje] = useState("");
  const [ipc, setIpc] = useState("");
  const [resultado, setResultado] = useState<ResultadoCuota | null>(null);

  const calcular = () => {
    setResultado(
      calcularCuotaAlimentaria({
        ingresoMensual: soloNumero(ingreso),
        porcentaje: porcentajeDecimal(porcentaje),
        ipcAnual: ipc.trim() !== "" ? porcentajeDecimal(ipc) : undefined,
      })
    );
  };

  return (
    <MarcoCalculadora
      titulo="Cuota alimentaria a favor de menores"
      area="Familia"
      Icono={HeartHandshake}
      pantalla={
        resultado ? (
          resultado.errores.length > 0 ? (
            <MensajeError>{resultado.errores.join(" ")}</MensajeError>
          ) : (
            <>
              <ValorDestacado etiqueta="Cuota mensual" valor={pesos(resultado.cuotaMensual)} />
              <div className={calc.filasResultado}>
                <FilaResultado etiqueta="Base de cálculo" valor={pesos(resultado.baseCalculo)} />
                {resultado.cuotaAnualSiguiente !== null && (
                  <FilaResultado
                    etiqueta="Cuota proyectada con IPC"
                    valor={pesos(resultado.cuotaAnualSiguiente)}
                  />
                )}
              </div>
              <NotasResultado notas={resultado.notas} />
            </>
          )
        ) : undefined
      }
    >
      <div>
        <label className={calc.etiqueta} htmlFor="cuota-ingreso">
          Ingreso mensual probado del obligado (COP). Déjalo vacío si no hay prueba.
        </label>
        <input
          id="cuota-ingreso"
          type="text"
          inputMode="numeric"
          value={ingreso}
          onChange={(e) => setIngreso(e.target.value)}
          placeholder="Ej: 2000000"
          className={calc.campo}
        />
      </div>
      <div className={calc.grid2}>
        <div>
          <label className={calc.etiqueta} htmlFor="cuota-porcentaje">
            Porcentaje de ingresos fijado o pactado, en %
          </label>
          <input
            id="cuota-porcentaje"
            type="text"
            inputMode="decimal"
            value={porcentaje}
            onChange={(e) => setPorcentaje(e.target.value)}
            placeholder="Ej: 40"
            className={calc.campo}
          />
        </div>
        <div>
          <label className={calc.etiqueta} htmlFor="cuota-ipc">
            IPC anual para proyectar el reajuste, en % (opcional)
          </label>
          <input
            id="cuota-ipc"
            type="text"
            inputMode="decimal"
            value={ipc}
            onChange={(e) => setIpc(e.target.value)}
            placeholder="Ej: 5"
            className={calc.campo}
          />
        </div>
      </div>
      <p className={calc.textoAyuda}>
        No hay una fórmula legal fija: el porcentaje lo decide el juez o el acuerdo según necesidades y capacidad económica. Esta calculadora solo aplica el porcentaje que ingreses.
      </p>
      <button type="button" onClick={calcular} className={calc.botonCalcular}>
        Calcular cuota
      </button>
    </MarcoCalculadora>
  );
}
