"use client";

import { useState } from "react";
import Link from "next/link";
import { calcularPrescripcionPenal, ResultadoPrescripcion } from "@/lib/calculos/prescripcion-penal";

const CAMPO = "w-full rounded-lg bg-black/30 border border-white/15 px-3 py-2 outline-none focus:border-amber-400";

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
    <div className="relative min-h-screen overflow-hidden p-6 md:p-10 text-white">
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: "url('/abogado5.jpeg')", opacity: 0.96 }} />
      <div className="absolute inset-0 bg-gradient-to-br from-[#07182B]/60 via-[#102B4E]/50 to-[#07182B]/70" />
      <div className="relative z-10 max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Prescripción de la acción penal</h1>
          <Link href="/dashboard/calculadoras" className="text-sm text-white/70 hover:text-white">← Calculadoras</Link>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-4">
          <label className="flex items-center gap-2 text-sm text-white/80">
            <input type="checkbox" checked={sinPenaPrivativa} onChange={(e) => setSinPenaPrivativa(e.target.checked)} />
            La conducta no tiene pena privativa de la libertad (término de 5 años)
          </label>
          {!sinPenaPrivativa && (
            <div>
              <label className="block text-sm mb-1 text-white/80">Máximo de la pena privativa de la libertad (años)</label>
              <input type="text" inputMode="numeric" value={maxPena} onChange={(e) => setMaxPena(e.target.value)} placeholder="Ej: 6" className={CAMPO} />
            </div>
          )}
          <div>
            <label className="block text-sm mb-1 text-white/80">Fecha de la conducta punible</label>
            <input type="date" value={fechaConducta} onChange={(e) => setFechaConducta(e.target.value)} className={CAMPO} />
          </div>
          <label className="flex items-center gap-2 text-sm text-white/80">
            <input type="checkbox" checked={interrumpida} onChange={(e) => setInterrumpida(e.target.checked)} />
            Hubo resolución de acusación ejecutoriada (interrupción)
          </label>
          {interrumpida && (
            <div>
              <label className="block text-sm mb-1 text-white/80">Fecha de la resolución de acusación ejecutoriada</label>
              <input type="date" value={fechaInterrupcion} onChange={(e) => setFechaInterrupcion(e.target.value)} className={CAMPO} />
            </div>
          )}
          <div>
            <label className="block text-sm mb-1 text-white/80">Fecha de corte del cálculo</label>
            <input type="date" value={fechaCorte} onChange={(e) => setFechaCorte(e.target.value)} className={CAMPO} />
          </div>
          {error && <p className="text-sm text-red-400">{error}</p>}
          <button onClick={calcular} className="w-full rounded-lg bg-gradient-to-b from-amber-300 to-amber-500 text-black font-semibold py-2">Calcular prescripción</button>
        </div>

        {resultado && (
          <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-6 space-y-3">
            <div className="flex justify-between text-sm"><span>Término ordinario</span><span>{resultado.terminoOrdinarioAnios} años</span></div>
            <div className="flex justify-between text-sm"><span>Término aplicado</span><span>{resultado.terminoAplicadoAnios} años</span></div>
            <div className="flex justify-between text-sm"><span>Inicio del conteo</span><span>{resultado.fechaInicioConteo}</span></div>
            <div className="flex justify-between text-sm"><span>Fecha de prescripción</span><span>{resultado.fechaPrescripcion}</span></div>
            <div className="flex justify-between text-lg font-bold text-amber-300 pt-3 border-t border-white/15">
              <span>Resultado</span>
              <span>{resultado.prescrita ? "Prescrita" : `No prescrita (faltan ${resultado.diasRestantes} días)`}</span>
            </div>
            <div className="space-y-1 pt-2">
              {resultado.notas.map((n, i) => (
                <p key={i} className="text-xs text-white/50">{n}</p>
              ))}
              <p className="text-xs text-white/50">No aplica a delitos con reglas especiales, como los sexuales contra menores. Verifica la pena máxima en el tipo penal.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
