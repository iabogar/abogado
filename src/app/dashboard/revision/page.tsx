"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CHECKLIST_REVISION } from "@/lib/checklist-revision";

type ExpedienteResumen = { id: string; numero: string; cliente: string; asunto: string };
type Cita = { referencia: string; estado: "verificada" | "no_encontrada" | "no_verificable"; vigencia?: string };
type ResultadoCitas = { total: number; verificadas: number; no_encontradas: number; citas: Cita[] };
type EstadoIA = "cumple" | "parcial" | "no cumple" | "no aplica";
type SugerenciaIA = { estado: EstadoIA; comentario: string };

const COLOR_ESTADO: Record<EstadoIA, string> = {
  cumple: "bg-green-500/20 text-green-300 border-green-500/40",
  parcial: "bg-yellow-500/20 text-yellow-300 border-yellow-500/40",
  "no cumple": "bg-red-500/20 text-red-300 border-red-500/40",
  "no aplica": "bg-white/10 text-white/60 border-white/20",
};

// Lee las líneas "ITEM n | estado | comentario" que devuelve la IA
function leerSugerencias(texto: string): Record<number, SugerenciaIA> {
  const mapa: Record<number, SugerenciaIA> = {};
  for (const crudo of texto.split(/\r?\n/)) {
    const linea = crudo.replace(/\*\*/g, "").replace(/^[-•*\s]+/, "").trim();
    const m = linea.match(/^ITEM\s+(\d+)\s*\|\s*(cumple|parcial|no cumple|no aplica)\s*\|\s*(.+)$/i);
    if (m) {
      mapa[Number(m[1])] = { estado: m[2].toLowerCase() as EstadoIA, comentario: m[3].trim() };
    }
  }
  return mapa;
}

