"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, Search, ChevronLeft } from "lucide-react";

interface Termino {
  id: string;
  termino: string;
  definicion: string;
  area: string;
  verificado?: number;
  sinonimos: string;
  ejemplo: string;
}

const ESTILO_ORO_3D = {
  background: "linear-gradient(180deg, #F3D46A 0%, #DDA632 50%, #B97F16 100%)",
  border: "1px solid #7A5210",
  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.55), 0 4px 0 #6B4509, 0 6px 12px rgba(0,0,0,0.35)",
  textShadow: "0 1px 2px rgba(0,0,0,0.45)",
};
const CLASES_BOTON_3D = "font-semibold text-white transition-all hover:scale-105 active:translate-y-0.5";

const AREAS = [
  { id: "", nombre: "Todas" },
  { id: "procesal", nombre: "Procesal" },
  { id: "constitucional", nombre: "Constitucional" },
  { id: "laboral", nombre: "Laboral" },
  { id: "civil", nombre: "Civil" },
  { id: "penal", nombre: "Penal" },
  { id: "administrativo", nombre: "Administrativo" },
  { id: "comercial", nombre: "Comercial" },
  { id: "familia", nombre: "Familia" },
  { id: "consumidor", nombre: "Consumidor" },
  { id: "propiedad horizontal", nombre: "Propiedad horizontal" },
  { id: "tributario", nombre: "Tributario" },
  { id: "ambiental", nombre: "Ambiental" },
];

export default function GlosarioPage() {
  const [terminos, setTerminos] = useState<Termino[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [areaFiltro, setAreaFiltro] = useState("");
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    const cargar = async () => {
      setCargando(true);
      try {
        const params = new URLSearchParams();
        if (busqueda) params.set("q", busqueda);
        if (areaFiltro) params.set("area", areaFiltro);
        const res = await fetch(`/api/v1/glosario?${params.toString()}`);
        const data = await res.json();
        if (res.ok) setTerminos(data.terminos || []);
      } catch (err) {
        console.error("Error cargando glosario:", err);
      } finally {
        setCargando(false);
      }
    };
    cargar();
  }, [busqueda, areaFiltro]);

  return (
    <div className="relative min-h-screen overflow-hidden text-white">
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: "url('/abogado5.jpeg')", opacity: 0.96 }} />
      <div className="absolute inset-0 bg-gradient-to-br from-[#07182B]/60 via-[#102B4E]/50 to-[#07182B]/70" />

      <div className="relative z-10 max-w-4xl mx-auto p-6 md:p-10">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center">
              <BookOpen size={22} />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Glosario jurídico</h1>
              <p className="text-sm text-white/60">{cargando ? "Buscando..." : `${terminos.length} términos encontrados`}</p>
            </div>
          </div>
          <Link href="/dashboard" className={`px-4 py-2 rounded-xl text-sm whitespace-nowrap ${CLASES_BOTON_3D}`} style={ESTILO_ORO_3D}>
            <span className="flex items-center gap-1"><ChevronLeft size={16} /> Dashboard</span>
          </Link>
        </div>

        <div className="relative mb-4">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar término o definición..."
            className="w-full rounded-xl bg-white/10 border border-white/15 pl-11 pr-4 py-3 outline-none focus:border-amber-400 placeholder:text-white/50"
          />
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {AREAS.map((a) => (
            <button
              key={a.id || "todas"}
              onClick={() => setAreaFiltro(a.id)}
              className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${areaFiltro === a.id ? "bg-amber-400 text-black font-semibold" : "bg-white/10 hover:bg-white/20"}`}
            >
              {a.nombre}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {terminos.map((t) => (
            <article key={t.id} className="rounded-2xl border border-white/10 bg-[#0A1F3D]/90 p-5">
              <div className="flex items-start justify-between gap-3 mb-2">
                <h2 className="text-lg font-semibold text-amber-300">{t.termino}</h2>
                {t.area && <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-white/70 capitalize shrink-0">{t.area}</span>}
                {t.verificado === 1 ? <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 shrink-0">Verificado</span> : <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 shrink-0">Por revisar</span>}
              </div>
              <p className="text-sm text-white/85 leading-relaxed">{t.definicion}</p>
              {t.sinonimos && <p className="text-xs text-white/60 mt-2"><span className="text-white/80">Sinónimos:</span> {t.sinonimos}</p>}
              {t.ejemplo && <p className="text-xs text-white/50 italic mt-1">Ejemplo: {t.ejemplo}</p>}
            </article>
          ))}
          {!cargando && terminos.length === 0 && (
            <p className="text-sm text-white/60 text-center py-10">No hay términos con ese criterio.</p>
          )}
        </div>
      </div>
    </div>
  );
}
