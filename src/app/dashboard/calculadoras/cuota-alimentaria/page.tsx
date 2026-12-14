"use client";

import { useState } from "react";
import Link from "next/link";
import { calcularCuotaAlimentaria, ResultadoCuota } from "@/lib/calculos/cuota-alimentaria";

const pesos = (n: number) => n.toLocaleString("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const soloNumero = (texto: string) => Number(texto.replace(/\./g, "").replace(/,/g, "")) || 0;
const porcentajeDecimal = (texto: string) => (Number(texto.replace(",", ".")) || 0) / 100;
const CAMPO = "w-full rounded-lg bg-black/30 border border-white/15 px-3 py-2 outline-none focus:border-amber-400";

export default function CuotaAlimentaria() {
  const [ingreso, setIngreso] = useState("");
  const [porcentaje, setPorcentaje] = useState("");
  const [ipc, setIpc] = useState("");
  const [resultado, setResultado] = useState<ResultadoCuota | null>(null);

  const calcular = () => {
    setResultado(
      calcularCuotaAlimentaria({
        ingresoMensual: soloNumero(ingreso),
        porcentaje: porcentajeDecimal(porcentaje),
        ipcAnual: ipc.trim() !== "" ? porcentajeDecimal(ipc) : undefined,
      })
    );
  };

  return (
    <div className="relative min-h-screen overflow-hidden p-6 md:p-10 text-white">
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: "url('/abogado5.jpeg')", opacity: 0.96 }} />
      <div className="absolute inset-0 bg-gradient-to-br from-[#07182B]/60 via-[#102B4E]/50 to-[#07182B]/70" />
      <div className="relative z-10 max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Cuota alimentaria a favor de menores</h1>
          <Link href="/dashboard/calculadoras" className="text-sm text-white/70 hover:text-white">← Calculadoras</Link>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-4">
          <div>
            <label className="block text-sm mb-1 text-white/80">Ingreso mensual probado del obligado (COP). Déjalo vacío si no hay prueba.</label>
            <input type="text" inputMode="numeric" value={ingreso} onChange={(e) => setIngreso(e.target.value)} placeholder="Ej: 2000000" className={CAMPO} />
          </div>
          <div>
            <label className="block text-sm mb-1 text-white/80">Porcentaje de ingresos fijado o pactado, en %</label>
            <input type="text" inputMode="decimal" value={porcentaje} onChange={(e) => setPorcentaje(e.target.value)} placeholder="Ej: 40" className={CAMPO} />
          </div>
          <div>
            <label className="block text-sm mb-1 text-white/80">IPC anual para proyectar el reajuste, en % (opcional)</label>
            <input type="text" inputMode="decimal" value={ipc} onChange={(e) => setIpc(e.target.value)} placeholder="Ej: 5" className={CAMPO} />
          </div>
          <p className="text-xs text-white/60">
            No hay una fórmula legal fija: el porcentaje lo decide el juez o el acuerdo según necesidades y capacidad económica. Esta calculadora solo aplica el porcentaje que ingreses.
          </p>
          <button onClick={calcular} className="w-full rounded-lg bg-gradient-to-b from-amber-300 to-amber-500 text-black font-semibold py-2">Calcular cuota</button>
        </div>

        {resultado && (
          <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-6 space-y-3">
            {resultado.errores.length > 0 ? (
              <p className="text-sm text-red-400">{resultado.errores.join(" ")}</p>
            ) : (
              <>
                <div className="flex justify-between text-sm"><span>Base de cálculo</span><span>{pesos(resultado.baseCalculo)}</span></div>
                <div className="flex justify-between text-lg font-bold text-amber-300 pt-3 border-t border-white/15"><span>Cuota mensual</span><span>{pesos(resultado.cuotaMensual)}</span></div>
                {resultado.cuotaAnualSiguiente !== null && (
                  <div className="flex justify-between text-sm"><span>Cuota proyectada con IPC</span><span>{pesos(resultado.cuotaAnualSiguiente)}</span></div>
                )}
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
