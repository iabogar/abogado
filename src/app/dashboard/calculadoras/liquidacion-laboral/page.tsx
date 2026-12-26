"use client";

import { useState } from "react";
import { BriefcaseBusiness } from "lucide-react";
import { calcularLiquidacion, ResultadoLiquidacion } from "@/lib/calculos/liquidacion-laboral";
import MarcoCalculadora, {
  FilaResultado,
  MensajeError,
  NotasResultado,
  ValorDestacado,
} from "@/components/calculadoras/MarcoCalculadora";
import calc from "@/components/calculadoras/Calculadora.module.css";

const pesos = (n: number) => n.toLocaleString("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const soloNumero = (texto: string) => Number(texto.replace(/\./g, "").replace(/,/g, "")) || 0;

interface FilaPeriodo {
  desde: string;
  hasta: string;
  salario: string;
}

const FILA_VACIA: FilaPeriodo = { desde: "", hasta: "", salario: "" };

export default function LiquidacionLaboralPage() {
  const [paso, setPaso] = useState<1 | 2 | 3>(1);
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [filas, setFilas] = useState<FilaPeriodo[]>([{ ...FILA_VACIA }]);
  const [resultado, setResultado] = useState<ResultadoLiquidacion | null>(null);
  const [error, setError] = useState("");

  const actualizarFila = (i: number, campo: keyof FilaPeriodo, valor: string) => {
    setFilas((prev) => prev.map((f, idx) => (idx === i ? { ...f, [campo]: valor } : f)));
  };

  const agregarFila = () => setFilas((prev) => [...prev, { ...FILA_VACIA }]);
  const quitarFila = (i: number) => setFilas((prev) => prev.filter((_, idx) => idx !== i));

  const irAPeriodos = () => {
    if (!fechaInicio || !fechaFin) {
      setError("Ingrese la fecha de inicio y la fecha de fin del contrato.");
      return;
    }
    if (fechaFin < fechaInicio) {
      setError("La fecha de fin no puede ser anterior a la de inicio.");
      return;
    }
    setError("");
    setResultado(null);
    setPaso(2);
  };

  const calcular = () => {
    const periodos = filas.map((f) => ({ desde: f.desde, hasta: f.hasta, salario: soloNumero(f.salario) }));
    const r = calcularLiquidacion({ fechaInicio, fechaFin, periodos });
    setResultado(r);
    setError(r.errores.join(" "));
    if (!r.errores.length) setPaso(3);
  };

  const reiniciar = () => {
    setPaso(1);
    setFechaInicio("");
    setFechaFin("");
    setFilas([{ ...FILA_VACIA }]);
    setResultado(null);
    setError("");
  };

  return (
    <MarcoCalculadora
      titulo="Liquidación laboral final"
      area="Laboral"
      Icono={BriefcaseBusiness}
      amplio
      pantalla={
        paso === 3 && resultado ? (
          <>
            <ValorDestacado etiqueta="Total a pagar" valor={pesos(resultado.total)} />
            <div className={calc.filasResultado}>
              <FilaResultado etiqueta="Días trabajados (comerciales)" valor={resultado.diasTrabajados} />
              <FilaResultado etiqueta="Auxilio de transporte" valor={pesos(resultado.auxilioTransporte)} />
              <FilaResultado etiqueta="Cesantías (art. 249 CST)" valor={pesos(resultado.cesantias)} />
              <FilaResultado
                etiqueta="Intereses a las cesantías (12%)"
                valor={pesos(resultado.interesesCesantias)}
              />
              <FilaResultado etiqueta="Prima de servicios (art. 306 CST)" valor={pesos(resultado.prima)} />
              <FilaResultado etiqueta="Vacaciones (art. 186 CST)" valor={pesos(resultado.vacaciones)} />
            </div>
            <div className={calc.detalle}>
              <p className={calc.detalleTitulo}>Detalle por periodo</p>
              {resultado.lineas.map((l, i) => (
                <div key={i} className={calc.detalleItem}>
                  <p>
                    <strong>
                      {l.desde} a {l.hasta}
                    </strong>{" "}
                    · {l.dias} días · salario {pesos(l.salario)}
                  </p>
                  <p>
                    {l.aplicaAuxilio
                      ? `Auxilio pagado: ${pesos(l.auxilioPagado)}`
                      : "Sin auxilio de transporte (salario mayor a 2 SMLMV)"}
                  </p>
                </div>
              ))}
            </div>
            <NotasResultado notas={resultado.notas} />
          </>
        ) : undefined
      }
    >
      {paso === 1 && (
        <>
          <p className={calc.subtituloBloque}>Paso 1 de 3 · Datos del contrato</p>
          <div>
            <label className={calc.etiqueta} htmlFor="liquidacion-inicio">
              Fecha de inicio del contrato
            </label>
            <input
              id="liquidacion-inicio"
              type="date"
              value={fechaInicio}
              onChange={(e) => setFechaInicio(e.target.value)}
              className={calc.campo}
            />
          </div>
          <div>
            <label className={calc.etiqueta} htmlFor="liquidacion-fin">
              Fecha de terminación del contrato
            </label>
            <input
              id="liquidacion-fin"
              type="date"
              value={fechaFin}
              onChange={(e) => setFechaFin(e.target.value)}
              className={calc.campo}
            />
          </div>
          <button type="button" onClick={irAPeriodos} className={calc.botonCalcular}>
            Siguiente: periodos de salario
          </button>
          {error && <MensajeError>{error}</MensajeError>}
        </>
      )}

      {paso === 2 && (
        <>
          <p className={calc.subtituloBloque}>Paso 2 de 3 · Periodos de salario</p>
          <p className={calc.textoAyuda}>
            Divida el contrato en periodos con el mismo salario. Cada periodo debe empezar el día siguiente al
            final del anterior. El primero empieza en {fechaInicio} y el último termina en {fechaFin}.
          </p>

          {filas.map((f, i) => (
            <div key={i} className={calc.bloque}>
              <p className={calc.subtituloBloque}>Periodo {i + 1}</p>
              <div className={calc.grid3}>
                <div>
                  <label className={calc.etiqueta} htmlFor={`liquidacion-desde-${i}`}>
                    Desde
                  </label>
                  <input
                    id={`liquidacion-desde-${i}`}
                    type="date"
                    value={f.desde}
                    onChange={(e) => actualizarFila(i, "desde", e.target.value)}
                    className={calc.campo}
                  />
                </div>
                <div>
                  <label className={calc.etiqueta} htmlFor={`liquidacion-hasta-${i}`}>
                    Hasta
                  </label>
                  <input
                    id={`liquidacion-hasta-${i}`}
                    type="date"
                    value={f.hasta}
                    onChange={(e) => actualizarFila(i, "hasta", e.target.value)}
                    className={calc.campo}
                  />
                </div>
                <div>
                  <label className={calc.etiqueta} htmlFor={`liquidacion-salario-${i}`}>
                    Salario mensual (COP)
                  </label>
                  <input
                    id={`liquidacion-salario-${i}`}
                    type="text"
                    inputMode="numeric"
                    value={f.salario}
                    onChange={(e) => actualizarFila(i, "salario", e.target.value)}
                    placeholder="Ej: 1500000"
                    className={calc.campo}
                  />
                </div>
              </div>
              {filas.length > 1 && (
                <button type="button" onClick={() => quitarFila(i)} className={calc.botonQuitar}>
                  Quitar periodo
                </button>
              )}
            </div>
          ))}

          <button type="button" onClick={agregarFila} className={calc.botonAgregar}>
            + Agregar periodo
          </button>

          <div className={calc.acciones}>
            <button
              type="button"
              onClick={() => {
                setError("");
                setPaso(1);
              }}
              className={calc.botonSecundario}
            >
              ← Volver
            </button>
            <button type="button" onClick={calcular} className={calc.botonCalcular}>
              Calcular liquidación
            </button>
          </div>
          {error && <MensajeError>{error}</MensajeError>}
        </>
      )}

      {paso === 3 && (
        <div className={calc.acciones}>
          <button type="button" onClick={() => setPaso(2)} className={calc.botonSecundario}>
            ← Editar periodos
          </button>
          <button type="button" onClick={reiniciar} className={calc.botonCalcular}>
            Nueva liquidación
          </button>
        </div>
      )}
    </MarcoCalculadora>
  );
}
