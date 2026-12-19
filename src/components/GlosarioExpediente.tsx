"use client";

import { useState, useEffect, useCallback } from "react";

interface Termino {
  id: string;
  termino: string;
  definicion: string;
  origen: string;
  fuente: string;
  verificado: number;
}

interface Propuesta {
  termino: string;
  definicion: string;
  fuente: string;
  enGeneral: boolean;
  yaExiste: boolean;
}

interface GlosarioExpedienteProps {
  abierto: boolean;
  onClose: () => void;
  expedienteId: string;
}

function authHeaders(): Record<string, string> {
  const token = localStorage.getItem("iabogar_token");
  return { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
}

export default function GlosarioExpediente({ abierto, onClose, expedienteId }: GlosarioExpedienteProps) {
  const [terminos, setTerminos] = useState<Termino[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(false);
  const [proponiendo, setProponiendo] = useState(false);
  const [propuestas, setPropuestas] = useState<Propuesta[]>([]);
  const [seleccion, setSeleccion] = useState<number[]>([]);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nuevo, setNuevo] = useState({ termino: "", definicion: "", fuente: "" });

  const base = `/api/v1/expedientes/${expedienteId}/glosario`;

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      const res = await fetch(base, { headers: authHeaders() });
      const data = await res.json();
      if (res.ok) setTerminos(data.terminos || []);
      else setError(data.message || "No se pudo cargar el glosario");
    } catch {
      setError("Error de conexión al cargar el glosario");
    } finally {
      setCargando(false);
    }
  }, [base]);

  useEffect(() => {
    if (abierto) {
      setError(null);
      cargar();
    }
  }, [abierto, cargar]);

  if (!abierto) return null;

  const proponer = async () => {
    setProponiendo(true);
    setError(null);
    setPropuestas([]);
    setSeleccion([]);
    try {
      const res = await fetch("/api/v1/ia/glosario", {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ expedienteId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Error al proponer términos");
        return;
      }
      const nuevas: Propuesta[] = (data.propuestas || []).filter((p: Propuesta) => !p.yaExiste);
      setPropuestas(nuevas);
      setSeleccion(nuevas.map((_: Propuesta, i: number) => i));
      if (nuevas.length === 0) setError("La IA no encontró términos nuevos para este expediente.");
    } catch {
      setError("Error de conexión con la IA");
    } finally {
      setProponiendo(false);
    }
  };

  const alternar = (i: number) =>
    setSeleccion((s) => (s.includes(i) ? s.filter((x) => x !== i) : [...s, i]));

  const guardarSeleccion = async () => {
    const elegidas = propuestas.filter((_, i) => seleccion.includes(i));
    if (elegidas.length === 0) return;
    setGuardando(true);
    setError(null);
    try {
      const res = await fetch(base, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          terminos: elegidas.map((p) => ({ termino: p.termino, definicion: p.definicion, fuente: p.fuente, origen: "sistema" })),
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        setError(d.message || "No se pudieron guardar los términos");
        return;
      }
      setPropuestas([]);
      setSeleccion([]);
      await cargar();
    } catch {
      setError("Error de conexión al guardar");
    } finally {
      setGuardando(false);
    }
  };

  const guardarManual = async () => {
    if (!nuevo.termino.trim() || !nuevo.definicion.trim()) {
      setError("Escribe el término y su definición");
      return;
    }
    setGuardando(true);
    setError(null);
    try {
      const res = await fetch(base, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(nuevo),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "No se pudo guardar el término");
        return;
      }
      if (data.insertados === 0) {
        setError("Ya existe un término con ese nombre en este expediente");
        return;
      }
      setNuevo({ termino: "", definicion: "", fuente: "" });
      await cargar();
    } catch {
      setError("Error de conexión al guardar");
    } finally {
      setGuardando(false);
    }
  };

  const confirmar = async (terminoId: string) => {
    try {
      await fetch(`${base}?id=${encodeURIComponent(terminoId)}`, { method: "PATCH", headers: authHeaders() });
      await cargar();
    } catch {
      setError("No se pudo confirmar el término");
    }
  };

  const eliminar = async (terminoId: string) => {
    if (!confirm("¿Eliminar este término del glosario del expediente?")) return;
    try {
      await fetch(`${base}?id=${encodeURIComponent(terminoId)}`, { method: "DELETE", headers: authHeaders() });
      await cargar();
    } catch {
      setError("No se pudo eliminar el término");
    }
  };

  const q = busqueda.trim().toLowerCase();
  const filtrados = q
    ? terminos.filter((t) => t.termino.toLowerCase().includes(q) || t.definicion.toLowerCase().includes(q))
    : terminos;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-[#0f1424] border border-white/10 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h2 className="text-xl font-bold">📖 Glosario del expediente</h2>
            <p className="text-sm text-white/60">Términos de este caso. Los propuestos por el sistema deben revisarse antes de usarlos.</p>
          </div>
          <button onClick={onClose} className="text-white/60 hover:text-white text-2xl leading-none" aria-label="Cerrar">×</button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-sm">{error}</div>
        )}

        <div className="flex flex-col md:flex-row gap-3 mb-4">
          <input
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar en el glosario del expediente..."
            className="flex-1 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm outline-none focus:border-white/30"
          />
          <button
            onClick={proponer}
            disabled={proponiendo}
            className="px-4 py-2 rounded-lg bg-white/10 border border-white/20 text-sm hover:bg-white/15 disabled:opacity-50"
          >
            {proponiendo ? "Proponiendo..." : `🤖 Proponer términos con IA (máx. ${15})`}
          </button>
        </div>

        {propuestas.length > 0 && (
          <div className="mb-6 p-4 rounded-xl bg-white/5 border border-white/10">
            <p className="text-sm font-semibold mb-3">Términos propuestos. Marca los que quieras guardar:</p>
            <div className="space-y-3">
              {propuestas.map((p, i) => (
                <label key={`${p.termino}-${i}`} className="flex gap-3 cursor-pointer">
                  <input type="checkbox" checked={seleccion.includes(i)} onChange={() => alternar(i)} className="mt-1" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold">
                      {p.termino}
                      {p.enGeneral && <span className="ml-2 text-xs px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300">Glosario general</span>}
                    </p>
                    <p className="text-sm text-white/75">{p.definicion}</p>
                    <p className="text-xs text-white/40 mt-1">Fuente: {p.fuente || "POR VERIFICAR"}</p>
                  </div>
                </label>
              ))}
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={() => { setPropuestas([]); setSeleccion([]); }} className="px-3 py-2 text-sm text-white/60 hover:text-white">
                Descartar
              </button>
              <button
                onClick={guardarSeleccion}
                disabled={guardando || seleccion.length === 0}
                className="px-4 py-2 rounded-lg bg-amber-500 text-black text-sm font-semibold disabled:opacity-50"
              >
                {guardando ? "Guardando..." : `Guardar ${seleccion.length} seleccionado(s)`}
              </button>
            </div>
          </div>
        )}

        <div className="space-y-3 mb-6">
          {cargando && <p className="text-sm text-white/50">Cargando glosario...</p>}
          {!cargando && terminos.length === 0 && (
            <p className="text-sm text-white/50">Este expediente aún no tiene términos. Puedes proponerlos con IA o agregarlos abajo.</p>
          )}
          {!cargando && terminos.length > 0 && filtrados.length === 0 && (
            <p className="text-sm text-white/50">Ningún término coincide con la búsqueda.</p>
          )}
          {filtrados.map((t) => (
            <div key={t.id} className="p-4 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">
                    {t.termino}
                    {t.origen === "sistema" && t.verificado === 0 && (
                      <span className="ml-2 text-xs px-2 py-0.5 rounded bg-amber-500/15 text-amber-300">Propuesto por el sistema, revisar</span>
                    )}
                  </p>
                  <p className="text-sm text-white/75 mt-1">{t.definicion}</p>
                  {t.fuente && <p className="text-xs text-white/40 mt-1">Fuente: {t.fuente}</p>}
                </div>
                {t.origen === "sistema" && t.verificado === 0 && (
                  <button onClick={() => confirmar(t.id)} className="text-xs text-emerald-300/80 hover:text-emerald-300 shrink-0">Confirmar</button>
                )}
                <button onClick={() => eliminar(t.id)} className="text-xs text-red-300/80 hover:text-red-300 shrink-0">
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 rounded-xl bg-white/5 border border-white/10">
          <p className="text-sm font-semibold mb-3">Agregar término</p>
          <div className="space-y-2">
            <input
              value={nuevo.termino}
              onChange={(e) => setNuevo({ ...nuevo, termino: e.target.value })}
              placeholder="Término (ej.: Cesantías)"
              className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm outline-none"
            />
            <textarea
              value={nuevo.definicion}
              onChange={(e) => setNuevo({ ...nuevo, definicion: e.target.value })}
              placeholder="Definición"
              rows={3}
              className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm outline-none"
            />
            <input
              value={nuevo.fuente}
              onChange={(e) => setNuevo({ ...nuevo, fuente: e.target.value })}
              placeholder="Fuente (opcional: norma o documento)"
              className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm outline-none"
            />
            <div className="flex justify-end">
              <button
                onClick={guardarManual}
                disabled={guardando}
                className="px-4 py-2 rounded-lg bg-white/10 border border-white/20 text-sm hover:bg-white/15 disabled:opacity-50"
              >
                Agregar al glosario
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}