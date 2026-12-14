"use client";

import { useState } from "react";
import Link from "next/link";
import { calcularMoratoriaArt65, ResultadoMoratoria } from "@/lib/calculos/moratoria-art65";

const pesos = (n: number) => n.toLocaleString("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const soloNumero = (texto: string) => Number(texto.replace(/\./g, "").replace(/,/g, "")) || 0;
const CAMPO = "w-full rounded-lg bg-black/30 border border-white/15 px-3 py-2 outline-none focus:border-amber-400";

export default function MoratoriaArt65() {
  const [salario, setSalario] = useState("");
  const [fechaTerminacion, setFechaTerminacion] = useState("");
  const [fechaPagoOCorte, setFechaPagoOCorte] = useState("");
  const [saldo, setSaldo] = useState("");
  const [tasa, setTasa] = useState("");
  const [resultado, setResultado] = useState<ResultadoMoratoria | null>(null);

  const calcular = () => {
    const saldoNum = soloNumero(saldo);
    const tasaNum = Number(tasa.replace(",", ".")) / 100;
    setResultado(
      calcularMoratoriaArt65({
        salarioMensual: soloNumero(salario),
        fechaTerminacion,
        fechaPagoOCorte,
        saldoAdeudado: saldoNum > 0 ? saldoNum : undefined,
        tasaInteresAnual: tasa.trim() !== "" && tasaNum > 0 ? tasaNum : undefined,
      })
    );
  };

  return (
    <div className="relative min-h-screen overflow-hidden p-6 md:p-10 text-white">
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: "url('/abogado5.jpeg')", opacity: 0.96 }} />
      <div className="absolute inset-0 bg-gradient-to-br from-[#07182B]/60 via-[#102B4E]/50 to-[#07182B]/70" />
      <div className="relative z-10 max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Indemnización moratoria (art. 65 CST)</h1>
          <Link href="/dashboard/calculadoras" className="text-sm text-white/70 hover:text-white">← Calculadoras</Link>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-4">
          <div>
            <label className="block text-sm mb-1 text-white/80">Último salario mensual, sin auxilio de transporte (COP)</label>
            <input type="text" inputMode="numeric" value={salario} onChange={(e) => setSalario(e.target.value)} placeholder="Ej: 1500000" className={CAMPO} />
          </div>
          <div>
            <label className="block text-sm mb-1 text-white/80">Fecha de terminación del contrato</label>
            <input type="date" value={fechaTerminacion} onChange={(e) => setFechaTerminacion(e.target.value)} className={CAMPO} />
          </div>
          <div>
            <label className="block text-sm mb-1 text-white/80">Fecha en que se pagó lo adeudado, o fecha de corte si sigue sin pagarse</label>
            <input type="date" value={fechaPagoOCorte} onChange={(e) => setFechaPagoOCorte(e.target.value)} className={CAMPO} />
          </div>
          <div>
            <label className="block text-sm mb-1 text-white/80">Saldo adeudado de salarios y prestaciones (COP, opcional, para intereses del mes 25)</label>
            <input type="text" inputMode="numeric" value={saldo} onChange={(e) => setSaldo(e.target.value)} placeholder="Ej: 5000000" className={CAMPO} />
          </div>
          <div>
            <label className="block text-sm mb-1 text-white/80">Tasa anual de interés moratorio, en % (opcional, certificada por la Superfinanciera)</label>
            <input type="text" inputMode="decimal" value={tasa} onChange={(e) => setTasa(e.target.value)} placeholder="Ej: 30" className={CAMPO} />
          </div>
          <button onClick={calcular} className="w-full rounded-lg bg-gradient-to-b from-amber-300 to-amber-500 text-black font-semibold py-2">Calcular indemnización moratoria</button>
        </div>

        {resultado && (
          <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-6 space-y-3">
            {resultado.errores.length > 0 ? (
              <p className="text-sm text-red-400">{resultado.errores.join(" ")}</p>
            ) : (
              <>
                <div className="flex justify-between text-sm"><span>Días de mora</span><span>{resultado.diasMora}</span></div>
                <div className="flex justify-between text-sm"><span>Días con indemnización por salario</span><span>{resultado.diasConSalario}</span></div>
                <div className="flex justify-between text-sm"><span>Valor por día (salario / 30)</span><span>{pesos(resultado.valorDia)}</span></div>
                <div className="flex justify-between text-sm"><span>Indemnización por salario</span><span>{pesos(resultado.indemnizacionDias)}</span></div>
                <div className="flex justify-between text-sm"><span>Días con intereses (mes 25 en adelante)</span><span>{resultado.diasConIntereses}</span></div>
                <div className="flex justify-between text-sm"><span>Intereses moratorios</span><span>{pesos(resultado.interesesMoratorios)}</span></div>
                <div className="flex justify-between text-lg font-bold text-amber-300 pt-3 border-t border-white/15"><span>Total</span><span>{pesos(resultado.total)}</span></div>
                <div className="space-y-1 pt-2">
                  {resultado.notas.map((n, i) => (
                    <p key={i} className="text-xs text-white/50">{n}</p>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
