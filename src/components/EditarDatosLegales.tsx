"use client";

import { useState } from "react";

interface Props {
  expedienteId: string;
  radicado?: string;
  cedulaCliente?: string;
  consentimientoFecha?: string;
  onGuardado: () => void;
}

const claseInput = "w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white text-sm placeholder-white/40 focus:outline-none focus:border-white/50";

export default function EditarDatosLegales({ expedienteId, radicado, cedulaCliente, consentimientoFecha, onGuardado }: Props) {
  const consentimientoInicial = !!consentimientoFecha;
  const [editando, setEditando] = useState(false);
  const [radicadoEdit, setRadicadoEdit] = useState(radicado || "");
  const [cedulaEdit, setCedulaEdit] = useState(cedulaCliente || "");
  const [consentimientoEdit, setConsentimientoEdit] = useState(consentimientoInicial);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  const abrir = () => {
    setRadicadoEdit(radicado || "");
    setCedulaEdit(cedulaCliente || "");
    setConsentimientoEdit(consentimientoInicial);
    setError("");
    setEditando(true);
  };

  const guardar = async () => {
    setError("");
    const rad = radicadoEdit.trim();
    const ced = cedulaEdit.trim();
    if (rad && !/^\d{23}$/.test(rad)) { setError("El radicado debe tener 23 dígitos."); return; }
    if (ced && !/^\d{6,12}$/.test(ced)) { setError("La cédula debe tener entre 6 y 12 dígitos."); return; }

    const cambios: Record<string, unknown> = { radicado: rad, cedula_cliente: ced };
    // Solo se envía el consentimiento si cambió: el servidor pone la fecha de hoy cada vez que llega true
    if (consentimientoEdit !== consentimientoInicial) cambios.consentimiento = consentimientoEdit;

    setGuardando(true);
    try {
      const token = localStorage.getItem("iabogar_token");
      const res = await fetch(`/api/v1/expedientes/${expedienteId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json; charset=utf-8", Authorization: `Bearer ${token}` },
        body: JSON.stringify(cambios),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.message || "No se pudo guardar."); return; }
      setEditando(false);
      onGuardado();
    } catch {
      setError("Error de conexión con el servidor.");
    } finally {
      setGuardando(false);
    }
  };

  if (!editando) {
    return (
      <div className="flex justify-end mb-6">
        <button onClick={abrir} className="px-4 py-2 rounded-xl text-sm text-white border border-white/20 bg-white/10 hover:bg-white/20">
          Editar radicado, cédula y consentimiento
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-white/20 backdrop-blur-md p-6 mb-6" style={{ background: "rgba(255, 255, 255, 0.05)" }}>
      <h3 className="text-white font-semibold mb-4">Datos del proceso y del cliente</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="text-sm text-white/70">
          Radicado (23 dígitos)
          <input className={claseInput} value={radicadoEdit} maxLength={23} inputMode="numeric" placeholder="Solo números"
            onChange={(e) => setRadicadoEdit(e.target.value.replace(/\D/g, ""))} />
        </label>
        <label className="text-sm text-white/70">
          Cédula del cliente
          <input className={claseInput} value={cedulaEdit} maxLength={12} inputMode="numeric" placeholder="Solo números"
            onChange={(e) => setCedulaEdit(e.target.value.replace(/\D/g, ""))} />
        </label>
      </div>
      <label className="flex items-center gap-2 mt-4 text-sm text-white/80">
        <input type="checkbox" checked={consentimientoEdit} onChange={(e) => setConsentimientoEdit(e.target.checked)} />
        El cliente autorizó consultar sus procesos judiciales
      </label>
      {consentimientoInicial && consentimientoEdit !== consentimientoInicial && !consentimientoEdit && (
        <p className="text-xs text-amber-300 mt-2">Al quitar el consentimiento se borra su fecha.</p>
      )}
      {error && <p className="text-sm text-red-300 mt-3">{error}</p>}
      <div className="flex gap-2 justify-end mt-5">
        <button onClick={() => setEditando(false)} disabled={guardando}
          className="px-4 py-2 rounded-xl text-sm text-white/80 border border-white/20 hover:bg-white/10">
          Cancelar
        </button>
        <button onClick={guardar} disabled={guardando}
          className="px-4 py-2 rounded-xl text-sm text-white bg-white/20 border border-white/30 hover:bg-white/30 disabled:opacity-50">
          {guardando ? "Guardando..." : "Guardar"}
        </button>
      </div>
    </div>
  );
}