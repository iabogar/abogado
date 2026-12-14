"use client";

import { useState } from "react";
import Link from "next/link";
import { Briefcase, Receipt, Scale, Gavel, Users, Calculator, Search, ChevronLeft, ChevronRight, Layers } from "lucide-react";

const ESTILO_ORO_3D = {
  background: "linear-gradient(180deg, #F3D46A 0%, #DDA632 50%, #B97F16 100%)",
  border: "1px solid #7A5210",
  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.55), 0 4px 0 #6B4509, 0 6px 12px rgba(0,0,0,0.35)",
  textShadow: "0 1px 2px rgba(0,0,0,0.45)",
};
const CLASES_BOTON_3D = "font-semibold text-white transition-all hover:scale-105 active:translate-y-0.5 disabled:opacity-50 disabled:hover:scale-100";
const AZUL_ACRILICO = "rgba(59, 89, 152, 0.88)";
const AZUL_ACRILICO_OSCURO = "rgba(42, 65, 115, 0.92)";

const AREAS = [
  { id: "laboral", titulo: "Laboral", icono: Briefcase },
  { id: "tributaria", titulo: "Tributaria", icono: Receipt },
  { id: "civil", titulo: "Civil", icono: Scale },
  { id: "penal", titulo: "Penal", icono: Gavel },
  { id: "familia", titulo: "Familia", icono: Users },
];

const CALCULADORAS = [
  {
    area: "laboral",
    href: "/dashboard/calculadoras/auxilio-transporte",
    titulo: "Auxilio de transporte",
    descripcion: "Calcula el auxilio proporcional a los días trabajados y verifica si el salario supera el límite de dos salarios mínimos.",
    norma: "Decreto 1470 de 2025",
  },
  {
    area: "laboral",
    href: "/dashboard/calculadoras/liquidacion-laboral",
    titulo: "Liquidación laboral final",
    descripcion: "Liquida por periodos de salario el auxilio de transporte, cesantías, intereses, prima y vacaciones del contrato.",
    norma: "CST arts. 186, 249, 306; Ley 52 de 1975; Ley 1 de 1963",
  },
  {
    area: "laboral",
    href: "/dashboard/calculadoras/indemnizacion-vejez",
    titulo: "Indemnización sustitutiva de vejez",
    descripcion: "Calcula la indemnización con el salario base semanal, las semanas cotizadas y el promedio ponderado de cotización.",
    norma: "Ley 100 de 1993, art. 37; Decreto 1730 de 2001, art. 3",
  },
  {
    area: "laboral",
    href: "/dashboard/calculadoras/indemnizacion-despido",
    titulo: "Indemnización por despido sin justa causa",
    descripcion: "Calcula la indemnización del artículo 64 del CST según el tipo de contrato, el tiempo trabajado y el salario sin auxilio.",
    norma: "CST art. 64 (Ley 789 de 2002, art. 28)",
  },
  {
    area: "laboral",
    href: "/dashboard/calculadoras/moratoria-art65",
    titulo: "Indemnización moratoria (art. 65 CST)",
    descripcion: "Calcula un día de salario por cada día de retardo en el pago de salarios y prestaciones, hasta 24 meses, y los intereses después.",
    norma: "CST art. 65 (Ley 789 de 2002, art. 29)",
  },
  {
    area: "laboral",
    href: "/dashboard/calculadoras/prescripcion-laboral",
    titulo: "Prescripción de derechos laborales",
    descripcion: "Calcula el límite de tres años por cada derecho, con la interrupción por reclamo escrito o por demanda.",
    norma: "CST arts. 488 y 489; CPT art. 151",
  },
  {
    area: "tributaria",
    href: "/dashboard/calculadoras/iva-bimestral",
    titulo: "IVA bimestral",
    descripcion: "Calcula el IVA generado menos el descontable y muestra si hay saldo a pagar o saldo a favor.",
    norma: "Estatuto Tributario, arts. 468 y 468-1",
  },
  {
    area: "tributaria",
    href: "/dashboard/calculadoras/retencion-honorarios",
    titulo: "Retención en la fuente por honorarios",
    descripcion: "Calcula la retención sobre honorarios y el neto a pagar, con la tarifa que elijas según el caso.",
    norma: "Estatuto Tributario, art. 392; Decreto 1625 de 2016, art. 1.2.4.3.1",
  },
  {
    area: "civil",
    href: "/dashboard/calculadoras/intereses-moratorios",
    titulo: "Intereses moratorios civiles",
    descripcion: "Calcula el interés moratorio del 6% anual, simple, desde el día siguiente al vencimiento hasta la fecha de corte.",
    norma: "Código Civil, art. 1617",
  },
  {
    area: "penal",
    href: "/dashboard/calculadoras/prescripcion-penal",
    titulo: "Prescripción de la acción penal",
    descripcion: "Calcula el término según la pena máxima, la interrupción por resolución de acusación y la fecha de prescripción.",
    norma: "Código Penal, arts. 83 y 86",
  },
  {
    area: "familia",
    href: "/dashboard/calculadoras/cuota-alimentaria",
    titulo: "Cuota alimentaria a favor de menores",
    descripcion: "Calcula la cuota mensual con el porcentaje que fije el juez o el acuerdo, y proyecta el reajuste con el IPC.",
    norma: "Ley 1098 de 2006, arts. 24 y 129",
  },
];

