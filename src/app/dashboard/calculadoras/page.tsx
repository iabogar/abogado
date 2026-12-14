"use client";

import Link from "next/link";

const ESTILO_ORO_3D = {
  background: "linear-gradient(180deg, #F3D46A 0%, #DDA632 50%, #B97F16 100%)",
  border: "1px solid #7A5210",
  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.55), 0 4px 0 #6B4509, 0 6px 12px rgba(0,0,0,0.35)",
  textShadow: "0 1px 2px rgba(0,0,0,0.45)",
};
const CLASES_BOTON_3D = "font-semibold text-white transition-all hover:scale-105 active:translate-y-0.5 disabled:opacity-50 disabled:hover:scale-100";

const CALCULADORAS = [
  {
    href: "/dashboard/calculadoras/auxilio-transporte",
    titulo: "Auxilio de transporte",
    descripcion: "Calcula el auxilio proporcional a los días trabajados y verifica si el salario supera el límite de dos salarios mínimos.",
    norma: "Decreto 1470 de 2025",
  },
  {
    href: "/dashboard/calculadoras/iva-bimestral",
    titulo: "IVA bimestral",
    descripcion: "Calcula el IVA generado menos el descontable y muestra si hay saldo a pagar o saldo a favor.",
    norma: "Estatuto Tributario, arts. 468 y 468-1",
  },
  {
    href: "/dashboard/calculadoras/liquidacion-laboral",
    titulo: "Liquidación laboral final",
    descripcion: "Liquida por periodos de salario el auxilio de transporte, cesantías, intereses, prima y vacaciones del contrato.",
    norma: "CST arts. 186, 249, 306; Ley 52 de 1975; Ley 1 de 1963",
  },
  {
    href: "/dashboard/calculadoras/indemnizacion-vejez",
    titulo: "Indemnización sustitutiva de vejez",
    descripcion: "Calcula la indemnización con el salario base semanal, las semanas cotizadas y el promedio ponderado de cotización.",
    norma: "Ley 100 de 1993, art. 37; Decreto 1730 de 2001, art. 3",
  },
  {
    href: "/dashboard/calculadoras/indemnizacion-despido",
    titulo: "Indemnización por despido sin justa causa",
    descripcion: "Calcula la indemnización del artículo 64 del CST según el tipo de contrato, el tiempo trabajado y el salario sin auxilio.",
    norma: "CST art. 64 (Ley 789 de 2002, art. 28)",
  },
  {
    href: "/dashboard/calculadoras/intereses-moratorios",
    titulo: "Intereses moratorios civiles",
    descripcion: "Calcula el interés moratorio del 6% anual, simple, desde el día siguiente al vencimiento hasta la fecha de corte.",
    norma: "Código Civil, art. 1617",
  },
  {
    href: "/dashboard/calculadoras/prescripcion-penal",
    titulo: "Prescripción de la acción penal",
    descripcion: "Calcula el término según la pena máxima, la interrupción por resolución de acusación y la fecha de prescripción.",
    norma: "Código Penal, arts. 83 y 86",
  },
  {
    href: "/dashboard/calculadoras/retencion-honorarios",
    titulo: "Retención en la fuente por honorarios",
    descripcion: "Calcula la retención sobre honorarios y el neto a pagar, con la tarifa que elijas según el caso.",
    norma: "Estatuto Tributario, art. 392; Decreto 1625 de 2016, art. 1.2.4.3.1",
  },
  {
    href: "/dashboard/calculadoras/moratoria-art65",
    titulo: "Indemnización moratoria (art. 65 CST)",
    descripcion: "Calcula un día de salario por cada día de retardo en el pago de salarios y prestaciones, hasta 24 meses, y los intereses después.",
    norma: "CST art. 65 (Ley 789 de 2002, art. 29)",
  },
  {
    href: "/dashboard/calculadoras/cuota-alimentaria",
    titulo: "Cuota alimentaria a favor de menores",
    descripcion: "Calcula la cuota mensual con el porcentaje que fije el juez o el acuerdo, y proyecta el reajuste con el IPC.",
    norma: "Ley 1098 de 2006, arts. 24 y 129",
  },
  {
    href: "/dashboard/calculadoras/prescripcion-laboral",
    titulo: "Prescripción de derechos laborales",
    descripcion: "Calcula el límite de tres años por cada derecho, con la interrupción por reclamo escrito o por demanda.",
    norma: "CST arts. 488 y 489; CPT art. 151",
  },
];

export default function CalculadorasPage() {
  return (
    <div className="relative min-h-screen overflow-hidden p-6 md:p-10 text-white">
      <style>{`
        @keyframes girar-aro { to { transform: translate(-50%, -50%) rotate(360deg); } }
        .borde-tarjeta .aro {
          background: conic-gradient(from 0deg, transparent 0deg, transparent 250deg, #ffffff 320deg, #ffffff 340deg, transparent 360deg);
        }
        .borde-tarjeta:hover .aro {
          animation: girar-aro 2.4s linear infinite;
        }
      `}</style>
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: "url('/justicia2.jpeg')", opacity: 0.96 }} />
      <div className="absolute inset-0 bg-gradient-to-br from-[#07182B]/60 via-[#102B4E]/50 to-[#07182B]/70" />
      <div className="relative z-10 max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">Calculadoras jurídicas</h1>
            <p className="text-sm text-white/60 mt-1">Herramientas para liquidaciones y cálculos del ejercicio profesional.</p>
          </div>
          <Link href="/dashboard" className={`px-4 py-2 rounded-xl text-sm ${CLASES_BOTON_3D}`} style={ESTILO_ORO_3D}>← Dashboard</Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {CALCULADORAS.map((c) => (
            <div key={c.href} className="borde-tarjeta group relative overflow-hidden rounded-2xl p-[1.5px] bg-white/10">
              <span className="aro pointer-events-none absolute left-1/2 top-1/2 h-[220%] w-[220%] -translate-x-1/2 -translate-y-1/2 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              <Link
                href={c.href}
                className="relative z-10 block h-full rounded-[14px] bg-[#0A1F3D] p-6 transition-colors hover:bg-[#0E2850]"
              >
                <h2 className="text-lg font-semibold mb-2">{c.titulo}</h2>
                <p className="text-sm text-white/70 mb-3">{c.descripcion}</p>
                <p className="text-xs text-amber-300">{c.norma}</p>
              </Link>
            </div>
          ))}
        </div>

        <p className="text-xs text-white/50 mt-8">
          Los resultados son orientativos. Verifique siempre los valores vigentes y el caso concreto antes de usarlos en un documento oficial.
        </p>
      </div>
    </div>
  );
}
