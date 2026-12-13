"use client";

import { useState, useEffect } from "react";

interface TerminoProcesal {
  id: string;
  nombre: string;
  descripcion: string;
  dias: number;
  tipo_dias: string;
  tipo_proceso: string;
  norma_base: string;
  area: string;
}

interface ModalTerminosProps {
  abierto: boolean;
  onClose: () => void;
}

const AREAS = [
  { id: "", nombre: "Todas", icono: "📚" },
  { id: "constitucional", nombre: "Constitucional", icono: "🏛️" },
  { id: "laboral", nombre: "Laboral", icono: "💼" },
  { id: "civil", nombre: "Civil", icono: "📋" },
  { id: "penal", nombre: "Penal", icono: "🔒" },
  { id: "administrativo", nombre: "Administrativo", icono: "🏢" },
  { id: "comercial", nombre: "Comercial", icono: "💰" },
  { id: "familia", nombre: "Familia", icono: "👨‍👩‍👧" },
  { id: "procedimental", nombre: "Procesal", icono: "⚖️" },
];

export default function ModalTerminos({ abierto, onClose }: ModalTerminosProps) {
  const [terminos, setTerminos] = useState<TerminoProcesal[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [areaFiltro, setAreaFiltro] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (abierto) cargarTerminos();
  }, [abierto, busqueda, areaFiltro]);

  const cargarTerminos = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (busqueda) params.set("q", busqueda);
      if (areaFiltro) params.set("area", areaFiltro);

      const res = await fetch(`/api/v1/terminos-procesales?${params.toString()}`);
      const data = await res.json();

      if (res.ok) {
        setTerminos(data.terminos || []);
      }
    } catch (err) {
      console.error("Error cargando términos:", err);
    } finally {
      setLoading(false);
    }
  };

  if (!abierto) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div
        className="rounded-2xl border border-white/30 backdrop-blur-md w-full max-w-4xl max-h-[85vh] flex flex-col"
        style={{
          background: "rgba(7, 24, 43, 0.98)",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/20">
          <div className="flex items-center gap-3">
            <span className="text-3xl">⏱️</span>
            <div>
              <h2 className="text-xl font-serif font-bold text-white">Términos Procesales</h2>
              <p className="text-xs text-[#E4D2A4]">{terminos.length} términos encontrados</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/60 hover:text-white text-2xl w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/10 transition-all"
          >
            ×
          </button>
        </div>

        {/* Buscador y filtros */}
        <div className="px-6 py-4 border-b border-white/10 space-y-3">
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40">🔍</span>
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar término..."
              className="w-full pl-10 pr-4 py-3 rounded-xl text-white placeholder-white/40 outline-none focus:ring-2 focus:ring-[#DAA520]/50"
              style={{ background: "rgba(255, 255, 255, 0.08)", border: "1px solid rgba(255, 255, 255, 0.25)" }}
            />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            {AREAS.map((area) => (
              <button
                key={area.id}
                onClick={() => setAreaFiltro(area.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                  areaFiltro === area.id
                    ? "bg-[#DAA520] text-[#07182B]"
                    : "bg-white/10 text-white/70 hover:bg-white/20"
                }`}
              >
                {area.icono} {area.nombre}
              </button>
            ))}
          </div>
        </div>

        {/* Lista de términos */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {loading ? (
            <div className="text-center py-8 text-white/60">⏳ Cargando...</div>
          ) : terminos.length === 0 ? (
            <div className="text-center py-8 text-white/40">
              <div className="text-4xl mb-2">📭</div>
              <p>No se encontraron términos</p>
              <p className="text-xs mt-2 opacity-70">Los términos procesales se publican solo después de ser revisados por un abogado. Mientras tanto, verifica cada plazo en la norma vigente.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {terminos.map((t) => (
                <div
                  key={t.id}
                  className="rounded-xl p-4 transition-all hover:bg-white/5"
                  style={{
                    background: "rgba(255, 255, 255, 0.03)",
                    border: "1px solid rgba(255, 255, 255, 0.1)",
                  }}
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h3 className="text-lg font-bold text-[#FFE066]">{t.nombre}</h3>
                    <span className="px-2 py-0.5 rounded-full text-xs bg-white/10 text-white/60 whitespace-nowrap">
                      {t.dias} {t.tipo_dias || "días"}
                    </span>
                  </div>
                  <p className="text-sm text-white/80 mb-2 leading-relaxed">{t.descripcion}</p>
                  <p className="text-xs text-white/50">
                    <span className="text-[#E4D2A4]">Norma base:</span> {t.norma_base}
                  </p>
                  {t.tipo_proceso && (
                    <p className="text-xs text-white/50 mt-1">
                      <span className="text-[#E4D2A4]">Tipo de proceso:</span> {t.tipo_proceso}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}