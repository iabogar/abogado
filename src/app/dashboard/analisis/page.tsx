"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const BOTON_DORADO_ACRILICO =
  "px-4 py-2 rounded-xl text-white text-sm font-semibold transition-all hover:scale-105 active:scale-95";

const ESTILO_DORADO_ACRILICO = {
  background: "linear-gradient(180deg, rgba(240,230,140,0.45) 0%, rgba(218,165,32,0.45) 45%, rgba(184,134,11,0.45) 100%)",
  backdropFilter: "blur(12px)",
  border: "1px solid rgba(253,230,138,0.6)",
  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.4), 0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.35)",
};

const ESTILO_PANEL_ACRILICO = {
  background: "rgba(255,255,255,0.08)",
  backdropFilter: "blur(16px)",
  border: "1px solid rgba(255,255,255,0.3)",
  boxShadow: "0 25px 45px -10px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.3)",
};

export default function AnalisisPage() {
  const router = useRouter();
  const [caso, setCaso] = useState({
    hechos: "",
    pretensiones: "",
    pruebas: "",
    normas_aplicables: "",
  });
  const [analisis, setAnalisis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setCaso({ ...caso, [e.target.name]: e.target.value });
  };

  const handleAnalizar = () => {
    if (!caso.hechos.trim()) return;
    // El análisis real (texto libre, sin expediente) se activa en el Paso B.
    // Mientras tanto no se muestra ningún resultado simulado.
    setError(
      "El análisis de texto libre todavía no está disponible. Lo estamos preparando para que puedas generarlo desde aquí, sin necesidad de expediente."
    );
  };

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/abogado1.jpeg')", opacity: 0.96 }}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-[#07182B]/60 via-[#102B4E]/50 to-[#07182B]/70" />

      <div className="relative z-10 min-h-screen flex flex-col">
        <header className="border-b border-[#C0C0C0]/40 backdrop-blur-md bg-gradient-to-r from-[#07182B]/80 via-[#102B4E]/70 to-[#07182B]/80">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => router.push("/dashboard")}
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold transition-all hover:scale-105 active:scale-95" style={ESTILO_DORADO_ACRILICO}
              >
                <span className="text-white font-bold">←</span>
              </button>
              <div>
                <h1 className="text-xl font-serif font-bold bg-gradient-to-r from-[#E4D2A4] via-[#DAA520] to-[#E4D2A4] bg-clip-text text-transparent drop-shadow-lg">
                  Fase 2: Análisis
                </h1>
                <p className="text-xs text-[#C0C0C0] tracking-wider">
                  Análisis estructurado de casos jurídicos
                </p>
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 max-w-7xl mx-auto px-6 py-8 w-full">
          {!analisis ? (
            <div className="space-y-6">
              <div className="mb-6">
                <h2 className="text-2xl font-serif font-bold bg-gradient-to-r from-[#E4D2A4] via-[#DAA520] to-[#E4D2A4] bg-clip-text text-transparent drop-shadow-lg mb-2">
                  Describe tu caso
                </h2>
                <p className="text-[#C0C0C0]">
                  Completa la información para obtener un análisis jurídico estructurado
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 rounded-2xl p-6 transition-transform duration-300 hover:-translate-y-1" style={ESTILO_PANEL_ACRILICO}>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-[#E4D2A4] mb-2">
                    📋 Hechos del caso
                  </label>
                  <textarea
                    name="hechos"
                    value={caso.hechos}
                    onChange={handleChange}
                    rows={5}
                    placeholder="Describe los hechos relevantes del caso..."
                    className="w-full px-5 py-3 rounded-xl text-white placeholder-[#A8A8A8] outline-none focus:ring-2 focus:ring-[#DAA520]/50 resize-none"
                    style={{
                      background: "rgba(7,24,43,0.35)",
                      border: "1px solid rgba(255,255,255,0.35)",
                      boxShadow: "inset 0 2px 4px rgba(0,0,0,0.5), 0 1px 0 rgba(192,192,192,0.3)",
                    }}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#E4D2A4] mb-2">
                    🎯 Pretensiones
                  </label>
                  <textarea
                    name="pretensiones"
                    value={caso.pretensiones}
                    onChange={handleChange}
                    rows={4}
                    placeholder="¿Qué se busca obtener?"
                    className="w-full px-5 py-3 rounded-xl text-white placeholder-[#A8A8A8] outline-none focus:ring-2 focus:ring-[#DAA520]/50 resize-none"
                    style={{
                      background: "rgba(7,24,43,0.35)",
                      border: "1px solid rgba(255,255,255,0.35)",
                      boxShadow: "inset 0 2px 4px rgba(0,0,0,0.5), 0 1px 0 rgba(192,192,192,0.3)",
                    }}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#E4D2A4] mb-2">
                    📎 Pruebas disponibles
                  </label>
                  <textarea
                    name="pruebas"
                    value={caso.pruebas}
                    onChange={handleChange}
                    rows={4}
                    placeholder="Documentos, testimonios, peritajes..."
                    className="w-full px-5 py-3 rounded-xl text-white placeholder-[#A8A8A8] outline-none focus:ring-2 focus:ring-[#DAA520]/50 resize-none"
                    style={{
                      background: "rgba(7,24,43,0.35)",
                      border: "1px solid rgba(255,255,255,0.35)",
                      boxShadow: "inset 0 2px 4px rgba(0,0,0,0.5), 0 1px 0 rgba(192,192,192,0.3)",
                    }}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-[#E4D2A4] mb-2">
                    ⚖️ Normas que consideras aplicables (opcional)
                  </label>
                  <textarea
                    name="normas_aplicables"
                    value={caso.normas_aplicables}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Art. 86 Constitución, Ley 100 de 1993..."
                    className="w-full px-5 py-3 rounded-xl text-white placeholder-[#A8A8A8] outline-none focus:ring-2 focus:ring-[#DAA520]/50 resize-none"
                    style={{
                      background: "rgba(7,24,43,0.35)",
                      border: "1px solid rgba(255,255,255,0.35)",
                      boxShadow: "inset 0 2px 4px rgba(0,0,0,0.5), 0 1px 0 rgba(192,192,192,0.3)",
                    }}
                  />
                </div>
              </div>

              <button
                onClick={handleAnalizar}
                disabled={loading || !caso.hechos.trim()}
                className="w-full md:w-auto px-8 py-4 rounded-xl font-bold text-white transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                style={ESTILO_DORADO_ACRILICO}
              >
                {loading ? "Analizando..." : "🧠 Generar análisis"}
              </button>
              {error && (
                <div className="rounded-xl border border-yellow-400/40 bg-yellow-500/10 px-4 py-3 text-sm text-yellow-200">
                  {error}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-serif font-bold bg-gradient-to-r from-[#E4D2A4] via-[#DAA520] to-[#E4D2A4] bg-clip-text text-transparent drop-shadow-lg">
                  Análisis generado
                </h2>
                <button
                  onClick={() => setAnalisis(null)}
                  className={BOTON_DORADO_ACRILICO} style={ESTILO_DORADO_ACRILICO}
                >
                  ← Nuevo análisis
                </button>
              </div>

              <div
                className="rounded-2xl p-8 transition-transform duration-300 hover:-translate-y-1" style={ESTILO_PANEL_ACRILICO}
              >
                <div className="prose prose-invert max-w-none">
                  {analisis.split("\n").map((line, i) => {
                    if (line.startsWith("## ")) {
                      return <h2 key={i} className="text-2xl font-serif font-bold text-[#E4D2A4] mb-4">{line.replace("## ", "")}</h2>;
                    }
                    if (line.startsWith("### ")) {
                      return <h3 key={i} className="text-lg font-bold text-white mt-6 mb-2">{line.replace("### ", "")}</h3>;
                    }
                    if (line.startsWith("- **")) {
                      const match = line.match(/- \*\*(.+?)\*\*[:\s]*(.*)/);
                      if (match) {
                        return <p key={i} className="text-white/80 ml-4"><strong className="text-[#E4D2A4]">{match[1]}:</strong> {match[2]}</p>;
                      }
                    }
                    if (line.startsWith("- ")) {
                      return <p key={i} className="text-white/80 ml-4">• {line.replace("- ", "")}</p>;
                    }
                    if (line.startsWith("---")) {
                      return <hr key={i} className="my-4 border-[#C0C0C0]/30" />;
                    }
                    if (line.startsWith("⚠️")) {
                      return <p key={i} className="text-yellow-300/90 italic mt-4">{line}</p>;
                    }
                    if (line.trim() === "") {
                      return <br key={i} />;
                    }
                    return <p key={i} className="text-white/80">{line}</p>;
                  })}
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => router.push("/dashboard/redaccion")}
                  className="px-6 py-3 rounded-xl font-semibold text-white transition-all hover:scale-105 active:scale-95"
                  style={ESTILO_DORADO_ACRILICO}
                >
                  ✍️ Ir a Redacción
                </button>
                <button
                  onClick={() => router.push("/dashboard/investigacion")}
                  className={BOTON_DORADO_ACRILICO} style={ESTILO_DORADO_ACRILICO}
                >
                  🔍 Investigar normas
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}