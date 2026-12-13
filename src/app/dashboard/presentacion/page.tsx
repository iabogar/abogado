"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { exportarAWord, exportarAPDF } from "@/lib/exportar";

interface Expediente {
  id: string;
  numero: string;
  cliente: string;
  asunto: string;
  juzgado: string;
  ciudad: string;
  estado: string;
  created_at: string;
}

const FASES = [
  { clave: "investigacion", nombre: "Investigación" },
  { clave: "analisis", nombre: "Análisis" },
  { clave: "redaccion", nombre: "Redacción" },
  { clave: "revision", nombre: "Revisión" },
  { clave: "presentacion", nombre: "Presentación" },
];

const ESTILO_PANEL_ACRILICO = {
  background: "rgba(255,255,255,0.08)",
  backdropFilter: "blur(16px)",
  border: "1px solid rgba(255,255,255,0.3)",
  boxShadow: "0 25px 45px -10px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.3)",
};

const ESTILO_DORADO_ACRILICO = {
  background: "linear-gradient(180deg, rgba(240,230,140,0.45) 0%, rgba(218,165,32,0.45) 45%, rgba(184,134,11,0.45) 100%)",
  backdropFilter: "blur(12px)",
  border: "1px solid rgba(253,230,138,0.6)",
  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.4), 0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.35)",
};

const BOTON_DORADO_ACRILICO =
  "px-6 py-3 rounded-xl text-white font-semibold transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100";

