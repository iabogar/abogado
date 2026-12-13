"use client";

import { useState, useEffect } from "react";

interface Plantilla {
  id: string;
  tipo: string;
  nombre: string;
  descripcion: string;
  contenido: string;
  area: string;
  campos_requeridos?: string;
  usuario_id?: string | null;
}

interface ModalPlantillasProps {
  abierto: boolean;
  onClose: () => void;
  tipoDocumento: string;
  onSeleccionar: (plantilla: Plantilla) => void;
}

const TIPOS: Record<string, { nombre: string; icono: string; color: string }> = {
  tutela: { nombre: "Acción de Tutela", icono: "🛡️", color: "#8B5CF6" },
  demanda: { nombre: "Demanda", icono: "📜", color: "#EF4444" },
  poder: { nombre: "Poder", icono: "✋", color: "#3B82F6" },
  derecho_peticion: { nombre: "Derecho de Petición", icono: "📋", color: "#10B981" },
  recurso: { nombre: "Recurso", icono: "🔄", color: "#F59E0B" },
};

export default function ModalPlantillas({ abierto, onClose, tipoDocumento, onSeleccionar }: ModalPlantillasProps) {
  const [plantillas, setPlantillas] = useState<Plantilla[]>([]);
  const [loading, setLoading] = useState(false);
  const [seleccionada, setSeleccionada] = useState<Plantilla | null>(null);

  useEffect(() => {
    if (abierto) {
      cargarPlantillas();
      setSeleccionada(null);
    }
  }, [abierto, tipoDocumento]);

  const cargarPlantillas = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("iabogar_token");
      const headers: any = {};
      if (token) headers.Authorization = `Bearer ${token}`;

      const params = new URLSearchParams();
      if (tipoDocumento) params.set("tipo", tipoDocumento);
      params.set("usuario", "true");

      const res = await fetch(`/api/v1/plantillas?${params.toString()}`, { headers });
      const data = await res.json();
      if (res.ok) {
        setPlantillas(data.plantillas || []);
      }
    } catch (err) {
      console.error("Error cargando plantillas:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleUsar = () => {
    if (seleccionada) {
      onSeleccionar(seleccionada);
      onClose();
    }
  };

  if (!abierto) return null;

  const tipoInfo = TIPOS[tipoDocumento] || { nombre: tipoDocumento, icono: "📄", color: "#6B7280" };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div
        className="rounded-2xl border border-white/30 backdrop-blur-md w-full max-w-3xl max-h-[85vh] flex flex-col"
        style={{
          background: "rgba(7, 24, 43, 0.98)",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/20" style={{ background: `${tipoInfo.color}20` }}>
          <div className="flex items-center gap-3">
            <span className="text-3xl">{tipoInfo.icono}</span>
            <div>
              <h2 className="text-xl font-serif font-bold text-white">Plantillas de {tipoInfo.nombre}</h2>
              <p className="text-xs text-[#E4D2A4]">{plantillas.length} plantillas disponibles</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/60 hover:text-white text-2xl w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/10"
          >
            ×
          </button>
        </div>

        {/* Lista de plantillas */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {loading ? (
            <div className="text-center py-8 text-white/60">⏳ Cargando plantillas...</div>
          ) : plantillas.length === 0 ? (
            <div className="text-center py-8 text-white/40">
              <div className="text-4xl mb-2">📭</div>
              <p>No hay plantillas disponibles para este tipo</p>
            </div>
          ) : (
            <div className="space-y-3">
              {plantillas.map((p) => {
                const esSeleccionada = seleccionada?.id === p.id;
                const esPropia = p.usuario_id !== null && p.usuario_id !== undefined;
                return (
                  <button
                    key={p.id}
                    onClick={() => setSeleccionada(p)}
                    className={`w-full text-left rounded-xl p-4 transition-all ${
                      esSeleccionada ? "scale-[1.02]" : "hover:scale-[1.01]"
                    }`}
                    style={{
                      background: esSeleccionada ? `${tipoInfo.color}20` : "rgba(255,255,255,0.03)",
                      border: `2px solid ${esSeleccionada ? tipoInfo.color : "rgba(255,255,255,0.1)"}`,
                      boxShadow: esSeleccionada ? `0 0 20px ${tipoInfo.color}40` : "none",
                    }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-lg font-bold text-white">{p.nombre}</h3>
                          {esPropia && (
                            <span className="px-2 py-0.5 rounded-full text-xs bg-[#DAA520]/20 text-[#FFE066] border border-[#DAA520]/40">
                              Tuya
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-white/60 mb-2">{p.descripcion}</p>
                        <div className="flex flex-wrap gap-2">
                          <span className="px-2 py-0.5 rounded-full text-xs bg-white/10 text-white/60">
                            📂 {p.area}
                          </span>
                          {(p.campos_requeridos || "").split(",").filter(Boolean).map((campo: string, i: number) => (
                            <span key={i} className="px-2 py-0.5 rounded-full text-xs bg-white/5 text-white/40">
                              {campo.trim()}
                            </span>
                          ))}
                        </div>
                      </div>
                      {esSeleccionada && (
                        <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center" style={{ background: tipoInfo.color }}>
                          <span className="text-white text-lg">✓</span>
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer con acción */}
        <div className="px-6 py-4 border-t border-white/20 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl font-semibold text-white bg-white/10 border border-white/30 hover:bg-white/20 transition-all"
          >
            Cancelar
          </button>
          <button
            onClick={handleUsar}
            disabled={!seleccionada}
            className="px-5 py-2.5 rounded-xl font-semibold text-[#07182B] disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105"
            style={{
              background: `linear-gradient(180deg, ${tipoInfo.color} 0%, ${tipoInfo.color}CC 100%)`,
              boxShadow: seleccionada ? `0 4px 0 ${tipoInfo.color}80, 0 8px 16px ${tipoInfo.color}40` : "none",
            }}
          >
            {seleccionada ? "✨ Usar esta plantilla" : "Selecciona una plantilla"}
          </button>
        </div>
      </div>
    </div>
  );
}