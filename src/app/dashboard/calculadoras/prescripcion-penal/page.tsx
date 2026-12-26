"use client";

import { useState } from "react";
import { Gavel } from "lucide-react";
import { calcularPrescripcionPenal, ResultadoPrescripcion } from "@/lib/calculos/prescripcion-penal";
import MarcoCalculadora, {
  FilaResultado,
  MensajeError,
  NotasResultado,
  ValorDestacado,
} from "@/components/calculadoras/MarcoCalculadora";
import calc from "@/components/calculadoras/Calculadora.module.css";

export default function PrescripcionPenal() {
  const [sinPenaPrivativa, setSinPenaPrivativa] = useState(false);
  const [maxPena, setMaxPena] = useState("");
  const [fechaConducta, setFechaConducta] = useState("");
  const [interrumpida, setInterrumpida] = useState(false);
  const [fechaInterrupcion, setFechaInterrupcion] = useState("");
  const [fechaCorte, setFechaCorte] = useState("");
  const [resultado, setResultado] = useState<ResultadoPrescripcion | null>(null);
  const [error, setError] = useState("");

  const calcular = () => {
    setError("");
    if (!fechaConducta || !fechaCorte) {
      setError("Falta la fecha de la conducta o la fecha de corte.");
      return;
    }
    if (!sinPenaPrivativa && !maxPena) {
      setError("Indica el máximo de la pena privativa de la libertad, en años.");
      return;
    }
    if (interrumpida && !fechaInterrupcion) {
      setError("Indica la fecha de la resolución de acusación ejecutoriada.");
      return;
    }
    setResultado(
      calcularPrescripcionPenal({
        maxPenaAnios: sinPenaPrivativa ? null : Number(maxPena),
        fechaConducta,
        fechaInterrupcion: interrumpida ? fechaInterrupcion : null,
        fechaCorte,
      })
    );
  };

  return (
    <MarcoCalculadora
      titulo="Prescripción de la acción penal"
      area="Penal"
      Icono={Gavel}
      pantalla={
        resultado ? (
          <>
            <ValorDestacado
              etiqueta="Resultado"
              valor={
                resultado.prescrita
                  ? "Prescripción cumplida"
                  : `No prescrita (faltan ${resultado.diasRestantes} días)`
              }
            />
            <div className={calc.filasResultado}>
              <FilaResultado
                etiqueta="Término ordinario"
                valor={`${resultado.terminoOrdinarioAnios} años`}
              />
              <FilaResultado
                etiqueta="Término aplicado"
                valor={`${resultado.terminoAplicadoAnios} años`}
              />
              <FilaResultado etiqueta="Inicio del conteo" valor={resultado.fechaInicioConteo} />
              <FilaResultado etiqueta="Fecha de prescripción" valor={resultado.fechaPrescripcion} />
            </div>
            <NotasResultado
              notas={[
                ...resultado.notas,
                "No aplica a delitos con reglas especiales, como los sexuales contra menores. Verifica la pena máxima en el tipo penal.",
              ]}
            />
          </>
        ) : undefined
      }
    >
      <label className={calc.checkboxFila}>
        <input
          type="checkbox"
          checked={sinPenaPrivativa}
          onChange={(e) => setSinPenaPrivativa(e.target.checked)}
        />
        La conducta no tiene pena privativa de la libertad (término de 5 años)
      </label>
      {!sinPenaPrivativa && (
        <div>
          <label className={calc.etiqueta} htmlFor="penal-max">
            Máximo de la pena privativa de la libertad (años)
          </label>
          <input
            id="penal-max"
            type="text"
            inputMode="numeric"
            value={maxPena}
            onChange={(e) => setMaxPena(e.target.value)}
            placeholder="Ej: 6"
            className={calc.campo}
          />
        </div>
      )}
      <div>
        <label className={calc.etiqueta} htmlFor="penal-conducta">Fecha de la conducta punible</label>
        <input
          id="penal-conducta"
          type="date"
          value={fechaConducta}
          onChange={(e) => setFechaConducta(e.target.value)}
          className={calc.campo}
        />
      </div>
      <label className={calc.checkboxFila}>
        <input
          type="checkbox"
          checked={interrumpida}
          onChange={(e) => setInterrumpida(e.target.checked)}
        />
        Hubo resolución de acusación ejecutoriada (interrupción)
      </label>
      {interrumpida && (
        <div>
          <label className={calc.etiqueta} htmlFor="penal-interrupcion">
            Fecha de la resolución de acusación ejecutoriada
          </label>
          <input
            id="penal-interrupcion"
            type="date"
            value={fechaInterrupcion}
            onChange={(e) => setFechaInterrupcion(e.target.value)}
            className={calc.campo}
          />
        </div>
      )}
      <div>
        <label className={calc.etiqueta} htmlFor="penal-corte">Fecha de corte del cálculo</label>
        <input
          id="penal-corte"
          type="date"
          value={fechaCorte}
          onChange={(e) => setFechaCorte(e.target.value)}
          className={calc.campo}
        />
      </div>
      <button type="button" onClick={calcular} className={calc.botonCalcular}>
        Calcular prescripción
      </button>
      {error && <MensajeError>{error}</MensajeError>}
    </MarcoCalculadora>
  );
}
