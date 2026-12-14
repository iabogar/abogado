"use client";

import { useState } from "react";
import Link from "next/link";
import { calcularLiquidacion, ResultadoLiquidacion } from "@/lib/calculos/liquidacion-laboral";

const pesos = (n: number) => n.toLocaleString("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const soloNumero = (texto: string) => Number(texto.replace(/\./g, "").replace(/,/g, "")) || 0;

interface FilaPeriodo {
  desde: string;
  hasta: string;
  salario: string;
}

const FILA_VACIA: FilaPeriodo = { desde: "", hasta: "", salario: "" };

const CAMPO = "w-full rounded-lg bg-black/30 border border-white/15 px-3 py-2 outline-none focus:border-amber-400";

export default function LiquidacionLaboralPage() {
  const [paso, setPaso] = useState<1 | 2 | 3>(1);
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [filas, setFilas] = useState<FilaPeriodo[]>([{ ...FILA_VACIA }]);
  const [resultado, setResultado] = useState<ResultadoLiquidacion | null>(null);
  const [error, setError] = useState("");

  const actualizarFila = (i: number, campo: keyof FilaPeriodo, valor: string) => {
    setFilas((prev) => prev.map((f, idx) => (idx === i ? { ...f, [campo]: valor } : f)));
  };

  const agregarFila = () => setFilas((prev) => [...prev, { ...FILA_VACIA }]);
  const quitarFila = (i: number) => setFilas((prev) => prev.filter((_, idx) => idx !== i));

  const irAPeriodos = () => {
    if (!fechaInicio || !fechaFin) {
      setError("Ingrese la fecha de inicio y la fecha de fin del contrato.");
      return;
    }
    if (fechaFin < fechaInicio) {
      setError("La fecha de fin no puede ser anterior a la de inicio.");
      return;
    }
    setError("");
    setPaso(2);
  };

  const calcular = () => {
    const periodos = filas.map((f) => ({ desde: f.desde, hasta: f.hasta, salario: soloNumero(f.salario) }));
    const r = calcularLiquidacion({ fechaInicio, fechaFin, periodos });
    setResultado(r);
    setError(r.errores.join(" "));
    if (!r.errores.length) setPaso(3);
  };

  const reiniciar = () => {
    setPaso(1);
    setFechaInicio("");
    setFechaFin("");
    setFilas([{ ...FILA_VACIA }]);
    setResultado(null);
    setError("");
  };

  return (
    <div className="relative min-h-screen overflow-hidden p-6 md:p-10 text-white">
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: "url('/abogado5.jpeg')", opacity: 0.96 }} />
      <div className="absolute inset-0 bg-gradient-to-br from-[#07182B]/60 via-[#102B4E]/50 to-[#07182B]/70" />
      <div className="relative z-10 max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Liquidación laboral final</h1>
          <Link href="/dashboard/calculadoras" className="text-sm text-white/70 hover:text-white">← Calculadoras</Link>
        </div>

        <p className="text-sm text-white/60 mb-4">Paso {paso} de 3: {paso === 1 ? "datos del contrato" : paso === 2 ? "periodos de salario" : "resultado"}</p>

        {paso === 1 && (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-4">
            <div>
              <label className="block text-sm mb-1 text-white/80">Fecha de inicio del contrato</label>
              <input type="date" value={fechaInicio} onChange={(e) => setFechaInicio(e.target.value)} className={CAMPO} />
            </div>
            <div>
              <label className="block text-sm mb-1 text-white/80">Fecha de terminación del contrato</label>
              <input type="date" value={fechaFin} onChange={(e) => setFechaFin(e.target.value)} className={CAMPO} />
            </div>
            <button onClick={irAPeriodos} className="w-full rounded-lg bg-gradient-to-b from-amber-300 to-amber-500 text-black font-semibold py-2">
              Siguiente: periodos de salario
            </button>
          </div>
        )}

        {paso === 2 && (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-4">
            <p className="text-sm text-white/70">
              Divida el contrato en periodos con el mismo salario. Cada periodo debe empezar el día siguiente al final del anterior. El primero empieza en {fechaInicio} y el último termina en {fechaFin}.
            </p>
            {filas.map((f, i) => (
              <div key={i} className="rounded-xl border border-white/10 p-4 space-y-3">
                <p className="text-sm text-amber-300">Periodo {i + 1}</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs mb-1 text-white/70">Desde</label>
                    <input type="date" value={f.desde} onChange={(e) => actualizarFila(i, "desde", e.target.value)} className={CAMPO} />
                  </div>
                  <div>
                    <label className="block text-xs mb-1 text-white/70">Hasta</label>
                    <input type="date" value={f.hasta} onChange={(e) => actualizarFila(i, "hasta", e.target.value)} className={CAMPO} />
                  </div>
                  <div>
                    <label className="block text-xs mb-1 text-white/70">Salario mensual (COP)</label>
                    <input type="text" inputMode="numeric" value={f.salario} onChange={(e) => actualizarFila(i, "salario", e.target.value)} placeholder="Ej: 1500000" className={CAMPO} />
                  </div>
                </div>
                {filas.length > 1 && (
                  <button onClick={() => quitarFila(i)} className="text-xs text-red-300 hover:text-red-200">Quitar periodo</button>
                )}
              </div>
            ))}
            <button onClick={agregarFila} className="w-full rounded-lg border border-white/20 py-2 text-sm hover:bg-white/10">+ Agregar periodo</button>
            <div className="flex gap-3">
              <button onClick={() => setPaso(1)} className="flex-1 rounded-lg border border-white/20 py-2 text-sm hover:bg-white/10">← Volver</button>
              <button onClick={calcular} className="flex-1 rounded-lg bg-gradient-to-b from-amber-300 to-amber-500 text-black font-semibold py-2">Calcular liquidación</button>
            </div>
            {error && <p className="text-sm text-red-400">{error}</p>}
          </div>
        )}

        {paso === 3 && resultado && (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-5">
            <div>
              <p className="text-sm text-white/60">Días trabajados (comerciales)</p>
              <p className="text-lg">{resultado.diasTrabajados}</p>
            </div>

            <div className="space-y-2">
              <p className="text-sm text-white/60">Conceptos</p>
              <div className="flex justify-between text-sm"><span>Auxilio de transporte</span><span>{pesos(resultado.auxilioTransporte)}</span></div>
              <div className="flex justify-between text-sm"><span>Cesantías (art. 249 CST)</span><span>{pesos(resultado.cesantias)}</span></div>
              <div className="flex justify-between text-sm"><span>Intereses a las cesantías (12%)</span><span>{pesos(resultado.interesesCesantias)}</span></div>
              <div className="flex justify-between text-sm"><span>Prima de servicios (art. 306 CST)</span><span>{pesos(resultado.prima)}</span></div>
              <div className="flex justify-between text-sm"><span>Vacaciones (art. 186 CST)</span><span>{pesos(resultado.vacaciones)}</span></div>
              <div className="flex justify-between text-lg font-bold text-amber-300 pt-3 border-t border-white/15"><span>Total a pagar</span><span>{pesos(resultado.total)}</span></div>
            </div>

            <div className="space-y-2">
              <p className="text-sm text-white/60">Detalle por periodo</p>
              {resultado.lineas.map((l, i) => (
                <div key={i} className="text-xs text-white/75 border-t border-white/10 pt-2">
                  <p>{l.desde} a {l.hasta}: {l.dias} días, salario {pesos(l.salario)}</p>
                  <p>{l.aplicaAuxilio ? `Auxilio pagado: ${pesos(l.auxilioPagado)}` : "Sin auxilio de transporte (salario mayor a 2 SMLMV)"}</p>
                </div>
              ))}
            </div>

            <div className="space-y-1">
              {resultado.notas.map((n, i) => (
                <p key={i} className="text-xs text-white/50">{n}</p>
              ))}
            </div>

            <div className="flex gap-3">
              <button onClick={() => setPaso(2)} className="flex-1 rounded-lg border border-white/20 py-2 text-sm hover:bg-white/10">← Editar periodos</button>
              <button onClick={reiniciar} className="flex-1 rounded-lg bg-gradient-to-b from-amber-300 to-amber-500 text-black font-semibold py-2">Nueva liquidación</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
