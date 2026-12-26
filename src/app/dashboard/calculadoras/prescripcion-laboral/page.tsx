"use client";

import { useState } from "react";
import { Hourglass } from "lucide-react";
import {
  calcularPrescripcionLaboral,
  DerechoLaboral,
  ResultadoPrescripcionLaboral,
} from "@/lib/calculos/prescripcion-laboral";
import MarcoCalculadora, {
  FilaResultado,
  MensajeError,
  NotasResultado,
  ValorDestacado,
} from "@/components/calculadoras/MarcoCalculadora";
import calc from "@/components/calculadoras/Calculadora.module.css";

export default function PrescripcionLaboral() {
  const [derechos, setDerechos] = useState<DerechoLaboral[]>([{ nombre: "", fechaExigible: "" }]);
  const [fechaReclamo, setFechaReclamo] = useState("");
  const [fechaDemanda, setFechaDemanda] = useState("");
  const [fechaCorte, setFechaCorte] = useState("");
  const [resultado, setResultado] = useState<ResultadoPrescripcionLaboral | null>(null);

  const actualizar = (i: number, campo: keyof DerechoLaboral, valor: string) => {
    setDerechos((prev) => prev.map((d, j) => (j === i ? { ...d, [campo]: valor } : d)));
  };

  const calcular = () => {
    setResultado(
      calcularPrescripcionLaboral({
        derechos,
        fechaReclamo: fechaReclamo || null,
        fechaDemanda: fechaDemanda || null,
        fechaCorte,
      })
    );
  };

  return (
    <MarcoCalculadora
      titulo="Prescripción de derechos laborales"
      area="Laboral"
      Icono={Hourglass}
      amplio
      pantalla={
        resultado ? (
          resultado.errores.length > 0 ? (
            <MensajeError>{resultado.errores.join(" ")}</MensajeError>
          ) : (
            <>
              <ValorDestacado
                etiqueta="Resultado"
                valor={
                  resultado.derechos.every((r) => r.prescrito)
                    ? "Prescripción cumplida"
                    : resultado.derechos.some((r) => r.prescrito)
                      ? "Prescripción parcial"
                      : "Derechos no prescritos"
                }
              />
              <div className={calc.detalle}>
                <p className={calc.detalleTitulo}>Detalle por derecho</p>
                {resultado.derechos.map((r, i) => (
                  <div key={i} className={calc.detalleItem}>
                    <div className={calc.filasResultado} style={{ marginTop: 0 }}>
                      <FilaResultado
                        etiqueta={r.nombre || `Derecho ${i + 1}`}
                        valor={r.prescrito ? "Prescrito" : "No prescrito"}
                      />
                      <FilaResultado etiqueta="Exigible desde" valor={r.fechaExigible} />
                      <FilaResultado etiqueta="Límite sin interrupción" valor={r.limiteSinInterrupcion} />
                      <FilaResultado etiqueta="Límite vigente" valor={r.limiteVigente} />
                      {!r.prescrito && (
                        <FilaResultado etiqueta="Días restantes" valor={r.diasRestantes} />
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <NotasResultado notas={resultado.notas} />
            </>
          )
        ) : undefined
      }
    >
      <p className={calc.subtituloBloque}>Derechos a verificar</p>
      {derechos.map((d, i) => (
        <div key={i} className={calc.bloque}>
          <p className={calc.subtituloBloque}>Derecho {i + 1}</p>
          <div className={calc.grid2}>
            <div>
              <label className={calc.etiqueta} htmlFor={`laboral-nombre-${i}`}>
                Derecho
              </label>
              <input
                id={`laboral-nombre-${i}`}
                type="text"
                value={d.nombre}
                onChange={(e) => actualizar(i, "nombre", e.target.value)}
                placeholder="Ej: prima de junio"
                className={calc.campo}
              />
            </div>
            <div>
              <label className={calc.etiqueta} htmlFor={`laboral-fecha-${i}`}>
                Fecha en que se hizo exigible
              </label>
              <input
                id={`laboral-fecha-${i}`}
                type="date"
                value={d.fechaExigible}
                onChange={(e) => actualizar(i, "fechaExigible", e.target.value)}
                className={calc.campo}
              />
            </div>
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={() => setDerechos((p) => [...p, { nombre: "", fechaExigible: "" }])}
        className={calc.botonAgregar}
      >
        + Agregar derecho
      </button>

      <div>
        <label className={calc.etiqueta} htmlFor="laboral-reclamo">
          Fecha del reclamo escrito recibido por el empleador (opcional)
        </label>
        <input
          id="laboral-reclamo"
          type="date"
          value={fechaReclamo}
          onChange={(e) => setFechaReclamo(e.target.value)}
          className={calc.campo}
        />
      </div>
      <div>
        <label className={calc.etiqueta} htmlFor="laboral-demanda">
          Fecha de presentación de la demanda (opcional)
        </label>
        <input
          id="laboral-demanda"
          type="date"
          value={fechaDemanda}
          onChange={(e) => setFechaDemanda(e.target.value)}
          className={calc.campo}
        />
      </div>
      <div>
        <label className={calc.etiqueta} htmlFor="laboral-corte">
          Fecha de corte del cálculo
        </label>
        <input
          id="laboral-corte"
          type="date"
          value={fechaCorte}
          onChange={(e) => setFechaCorte(e.target.value)}
          className={calc.campo}
        />
      </div>
      <button type="button" onClick={calcular} className={calc.botonCalcular}>
        Calcular prescripción
      </button>
    </MarcoCalculadora>
  );
}
