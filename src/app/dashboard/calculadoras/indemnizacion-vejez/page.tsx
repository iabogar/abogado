"use client";

import { useState } from "react";
import Link from "next/link";
import { calcularIndemnizacionVejez, ResultadoVejez } from "@/lib/calculos/indemnizacion-vejez";

const pesos = (n: number) => n.toLocaleString("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const soloNumero = (texto: string) => Number(texto.replace(/\./g, "").replace(/,/g, "")) || 0;

interface FilaCotizacion {
  desde: string;
  hasta: string;
  ibl: string;
  porcentaje: string;
}

const FILA_VACIA: FilaCotizacion = { desde: "", hasta: "", ibl: "", porcentaje: "16" };
const CAMPO = "w-full rounded-lg bg-black/30 border border-white/15 px-3 py-2 outline-none focus:border-amber-400";

export default function IndemnizacionVejezPage() {
  const [paso, setPaso] = useState<1 | 2>(1);
  const [filas, setFilas] = useState<FilaCotizacion[]>([{ ...FILA_VACIA }]);
  const [factorIPC, setFactorIPC] = useState("1");
  const [resultado, setResultado] = useState<ResultadoVejez | null>(null);
  const [error, setError] = useState("");

  const actualizarFila = (i: number, campo: keyof FilaCotizacion, valor: string) => {
    setFilas((prev) => prev.map((f, idx) => (idx === i ? { ...f, [campo]: valor } : f)));
  };

  const calcular = () => {
    const periodos = filas.map((f) => ({
      desde: f.desde,
      hasta: f.hasta,
      ibl: soloNumero(f.ibl),
      porcentaje: Number(f.porcentaje.replace(",", ".")) || 0,
    }));
    const factor = Number(factorIPC.replace(",", ".")) || 1;
    const r = calcularIndemnizacionVejez(periodos, factor);
    setResultado(r);
    setError(r.errores.join(" "));
    if (!r.errores.length) setPaso(2);
  };

  const reiniciar = () => {
    setPaso(1);
    setFilas([{ ...FILA_VACIA }]);
    setFactorIPC("1");
    setResultado(null);
    setError("");
  };

  return (
    <div className="relative min-h-screen overflow-hidden p-6 md:p-10 text-white">
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: "url('/abogado5.jpeg')", opacity: 0.96 }} />
      <div className="absolute inset-0 bg-gradient-to-br from-[#07182B]/60 via-[#102B4E]/50 to-[#07182B]/70" />
      <div className="relative z-10 max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Indemnización sustitutiva de vejez</h1>
          <Link href="/dashboard/calculadoras" className="text-sm text-white/70 hover:text-white">← Calculadoras</Link>
        </div>

        <p className="text-sm text-white/60 mb-4">Paso {paso} de 2: {paso === 1 ? "periodos de cotización" : "resultado"}</p>

        {paso === 1 && (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-4">
            <p className="text-sm text-white/70">
              Divida la historia laboral en periodos con el mismo IBL y el mismo porcentaje de cotización. Cada periodo debe empezar el día siguiente al final del anterior.
            </p>
            {filas.map((f, i) => (
              <div key={i} className="rounded-xl border border-white/10 p-4 space-y-3">
                <p className="text-sm text-amber-300">Periodo {i + 1}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs mb-1 text-white/70">Desde</label>
                    <input type="date" value={f.desde} onChange={(e) => actualizarFila(i, "desde", e.target.value)} className={CAMPO} />
                  </div>
                  <div>
                    <label className="block text-xs mb-1 text-white/70">Hasta</label>
                    <input type="date" value={f.hasta} onChange={(e) => actualizarFila(i, "hasta", e.target.value)} className={CAMPO} />
                  </div>
                  <div>
                    <label className="block text-xs mb-1 text-white/70">IBL mensual (COP)</label>
                    <input type="text" inputMode="numeric" value={f.ibl} onChange={(e) => actualizarFila(i, "ibl", e.target.value)} placeholder="Ej: 1500000" className={CAMPO} />
                  </div>
                  <div>
                    <label className="block text-xs mb-1 text-white/70">Porcentaje de cotización a vejez (%)</label>
                    <input type="text" inputMode="decimal" value={f.porcentaje} onChange={(e) => actualizarFila(i, "porcentaje", e.target.value)} className={CAMPO} />
                  </div>
                </div>
                {filas.length > 1 && (
                  <button onClick={() => setFilas((prev) => prev.filter((_, idx) => idx !== i))} className="text-xs text-red-300 hover:text-red-200">Quitar periodo</button>
                )}
              </div>
            ))}
            <button onClick={() => setFilas((prev) => [...prev, { ...FILA_VACIA }])} className="w-full rounded-lg border border-white/20 py-2 text-sm hover:bg-white/10">+ Agregar periodo</button>

            <div>
              <label className="block text-xs mb-1 text-white/70">Factor de actualización por IPC (1 = sin actualizar)</label>
              <input type="text" inputMode="decimal" value={factorIPC} onChange={(e) => setFactorIPC(e.target.value)} className={CAMPO} />
            </div>

            <button onClick={calcular} className="w-full rounded-lg bg-gradient-to-b from-amber-300 to-amber-500 text-black font-semibold py-2">Calcular indemnización</button>
            {error && <p className="text-sm text-red-400">{error}</p>}
          </div>
        )}

        {paso === 2 && resultado && (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-5">
            <div className="space-y-2">
              <div className="flex justify-between text-sm"><span>Semanas cotizadas (SC)</span><span>{resultado.semanasCotizadas.toFixed(2)}</span></div>
              <div className="flex justify-between text-sm"><span>Salario base semanal promedio (SBC)</span><span>{pesos(resultado.sbcPromedioSemanal)}</span></div>
              <div className="flex justify-between text-sm"><span>Promedio ponderado de porcentajes (PPC)</span><span>{resultado.ppc.toFixed(3)}%</span></div>
              <div className="flex justify-between text-lg font-bold text-amber-300 pt-3 border-t border-white/15"><span>Indemnización sustitutiva</span><span>{pesos(resultado.indemnizacion)}</span></div>
            </div>

            <div className="space-y-2">
              <p className="text-sm text-white/60">Detalle por periodo</p>
              {resultado.lineas.map((l, i) => (
                <div key={i} className="text-xs text-white/75 border-t border-white/10 pt-2">
                  <p>{l.desde} a {l.hasta}: {l.dias} días ({l.semanas.toFixed(2)} semanas), IBL {pesos(l.ibl)}, cotización {l.porcentaje}%</p>
                </div>
              ))}
            </div>

            <div className="space-y-1">
              {resultado.notas.map((n, i) => (
                <p key={i} className="text-xs text-white/50">{n}</p>
              ))}
            </div>

            <div className="flex gap-3">
              <button onClick={() => setPaso(1)} className="flex-1 rounded-lg border border-white/20 py-2 text-sm hover:bg-white/10">← Editar periodos</button>
              <button onClick={reiniciar} className="flex-1 rounded-lg bg-gradient-to-b from-amber-300 to-amber-500 text-black font-semibold py-2">Nuevo cálculo</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
