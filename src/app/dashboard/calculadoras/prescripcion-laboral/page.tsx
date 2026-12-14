"use client";

import { useState } from "react";
import Link from "next/link";
import { calcularPrescripcionLaboral, DerechoLaboral, ResultadoPrescripcionLaboral } from "@/lib/calculos/prescripcion-laboral";

const CAMPO = "w-full rounded-lg bg-black/30 border border-white/15 px-3 py-2 outline-none focus:border-amber-400";

export default function PrescripcionLaboral() {
  const [derechos, setDerechos] = useState<DerechoLaboral[]>([{ nombre: "", fechaExigible: "" }]);
  const [fechaReclamo, setFechaReclamo] = useState("");
  const [fechaDemanda, setFechaDemanda] = useState("");
  const [fechaCorte, setFechaCorte] = useState("");
  const [resultado, setResultado] = useState<ResultadoPrescripcionLaboral | null>(null);

  const actualizar = (i: number, campo: keyof DerechoLaboral, valor: string) => {
    setDerechos((prev) => prev.map((d, j) => (j === i ? { ...d, [campo]: valor } : d)));
  };

  const calcular = () => {
    setResultado(
      calcularPrescripcionLaboral({
        derechos,
        fechaReclamo: fechaReclamo || null,
        fechaDemanda: fechaDemanda || null,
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
          <h1 className="text-2xl font-bold">Prescripción de derechos laborales</h1>
          <Link href="/dashboard/calculadoras" className="text-sm text-white/70 hover:text-white">← Calculadoras</Link>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-4">
          {derechos.map((d, i) => (
            <div key={i} className="grid gap-2 md:grid-cols-2">
              <input type="text" value={d.nombre} onChange={(e) => actualizar(i, "nombre", e.target.value)} placeholder="Derecho (ej: prima de junio)" className={CAMPO} />
              <input type="date" value={d.fechaExigible} onChange={(e) => actualizar(i, "fechaExigible", e.target.value)} className={CAMPO} />
            </div>
          ))}
          <button onClick={() => setDerechos((p) => [...p, { nombre: "", fechaExigible: "" }])} className="text-sm text-amber-300 hover:text-amber-200">+ Agregar derecho</button>

          <div>
            <label className="block text-sm mb-1 text-white/80">Fecha del reclamo escrito recibido por el empleador (opcional)</label>
            <input type="date" value={fechaReclamo} onChange={(e) => setFechaReclamo(e.target.value)} className={CAMPO} />
          </div>
          <div>
            <label className="block text-sm mb-1 text-white/80">Fecha de presentación de la demanda (opcional)</label>
            <input type="date" value={fechaDemanda} onChange={(e) => setFechaDemanda(e.target.value)} className={CAMPO} />
          </div>
          <div>
            <label className="block text-sm mb-1 text-white/80">Fecha de corte del cálculo</label>
            <input type="date" value={fechaCorte} onChange={(e) => setFechaCorte(e.target.value)} className={CAMPO} />
          </div>
          <button onClick={calcular} className="w-full rounded-lg bg-gradient-to-b from-amber-300 to-amber-500 text-black font-semibold py-2">Calcular prescripción</button>
        </div>

        {resultado && (
          <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-6 space-y-4">
            {resultado.errores.length > 0 ? (
              <p className="text-sm text-red-400">{resultado.errores.join(" ")}</p>
            ) : (
              <>
                {resultado.derechos.map((r, i) => (
                  <div key={i} className="border-b border-white/10 pb-3 space-y-1">
                    <div className="flex justify-between text-sm font-semibold"><span>{r.nombre}</span><span className="text-amber-300">{r.prescrito ? "Prescrito" : "No prescrito"}</span></div>
                    <div className="flex justify-between text-xs text-white/70"><span>Exigible desde</span><span>{r.fechaExigible}</span></div>
                    <div className="flex justify-between text-xs text-white/70"><span>Límite sin interrupción</span><span>{r.limiteSinInterrupcion}</span></div>
                    <div className="flex justify-between text-xs text-white/70"><span>Límite vigente</span><span>{r.limiteVigente}</span></div>
                    {!r.prescrito && <div className="flex justify-between text-xs text-white/70"><span>Días restantes</span><span>{r.diasRestantes}</span></div>}
                  </div>
                ))}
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
