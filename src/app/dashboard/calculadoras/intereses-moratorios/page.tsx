"use client";

import { useState } from "react";
import Link from "next/link";
import { calcularInteresesMoratorios, ResultadoMoratorios } from "@/lib/calculos/intereses-moratorios";

const pesos = (n: number) => n.toLocaleString("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const soloNumero = (texto: string) => Number(texto.replace(/\./g, "").replace(/,/g, "")) || 0;

export default function InteresesMoratoriosPage() {
  const [capital, setCapital] = useState<string>("");
  const [fechaVencimiento, setFechaVencimiento] = useState<string>("");
  const [fechaCorte, setFechaCorte] = useState<string>("");
  const [resultado, setResultado] = useState<ResultadoMoratorios | null>(null);
  const [error, setError] = useState<string>("");

  const calcular = () => {
    const c = soloNumero(capital);
    if (!c || c <= 0) {
      setError("Ingrese un capital válido.");
      setResultado(null);
      return;
    }
    if (!fechaVencimiento || !fechaCorte) {
      setError("Ingrese la fecha de vencimiento y la fecha de corte.");
      setResultado(null);
      return;
    }
    if (fechaCorte <= fechaVencimiento) {
      setError("La fecha de corte debe ser posterior a la fecha de vencimiento.");
      setResultado(null);
      return;
    }
    setError("");
    setResultado(calcularInteresesMoratorios({ capital: c, fechaVencimiento, fechaCorte }));
  };

  return (
    <div className="relative min-h-screen overflow-hidden p-6 md:p-10 text-white">
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: "url('/abogado5.jpeg')", opacity: 0.96 }} />
      <div className="absolute inset-0 bg-gradient-to-br from-[#07182B]/60 via-[#102B4E]/50 to-[#07182B]/70" />
      <div className="relative z-10 max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Intereses moratorios civiles</h1>
          <Link href="/dashboard/calculadoras" className="text-sm text-white/70 hover:text-white">← Calculadoras</Link>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-4">
          <div>
            <label className="block text-sm mb-1 text-white/80">Capital adeudado (COP)</label>
            <input
              type="text"
              inputMode="numeric"
              value={capital}
              onChange={(e) => setCapital(e.target.value)}
              placeholder="Ej: 1000000"
              className="w-full rounded-lg bg-black/30 border border-white/15 px-3 py-2 outline-none focus:border-amber-400"
            />
          </div>
          <div>
            <label className="block text-sm mb-1 text-white/80">Fecha de vencimiento de la obligación</label>
            <input
              type="date"
              value={fechaVencimiento}
              onChange={(e) => setFechaVencimiento(e.target.value)}
              className="w-full rounded-lg bg-black/30 border border-white/15 px-3 py-2 outline-none focus:border-amber-400"
            />
          </div>
          <div>
            <label className="block text-sm mb-1 text-white/80">Fecha de corte del cálculo</label>
            <input
              type="date"
              value={fechaCorte}
              onChange={(e) => setFechaCorte(e.target.value)}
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
            <p className="text-sm text-white/60">Días de mora</p>
            <p className="text-lg">{resultado.dias}</p>
            <p className="text-sm text-white/60">Interés moratorio (6% anual, simple)</p>
            <p className="text-3xl font-bold text-amber-300">{pesos(resultado.interes)}</p>
            <p className="text-sm text-white/60 pt-2">Total: capital más intereses</p>
            <p className="text-lg">{pesos(resultado.total)}</p>
            <p className="text-xs text-white/50 pt-2">
              Fundamento: interés legal del 6% anual (art. 1617 del Código Civil), sin intereses sobre intereses. Los intereses se cuentan desde el día siguiente al vencimiento sobre días calendario, con base de 365 días.
            </p>
            <p className="text-xs text-white/50">
              No incluye pagos parciales ni obligaciones comerciales, que se liquidan con el interés bancario corriente certificado por la Superintendencia Financiera (art. 884 del Código de Comercio).
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