export default function PresentacionPage() {
  const [expedientes, setExpedientes] = useState<Expediente[]>([]);
  const [cargandoLista, setCargandoLista] = useState(true);
  const [seleccionado, setSeleccionado] = useState<Expediente | null>(null);
  const [fases, setFases] = useState<Record<string, any>>({});
  const [cargandoFases, setCargandoFases] = useState(false);
  const [exportando, setExportando] = useState<"word" | "pdf" | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const cargarLista = async () => {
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
        setCargandoLista(false);
      }
    };
    cargarLista();
  }, []);

  const elegirExpediente = async (id: string) => {
    const exp = expedientes.find((e) => e.id === id) || null;
    setSeleccionado(exp);
    setFases({});
    setError(null);
    if (!exp) return;

    setCargandoFases(true);
    try {
      const token = localStorage.getItem("iabogar_token");
      const res = await fetch(`/api/v1/expedientes/${id}/fases`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error("No se pudieron cargar las fases del expediente.");

      const mapa: Record<string, any> = {};
      for (const fila of data.fases || []) {
        let datos: any;
        try {
          datos = typeof fila.datos === "string" ? JSON.parse(fila.datos) : fila.datos;
        } catch {
          datos = { contenido: String(fila.datos ?? "") };
        }
        mapa[fila.fase] = datos;
      }
      setFases(mapa);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al cargar el expediente.");
    } finally {
      setCargandoFases(false);
    }
  };

  // Cada fase guarda su texto en un campo distinto (ver exportar.ts)
  const CAMPO_TEXTO: Record<string, string> = { redaccion: "cuerpo", presentacion: "resumenEjecutivo" };

  const tieneContenido = (clave: string) => {
    const contenido = fases[clave]?.[CAMPO_TEXTO[clave] ?? "contenido"];
    return typeof contenido === "string" && contenido.trim().length > 0;
  };

  const fasesConContenido = FASES.filter((f) => tieneContenido(f.clave));

  const exportar = async (tipo: "word" | "pdf") => {
    if (!seleccionado || fasesConContenido.length === 0) return;
    setExportando(tipo);
    setError(null);
    try {
      if (tipo === "word") {
        await exportarAWord(seleccionado, fases);
      } else {
        await exportarAPDF(seleccionado, fases);
      }
    } catch {
      setError("No se pudo generar el documento. Intenta de nuevo.");
    } finally {
      setExportando(null);
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/abogado1.jpeg')", opacity: 0.96 }}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-[#07182B]/60 via-[#102B4E]/50 to-[#07182B]/70" />

      <div className="relative z-10 min-h-screen flex flex-col">
        <header className="border-b border-white/20 backdrop-blur-md bg-white/5">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link
                href="/dashboard"
                className="px-4 py-2 rounded-xl font-semibold text-white flex items-center gap-2 transition-all hover:scale-105 active:scale-95"
                style={ESTILO_DORADO_ACRILICO}
              >
                ← Dashboard
              </Link>
              <div>
                <h1 className="text-xl font-serif font-bold text-white drop-shadow-md">
                  Fase 5: Presentación
                </h1>
                <p className="text-xs text-[#E4D2A4]">
                  Descarga del expediente con el contenido que ya tiene
                </p>
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 max-w-7xl mx-auto px-6 py-8 w-full space-y-6">
          {/* Selector de expediente */}
          <div className="rounded-2xl p-6" style={ESTILO_PANEL_ACRILICO}>
            <h2 className="text-xl font-serif font-bold text-white mb-1">Elige un expediente</h2>
            <p className="text-sm text-[#E4D2A4] mb-4">
              Solo se incluyen las fases que tengan contenido escrito.
            </p>

            {cargandoLista ? (
              <p className="text-white/70 text-sm">Cargando tus expedientes...</p>
            ) : expedientes.length === 0 ? (
              <div className="text-sm text-white/80">
                <p className="mb-3">Aún no tienes expedientes.</p>
                <Link href="/dashboard" className="underline text-[#E4D2A4]">
                  Crear un expediente desde el panel
                </Link>
              </div>
            ) : (
              <select
                value={seleccionado?.id ?? ""}
                onChange={(e) => elegirExpediente(e.target.value)}
                className="w-full md:w-2/3 px-5 py-3 rounded-2xl text-white outline-none focus:ring-2 focus:ring-[#DAA520]/50"
                style={{
                  background: "rgba(7, 24, 43, 0.8)",
                  border: "1px solid rgba(255, 255, 255, 0.25)",
                }}
              >
                <option value="" className="text-[#07182B]">
                  Selecciona un expediente
                </option>
                {expedientes.map((exp) => (
                  <option key={exp.id} value={exp.id} className="text-[#07182B]">
                    {exp.numero} · {exp.cliente}
                  </option>
                ))}
              </select>
            )}
          </div>

          {error && (
            <div className="rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {error}
            </div>
          )}

          {seleccionado && (
            <>
              {/* Datos del expediente */}
              <div className="rounded-2xl p-6 transition-transform duration-300 hover:-translate-y-1" style={ESTILO_PANEL_ACRILICO}>
                <h3 className="text-lg font-bold text-[#E4D2A4] mb-4">📋 Datos del expediente</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-white/60">Número:</span>
                    <p className="text-white font-semibold">{seleccionado.numero}</p>
                  </div>
                  <div>
                    <span className="text-white/60">Cliente:</span>
                    <p className="text-white font-semibold">{seleccionado.cliente}</p>
                  </div>
                  <div>
                    <span className="text-white/60">Asunto:</span>
                    <p className="text-white font-semibold">{seleccionado.asunto || "No especificado"}</p>
                  </div>
                  <div>
                    <span className="text-white/60">Juzgado o entidad:</span>
                    <p className="text-white font-semibold">{seleccionado.juzgado || "No especificado"}</p>
                  </div>
                  <div>
                    <span className="text-white/60">Ciudad:</span>
                    <p className="text-white font-semibold">{seleccionado.ciudad || "No especificada"}</p>
                  </div>
                  <div>
                    <span className="text-white/60">Fecha de generación:</span>
                    <p className="text-white font-semibold">{new Date().toLocaleDateString("es-CO")}</p>
                  </div>
                </div>
              </div>

              {/* Estado real de cada fase */}
              <div className="rounded-2xl p-6 transition-transform duration-300 hover:-translate-y-1" style={ESTILO_PANEL_ACRILICO}>
                <h3 className="text-lg font-bold text-[#E4D2A4] mb-4">📎 Contenido del expediente</h3>
                {cargandoFases ? (
                  <p className="text-white/70 text-sm">Cargando fases...</p>
                ) : (
                  <ul className="space-y-2 text-sm">
                    {FASES.map((f) => (
                      <li key={f.clave} className="flex items-center gap-2">
                        {tieneContenido(f.clave) ? (
                          <>
                            <span className="text-green-400">✓</span>
                            <span className="text-white/90">{f.nombre}: con contenido</span>
                          </>
                        ) : (
                          <>
                            <span className="text-white/40">○</span>
                            <span className="text-white/50">{f.nombre}: sin contenido todavía</span>
                          </>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Descargas */}
              <div className="flex flex-col md:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => exportar("word")}
                  disabled={fasesConContenido.length === 0 || cargandoFases || exportando !== null}
                  className={BOTON_DORADO_ACRILICO}
                  style={ESTILO_DORADO_ACRILICO}
                >
                  {exportando === "word" ? "Generando Word..." : "📄 Descargar en Word"}
                </button>
                <button
                  type="button"
                  onClick={() => exportar("pdf")}
                  disabled={fasesConContenido.length === 0 || cargandoFases || exportando !== null}
                  className={BOTON_DORADO_ACRILICO}
                  style={ESTILO_DORADO_ACRILICO}
                >
                  {exportando === "pdf" ? "Generando PDF..." : "🧾 Descargar en PDF"}
                </button>
              </div>

              {fasesConContenido.length === 0 && !cargandoFases && (
                <p className="text-sm text-white/70">
                  Este expediente aún no tiene contenido escrito en ninguna fase. Complétalo primero en el expediente para poder descargarlo.
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}
