"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  normalizarBusqueda,
  obtenerCategoriaPrompt,
} from "@/lib/prompts/categorias";

interface Prompt {
  id: string;
  categoria: string;
  titulo: string;
  descripcion: string;
  area: string;
  orden: number;
}

function PromptsListaContent() {
  const params = useParams();
  const router = useRouter();
  const categoria = params.categoria as string;
  const categoriaInfo = obtenerCategoriaPrompt(categoria);

  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    let activo = true;
    const cargar = async () => {
      try {
        const res = await fetch(`/api/v1/prompts?categoria=${encodeURIComponent(categoria)}`);
        const data = await res.json();
        if (activo && res.ok) {
          setPrompts(data.prompts || []);
          setBusqueda("");
        }
      } catch (err) {
        console.error("Error cargando prompts:", err);
      } finally {
        if (activo) setLoading(false);
      }
    };
    cargar();
    return () => {
      activo = false;
    };
  }, [categoria]);

  const filtrados = useMemo(() => {
    const q = normalizarBusqueda(busqueda.trim());
    if (!q) return prompts;
    const tokens = q.split(/\s+/).filter(Boolean);
    return prompts.filter((p) => {
      const texto = normalizarBusqueda(`${p.titulo} ${p.descripcion || ""} ${p.area || ""}`);
      return tokens.every((t) => texto.includes(t));
    });
  }, [prompts, busqueda]);

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 w-full flex-1">
      {loading ? (
        <div className="text-center py-12 text-white">⏳ Cargando...</div>
      ) : prompts.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📭</div>
          <h3 className="text-xl font-bold text-white mb-2">No hay prompts en esta categoría</h3>
          <p className="text-white/60 mb-6">Próximamente se agregarán más prompts</p>
          <button
            onClick={() => router.push("/dashboard/prompts")}
            className="px-6 py-3 rounded-xl font-semibold text-[#07182B]"
            style={{ background: "linear-gradient(180deg, #FFE066 0%, #DAA520 100%)" }}
          >
            ← Volver al índice
          </button>
        </div>
      ) : (
        <>
          <div className="mb-6">
            <input
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder={`Buscar en ${categoriaInfo?.nombre || "esta categoría"}… (ej.: despido, tutela, arriendo)`}
              aria-label="Buscar prompt"
              className="w-full px-5 py-4 rounded-2xl text-white placeholder-white/40 outline-none focus:ring-2 focus:ring-[#DAA520]/60 text-base"
              style={{
                background: "rgba(7,24,43,0.55)",
                border: "1px solid rgba(218,165,32,0.35)",
                boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
              }}
            />
            <p className="text-xs text-[#E4D2A4] mt-3">
              {busqueda.trim()
                ? `${filtrados.length} de ${prompts.length} prompts`
                : `${prompts.length} prompts disponibles`}
            </p>
          </div>

          {filtrados.length === 0 ? (
            <div className="text-center py-12 rounded-2xl" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.1)" }}>
              <p className="text-white/70">No se encontraron prompts con “{busqueda.trim()}”.</p>
              <button
                onClick={() => setBusqueda("")}
                className="mt-4 px-4 py-2 rounded-xl text-sm font-semibold text-[#07182B]"
                style={{ background: "linear-gradient(180deg, #FFE066 0%, #DAA520 100%)" }}
              >
                Limpiar búsqueda
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtrados.map((p, idx) => (
                <button
                  key={p.id}
                  onClick={() => router.push(`/dashboard/prompts/${categoria}/${p.id}`)}
                  className="text-left rounded-2xl backdrop-blur-xl p-5 transition-all hover:scale-[1.02] hover:border-[#DAA520]/50"
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.15)",
                    boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
                  }}
                >
                  <div className="flex items-start gap-2 mb-2">
                    <span className="w-6 h-6 flex-none rounded-full bg-[#DAA520] text-[#07182B] flex items-center justify-center text-xs font-bold">
                      {idx + 1}
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-white">{p.titulo}</h3>
                      {p.area && p.area !== categoria && (
                        <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] text-[#E4D2A4] border border-[#DAA520]/30 bg-[#DAA520]/10">
                          {p.area}
                        </span>
                      )}
                    </div>
                  </div>
                  {p.descripcion && <p className="text-xs text-white/60 line-clamp-2 mt-2">{p.descripcion}</p>}
                  <p className="text-xs text-[#E4D2A4] mt-3">→ Abrir prompt</p>
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function PromptsListaPage() {
  const params = useParams();
  const categoria = params.categoria as string;
  const categoriaInfo = obtenerCategoriaPrompt(categoria);
  const router = useRouter();

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: "url('/Abogado.jpg')" }} />
      <div className="absolute inset-0 bg-gradient-to-br from-[#07182B]/70 via-[#102B4E]/60 to-[#07182B]/80" />

      <div className="relative z-10 min-h-screen flex flex-col">
        <header className="border-b border-white/20 backdrop-blur-md bg-white/5">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.push("/dashboard/prompts")}
                className="px-4 py-2 rounded-xl font-semibold text-[#07182B] flex items-center gap-2 transition-all hover:scale-105 active:scale-95"
                style={{
                  background: "linear-gradient(180deg, #E4D2A4 0%, #DAA520 40%, #B8860B 100%)",
                  boxShadow: "0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.4)",
                }}
              >
                ← Áreas
              </button>
              <div>
                <h1 className="text-2xl font-serif font-bold text-white">
                  {categoriaInfo ? `${categoriaInfo.icono} ${categoriaInfo.nombre}` : "🧾 Prompts"}
                </h1>
                <p className="text-sm text-[#E4D2A4]">
                  {categoriaInfo?.descripcion || "Elige un prompt para comenzar"}
                </p>
              </div>
            </div>
          </div>
        </header>

        <Suspense fallback={<div className="text-center py-12 text-white">⏳ Cargando prompts...</div>}>
          <PromptsListaContent />
        </Suspense>
      </div>
    </main>
  );
}
