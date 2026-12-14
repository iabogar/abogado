"use client";

import { useState } from "react";
import Link from "next/link";
import { calcularAuxilioTransporte, ResultadoAuxilio } from "@/lib/calculos/auxilio-transporte";
import { valorDe } from "@/lib/parametros";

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
    <div className="relative min-h-screen overflow-hidden p-6 md:p-10 text-white">
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: "url('/abogado5.jpeg')", opacity: 0.96 }} />
      <div className="absolute inset-0 bg-gradient-to-br from-[#07182B]/60 via-[#102B4E]/50 to-[#07182B]/70" />
      <div className="relative z-10 max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Auxilio de transporte</h1>
          <Link href="/dashboard/calculadoras" className="text-sm text-white/70 hover:text-white">← Calculadoras</Link>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-4">
          <div>
            <label className="block text-sm mb-1 text-white/80">Salario mensual (COP)</label>
            <input
              type="text"
              inputMode="numeric"
              value={salario}
              onChange={(e) => setSalario(e.target.value)}
              placeholder="Ej: 1500000"
              className="w-full rounded-lg bg-black/30 border border-white/15 px-3 py-2 outline-none focus:border-amber-400"
            />
          </div>
          <div>
            <label className="block text-sm mb-1 text-white/80">Días trabajados en el mes (1 a 30)</label>
            <input
              type="number"
              min={1}
              max={30}
              value={dias}
              onChange={(e) => setDias(e.target.value)}
              className="w-full rounded-lg bg-black/30 border border-white/15 px-3 py-2 outline-none focus:border-amber-400"
            />
          </div>
          <button
            onClick={calcular}
            className="w-full rounded-lg bg-gradient-to-b from-amber-300 to-amber-500 text-black font-semibold py-2 hover:scale-[1.01] transition-transform"
          >
            Calcular
          </button>
          {error && <p className="text-sm text-red-400">{error}</p>}
        </div>

        {resultado && (
          <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-6 space-y-2">
            <p className="text-sm text-white/60">Auxilio a pagar</p>
            <p className="text-3xl font-bold text-amber-300">{pesos(resultado.auxilio)}</p>
            <p className="text-sm text-white/80 pt-2">{resultado.motivo}</p>
            <p className="text-xs text-white/50">
              Límite de salario: {pesos(resultado.limiteSalario)} (2 × salario mínimo {pesos(valorDe("salarioMinimoMensual2026"))}).
              Auxilio mensual completo: {pesos(valorDe("auxilioTransporteMensual2026"))}.
            </p>
            <p className="text-xs text-white/50">
              Fuentes: Decreto 1470 de 2025 (auxilio de transporte) y decreto del salario mínimo 2026, mantenido por el Decreto transitorio 0159 de 2026 tras la suspensión del decreto por el Consejo de Estado.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
