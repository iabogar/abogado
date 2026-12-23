"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CATEGORIAS_PROMPT, type CategoriaPrompt } from "@/lib/prompts/categorias";

export default function PromptsIndexPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [conteos, setConteos] = useState<Record<string, number>>({});
  const [total, setTotal] = useState(0);

  useEffect(() => {
    let activo = true;
    const cargar = async () => {
      try {
        const res = await fetch("/api/v1/prompts?conteo=1");
        const data = await res.json();
        if (activo && res.ok) {
          setConteos(data.conteos || {});
          setTotal(Number(data.total) || 0);
        }
      } catch (err) {
        console.error("Error cargando conteos:", err);
      } finally {
        if (activo) setLoading(false);
      }
    };
    cargar();
    return () => {
      activo = false;
    };
  }, []);

  const handleClic = (cat: CategoriaPrompt, disponible: boolean) => {
    if (!disponible) {
      alert(
        `🚧 "${cat.nombre}" todavía no tiene prompts cargados.\n\nEjecuta "npm run prompts:importar" para actualizar el catálogo.`
      );
      return;
    }
    router.push(`/dashboard/prompts/${cat.id}`);
  };

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: "url('/Abogado.jpg')" }} />
      <div className="absolute inset-0 bg-gradient-to-br from-[#07182B]/70 via-[#102B4E]/60 to-[#07182B]/80" />

      <div className="relative z-10 min-h-screen flex flex-col">
        <header className="border-b border-white/20 backdrop-blur-md bg-white/5">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              {/* 🆕 BOTÓN DORADO 3D DE REGRESO */}
              <Link
                href="/dashboard"
                className="px-4 py-2 rounded-xl font-semibold text-[#07182B] flex items-center gap-2 transition-all hover:scale-105 active:scale-95"
                style={{
                  background: "linear-gradient(180deg, #E4D2A4 0%, #DAA520 40%, #B8860B 100%)",
                  boxShadow: "0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.4)",
                }}
              >
                ← Dashboard
              </Link>
              <div>
                <h1 className="text-2xl font-serif font-bold text-white">🧾 Prompts para Abogados</h1>
                <p className="text-sm text-[#E4D2A4]">
                  {loading
                    ? "Cargando prompts…"
                    : `${total.toLocaleString("es-CO")} prompts listos para abogados en Colombia`}
                </p>
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-6 py-8 w-full flex-1">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-serif font-bold text-white mb-3">¿Qué documento necesitas hacer hoy?</h2>
            <p className="text-white/60 mb-6">Elige un área y luego busca tu caso.</p>

            <div className="flex flex-wrap justify-center gap-3 mb-6">
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl text-white/80 text-sm" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.1)" }}>
                <span className="w-6 h-6 rounded-full bg-[#DAA520] text-[#07182B] flex items-center justify-center text-xs font-bold">1</span>
                Busca tu caso
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl text-white/80 text-sm" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.1)" }}>
                <span className="w-6 h-6 rounded-full bg-[#DAA520] text-[#07182B] flex items-center justify-center text-xs font-bold">2</span>
                Llena los datos
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl text-white/80 text-sm" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.1)" }}>
                <span className="w-6 h-6 rounded-full bg-[#DAA520] text-[#07182B] flex items-center justify-center text-xs font-bold">3</span>
                Copia y pega en tu IA
              </div>
            </div>

            <p className="text-xs text-[#E4D2A4] mb-8">O elige un área:</p>
          </div>

          {loading ? (
            <div className="text-center py-12 text-white">⏳ Cargando categorías...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {CATEGORIAS_PROMPT.map((cat) => {
                const real = conteos[cat.id] || 0;
                const disponible = real > 0;
                return (
                  <button
                    key={cat.id}
                    onClick={() => handleClic(cat, disponible)}
                    className={`text-left rounded-2xl backdrop-blur-xl p-5 transition-all ${
                      disponible ? "hover:scale-[1.02] cursor-pointer" : "opacity-60 cursor-not-allowed"
                    }`}
                    style={{
                      background: disponible ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.02)",
                      border: `1px solid ${disponible ? "rgba(218,165,32,0.4)" : "rgba(255,255,255,0.1)"}`,
                      boxShadow: disponible ? "0 8px 24px rgba(0,0,0,0.2)" : "none",
                    }}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{cat.icono}</span>
                        <h3 className="text-base font-bold text-white">{cat.nombre}</h3>
                      </div>
                      {disponible ? (
                        <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-[#10B981]/20 text-[#A7F3D0] border border-[#10B981]/40 whitespace-nowrap">
                          ● Activo
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-white/5 text-white/50 border border-white/10 whitespace-nowrap">
                          Próximamente
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-white/60 mb-3 line-clamp-2">{cat.descripcion}</p>
                    <p className="text-xs text-[#E4D2A4]">
                      {disponible ? `${real} ${real === 1 ? "prompt" : "prompts"}` : "Sin prompts cargados"}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
