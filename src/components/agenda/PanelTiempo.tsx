"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  Clock,
  Download,
  Plus,
  RefreshCw,
  Timer,
  Trash2,
  Wallet,
} from "lucide-react";
import { formatearFecha, hoyColombia } from "@/lib/agenda";

interface Props {
  token: string;
  firmaId: string;
  usuario: { id: string; nombre: string };
  expedientes: any[];
}

interface Totales {
  totalMinutos?: number;
  totalFacturable?: number;
  valorFacturable?: number;
  valorFacturado?: number;
}

const inputBase =
  "w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/30 outline-none transition-colors focus:border-[#DAA520]/60 focus:bg-white/10";
const labelBase = "mb-1 block text-[10px] font-bold uppercase tracking-widest text-[#E4D2A4]/75";

function formatoCOP(valor: number): string {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(Number(valor) || 0);
}

function formatoHoras(minutos: number): string {
  const h = Math.floor(minutos / 60);
  const m = Math.round(minutos % 60);
  return `${h} h ${String(m).padStart(2, "0")} min`;
}

export default function PanelTiempo({ token, firmaId, usuario, expedientes }: Props) {
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [registros, setRegistros] = useState<any[]>([]);
  const [totales, setTotales] = useState<Totales>({});
  const [ocupado, setOcupado] = useState(false);

  const [fecha, setFecha] = useState(hoyColombia());
  const [cliente, setCliente] = useState("");
  const [expedienteId, setExpedienteId] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [minutos, setMinutos] = useState(60);
  const [tarifa, setTarifa] = useState(0);
  const [facturable, setFacturable] = useState(true);

  const cargar = useCallback(async () => {
    if (!token) return;
    setCargando(true);
    setError("");
    try {
      const query = firmaId ? `?firma_id=${encodeURIComponent(firmaId)}` : "";
      const res = await fetch(`/api/v1/agenda/tiempo${query}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "No se pudieron cargar los registros de tiempo.");
        return;
      }
      setRegistros(data.registros || []);
      setTotales(data.totales || {});
    } catch {
      setError("Error de conexión al cargar el tiempo.");
    } finally {
      setCargando(false);
    }
  }, [token, firmaId]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const agregar = async () => {
    setError("");
    setAviso("");
    if (!cliente.trim() && !expedienteId) {
      setError("Indica el cliente o vincula un expediente para asociar las horas facturables.");
      return;
    }
    if (minutos < 1) {
      setError("Los minutos trabajados deben ser mayores a cero.");
      return;
    }
    setOcupado(true);
    try {
      const res = await fetch("/api/v1/agenda/tiempo", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          firma_id: firmaId || usuario.id,
          expediente_id: expedienteId || null,
          cliente: cliente.trim(),
          descripcion: descripcion.trim(),
          fecha,
          minutos,
          tarifa_hora: tarifa,
          facturable,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "No se pudo registrar el tiempo.");
        return;
      }
      setAviso("Registro de tiempo guardado.");
      setDescripcion("");
      setMinutos(60);
      setExpedienteId("");
      setCliente("");
      await cargar();
    } catch {
      setError("Error de conexión al guardar el registro.");
    } finally {
      setOcupado(false);
    }
  };

  const actualizar = async (id: string, cambios: Record<string, any>) => {
    setError("");
    setOcupado(true);
    try {
      const res = await fetch("/api/v1/agenda/tiempo", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id, ...cambios }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "No se pudo actualizar el registro.");
        return;
      }
      await cargar();
    } catch {
      setError("Error de conexión al actualizar el registro.");
    } finally {
      setOcupado(false);
    }
  };

  const eliminar = async (registro: any) => {
    if (!window.confirm("¿Eliminar este registro de tiempo?")) return;
    setError("");
    try {
      const res = await fetch(`/api/v1/agenda/tiempo?id=${encodeURIComponent(registro.id)}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "No se pudo eliminar el registro.");
        return;
      }
      await cargar();
    } catch {
      setError("Error de conexión al eliminar el registro.");
    }
  };

  const exportarCSV = () => {
    const encabezados = [
      "Fecha",
      "Cliente",
      "Expediente",
      "Evento",
      "Descripcion",
      "Minutos",
      "Horas",
      "Tarifa hora",
      "Facturable",
      "Facturado",
      "Valor",
    ];
    const esc = (v: any) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const filas = registros.map((r) => {
      const horas = (Number(r.minutos || 0) / 60).toFixed(2);
      const valor = Math.round((Number(r.minutos || 0) / 60) * Number(r.tarifa_hora || 0));
      return [
        r.fecha,
        r.cliente,
        r.expediente_numero || "",
        r.evento_titulo || "",
        r.descripcion,
        r.minutos,
        horas,
        r.tarifa_hora,
        Number(r.facturable) === 1 ? "Si" : "No",
        Number(r.facturado) === 1 ? "Si" : "No",
        valor,
      ]
        .map(esc)
        .join(",");
    });
    const csv = "\uFEFF" + [encabezados.map(esc).join(","), ...filas].join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `agenda-tiempo-${hoyColombia()}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  };

  const kpis = useMemo(
    () => [
      {
        label: "Tiempo total",
        valor: formatoHoras(Number(totales.totalMinutos) || 0),
        icono: Clock,
        color: "#F5E6C8",
      },
      {
        label: "Horas facturables",
        valor: formatoHoras(Number(totales.totalFacturable) || 0),
        icono: Timer,
        color: "#60A5FA",
      },
      {
        label: "Valor facturable",
        valor: formatoCOP(Number(totales.valorFacturable) || 0),
        icono: Wallet,
        color: "#4ADE80",
      },
      {
        label: "Valor facturado",
        valor: formatoCOP(Number(totales.valorFacturado) || 0),
        icono: Check,
        color: "#DAA520",
      },
    ],
    [totales]
  );

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="rounded-2xl border border-white/10 bg-[#07182B]/80 p-4 backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#E4D2A4]/65">{k.label}</p>
              <k.icono className="h-4 w-4" style={{ color: k.color }} />
            </div>
            <p className="mt-1.5 font-serif text-xl font-bold" style={{ color: k.color }}>
              {k.valor}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#07182B]/80 p-5 backdrop-blur-xl">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-sm font-bold text-[#F5E6C8]">
            <Plus className="h-4 w-4 text-[#DAA520]" /> Registrar tiempo trabajado
          </h3>
          <p className="text-[11px] text-white/45">
            Audiencias, reuniones y bloques de trabajo convertidos en horas facturables por cliente.
          </p>
        </div>

        {error && (
          <div className="mb-3 flex items-start gap-2 rounded-xl border border-red-400/40 bg-red-500/15 px-3 py-2.5 text-sm text-red-100">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {aviso && (
          <div className="mb-3 flex items-start gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3 py-2.5 text-sm text-emerald-50">
            <Check className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{aviso}</span>
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block">
            <span className={labelBase}>Fecha</span>
            <input
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              className={`${inputBase} [color-scheme:dark]`}
            />
          </label>
          <label className="block">
            <span className={labelBase}>Expediente (opcional)</span>
            <select
              value={expedienteId}
              onChange={(e) => {
                const id = e.target.value;
                setExpedienteId(id);
                const exp = expedientes.find((x: any) => x.id === id);
                if (exp) setCliente(exp.cliente || "");
              }}
              className={`${inputBase} bg-[#0d2238]`}
            >
              <option value="">Sin expediente</option>
              {expedientes.map((exp: any) => (
                <option key={exp.id} value={exp.id}>
                  {exp.numero} · {exp.cliente}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className={labelBase}>Cliente *</span>
            <input
              value={cliente}
              onChange={(e) => setCliente(e.target.value)}
              placeholder="Nombre del cliente"
              className={inputBase}
            />
          </label>
          <label className="block">
            <span className={labelBase}>Descripción</span>
            <input
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Audiencia, reunión, revisión..."
              className={inputBase}
            />
          </label>
          <label className="block">
            <span className={labelBase}>Minutos</span>
            <div className="flex gap-2">
              <input
                type="number"
                min={1}
                value={minutos}
                onChange={(e) => setMinutos(Math.max(1, Number(e.target.value) || 1))}
                className={inputBase}
              />
              <div className="flex shrink-0 gap-1">
                {[30, 60, 120].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMinutos(m)}
                    className={`rounded-lg border px-2 py-1 text-[10px] font-bold ${
                      minutos === m
                        ? "border-[#DAA520]/60 bg-[#DAA520]/20 text-[#F5E6C8]"
                        : "border-white/10 bg-white/5 text-white/55 hover:bg-white/10"
                    }`}
                  >
                    {m >= 60 ? `${m / 60}h` : `${m}m`}
                  </button>
                ))}
              </div>
            </div>
          </label>
          <label className="block">
            <span className={labelBase}>Tarifa por hora (COP)</span>
            <input
              type="number"
              min={0}
              step={1000}
              value={tarifa}
              onChange={(e) => setTarifa(Math.max(0, Number(e.target.value) || 0))}
              className={inputBase}
            />
          </label>
          <label className="flex items-end gap-3 pb-1">
            <span className="flex cursor-pointer items-center gap-2 text-xs text-white/80">
              <input
                type="checkbox"
                checked={facturable}
                onChange={(e) => setFacturable(e.target.checked)}
                className="accent-[#DAA520]"
              />
              Facturable al cliente
            </span>
          </label>
          <div className="flex items-end">
            <button
              type="button"
              onClick={agregar}
              disabled={ocupado}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-[#07182B] transition-all hover:scale-[1.02] disabled:opacity-50"
              style={{
                background: "linear-gradient(180deg, #E4D2A4 0%, #DAA520 45%, #B8860B 100%)",
                boxShadow: "0 4px 0 #8B6914",
              }}
            >
              <Plus className="h-4 w-4" /> Registrar
            </button>
          </div>
        </div>
        <p className="mt-2 text-[11px] text-white/45">
          Valor estimado: <strong className="text-white/80">{formatoCOP((minutos / 60) * tarifa)}</strong>{" "}
          ({formatoHoras(minutos)}). También puedes registrar tiempo desde el detalle de una audiencia o evento.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#07182B]/80 backdrop-blur-xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-5 py-3">
          <h3 className="text-sm font-bold text-[#F5E6C8]">Registros de tiempo ({registros.length})</h3>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={exportarCSV}
              disabled={registros.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11px] font-semibold text-white/75 hover:bg-white/10 disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" /> Exportar CSV
            </button>
            <button
              type="button"
              onClick={cargar}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11px] font-semibold text-white/75 hover:bg-white/10"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${cargando ? "animate-spin" : ""}`} /> Actualizar
            </button>
          </div>
        </div>

        {cargando ? (
          <div className="space-y-2 p-5">
            <div className="h-10 animate-pulse rounded-xl bg-white/5" />
            <div className="h-10 animate-pulse rounded-xl bg-white/5" />
          </div>
        ) : registros.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-white/45">
            Aún no hay tiempo registrado. Agrega bloques de trabajo o regístralos desde el detalle de
            una audiencia o reunión.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-xs">
              <thead className="bg-white/[0.03] text-[10px] uppercase tracking-widest text-[#E4D2A4]/65">
                <tr>
                  <th className="px-5 py-2.5 font-bold">Fecha</th>
                  <th className="px-3 py-2.5 font-bold">Cliente / asunto</th>
                  <th className="px-3 py-2.5 font-bold">Tiempo</th>
                  <th className="px-3 py-2.5 font-bold">Tarifa</th>
                  <th className="px-3 py-2.5 font-bold">Valor</th>
                  <th className="px-3 py-2.5 font-bold">Facturable</th>
                  <th className="px-3 py-2.5 font-bold">Facturado</th>
                  <th className="px-5 py-2.5 text-right font-bold">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {registros.map((r) => {
                  const valor = (Number(r.minutos || 0) / 60) * Number(r.tarifa_hora || 0);
                  return (
                    <tr key={r.id} className="hover:bg-white/[0.02]">
                      <td className="whitespace-nowrap px-5 py-3 text-white/80">
                        {formatearFecha(r.fecha)}
                      </td>
                      <td className="px-3 py-3">
                        <p className="font-semibold text-white/90">{r.cliente || "Sin cliente"}</p>
                        <p className="max-w-[240px] truncate text-[11px] text-white/45">
                          {r.descripcion || "—"}
                          {r.evento_titulo ? ` · Evento: ${r.evento_titulo}` : ""}
                          {r.expediente_numero ? ` · Exp. ${r.expediente_numero}` : ""}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-white/80">
                        {formatoHoras(Number(r.minutos) || 0)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-white/70">
                        {formatoCOP(Number(r.tarifa_hora) || 0)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 font-semibold text-[#F5E6C8]">
                        {formatoCOP(valor)}
                      </td>
                      <td className="px-3 py-3">
                        <button
                          type="button"
                          disabled={ocupado}
                          onClick={() => actualizar(r.id, { facturable: Number(r.facturable) !== 1 })}
                          className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${
                            Number(r.facturable) === 1
                              ? "border-sky-400/30 bg-sky-500/10 text-sky-200"
                              : "border-white/15 bg-white/5 text-white/45"
                          }`}
                        >
                          {Number(r.facturable) === 1 ? "Sí" : "No"}
                        </button>
                      </td>
                      <td className="px-3 py-3">
                        <button
                          type="button"
                          disabled={ocupado}
                          onClick={() => actualizar(r.id, { facturado: Number(r.facturado) !== 1 })}
                          className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${
                            Number(r.facturado) === 1
                              ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-200"
                              : "border-white/15 bg-white/5 text-white/45"
                          }`}
                        >
                          {Number(r.facturado) === 1 ? "Sí" : "No"}
                        </button>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => eliminar(r)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-400/25 bg-red-500/10 px-2 py-1 text-[10px] font-bold text-red-200 hover:bg-red-500/20"
                          title="Eliminar registro"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
