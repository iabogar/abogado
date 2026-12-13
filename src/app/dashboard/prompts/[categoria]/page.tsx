"use client";

import { useState, useEffect, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";

interface Prompt {
  id: string;
  categoria: string;
  titulo: string;
  descripcion: string;
  orden: number;
}

function PromptsListaContent() {
  const params = useParams();
  const router = useRouter();
  const categoria = params.categoria as string;

  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarPrompts();
  }, [categoria]);

  const cargarPrompts = async () => {
    try {
      const res = await fetch(`/api/v1/prompts?categoria=${categoria}`);
      const data = await res.json();
      if (res.ok) setPrompts(data.prompts || []);
    } catch (err) {
      console.error("Error cargando prompts:", err);
    } finally {
      setLoading(false);
    }
  };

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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {prompts.map((p, idx) => (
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
              <div className="flex items-center gap-2 mb-2">
                <span className="w-6 h-6 rounded-full bg-[#DAA520] text-[#07182B] flex items-center justify-center text-xs font-bold">
                  {idx + 1}
                </span>
                <h3 className="text-sm font-bold text-white">{p.titulo}</h3>
              </div>
              <p className="text-xs text-white/60 line-clamp-2">{p.descripcion}</p>
              <p className="text-xs text-[#E4D2A4] mt-3">→ Abrir calculadora</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function PromptsListaPage() {
  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: "url('/Abogado.jpg')" }} />
      <div className="absolute inset-0 bg-gradient-to-br from-[#07182B]/70 via-[#102B4E]/60 to-[#07182B]/80" />

      <div className="relative z-10 min-h-screen flex flex-col">
        <header className="border-b border-white/20 backdrop-blur-md bg-white/5">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button onClick={() => window.history.back()} className="text-white/70 hover:text-white text-2xl">←</button>
              <div>
                <h1 className="text-2xl font-serif font-bold text-white">🧮 Calculadoras</h1>
                <p className="text-sm text-[#E4D2A4]">Elige un prompt para comenzar</p>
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