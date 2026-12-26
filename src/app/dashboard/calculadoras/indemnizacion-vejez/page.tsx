"use client";

import { useState } from "react";
import { Wallet } from "lucide-react";
import { calcularIndemnizacionVejez, ResultadoVejez } from "@/lib/calculos/indemnizacion-vejez";
import MarcoCalculadora, {
  FilaResultado,
  MensajeError,
  NotasResultado,
  ValorDestacado,
} from "@/components/calculadoras/MarcoCalculadora";
import calc from "@/components/calculadoras/Calculadora.module.css";

const pesos = (n: number) => n.toLocaleString("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const soloNumero = (texto: string) => Number(texto.replace(/\./g, "").replace(/,/g, "")) || 0;

interface FilaCotizacion {
  desde: string;
  hasta: string;
  ibl: string;
  porcentaje: string;
}

const FILA_VACIA: FilaCotizacion = { desde: "", hasta: "", ibl: "", porcentaje: "16" };

export default function IndemnizacionVejezPage() {
  const [paso, setPaso] = useState<1 | 2>(1);
  const [filas, setFilas] = useState<FilaCotizacion[]>([{ ...FILA_VACIA }]);
  const [factorIPC, setFactorIPC] = useState("1");
  const [resultado, setResultado] = useState<ResultadoVejez | null>(null);
  const [error, setError] = useState("");

  const actualizarFila = (i: number, campo: keyof FilaCotizacion, valor: string) => {
    setFilas((prev) => prev.map((f, idx) => (idx === i ? { ...f, [campo]: valor } : f)));
  };

  const calcular = () => {
    const periodos = filas.map((f) => ({
      desde: f.desde,
      hasta: f.hasta,
      ibl: soloNumero(f.ibl),
      porcentaje: Number(f.porcentaje.replace(",", ".")) || 0,
    }));
    const factor = Number(factorIPC.replace(",", ".")) || 1;
    const r = calcularIndemnizacionVejez(periodos, factor);
    setResultado(r);
    setError(r.errores.join(" "));
    if (!r.errores.length) setPaso(2);
  };

  const reiniciar = () => {
    setPaso(1);
    setFilas([{ ...FILA_VACIA }]);
    setFactorIPC("1");
    setResultado(null);
    setError("");
  };

  return (
    <MarcoCalculadora
      titulo="Indemnización sustitutiva de vejez"
      area="Seguridad social"
      Icono={Wallet}
      amplio
      pantalla={
        paso === 2 && resultado ? (
          <>
            <ValorDestacado etiqueta="Indemnización sustitutiva" valor={pesos(resultado.indemnizacion)} />
            <div className={calc.filasResultado}>
              <FilaResultado etiqueta="Semanas cotizadas (SC)" valor={resultado.semanasCotizadas.toFixed(2)} />
              <FilaResultado
                etiqueta="Salario base semanal promedio (SBC)"
                valor={pesos(resultado.sbcPromedioSemanal)}
              />
              <FilaResultado
                etiqueta="Promedio ponderado de porcentajes (PPC)"
                valor={`${resultado.ppc.toFixed(3)}%`}
              />
            </div>
            <div className={calc.detalle}>
              <p className={calc.detalleTitulo}>Detalle por periodo</p>
              {resultado.lineas.map((l, i) => (
                <div key={i} className={calc.detalleItem}>
                  <p>
                    <strong>
                      {l.desde} a {l.hasta}
                    </strong>{" "}
                    · {l.dias} días ({l.semanas.toFixed(2)} semanas) · IBL {pesos(l.ibl)} · cotización{" "}
                    {l.porcentaje}%
                  </p>
                </div>
              ))}
            </div>
            <NotasResultado notas={resultado.notas} />
          </>
        ) : undefined
      }
    >
      {paso === 1 ? (
        <>
          <p className={calc.subtituloBloque}>Paso 1 de 2 · Periodos de cotización</p>
          <p className={calc.textoAyuda}>
            Divida la historia laboral en periodos con el mismo IBL y el mismo porcentaje de cotización. Cada
            periodo debe empezar el día siguiente al final del anterior.
          </p>

          {filas.map((f, i) => (
            <div key={i} className={calc.bloque}>
              <p className={calc.subtituloBloque}>Periodo {i + 1}</p>
              <div className={calc.grid2}>
                <div>
                  <label className={calc.etiqueta} htmlFor={`vejez-desde-${i}`}>
                    Desde
                  </label>
                  <input
                    id={`vejez-desde-${i}`}
                    type="date"
                    value={f.desde}
                    onChange={(e) => actualizarFila(i, "desde", e.target.value)}
                    className={calc.campo}
                  />
                </div>
                <div>
                  <label className={calc.etiqueta} htmlFor={`vejez-hasta-${i}`}>
                    Hasta
                  </label>
                  <input
                    id={`vejez-hasta-${i}`}
                    type="date"
                    value={f.hasta}
                    onChange={(e) => actualizarFila(i, "hasta", e.target.value)}
                    className={calc.campo}
                  />
                </div>
                <div>
                  <label className={calc.etiqueta} htmlFor={`vejez-ibl-${i}`}>
                    IBL mensual (COP)
                  </label>
                  <input
                    id={`vejez-ibl-${i}`}
                    type="text"
                    inputMode="numeric"
                    value={f.ibl}
                    onChange={(e) => actualizarFila(i, "ibl", e.target.value)}
                    placeholder="Ej: 1500000"
                    className={calc.campo}
                  />
                </div>
                <div>
                  <label className={calc.etiqueta} htmlFor={`vejez-porcentaje-${i}`}>
                    Porcentaje de cotización a vejez (%)
                  </label>
                  <input
                    id={`vejez-porcentaje-${i}`}
                    type="text"
                    inputMode="decimal"
                    value={f.porcentaje}
                    onChange={(e) => actualizarFila(i, "porcentaje", e.target.value)}
                    className={calc.campo}
                  />
                </div>
              </div>
              {filas.length > 1 && (
                <button
                  type="button"
                  onClick={() => setFilas((prev) => prev.filter((_, idx) => idx !== i))}
                  className={calc.botonQuitar}
                >
                  Quitar periodo
                </button>
              )}
            </div>
          ))}

          <button
            type="button"
            onClick={() => setFilas((prev) => [...prev, { ...FILA_VACIA }])}
            className={calc.botonAgregar}
          >
            + Agregar periodo
          </button>

          <div>
            <label className={calc.etiqueta} htmlFor="vejez-factor">
              Factor de actualización por IPC (1 = sin actualizar)
            </label>
            <input
              id="vejez-factor"
              type="text"
              inputMode="decimal"
              value={factorIPC}
              onChange={(e) => setFactorIPC(e.target.value)}
              className={calc.campo}
            />
          </div>

          <button type="button" onClick={calcular} className={calc.botonCalcular}>
            Calcular indemnización
          </button>
          {error && <MensajeError>{error}</MensajeError>}
        </>
      ) : (
        <div className={calc.acciones}>
          <button type="button" onClick={() => setPaso(1)} className={calc.botonSecundario}>
            ← Editar periodos
          </button>
          <button type="button" onClick={reiniciar} className={calc.botonCalcular}>
            Nuevo cálculo
          </button>
        </div>
      )}
    </MarcoCalculadora>
  );
}
