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

interface ExpedienteResumen {
  id: string;
  numero: string;
  cliente: string;
  asunto: string;
}

type ItemAGuardar =
  | { tipo: "norma"; norma: Norma }
  | { tipo: "sentencia"; sentencia: Sentencia };

const MAX_BYTES_FASE = 200_000;

const BOTON_AGREGAR =
  "px-4 py-2 rounded-xl text-white text-sm font-semibold transition-all hover:scale-105 active:scale-95";

const ESTILO_AGREGAR_AZUL = {
  background: "linear-gradient(180deg, rgba(96,165,250,0.45) 0%, rgba(37,99,235,0.45) 100%)",
  backdropFilter: "blur(12px)",
  border: "1px solid rgba(147,197,253,0.55)",
  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.35), 0 4px 0 #1E3A8A, 0 8px 16px rgba(30,58,138,0.45)",
};

const ESTILO_AGREGAR_NARANJA = {
  background: "linear-gradient(180deg, rgba(251,146,60,0.55) 0%, rgba(234,88,12,0.55) 100%)",
  backdropFilter: "blur(12px)",
  border: "1px solid rgba(253,186,116,0.7)",
  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.35), 0 4px 0 #9A3412, 0 8px 16px rgba(234,88,12,0.4)",
};

function construirBloque(item: ItemAGuardar): string {
  const fecha = new Date().toLocaleDateString("es-CO");
  if (item.tipo === "norma") {
    const n = item.norma;
    return [
      `### ${n.titulo} - ${n.articulo}`,
      `${n.tipo} ${n.numero} (${n.anio})`,
      "",
      n.contenido,
      "",
      `Fuente oficial: ${n.fuente}`,
      `Agregado desde Investigación el ${fecha}`,
    ].join("\n");
  }
  const s = item.sentencia;
  return [
    `### ${s.numero} - ${s.asunto}`,
    `${s.corte} • ${s.fecha} • Magistrado: ${s.magistrado}`,
    "",
    s.extracto,
    "",
    `Decisión: ${s.decision}`,
    s.norma_citada ? `Normas citadas: ${s.norma_citada}` : "",
    `Fuente oficial: ${s.fuente}`,
    `Agregado desde Investigación el ${fecha}`,
  ]
    .filter((linea) => linea !== "")
    .join("\n");
}

async function guardarEnExpediente(expedienteId: string, bloque: string): Promise<void> {
  const token = localStorage.getItem("iabogar_token");
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  // Leer lo que ya tiene la fase de investigación, para no borrarlo
  const resGet = await fetch(`/api/v1/expedientes/${expedienteId}/fases`, { headers });
  if (!resGet.ok) throw new Error("No se pudo leer el expediente.");
  const dataGet = await resGet.json();
  const filaInv = (dataGet.fases || []).find((f: { fase: string }) => f.fase === "investigacion");

  let datosActuales: Record<string, unknown> = {};
  if (filaInv) {
    try {
      datosActuales = typeof filaInv.datos === "string" ? JSON.parse(filaInv.datos) : filaInv.datos;
    } catch {
      datosActuales = { contenido: String(filaInv.datos) };
    }
  }

  const contenidoPrevio = typeof datosActuales.contenido === "string" ? datosActuales.contenido : "";
  const contenido = contenidoPrevio.trim() ? `${contenidoPrevio.trim()}\n\n${bloque}` : bloque;
  const datos = { ...datosActuales, contenido };

  if (new TextEncoder().encode(JSON.stringify(datos)).length > MAX_BYTES_FASE) {
    throw new Error("La fase de investigación de ese expediente ya está llena. Edítala para liberar espacio.");
  }

  const resPost = await fetch(`/api/v1/expedientes/${expedienteId}/fases`, {
    method: "POST",
    headers,
    body: JSON.stringify({ fase: "investigacion", datos }),
  });
  if (!resPost.ok) throw new Error("No se pudo guardar en el expediente.");
}

const ESTILO_PANEL_ACRILICO = {
  background: "rgba(255,255,255,0.08)",
  backdropFilter: "blur(16px)",
  border: "1px solid rgba(255,255,255,0.3)",
  boxShadow: "0 25px 45px -10px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.3)",
};

