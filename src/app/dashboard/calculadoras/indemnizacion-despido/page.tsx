"use client";

import { useState } from "react";
import Link from "next/link";
import { calcularIndemnizacionDespido, ResultadoDespido } from "@/lib/calculos/indemnizacion-despido";

const pesos = (n: number) => n.toLocaleString("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const soloNumero = (texto: string) => Number(texto.replace(/\./g, "").replace(/,/g, "")) || 0;
const CAMPO = "w-full rounded-lg bg-black/30 border border-white/15 px-3 py-2 outline-none focus:border-amber-400";

export default function IndemnizacionDesp() {
  const [tipo, setTipo] = useState<"indefinido" | "fijo">("indefinido");
  const [salario, setSalario] = useState("");
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaTerminacion, setFechaTerminacion] = useState("");
  const [fechaVencimiento, setFechaVencimiento] = useState("");
  const [resultado, setResultado] = useState<ResultadoDespido | null>(null);

  const calcular = () => {
    setResultado(
      calcularIndemnizacionDespido({
        tipo,
        salarioMensual: soloNumero(salario),
        fechaInicio,
        fechaTerminacion,
        fechaVencimiento: tipo === "fijo" ? fechaVencimiento : undefined,
      })
    );
  };

  return (
    <div className="relative min-h-screen overflow-hidden p-6 md:p-10 text-white">
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: "url('/abogado5.jpeg')", opacity: 0.96 }} />
      <div className="absolute inset-0 bg-gradient-to-br from-[#07182B]/60 via-[#102B4E]/50 to-[#07182B]/70" />
      <div className="relative z-10 max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Indemnización por despido sin justa causa</h1>
          <Link href="/dashboard/calculadoras" className="text-sm text-white/70 hover:text-white">← Calculadoras</Link>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-4">
          <div>
            <label className="block text-sm mb-1 text-white/80">Tipo de contrato</label>
            <select value={tipo} onChange={(e) => setTipo(e.target.value as "indefinido" | "fijo")} className={CAMPO}>
              <option value="indefinido">Término indefinido</option>
              <option value="fijo">Término fijo</option>
            </select>
          </div>
          <div>
            <label className="block text-sm mb-1 text-white/80">Último salario mensual, sin auxilio de transporte (COP)</label>
            <input type="text" inputMode="numeric" value={salario} onChange={(e) => setSalario(e.target.value)} placeholder="Ej: 1500000" className={CAMPO} />
          </div>
          <div>
            <label className="block text-sm mb-1 text-white/80">Fecha de inicio del contrato</label>
            <input type="date" value={fechaInicio} onChange={(e) => setFechaInicio(e.target.value)} className={CAMPO} />
          </div>
          <div>
            <label className="block text-sm mb-1 text-white/80">Fecha de terminación (despido)</label>
            <input type="date" value={fechaTerminacion} onChange={(e) => setFechaTerminacion(e.target.value)} className={CAMPO} />
          </div>
          {tipo === "fijo" && (
            <div>
              <label className="block text-sm mb-1 text-white/80">Fecha de vencimiento pactada</label>
              <input type="date" value={fechaVencimiento} onChange={(e) => setFechaVencimiento(e.target.value)} className={CAMPO} />
            </div>
          )}
          <button onClick={calcular} className="w-full rounded-lg bg-gradient-to-b from-amber-300 to-amber-500 text-black font-semibold py-2">Calcular indemnización</button>
        </div>

        {resultado && (
          <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-6 space-y-3">
            {resultado.errores.length > 0 ? (
              <p className="text-sm text-red-400">{resultado.errores.join(" ")}</p>
            ) : (
              <>
                <div className="flex justify-between text-sm"><span>Días trabajados</span><span>{resultado.diasTrabajados}</span></div>
                <div className="flex justify-between text-sm"><span>Días de indemnización</span><span>{resultado.diasIndemnizacion}</span></div>
                <div className="flex justify-between text-sm"><span>Valor por día (salario / 30)</span><span>{pesos(resultado.valorDia)}</span></div>
                <div className="flex justify-between text-lg font-bold text-amber-300 pt-3 border-t border-white/15"><span>Indemnización</span><span>{pesos(resultado.indemnizacion)}</span></div>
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
