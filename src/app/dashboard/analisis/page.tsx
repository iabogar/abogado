"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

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

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setCaso({ ...caso, [e.target.name]: e.target.value });
  };

  const handleAnalizar = () => {
    if (!caso.hechos.trim()) return;
    setLoading(true);

    setTimeout(() => {
      const resultado = `## Análisis Jurídico Preliminar

### 1. Identificación de hechos relevantes
Se identifican los siguientes hechos jurídicamente relevantes del caso expuesto.

### 2. Pretensiones identificadas
Con base en los hechos descritos, las pretensiones posibles son:
- Protección de derechos fundamentales vulnerados
- Reparación de perjuicios
- Restablecimiento del derecho

### 3. Normas aplicables
Según la materia del caso, las normas potencialmente aplicables incluyen:
- Constitución Política de 1991 (derechos fundamentales)
- Normas del código correspondiente a la materia
- Jurisprudencia de la Corte Constitucional

### 4. Pruebas necesarias
Se recomienda allegar:
- Documentos que acrediten los hechos
- Testimonios de personas con conocimiento directo
- Pruebas periciales si aplica

### 5. Riesgos y oportunidades
- **Fortalezas:** Fundamento constitucional sólido
- **Debilidades:** Requiere prueba documental adicional
- **Oportunidades:** Jurisprudencia favorable reciente
- **Amenazas:** Términos procesales cortos

### 6. Recomendación estratégica
Se recomienda proceder con la acción jurídica correspondiente, allegando toda la documentación soporte y citando la jurisprudencia relevante de la Corte Constitucional.

---
⚠️ **Nota:** Este es un análisis preliminar basado en la información suministrada. Se recomienda validar con búsqueda de normas y jurisprudencia en la Fase 1: Investigación.`;

      setAnalisis(resultado);
      setLoading(false);
    }, 1500);
  };

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/Abogado.jpg')" }}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-[#07182B]/60 via-[#102B4E]/50 to-[#07182B]/70" />

      <div className="relative z-10 min-h-screen flex flex-col">
        <header className="border-b border-[#C0C0C0]/40 backdrop-blur-md bg-gradient-to-r from-[#07182B]/80 via-[#102B4E]/70 to-[#07182B]/80">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => router.push("/dashboard")}
                className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#E8E8E8] via-[#C0C0C0] to-[#A8A8A8] border border-[#D3D3D3] flex items-center justify-center hover:from-[#F0F0F0] hover:to-[#B0B0B0] transition-all shadow-[0_2px_4px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.5)]"
              >
                <span className="text-[#07182B] font-bold">←</span>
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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                      background: "linear-gradient(135deg, #2a2a2a 0%, #1a1a1a 50%, #2a2a2a 100%)",
                      border: "2px solid #C0C0C0",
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
                      background: "linear-gradient(135deg, #2a2a2a 0%, #1a1a1a 50%, #2a2a2a 100%)",
                      border: "2px solid #C0C0C0",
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
                      background: "linear-gradient(135deg, #2a2a2a 0%, #1a1a1a 50%, #2a2a2a 100%)",
                      border: "2px solid #C0C0C0",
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
                      background: "linear-gradient(135deg, #2a2a2a 0%, #1a1a1a 50%, #2a2a2a 100%)",
                      border: "2px solid #C0C0C0",
                      boxShadow: "inset 0 2px 4px rgba(0,0,0,0.5), 0 1px 0 rgba(192,192,192,0.3)",
                    }}
                  />
                </div>
              </div>

              <button
                onClick={handleAnalizar}
                disabled={loading || !caso.hechos.trim()}
                className="w-full md:w-auto px-8 py-4 rounded-xl font-bold text-[#07182B] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                style={{
                  background: "linear-gradient(180deg, #F0E68C 0%, #DAA520 40%, #B8860B 100%)",
                  border: "2px solid #E4D2A4",
                  boxShadow: "0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.4), inset 0 1px 0 rgba(255,255,255,0.5)",
                }}
              >
                {loading ? "Analizando..." : "🧠 Generar análisis"}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-serif font-bold bg-gradient-to-r from-[#E4D2A4] via-[#DAA520] to-[#E4D2A4] bg-clip-text text-transparent drop-shadow-lg">
                  Análisis generado
                </h2>
                <button
                  onClick={() => setAnalisis(null)}
                  className="px-4 py-2 rounded-xl bg-gradient-to-br from-[#E8E8E8] via-[#C0C0C0] to-[#A8A8A8] border border-[#D3D3D3] text-[#07182B] text-sm font-semibold hover:from-[#F0F0F0] hover:to-[#B0B0B0] transition-all shadow-[0_2px_4px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.5)]"
                >
                  ← Nuevo análisis
                </button>
              </div>

              <div
                className="rounded-xl border-2 border-[#C0C0C0] p-8"
                style={{
                  background: "linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 50%, #1a1a1a 100%)",
                  boxShadow: "0 8px 24px rgba(0,0,0,0.5), inset 0 1px 0 rgba(192,192,192,0.3)",
                }}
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
                  className="px-6 py-3 rounded-xl font-semibold text-[#07182B] transition-all"
                  style={{
                    background: "linear-gradient(180deg, #F0E68C 0%, #DAA520 40%, #B8860B 100%)",
                    border: "2px solid #E4D2A4",
                    boxShadow: "0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.4), inset 0 1px 0 rgba(255,255,255,0.5)",
                  }}
                >
                  ✍️ Ir a Redacción
                </button>
                <button
                  onClick={() => router.push("/dashboard/investigacion")}
                  className="px-6 py-3 rounded-xl font-semibold text-[#07182B] transition-all bg-gradient-to-br from-[#E8E8E8] via-[#C0C0C0] to-[#A8A8A8] border-2 border-[#D3D3D3] hover:from-[#F0F0F0] hover:to-[#B0B0B0] shadow-[0_2px_4px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.5)]"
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