export default function InvestigacionPage() {
  const [busqueda, setBusqueda] = useState("");
  const [materia, setMateria] = useState("");
  const [resultados, setResultados] = useState<Norma[]>([]);
  const [sentencias, setSentencias] = useState<Sentencia[]>([]);
  const [total, setTotal] = useState(0);
  const [totalSentencias, setTotalSentencias] = useState(0);
  const [loading, setLoading] = useState(false);
  const [buscado, setBuscado] = useState(false);

  // Selector "Agregar al expediente"
  const [item, setItem] = useState<ItemAGuardar | null>(null);
  const [expedientes, setExpedientes] = useState<ExpedienteResumen[]>([]);
  const [cargandoExp, setCargandoExp] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);
  const [guardados, setGuardados] = useState<Set<string>>(new Set());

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

  const abrirSelector = async (nuevoItem: ItemAGuardar) => {
    setItem(nuevoItem);
    setMensaje(null);
    setCargandoExp(true);
    try {
      const token = localStorage.getItem("iabogar_token");
      const res = await fetch("/api/v1/expedientes", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setExpedientes(res.ok ? data.expedientes || [] : []);
    } catch {
      setExpedientes([]);
    } finally {
      setCargandoExp(false);
    }
  };

  const elegirExpediente = async (expedienteId: string) => {
    if (!item) return;
    setGuardando(true);
    setMensaje(null);
    try {
      await guardarEnExpediente(expedienteId, construirBloque(item));
      const clave = item.tipo === "norma" ? `norma-${item.norma.id}` : `sent-${item.sentencia.id}`;
      setGuardados((prev) => new Set(prev).add(clave));
      setItem(null);
      setMensaje({ tipo: "ok", texto: "Guardado en la fase de Investigación del expediente." });
    } catch (err) {
      setMensaje({
        tipo: "error",
        texto: err instanceof Error ? err.message : "Error al guardar en el expediente.",
      });
    } finally {
      setGuardando(false);
    }
  };

  const materias = ["Todas", "Laboral", "Administrativo", "Civil", "Constitucional"];

  return (
    <main className="relative min-h-screen overflow-hidden">
      {/* Fondo */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/abogado1.jpeg')", opacity: 0.96 }}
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
          {/* Aviso de guardado correcto */}
          {mensaje?.tipo === "ok" && !item && (
            <div className="mb-6 rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
              {mensaje.texto}
            </div>
          )}

          {/* Buscador */}
          <div className="mb-8 rounded-2xl p-5 transition-transform duration-300 hover:-translate-y-1" style={ESTILO_PANEL_ACRILICO}>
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
                  className="relative rounded-2xl border border-white/30 backdrop-blur-xl p-6 transition-transform duration-300 hover:-translate-y-1"
                  style={{
                    background: "rgba(255, 255, 255, 0.06)",
                    boxShadow: "0 25px 45px -10px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.3)",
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
                    <button
                      type="button"
                      onClick={() => abrirSelector({ tipo: "norma", norma })}
                      style={guardados.has(`norma-${norma.id}`) ? ESTILO_AGREGAR_NARANJA : ESTILO_AGREGAR_AZUL}
                      className={BOTON_AGREGAR}
                    >
                      {guardados.has(`norma-${norma.id}`) ? "Guardado ✓" : "Agregar al expediente"}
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
                  className="relative rounded-2xl border border-[#DAA520]/30 backdrop-blur-xl p-6 transition-transform duration-300 hover:-translate-y-1"
                  style={{
                    background: "rgba(218, 165, 32, 0.05)",
                    boxShadow: "0 25px 45px -10px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.3)",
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
                    <button
                      type="button"
                      onClick={() => abrirSelector({ tipo: "sentencia", sentencia: sent })}
                      style={guardados.has(`sent-${sent.id}`) ? ESTILO_AGREGAR_NARANJA : ESTILO_AGREGAR_AZUL}
                      className={BOTON_AGREGAR}
                    >
                      {guardados.has(`sent-${sent.id}`) ? "Guardado ✓" : "Agregar al expediente"}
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

      {/* Selector de expediente */}
      {item && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
          onClick={() => !guardando && setItem(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-white/30 bg-[#07182B]/95 p-6 backdrop-blur-md"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-serif font-bold text-white mb-1">Agregar al expediente</h3>
            <p className="text-xs text-[#E4D2A4] mb-4">
              {item.tipo === "norma"
                ? `${item.norma.titulo} - ${item.norma.articulo}`
                : `${item.sentencia.numero} - ${item.sentencia.asunto}`}
            </p>

            {cargandoExp ? (
              <p className="text-white/70 text-sm">Cargando tus expedientes...</p>
            ) : expedientes.length === 0 ? (
              <div className="text-sm text-white/80">
                <p className="mb-3">Aún no tienes expedientes.</p>
                <Link href="/dashboard" className="underline text-[#E4D2A4]">
                  Crear un expediente desde el panel
                </Link>
              </div>
            ) : (
              <ul className="space-y-2 max-h-72 overflow-y-auto">
                {expedientes.map((exp) => (
                  <li key={exp.id}>
                    <button
                      type="button"
                      disabled={guardando}
                      onClick={() => elegirExpediente(exp.id)}
                      className="w-full text-left px-4 py-3 rounded-xl bg-white/5 border border-white/20 hover:bg-[#DAA520]/20 transition-all disabled:opacity-60"
                    >
                      <span className="block text-sm font-semibold text-white">
                        {exp.numero} · {exp.cliente}
                      </span>
                      <span className="block text-xs text-white/60">{exp.asunto}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {mensaje?.tipo === "error" && (
              <p className="mt-4 text-sm text-red-300">{mensaje.texto}</p>
            )}

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                disabled={guardando}
                onClick={() => setItem(null)}
                className="px-4 py-2 rounded-xl text-white/80 hover:text-white disabled:opacity-60"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