// Capas visibles de cada pila: cuántas tarjetas se dibujan debajo de la de arriba.
const CAPAS_VISIBLES = 4;

export default function CalculadorasPage() {
  const [busqueda, setBusqueda] = useState("");
  const [indiceAbierto, setIndiceAbierto] = useState(true);
  const [abiertas, setAbiertas] = useState<Record<string, boolean>>({});
  const termino = busqueda.trim().toLowerCase();
  const filtradas = CALCULADORAS.filter((c) => c.titulo.toLowerCase().includes(termino));

  const areasConItems = AREAS.filter((a) => filtradas.some((c) => c.area === a.id));
  const todasAbiertas = areasConItems.length > 0 && areasConItems.every((a) => abiertas[a.id]);

  const alternarArea = (id: string) => setAbiertas((p) => ({ ...p, [id]: !p[id] }));
  const alternarTodas = () => {
    const nuevo: Record<string, boolean> = {};
    areasConItems.forEach((a) => (nuevo[a.id] = !todasAbiertas));
    setAbiertas((p) => ({ ...p, ...nuevo }));
  };

  return (
    <div className="relative min-h-screen overflow-hidden text-white">
      <style>{`
        @keyframes girar-aro { to { transform: translate(-50%, -50%) rotate(360deg); } }
        .borde-tarjeta .aro {
          background: conic-gradient(from 0deg, transparent 0deg, transparent 250deg, #ffffff 320deg, #ffffff 340deg, transparent 360deg);
        }
        .borde-tarjeta:hover .aro {
          animation: girar-aro 2.4s linear infinite;
        }
        .pila-carta:hover { transform: translateY(-4px) rotate(0deg) !important; }
      `}</style>
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: "url('/justicia2.jpeg')", opacity: 0.96 }} />
      <div className="absolute inset-0 bg-gradient-to-br from-[#07182B]/60 via-[#102B4E]/50 to-[#07182B]/70" />

      <div className="relative z-10 flex gap-6 p-6 md:p-10 max-w-7xl mx-auto">
        {indiceAbierto && (
          <aside
            className="hidden md:flex flex-col w-72 shrink-0 self-start sticky top-6 rounded-2xl p-4 gap-4"
            style={{
              background: `linear-gradient(180deg, ${AZUL_ACRILICO} 0%, ${AZUL_ACRILICO_OSCURO} 100%)`,
              backdropFilter: "blur(20px) saturate(1.4)",
              WebkitBackdropFilter: "blur(20px) saturate(1.4)",
              border: "1px solid rgba(147,197,253,0.25)",
              boxShadow: "8px 0 32px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.1)",
            }}
          >
            <div className="flex items-center justify-between gap-3 px-1">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
                  <Calculator size={20} />
                </div>
                <div>
                  <p className="font-bold leading-tight">Calculadoras</p>
                  <p className="text-xs text-white/60">Plataforma jurídica</p>
                </div>
              </div>
              <button onClick={() => setIndiceAbierto(false)} className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center" aria-label="Plegar índice">
                <ChevronLeft size={18} />
              </button>
            </div>

            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50" />
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar calculadora..."
                className="w-full rounded-xl bg-white/10 border border-white/15 pl-9 pr-3 py-2 text-sm outline-none focus:border-amber-400 placeholder:text-white/50"
              />
            </div>

            <div className="overflow-y-auto max-h-[55vh] space-y-4 pr-1">
              {AREAS.map((area) => {
                const items = filtradas.filter((c) => c.area === area.id);
                if (items.length === 0) return null;
                const Icono = area.icono;
                return (
                  <div key={area.id} className="space-y-2">
                    <p className="text-[11px] uppercase tracking-wider text-white/60 px-1">{area.titulo}</p>
                    {items.map((c) => (
                      <Link
                        key={c.href}
                        href={c.href}
                        className="flex items-center justify-between gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 px-3 py-2 text-sm transition-colors"
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <Calculator size={15} className="shrink-0 text-white/80" />
                          <span className="truncate">{c.titulo}</span>
                        </span>
                        <span className="w-7 h-7 shrink-0 rounded-lg bg-white/15 flex items-center justify-center">
                          <Icono size={14} />
                        </span>
                      </Link>
                    ))}
                  </div>
                );
              })}
              {filtradas.length === 0 && <p className="text-xs text-white/60 px-1">No hay calculadoras con ese nombre.</p>}
            </div>

            <Link href="/dashboard" className={`mt-auto text-center px-4 py-2 rounded-xl text-sm ${CLASES_BOTON_3D}`} style={ESTILO_ORO_3D}>← Dashboard</Link>
          </aside>
        )}

        <main className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-4 mb-8">
            <div className="flex items-start gap-3">
              {!indiceAbierto && (
                <button onClick={() => setIndiceAbierto(true)} className="hidden md:flex items-center gap-1 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sm" aria-label="Desplegar índice">
                  <ChevronRight size={16} /> Índice
                </button>
              )}
              <div>
                <h1 className="text-2xl font-bold">Calculadoras jurídicas</h1>
                <p className="text-sm text-white/60 mt-1">Herramientas para liquidaciones y cálculos del ejercicio profesional.</p>
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <Link href="/dashboard" className={`px-4 py-2 rounded-xl text-sm whitespace-nowrap ${CLASES_BOTON_3D}`} style={ESTILO_ORO_3D}>← Dashboard</Link>
              {areasConItems.length > 0 && (
                <button onClick={alternarTodas} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs">
                  <Layers size={14} /> {todasAbiertas ? "Apilar todas" : "Desplegar todas"}
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-6">
            {AREAS.map((area) => {
              const items = filtradas.filter((c) => c.area === area.id);
              if (items.length === 0) return null;
              const abierta = !!abiertas[area.id];
              const Icono = area.icono;

              if (!abierta) {
                const capas = items.slice(0, CAPAS_VISIBLES);
                const top = items[0];
                return (
                  <div key={area.id} className="w-[18rem]">
                    <p className="text-sm uppercase tracking-wider text-amber-300 mb-3 flex items-center gap-2"><Icono size={15} /> {area.titulo}</p>
                    <button onClick={() => alternarArea(area.id)} className="group relative block w-full h-48 text-left" aria-label={`Desplegar ${area.titulo}`}>
                      {capas.map((_, i) => {
                        const k = capas.length - 1 - i;
                        return (
                          <div
                            key={i}
                            className="pila-carta absolute left-0 top-0 w-full h-40 rounded-2xl border border-white/20 transition-transform duration-300"
                            style={{
                              transform: `translate(${k * 8}px, ${k * 8}px) rotate(${k * 1.2 * (k % 2 === 0 ? 1 : -1)}deg)`,
                              zIndex: capas.length - k,
                              background: k === 0 ? "#0A1F3D" : "linear-gradient(180deg, #123160 0%, #0A1F3D 100%)",
                              boxShadow: "0 8px 18px rgba(0,0,0,0.35)",
                            }}
                          >
                            {k === 0 && (
                              <div className="p-5 h-full flex flex-col">
                                <p className="font-semibold leading-snug">{top.titulo}</p>
                                <p className="text-xs text-amber-300 mt-auto">{top.norma}</p>
                              </div>
                            )}
                          </div>
                        );
                      })}
                      <span className="absolute -bottom-1 right-2 z-[60] text-xs px-2 py-1 rounded-lg bg-white/15 group-hover:bg-white/25">
                        {items.length} calc. · Desplegar
                      </span>
                    </button>
                  </div>
                );
              }

              return (
                <section key={area.id} className="w-full">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm uppercase tracking-wider text-amber-300 flex items-center gap-2"><Icono size={15} /> {area.titulo}</h2>
                    <button onClick={() => alternarArea(area.id)} className="text-xs px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20">Apilar</button>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    {items.map((c) => (
                      <div key={c.href} className="borde-tarjeta group relative overflow-hidden rounded-2xl p-[1.5px] bg-white/10">
                        <span className="aro pointer-events-none absolute left-1/2 top-1/2 h-[220%] w-[220%] -translate-x-1/2 -translate-y-1/2 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                        <Link href={c.href} className="relative z-10 block h-full rounded-[14px] bg-[#0A1F3D] p-6 transition-colors hover:bg-[#0E2850]">
                          <h3 className="text-lg font-semibold mb-2">{c.titulo}</h3>
                          <p className="text-sm text-white/70 mb-3">{c.descripcion}</p>
                          <p className="text-xs text-amber-300">{c.norma}</p>
                        </Link>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>

          <p className="text-xs text-white/50 mt-8">
            Los resultados son orientativos. Verifique siempre los valores vigentes y el caso concreto antes de usarlos en un documento oficial.
          </p>
        </main>
      </div>
    </div>
  );
}
