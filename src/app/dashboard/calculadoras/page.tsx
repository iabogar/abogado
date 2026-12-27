"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  Receipt,
  Scale,
  Gavel,
  Users,
  Layers,
  Calendar,
  FileText,
  Landmark,
} from "lucide-react";
import IndiceCalculadoras, {
  type AreaCalculadora,
  type CalculadoraIndice,
} from "@/components/calculadoras/IndiceCalculadoras";
import estilos from "@/components/calculadoras/PaginaCalculadoras.module.css";
import { HERRAMIENTAS } from "@/lib/calculos/herramientas/registro";

const CLAVE_MODO_NOCHE = "calculadoras_modo_noche";

const AREAS: AreaCalculadora[] = [
  { id: "laboral", titulo: "Laboral", icono: Briefcase },
  { id: "tributaria", titulo: "Tributaria", icono: Receipt },
  { id: "civil", titulo: "Civil", icono: Scale },
  { id: "penal", titulo: "Penal", icono: Gavel },
  { id: "familia", titulo: "Familia", icono: Users },
  { id: "procesal", titulo: "Procesal", icono: Calendar },
  { id: "generadores", titulo: "Generadores", icono: FileText },
  { id: "consulta", titulo: "Consulta", icono: Landmark },
];

const CALCULADORAS_BASE: CalculadoraIndice[] = [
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

const CALCULADORAS_HERRAMIENTAS: CalculadoraIndice[] = HERRAMIENTAS.map((h) => ({
  area: h.area,
  href: `/dashboard/calculadoras/${h.id}`,
  titulo: h.titulo,
  descripcion: h.descripcion,
  norma: h.norma,
}));

const HERRAMIENTAS_CONSULTA: CalculadoraIndice[] = [
  {
    area: "consulta",
    href: "/dashboard/calculadoras/directorio-judicial",
    titulo: "Directorio judicial",
    descripcion:
      "Busca y copia correos oficiales de juzgados, tribunales y altas cortes, y consulta enlaces a entidades de justicia.",
    norma: "Rama Judicial · Altas cortes · Entidades de justicia",
  },
  {
    area: "consulta",
    href: "/dashboard/glosario",
    titulo: "Glosario jurídico",
    descripcion:
      "Consulta términos jurídicos con definiciones y fuentes organizadas por áreas del derecho.",
    norma: "Glosario jurídico IAbogados",
  },
];

const CALCULADORAS: CalculadoraIndice[] = [
  ...CALCULADORAS_BASE,
  ...CALCULADORAS_HERRAMIENTAS,
  ...HERRAMIENTAS_CONSULTA,
];

// Capas visibles de cada pila: cuántas tarjetas se dibujan debajo de la de arriba.
const CAPAS_VISIBLES = 4;

export default function CalculadorasPage() {
  const [busqueda, setBusqueda] = useState("");
  const [indiceColapsado, setIndiceColapsado] = useState(false);
  const [modoNoche, setModoNoche] = useState(false);
  const [abiertas, setAbiertas] = useState<Record<string, boolean>>({});
  const termino = busqueda.trim().toLowerCase();
  const filtradas = CALCULADORAS.filter((c) => c.titulo.toLowerCase().includes(termino));

  // Preferencia de modo noche guardada en este dispositivo. Se lee después de
  // montar (fuera del primer render) para no romper la hidratación.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        setModoNoche(window.localStorage.getItem(CLAVE_MODO_NOCHE) === "1");
      } catch {
        /* almacenamiento no disponible: se queda en modo día */
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const alternarModoNoche = () => {
    setModoNoche((previo) => {
      const siguiente = !previo;
      try {
        window.localStorage.setItem(CLAVE_MODO_NOCHE, siguiente ? "1" : "0");
      } catch {
        /* sin persistencia */
      }
      return siguiente;
    });
  };

  const areasConItems = AREAS.filter((a) => filtradas.some((c) => c.area === a.id));
  const todasAbiertas = areasConItems.length > 0 && areasConItems.every((a) => abiertas[a.id]);

  const alternarArea = (id: string) => setAbiertas((p) => ({ ...p, [id]: !p[id] }));
  const alternarTodas = () => {
    const nuevo: Record<string, boolean> = {};
    areasConItems.forEach((a) => (nuevo[a.id] = !todasAbiertas));
    setAbiertas((p) => ({ ...p, ...nuevo }));
  };

  return (
    <div
      className={`${estilos.pagina} ${modoNoche ? estilos.paginaNoche : ""} relative min-h-screen overflow-x-clip text-white`}
    >
      <style>{`
        @keyframes girar-aro { to { transform: translate(-50%, -50%) rotate(360deg); } }
        .borde-tarjeta .aro {
          background: conic-gradient(from 0deg, transparent 0deg, transparent 245deg, #B97F16 285deg, #F3D46A 322deg, #FFF3C4 342deg, #DDA632 350deg, transparent 360deg);
        }
        .borde-tarjeta:hover .aro {
          animation: girar-aro 2.4s linear infinite;
        }
        .pila-carta:hover { transform: translateY(-4px) rotate(0deg) !important; }
      `}</style>
      <div
        className={`absolute inset-0 bg-cover bg-center bg-no-repeat ${estilos.imagenFondo} ${
          modoNoche ? estilos.imagenFondoNoche : ""
        }`}
        style={{ backgroundImage: "url('/justicia2.jpeg')" }}
      />
      <div className={`absolute inset-0 ${estilos.velo} ${modoNoche ? estilos.veloNoche : ""}`} />

      <div className="relative z-10 mx-auto flex max-w-7xl flex-col gap-6 p-6 md:p-10 lg:flex-row lg:items-start">
        <IndiceCalculadoras
          areas={AREAS}
          items={filtradas}
          total={CALCULADORAS.length}
          busqueda={busqueda}
          onBuscar={setBusqueda}
          colapsado={indiceColapsado}
          onToggleColapsado={() => setIndiceColapsado((prev) => !prev)}
          modoNoche={modoNoche}
          onAlternarModoNoche={alternarModoNoche}
        />

        <main className="min-w-0 flex-1">
          <div className="mb-8 flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold">Calculadoras jurídicas</h1>
              <p className="mt-1 text-sm text-white/60">Herramientas para liquidaciones y cálculos del ejercicio profesional.</p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <Link
                href="/dashboard"
                className={`${estilos.botonOro} whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold`}
              >
                ← Dashboard
              </Link>
              {areasConItems.length > 0 && (
                <button
                  type="button"
                  onClick={alternarTodas}
                  className={`${estilos.botonSecundario} flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs`}
                >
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
                    <p className={`mb-3 flex items-center gap-2 text-sm uppercase tracking-wider ${estilos.tituloArea}`}>
                      <Icono size={15} /> {area.titulo}
                    </p>
                    <button
                      type="button"
                      onClick={() => alternarArea(area.id)}
                      className="group relative block h-48 w-full text-left"
                      aria-label={`Desplegar ${area.titulo}`}
                    >
                      {capas.map((_, i) => {
                        const k = capas.length - 1 - i;
                        return (
                          <div
                            key={i}
                            className={`pila-carta ${estilos.pilaCarta} absolute left-0 top-0 h-40 w-full rounded-2xl transition-transform duration-300`}
                            style={{
                              transform: `translate(${k * 8}px, ${k * 8}px) rotate(${k * 1.2 * (k % 2 === 0 ? 1 : -1)}deg)`,
                              zIndex: capas.length - k,
                              background:
                                k === 0
                                  ? "var(--color-superficie)"
                                  : "linear-gradient(180deg, var(--color-degradado-medio) 0%, var(--color-superficie) 100%)",
                            }}
                          >
                            {k === 0 && (
                              <div className="flex h-full flex-col p-5">
                                <p className="font-semibold leading-snug">{top.titulo}</p>
                                <p className={`mt-auto text-xs ${estilos.norma}`}>{top.norma}</p>
                              </div>
                            )}
                          </div>
                        );
                      })}
                      <span
                        className={`${estilos.insigniaPila} absolute -bottom-1 right-2 z-[60] rounded-lg px-2 py-1 text-xs`}
                      >
                        {items.length} calc. · Desplegar
                      </span>
                    </button>
                  </div>
                );
              }

              return (
                <section key={area.id} className="w-full">
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className={`flex items-center gap-2 text-sm uppercase tracking-wider ${estilos.tituloArea}`}>
                      <Icono size={15} /> {area.titulo}
                    </h2>
                    <button
                      type="button"
                      onClick={() => alternarArea(area.id)}
                      className={`${estilos.botonSecundario} rounded-lg px-3 py-1 text-xs`}
                    >
                      Apilar
                    </button>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    {items.map((c) => (
                      <div
                        key={c.href}
                        className={`borde-tarjeta group relative overflow-hidden rounded-2xl p-[1.5px] ${
                          modoNoche ? estilos.bordeTarjetaNoche : estilos.bordeTarjeta
                        }`}
                      >
                        <span className="aro pointer-events-none absolute left-1/2 top-1/2 h-[220%] w-[220%] -translate-x-1/2 -translate-y-1/2 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                        <Link
                          href={c.href}
                          className={`${estilos.tarjeta} relative z-10 block h-full rounded-[14px] p-6`}
                        >
                          <h3 className="mb-2 text-lg font-semibold">{c.titulo}</h3>
                          <p className="mb-3 text-sm text-white/70">{c.descripcion}</p>
                          <p className={`text-xs ${estilos.norma}`}>{c.norma}</p>
                        </Link>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>

          <p className="mt-8 text-xs text-white/50">
            Los resultados son orientativos. Verifique siempre los valores vigentes y el caso concreto antes de usarlos en un documento oficial.
          </p>
        </main>
      </div>
    </div>
  );
}