export default function RevisionPage() {
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const [abiertas, setAbiertas] = useState<Record<number, boolean>>({});

  const [expedientes, setExpedientes] = useState<ExpedienteResumen[]>([]);
  const [expedienteId, setExpedienteId] = useState("");
  const [documento, setDocumento] = useState("");
  const [cargandoDoc, setCargandoDoc] = useState(false);

  const [citas, setCitas] = useState<ResultadoCitas | null>(null);
  const [verificandoCitas, setVerificandoCitas] = useState(false);

  const [revisionIA, setRevisionIA] = useState<string | null>(null);
  const [sugerencias, setSugerencias] = useState<Record<number, SugerenciaIA>>({});
  const [revisandoIA, setRevisandoIA] = useState(false);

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
      }
    };
    cargarLista();
  }, []);

  // Al elegir expediente, trae el documento que ya está guardado en Redacción
  const elegirExpediente = async (id: string) => {
    setExpedienteId(id);
    setDocumento("");
    setCitas(null);
    setRevisionIA(null);
    setSugerencias({});
    setError(null);
    if (!id) return;

    setCargandoDoc(true);
    try {
      const token = localStorage.getItem("iabogar_token");
      const res = await fetch(`/api/v1/expedientes/${id}/fases`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error("No se pudo leer el expediente.");
      const fila = (data.fases || []).find((f: { fase: string }) => f.fase === "redaccion");
      if (fila) {
        const datos = typeof fila.datos === "string" ? JSON.parse(fila.datos) : fila.datos;
        if (typeof datos?.cuerpo === "string") setDocumento(datos.cuerpo);
      }
      if (!fila) setError("Este expediente aún no tiene documento en Redacción.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al cargar el expediente.");
    } finally {
      setCargandoDoc(false);
    }
  };

  const verificarCitasDelDocumento = async () => {
    setVerificandoCitas(true);
    setError(null);
    try {
      const token = localStorage.getItem("iabogar_token");
      const res = await fetch("/api/v1/revision/citas", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ texto: documento }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "No se pudieron verificar las citas.");
      setCitas(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al verificar las citas.");
    } finally {
      setVerificandoCitas(false);
    }
  };

  const revisarConIA = async () => {
    const expediente = expedientes.find((e) => e.id === expedienteId);
    setRevisandoIA(true);
    setError(null);
    try {
      const token = localStorage.getItem("iabogar_token");
      const res = await fetch("/api/v1/ia/revision", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          expedienteId,
          documento,
          tipoDocumento: expediente?.asunto || "Documento jurídico",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "La revisión con IA no está disponible en este momento.");
      setRevisionIA(data.revision);
      setSugerencias(leerSugerencias(data.revision || ""));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error en la revisión con IA.");
    } finally {
      setRevisandoIA(false);
    }
  };

  const toggleCheck = (id: number) => {
    setChecked({ ...checked, [id]: !checked[id] });
  };

  const total = CHECKLIST_REVISION.length;
  const completados = Object.values(checked).filter(Boolean).length;
  const porcentaje = Math.round((completados / total) * 100);

  const itemsAltoPeso = CHECKLIST_REVISION.filter((i) => i.peso === "alto" && !checked[i.id]);

  const colorBarra =
    porcentaje < 50 ? "bg-red-500" : porcentaje < 80 ? "bg-yellow-500" : "bg-green-500";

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
                <h1 className="text-xl font-serif font-bold bg-gradient-to-r from-[#E4D2A4] via-[#DAA520] to-[#E4D2A4] bg-clip-text text-transparent drop-shadow-lg">
                  Fase 4: Revisión
                </h1>
                <p className="text-xs text-[#C0C0C0] tracking-wider">
                  Checklist de validación jurídica
                </p>
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 max-w-7xl mx-auto px-6 py-8 w-full">
          <div className="mb-8">
            <h2 className="text-2xl font-serif font-bold bg-gradient-to-r from-[#E4D2A4] via-[#DAA520] to-[#E4D2A4] bg-clip-text text-transparent drop-shadow-lg mb-2">
              Checklist de revisión
            </h2>
            <p className="text-[#C0C0C0] mb-6">
              Elige el expediente, verifica las citas de tu escrito y marca cada punto cuando lo hayas cumplido.
              Las sugerencias de IA te orientan, pero no marcan nada por ti.
            </p>

            {/* Selector de expediente y verificación de citas */}
            <div
              className="rounded-xl border-2 border-[#C0C0C0] p-4 mb-6"
              style={{
                background: "linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 50%, #1a1a1a 100%)",
                boxShadow: "0 4px 12px rgba(0,0,0,0.4), inset 0 1px 0 rgba(192,192,192,0.3)",
              }}
            >
              <label className="block text-sm text-[#E4D2A4] font-semibold mb-2">
                Documento a revisar (el que guardaste en Redacción)
              </label>
              <select
                value={expedienteId}
                onChange={(e) => elegirExpediente(e.target.value)}
                className="w-full md:w-2/3 px-4 py-3 rounded-xl text-white outline-none"
                style={{
                  background: "rgba(7, 24, 43, 0.8)",
                  border: "1px solid rgba(255, 255, 255, 0.25)",
                }}
              >
                <option value="">— Selecciona un expediente —</option>
                {expedientes.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.numero} · {e.cliente}
                  </option>
                ))}
              </select>

              {cargandoDoc && <p className="text-sm text-white/70 mt-3">Cargando documento...</p>}

              {documento && !cargandoDoc && (
                <div className="mt-4 flex flex-wrap gap-3 items-center">
                  <button
                    onClick={verificarCitasDelDocumento}
                    disabled={verificandoCitas}
                    className="px-5 py-2 rounded-xl font-semibold text-[#07182B] transition-all hover:scale-105 active:scale-95 disabled:opacity-60"
                    style={{
                      background: "linear-gradient(180deg, #E4D2A4 0%, #DAA520 40%, #B8860B 100%)",
                      boxShadow: "0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.4)",
                    }}
                  >
                    {verificandoCitas ? "Verificando citas..." : "🔎 Verificar citas de mi escrito"}
                  </button>
                  <button
                    onClick={revisarConIA}
                    disabled={revisandoIA}
                    className="px-5 py-2 rounded-xl font-semibold text-white border border-white/30 transition-all hover:scale-105 active:scale-95 disabled:opacity-60"
                    style={{ background: "rgba(255,255,255,0.08)", backdropFilter: "blur(12px)" }}
                  >
                    {revisandoIA ? "La IA está revisando..." : "🤖 Revisar todo con IA"}
                  </button>
                </div>
              )}

              {error && (
                <div className="mt-4 rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                  {error}
                </div>
              )}

              {citas && (
                <div className="mt-4 rounded-xl border border-white/20 p-4 text-sm">
                  <p className="text-white font-semibold mb-2">
                    Citas: {citas.total} encontradas · {citas.verificadas} verificadas · {citas.no_encontradas} sin confirmar
                  </p>
                  {citas.total === 0 ? (
                    <p className="text-white/70">No encontré citas identificables en el documento.</p>
                  ) : (
                    <ul className="space-y-1">
                      {citas.citas.map((c, i) => (
                        <li key={i} className="text-white/85">
                          {c.estado === "verificada" && <span className="text-green-300">✓ </span>}
                          {c.estado === "no_encontrada" && <span className="text-red-300">✗ </span>}
                          {c.estado === "no_verificable" && <span className="text-white/50">○ </span>}
                          {c.referencia}
                          <span className="text-white/50">
                            {" — "}
                            {c.estado === "verificada"
                              ? "verificada"
                              : c.estado === "no_encontrada"
                              ? "no encontrada: confírmala en la fuente oficial"
                              : "no verificable automáticamente"}
                            {c.vigencia ? ` (${c.vigencia})` : ""}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            {/* Barra de progreso niquelada */}
            <div
              className="rounded-xl border-2 border-[#C0C0C0] p-4"
              style={{
                background: "linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 50%, #1a1a1a 100%)",
                boxShadow: "0 4px 12px rgba(0,0,0,0.4), inset 0 1px 0 rgba(192,192,192,0.3)",
              }}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-[#E4D2A4]">Progreso de revisión</span>
                <span className="text-sm font-bold text-white">{porcentaje}%</span>
              </div>
              <div className="w-full h-3 rounded-full bg-[#2a2a2a] border border-[#C0C0C0]/30 overflow-hidden">
                <div
                  className={`h-full ${colorBarra} transition-all duration-500`}
                  style={{ width: `${porcentaje}%` }}
                />
              </div>
              <p className="text-xs text-[#C0C0C0] mt-2">
                {completados} de {total} ítems completados
              </p>
            </div>
          </div>

          {/* Items pendientes de alto peso */}
          {itemsAltoPeso.length > 0 && porcentaje < 100 && (
            <div
              className="mb-6 rounded-xl border-2 border-yellow-500/50 p-4"
              style={{
                background: "linear-gradient(135deg, rgba(234,179,8,0.1) 0%, rgba(234,179,8,0.05) 100%)",
              }}
            >
              <h3 className="text-sm font-bold text-yellow-400 mb-2">
                ⚠️ Ítems críticos pendientes ({itemsAltoPeso.length})
              </h3>
              <ul className="text-xs text-yellow-200/80 space-y-1">
                {itemsAltoPeso.slice(0, 3).map((item) => (
                  <li key={item.id}>• {item.texto}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Checklist */}
          <div className="space-y-3">
            {CHECKLIST_REVISION.map((item) => {
              const sug = sugerencias[item.id];
              const abierta = !!abiertas[item.id];
              return (
                <div
                  key={item.id}
                  onClick={() => toggleCheck(item.id)}
                  role="checkbox"
                  aria-checked={!!checked[item.id]}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === " " || e.key === "Enter") {
                      e.preventDefault();
                      toggleCheck(item.id);
                    }
                  }}
                  className={`cursor-pointer w-full text-left rounded-xl border-2 p-4 transition-all ${
                    checked[item.id]
                      ? "border-green-500/50 bg-green-500/10"
                      : "border-[#C0C0C0] hover:border-[#DAA520]"
                  }`}
                  style={{
                    background: checked[item.id]
                      ? "linear-gradient(135deg, rgba(34,197,94,0.1) 0%, rgba(34,197,94,0.05) 100%)"
                      : "linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 50%, #1a1a1a 100%)",
                    boxShadow: checked[item.id]
                      ? "0 4px 12px rgba(34,197,94,0.2), inset 0 1px 0 rgba(34,197,94,0.3)"
                      : "0 4px 12px rgba(0,0,0,0.4), inset 0 1px 0 rgba(192,192,192,0.3)",
                  }}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center flex-shrink-0 mt-0.5 ${
                        checked[item.id]
                          ? "bg-green-500 border-green-400"
                          : "bg-[#2a2a2a] border-[#C0C0C0]"
                      }`}
                    >
                      {checked[item.id] && <span className="text-white text-sm">✓</span>}
                    </div>
                    <div className="flex-1">
                      <p className={`text-sm ${checked[item.id] ? "text-green-300" : "text-white"}`}>
                        {item.texto}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <span className="text-xs text-[#C0C0C0]">{item.categoria}</span>
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full ${
                            item.peso === "alto"
                              ? "bg-red-500/20 text-red-300 border border-red-500/30"
                              : item.peso === "medio"
                              ? "bg-yellow-500/20 text-yellow-300 border border-yellow-500/30"
                              : "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                          }`}
                        >
                          {item.peso}
                        </span>

                        {sug && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setAbiertas({ ...abiertas, [item.id]: !abierta });
                            }}
                            className="text-xs px-2 py-0.5 rounded-full border border-[#DAA520]/60 text-[#E4D2A4] hover:bg-[#DAA520]/10"
                          >
                            {abierta ? "Ocultar sugerencia IA ▲" : "Ver sugerencia IA ▼"}
                          </button>
                        )}
                      </div>

                      {sug && abierta && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className={`mt-3 rounded-lg border px-3 py-2 text-xs ${COLOR_ESTADO[sug.estado]}`}
                        >
                          <span className="font-bold uppercase mr-2">{sug.estado}</span>
                          <span className="text-white/90">{sug.comentario}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Informe completo de la IA */}
          {revisionIA && (
            <div
              className="mt-8 rounded-2xl p-6 border border-white/20"
              style={{
                background: "rgba(255,255,255,0.08)",
                backdropFilter: "blur(16px)",
              }}
            >
              <h3 className="text-lg font-bold text-[#E4D2A4] mb-3">🤖 Informe de revisión con IA</h3>
              <div className="text-sm text-white/90 whitespace-pre-wrap leading-relaxed">{revisionIA}</div>
            </div>
          )}

          {/* Botones de acción */}
          {porcentaje === 100 && (
            <div className="mt-8 flex gap-3">
              <Link
                href="/dashboard/presentacion"
                className="px-6 py-3 rounded-xl font-semibold text-[#07182B] transition-all hover:scale-105 active:scale-95"
                style={{
                  background: "linear-gradient(180deg, #F0E68C 0%, #DAA520 40%, #B8860B 100%)",
                  border: "2px solid #E4D2A4",
                  boxShadow: "0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.4), inset 0 1px 0 rgba(255,255,255,0.5)",
                }}
              >
                📊 Ir a Presentación
              </Link>
              <Link
                href="/dashboard/redaccion"
                className="px-6 py-3 rounded-xl font-semibold text-[#07182B] transition-all hover:scale-105 active:scale-95"
                style={{
                  background: "linear-gradient(180deg, #E4D2A4 0%, #DAA520 40%, #B8860B 100%)",
                  boxShadow: "0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.4)",
                }}
              >
                ✍️ Volver a Redacción
              </Link>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
