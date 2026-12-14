"use client";

import { useState } from "react";
import Link from "next/link";
import { calcularIVA, TARIFAS_IVA, ResultadoIVA } from "@/lib/calculos/iva-bimestral";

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
    <div className="relative min-h-screen overflow-hidden p-6 md:p-10 text-white">
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: "url('/abogado5.jpeg')", opacity: 0.96 }} />
      <div className="absolute inset-0 bg-gradient-to-br from-[#07182B]/60 via-[#102B4E]/50 to-[#07182B]/70" />
      <div className="relative z-10 max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">IVA bimestral</h1>
          <Link href="/dashboard/calculadoras" className="text-sm text-white/70 hover:text-white">← Calculadoras</Link>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-4">
          <div>
            <label className="block text-sm mb-1 text-white/80">Base gravable de ventas del periodo (COP)</label>
            <input
              type="text"
              inputMode="numeric"
              value={base}
              onChange={(e) => setBase(e.target.value)}
              placeholder="Ej: 10000000"
              className="w-full rounded-lg bg-black/30 border border-white/15 px-3 py-2 outline-none focus:border-amber-400"
            />
          </div>
          <div>
            <label className="block text-sm mb-1 text-white/80">Tarifa</label>
            <select
              value={tarifa}
              onChange={(e) => setTarifa(Number(e.target.value))}
              className="w-full rounded-lg bg-black/30 border border-white/15 px-3 py-2 outline-none focus:border-amber-400"
            >
              {TARIFAS_IVA.map((t) => (
                <option key={t.valor} value={t.valor}>{t.etiqueta}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm mb-1 text-white/80">IVA descontable en compras del periodo (COP)</label>
            <input
              type="text"
              inputMode="numeric"
              value={descontable}
              onChange={(e) => setDescontable(e.target.value)}
              placeholder="Ej: 700000"
              className="w-full rounded-lg bg-black/30 border border-white/15 px-3 py-2 outline-none focus:border-amber-400"
            />
          </div>
          <button
            onClick={calcular}
            className="w-full rounded-lg bg-gradient-to-b from-amber-300 to-amber-500 text-black font-semibold py-2 hover:scale-[1.01] transition-transform"
          >
            Calcular
          </button>
        </div>

        {resultado && (
          <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-6 space-y-2">
            <p className="text-sm text-white/60">IVA generado en ventas</p>
            <p className="text-lg">{pesos(resultado.ivaGenerado)}</p>
            <p className="text-sm text-white/60">IVA descontable</p>
            <p className="text-lg">{pesos(resultado.ivaDescontable)}</p>
            {resultado.saldoPagar > 0 ? (
              <>
                <p className="text-sm text-white/60 pt-2">Saldo a pagar</p>
                <p className="text-3xl font-bold text-red-400">{pesos(resultado.saldoPagar)}</p>
              </>
            ) : (
              <>
                <p className="text-sm text-white/60 pt-2">Saldo a favor</p>
                <p className="text-3xl font-bold text-emerald-400">{pesos(resultado.saldoFavor)}</p>
              </>
            )}
            <p className="text-xs text-white/50 pt-2">
              Cálculo simplificado: no incluye exclusiones, exentos de bienes distintos a la tarifa elegida, ni ajustes por devoluciones o retenciones. Revise el caso concreto antes de presentar la declaración.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
