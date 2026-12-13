"use client";

import { useState } from "react";
import Link from "next/link";

interface Norma {
  id: string;
  tipo: string;
  numero: string;
  anio: number;
  titulo: string;
  articulo: string;
  contenido: string;
  materia: string;
  fuente: string;
}

interface Sentencia {
  id: string;
  numero: string;
  fecha: string;
  corte: string;
  magistrado: string;
  asunto: string;
  extracto: string;
  norma_citada: string;
  decision: string;
  fuente: string;
}

export default function InvestigacionPage() {
  const [busqueda, setBusqueda] = useState("");
  const [materia, setMateria] = useState("");
  const [resultados, setResultados] = useState<Norma[]>([]);
  const [sentencias, setSentencias] = useState<Sentencia[]>([]);
  const [total, setTotal] = useState(0);
  const [totalSentencias, setTotalSentencias] = useState(0);
  const [loading, setLoading] = useState(false);
  const [buscado, setBuscado] = useState(false);

  const handleBuscar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!busqueda.trim()) return;

    setLoading(true);
    setBuscado(true);

    try {
      const params = new URLSearchParams({ q: busqueda });
      if (materia) params.set("materia", materia);

      const token = localStorage.getItem("iabogar_token");
      const res = await fetch(`/api/v1/normas/search?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();

      if (res.ok) {
        setResultados(data.normas || []);
        setSentencias(data.sentencias || []);
        setTotal(data.total_normas || 0);
        setTotalSentencias(data.total_sentencias || 0);
      } else {
        setResultados([]);
        setSentencias([]);
        setTotal(0);
        setTotalSentencias(0);
      }
    } catch (err) {
      console.error("Error en búsqueda:", err);
      setResultados([]);
      setSentencias([]);
      setTotal(0);
      setTotalSentencias(0);
    } finally {
      setLoading(false);
    }
  };

  const materias = ["Todas", "Laboral", "Administrativo", "Civil", "Constitucional"];

  return (
    <main className="relative min-h-screen overflow-hidden">
      {/* Fondo */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/Abogado.jpg')" }}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-[#07182B]/40 via-transparent to-[#07182B]/45" />

      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Header con navegación */}
        <header className="border-b border-white/20 backdrop-blur-md bg-white/5">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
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
                <h1 className="text-xl font-serif font-bold text-white drop-shadow-md">
                  Fase 1: Investigación
                </h1>
                <p className="text-xs text-[#E4D2A4]">
                  Búsqueda real en normas y jurisprudencia colombiana
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Contenido */}
        <div className="flex-1 max-w-7xl mx-auto px-6 py-8 w-full">
          {/* Buscador */}
          <div className="mb-8">
            <form onSubmit={handleBuscar} className="space-y-4">
              <div className="flex gap-3">
                <input
                  type="text"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Buscar por palabra clave, norma, sentencia o tema..."
                  className="flex-1 px-5 py-3 rounded-2xl text-white placeholder-white/55 outline-none focus:ring-2 focus:ring-[#DAA520]/50"
                  style={{
                    background: "rgba(255, 255, 255, 0.08)",
                    border: "1px solid rgba(255, 255, 255, 0.25)",
                    boxShadow: "inset 0 1px 3px rgba(0, 0, 0, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.2)",
                    backdropFilter: "blur(10px)",
                  }}
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-3 rounded-2xl font-semibold text-[#07182B] transition-all disabled:opacity-60"
                  style={{
                    background: "linear-gradient(180deg, #E4D2A4 0%, #DAA520 40%, #B8860B 100%)",
                    boxShadow: "0 6px 0 #8B6914, 0 10px 20px -5px rgba(184, 134, 11, 0.5)",
                  }}
                >
                  {loading ? "Buscando..." : "Buscar"}
                </button>
              </div>

              {/* Filtro por materia */}
              <select
                value={materia}
                onChange={(e) => setMateria(e.target.value === "Todas" ? "" : e.target.value)}
                className="w-full md:w-1/3 px-5 py-3 rounded-2xl text-white outline-none focus:ring-2 focus:ring-[#DAA520]/50"
                style={{
                  background: "rgba(7, 24, 43, 0.8)",
                  border: "1px solid rgba(255, 255, 255, 0.25)",
                  backdropFilter: "blur(10px)",
                }}
              >
                {materias.map((m) => (
                  <option key={m} value={m === "Todas" ? "" : m} className="text-[#07182B]">
                    {m}
                  </option>
                ))}
              </select>
            </form>
          </div>

          {/* Contador de resultados */}
          {buscado && (
            <div className="mb-6 flex gap-4 text-sm text-[#E4D2A4]">
              <span>📚 {total} {total === 1 ? "norma encontrada" : "normas encontradas"}</span>
              <span>•</span>
              <span>⚖️ {totalSentencias} {totalSentencias === 1 ? "sentencia encontrada" : "sentencias encontradas"}</span>
            </div>
          )}

          {/* Normas */}
          {resultados.length > 0 && (
            <div className="space-y-4 mb-10">
              <h3 className="text-xl font-serif font-bold text-white drop-shadow-md">
                📚 Normas
              </h3>
              {resultados.map((norma) => (
                <div
                  key={norma.id}
                  className="relative rounded-2xl border border-white/30 backdrop-blur-md p-6"
                  style={{
                    background: "rgba(255, 255, 255, 0.06)",
                    boxShadow: "0 15px 30px -8px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.2)",
                  }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-lg font-bold text-white drop-shadow-sm mb-1">
                        {norma.titulo} - {norma.articulo}
                      </h3>
                      <p className="text-sm text-[#E4D2A4]">
                        {norma.tipo} {norma.numero} ({norma.anio})
                      </p>
                    </div>
                    <button className="px-4 py-2 rounded-xl bg-[#DAA520]/20 border border-[#DAA520]/40 text-[#E4D2A4] text-sm font-medium hover:bg-[#DAA520]/30 transition-all">
                      Agregar al expediente
                    </button>
                  </div>
                  <p className="text-white/80 text-sm leading-relaxed mb-3">
                    {norma.contenido}
                  </p>
                  <div className="flex items-center gap-4 text-xs text-white/60">
                    <span>📚 {norma.materia}</span>
                    <a href={norma.fuente} target="_blank" rel="noopener noreferrer" className="underline hover:text-white">📖 Fuente oficial</a>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Sentencias */}
          {sentencias.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-xl font-serif font-bold text-white drop-shadow-md">
                ⚖️ Jurisprudencia
              </h3>
              {sentencias.map((sent) => (
                <div
                  key={sent.id}
                  className="relative rounded-2xl border border-[#DAA520]/30 backdrop-blur-md p-6"
                  style={{
                    background: "rgba(218, 165, 32, 0.05)",
                    boxShadow: "0 15px 30px -8px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.2)",
                  }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-lg font-bold text-[#E4D2A4] drop-shadow-sm mb-1">
                        {sent.numero} - {sent.asunto}
                      </h3>
                      <p className="text-sm text-white/70">
                        {sent.corte} • {sent.fecha}
                      </p>
                      <p className="text-xs text-white/60 mt-1">
                        Magistrado: {sent.magistrado}
                      </p>
                    </div>
                    <button className="px-4 py-2 rounded-xl bg-[#DAA520]/20 border border-[#DAA520]/40 text-[#E4D2A4] text-sm font-medium hover:bg-[#DAA520]/30 transition-all">
                      Agregar al expediente
                    </button>
                  </div>
                  <p className="text-white/80 text-sm leading-relaxed mb-3">
                    {sent.extracto}
                  </p>
                  <div className="flex items-center gap-4 text-xs text-white/60 mb-2">
                    <span>📋 {sent.decision}</span>
                    <a href={sent.fuente} target="_blank" rel="noopener noreferrer" className="underline hover:text-white">📖 Relatoría oficial</a>
                  </div>
                  {sent.norma_citada && (
                    <div className="text-xs text-[#E4D2A4]/70">
                      <span className="font-semibold">Normas citadas:</span>{" "}
                      {sent.norma_citada}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Estado vacío */}
          {resultados.length === 0 && sentencias.length === 0 && !loading && (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-xl font-serif font-bold text-white drop-shadow-md mb-2">
                {buscado ? "Sin resultados" : "Comienza tu investigación"}
              </h3>
              <p className="text-white/60">
                {buscado
                  ? `No se encontraron normas ni sentencias para "${busqueda}". Intenta con otros términos.`
                  : "Busca en normas reales y jurisprudencia de la Corte Constitucional"}
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}