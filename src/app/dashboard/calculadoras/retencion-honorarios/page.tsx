"use client";

import { useState } from "react";
import Link from "next/link";
import { calcularRetencionHonorarios, ResultadoHonorarios, TARIFAS_HONORARIOS } from "@/lib/calculos/retencion-honorarios";

const pesos = (n: number) => n.toLocaleString("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const soloNumero = (texto: string) => Number(texto.replace(/\./g, "").replace(/,/g, "")) || 0;
const CAMPO = "w-full rounded-lg bg-black/30 border border-white/15 px-3 py-2 outline-none focus:border-amber-400";

export default function RetencionHonorarios() {
  const [valor, setValor] = useState("");
  const [tarifa, setTarifa] = useState<number>(TARIFAS_HONORARIOS.personaNatural10);
  const [resultado, setResultado] = useState<ResultadoHonorarios | null>(null);

  const calcular = () => {
    setResultado(calcularRetencionHonorarios({ valorBruto: soloNumero(valor), tarifa }));
  };

  return (
    <div className="relative min-h-screen overflow-hidden p-6 md:p-10 text-white">
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: "url('/abogado5.jpeg')", opacity: 0.96 }} />
      <div className="absolute inset-0 bg-gradient-to-br from-[#07182B]/60 via-[#102B4E]/50 to-[#07182B]/70" />
      <div className="relative z-10 max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Retención en la fuente por honorarios</h1>
          <Link href="/dashboard/calculadoras" className="text-sm text-white/70 hover:text-white">← Calculadoras</Link>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-4">
          <div>
            <label className="block text-sm mb-1 text-white/80">Valor bruto de los honorarios (COP)</label>
            <input type="text" inputMode="numeric" value={valor} onChange={(e) => setValor(e.target.value)} placeholder="Ej: 2000000" className={CAMPO} />
          </div>
          <div>
            <label className="block text-sm mb-1 text-white/80">Tarifa aplicable</label>
            <select value={tarifa} onChange={(e) => setTarifa(Number(e.target.value))} className={CAMPO}>
              <option value={TARIFAS_HONORARIOS.personaNatural10}>10% (persona natural)</option>
              <option value={TARIFAS_HONORARIOS.personaNatural11}>11% (persona natural en los casos del 11%, o persona jurídica)</option>
            </select>
          </div>
          <p className="text-xs text-white/60">
            La tarifa depende de si el beneficiario es declarante y de si los pagos del año superan 3.300 UVT. Confírmala con tu contador antes de usar el resultado en un documento.
          </p>
          <button onClick={calcular} className="w-full rounded-lg bg-gradient-to-b from-amber-300 to-amber-500 text-black font-semibold py-2">Calcular retención</button>
        </div>

        {resultado && (
          <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-6 space-y-3">
            <div className="flex justify-between text-lg font-bold text-amber-300"><span>Retención</span><span>{pesos(resultado.retencion)}</span></div>
            <div className="flex justify-between text-sm pt-2 border-t border-white/15"><span>Neto a pagar</span><span>{pesos(resultado.netoAPagar)}</span></div>
          </div>
        )}
      </div>
    </div>
  );
}
