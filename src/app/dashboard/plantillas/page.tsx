"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import ToastContainer from "@/components/Toast";
import { useToast } from "@/hooks/useToast";

interface Plantilla {
  id: string;
  tipo: string;
  nombre: string;
  descripcion: string;
  contenido: string;
  area: string;
  campos_requeridos?: string;
  usuario_id?: string | null;
  verificado?: number;
  fuentes_revisadas?: number;
  verificado_por?: string | null;
  verificado_at?: string | null;
}

const TIPOS = [
  { id: "tutela", nombre: "Acción de Tutela", icono: "🛡️" },
  { id: "demanda", nombre: "Demanda", icono: "📜" },
  { id: "poder", nombre: "Poder", icono: "✋" },
  { id: "derecho_peticion", nombre: "Derecho de Petición", icono: "📋" },
  { id: "recurso", nombre: "Recurso", icono: "🔄" },
];

const AREAS = [
  { id: "constitucional", nombre: "Constitucional" },
  { id: "laboral", nombre: "Laboral" },
  { id: "civil", nombre: "Civil" },
  { id: "penal", nombre: "Penal" },
  { id: "familia", nombre: "Familia" },
  { id: "comercial", nombre: "Comercial" },
  { id: "administrativo", nombre: "Administrativo" },
  { id: "procedimental", nombre: "Procedimental" },
];

export default function PlantillasPage() {
  const router = useRouter();
  const { toasts, addToast, removeToast } = useToast();

  const [plantillas, setPlantillas] = useState<Plantilla[]>([]);
  const [filtroTipo, setFiltroTipo] = useState("");
  const [filtroArea, setFiltroArea] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [loading, setLoading] = useState(true);
  const [verPlantilla, setVerPlantilla] = useState<Plantilla | null>(null);
  const [puedeCertificar, setPuedeCertificar] = useState<boolean | null>(null);

  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState<Plantilla | null>(null);
  const [form, setForm] = useState({
    tipo: "demanda",
    nombre: "",
    descripcion: "",
    contenido: "",
    area: "procedimental",
    campos_requeridos: "",
  });

  useEffect(() => {
    cargarPlantillas();
  }, [filtroTipo, filtroArea]);

  useEffect(() => {
    const token = localStorage.getItem("iabogar_token");
    if (!token) {
      setPuedeCertificar(false);
      return;
    }
    fetch("/api/v1/auth/me", { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setPuedeCertificar(Boolean(data?.abogado?.tarjeta_verificada)))
      .catch(() => setPuedeCertificar(false));
  }, []);

  const cargarPlantillas = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("iabogar_token");
      const params = new URLSearchParams({ usuario: "true" });
      if (filtroTipo) params.set("tipo", filtroTipo);

      const res = await fetch(`/api/v1/plantillas?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setPlantillas(data.plantillas || []);
      }
    } catch (err) {
      console.error("Error cargando plantillas:", err);
    } finally {
      setLoading(false);
    }
  };

  const copiarPlantilla = async (contenido: string) => {
    try {
      await navigator.clipboard.writeText(contenido);
      addToast("Plantilla copiada. Pegala donde la necesites.", "success", 2500);
    } catch {
      addToast("No se pudo copiar. Selecciona el texto y copialo manualmente.", "error", 4000);
    }
  };
  const estadoPlantilla = (p: Plantilla) => {
    if (p.verificado === 1) return { texto: "Verificada", clase: "bg-green-500/20 text-green-300 border-green-400/40" };
    if (p.fuentes_revisadas === 1) return { texto: "Fuentes revisadas", clase: "bg-blue-500/20 text-blue-200 border-blue-400/40" };
    return { texto: "Pendiente", clase: "bg-white/10 text-white/60 border-white/20" };
  };

  const cambiarVerificacion = async (p: Plantilla) => {
    const quitar = p.verificado === 1;
    try {
      const token = localStorage.getItem("iabogar_token");
      const res = await fetch(`/api/v1/plantillas/${p.id}/verificar`, {
        method: quitar ? "DELETE" : "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        addToast(quitar ? "Verificacion quitada" : "Plantilla verificada", "success", 3000);
        await cargarPlantillas();
      } else {
        addToast(data.message || "No se pudo actualizar", "error", 4000);
      }
    } catch {
      addToast("Error de conexion", "error", 4000);
    }
  };

  const cambiarFuentes = async (p: Plantilla, revisadas: boolean) => {
    try {
      const token = localStorage.getItem("iabogar_token");
      const res = await fetch(`/api/v1/plantillas/${p.id}/verificar`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ fuentes_revisadas: revisadas ? 1 : 0 }),
      });
      const data = await res.json();
      if (res.ok) {
        addToast(revisadas ? "Fuentes marcadas como revisadas" : "Revisión de fuentes retirada", "success", 3000);
        await cargarPlantillas();
      } else {
        addToast(data.message || "No se pudo actualizar", "error", 4000);
      }
    } catch {
      addToast("Error de conexion", "error", 4000);
    }
  };

  const abrirCrear = () => {
    setEditando(null);
    setForm({
      tipo: "demanda",
      nombre: "",
      descripcion: "",
      contenido: "",
      area: "procedimental",
      campos_requeridos: "",
    });
    setModalAbierto(true);
  };

  const abrirEditar = (p: Plantilla) => {
    setEditando(p);
    setForm({
      tipo: p.tipo,
      nombre: p.nombre,
      descripcion: p.descripcion || "",
      contenido: p.contenido,
      area: p.area || "procedimental",
      campos_requeridos: p.campos_requeridos || "",
    });
    setModalAbierto(true);
  };

  const handleGuardar = async () => {
    if (!form.nombre || !form.contenido) {
      addToast("⚠️ Nombre y contenido son requeridos", "warning", 3000);
      return;
    }

    try {
      const token = localStorage.getItem("iabogar_token");
      const url = editando
        ? `/api/v1/plantillas/${editando.id}`
        : "/api/v1/plantillas";
      const method = editando ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (res.ok) {
        addToast(editando ? "✅ Plantilla actualizada" : "✅ Plantilla creada", "success", 3000);
        setModalAbierto(false);
        await cargarPlantillas();
      } else {
        addToast(`❌ ${data.message || "Error"}`, "error", 4000);
      }
    } catch (err) {
      addToast("❌ Error de conexión", "error", 4000);
    }
  };

  const handleEliminar = async (id: string) => {
    if (!confirm("¿Eliminar esta plantilla? Esta acción no se puede deshacer.")) return;

    try {
      const token = localStorage.getItem("iabogar_token");
      const res = await fetch(`/api/v1/plantillas/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        addToast("🗑️ Plantilla eliminada", "success", 3000);
        await cargarPlantillas();
      } else {
        const data = await res.json();
        addToast(`❌ ${data.message || "Error"}`, "error", 4000);
      }
    } catch (err) {
      addToast("❌ Error de conexión", "error", 4000);
    }
  };

  const plantillasFiltradas = plantillas.filter((p) => {
    if (filtroArea && p.area !== filtroArea) return false;
    if (busqueda) {
      const q = busqueda.toLowerCase();
      return (
        p.nombre.toLowerCase().includes(q) ||
        p.descripcion?.toLowerCase().includes(q) ||
        p.contenido.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: "url('/Abogado.jpg')" }} />
      <div className="absolute inset-0 bg-gradient-to-br from-[#07182B]/80 via-[#102B4E]/70 to-[#07182B]/90" />

      <div className="relative z-10 min-h-screen flex flex-col">
        <header className="border-b border-white/20 backdrop-blur-md bg-white/5">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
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
                <h1 className="text-2xl font-serif font-bold text-white">📋 Mis Plantillas</h1>
                <p className="text-sm text-[#E4D2A4]">Crea y gestiona tus plantillas de documentos</p>
              </div>
            </div>
            <button
              onClick={abrirCrear}
              className="px-5 py-2.5 rounded-xl font-semibold text-[#07182B] transition-all hover:scale-105"
              style={{
                background: "linear-gradient(180deg, #FFE066 0%, #DAA520 100%)",
                boxShadow: "0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.4)",
              }}
            >
              ➕ Nueva plantilla
            </button>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-6 py-6 w-full flex-1">
          <div className="rounded-2xl border border-white/20 backdrop-blur-md p-4 mb-6" style={{ background: "rgba(255,255,255,0.05)" }}>
            <div className="flex flex-wrap gap-3">
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="🔍 Buscar plantillas..."
                className="flex-1 min-w-[200px] px-4 py-2 rounded-xl text-white placeholder-white/40 outline-none focus:ring-2 focus:ring-[#DAA520]/50"
                style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.2)" }}
              />
              <select
                value={filtroTipo}
                onChange={(e) => setFiltroTipo(e.target.value)}
                className="px-4 py-2 rounded-xl text-white outline-none focus:ring-2 focus:ring-[#DAA520]/50"
                style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.2)" }}
              >
                <option value="">Todos los tipos</option>
                {TIPOS.map((t) => (
                  <option key={t.id} value={t.id} style={{ background: "#07182B" }}>{t.icono} {t.nombre}</option>
                ))}
              </select>
              <select
                value={filtroArea}
                onChange={(e) => setFiltroArea(e.target.value)}
                className="px-4 py-2 rounded-xl text-white outline-none focus:ring-2 focus:ring-[#DAA520]/50"
                style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.2)" }}
              >
                <option value="">Todas las áreas</option>
                {AREAS.map((a) => (
                  <option key={a.id} value={a.id} style={{ background: "#07182B" }}>{a.nombre}</option>
                ))}
              </select>
            </div>
          </div>

          {puedeCertificar === false && (
            <div className="mb-6 rounded-xl border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
              Solo abogados con tarjeta profesional verificada pueden marcar fuentes como revisadas y certificar plantillas.
            </div>
          )}

          {loading ? (
            <div className="text-center py-12 text-white">⏳ Cargando plantillas...</div>
          ) : plantillasFiltradas.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📭</div>
              <h3 className="text-xl font-bold text-white mb-2">No hay plantillas</h3>
              <p className="text-white/60 mb-6">Crea tu primera plantilla para comenzar</p>
              <button
                onClick={abrirCrear}
                className="px-6 py-3 rounded-xl font-semibold text-[#07182B]"
                style={{ background: "linear-gradient(180deg, #FFE066 0%, #DAA520 100%)" }}
              >
                ➕ Crear primera plantilla
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {plantillasFiltradas.map((p) => {
                const tipoInfo = TIPOS.find((t) => t.id === p.tipo);
                const esPropia = p.usuario_id !== null && p.usuario_id !== undefined;
                return (
                  <div
                    key={p.id}
                    className="rounded-2xl border border-white/20 backdrop-blur-md p-5 transition-all hover:scale-[1.02]"
                    style={{ background: "rgba(255,255,255,0.05)" }}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{tipoInfo?.icono || "📄"}</span>
                        <div>
                          <h3 className="text-lg font-bold text-white">{p.nombre}</h3>
                          <p className="text-xs text-white/50">{p.area}</p>
                        </div>
                      </div>
                      {esPropia && (
                        <span className="px-2 py-0.5 rounded-full text-xs bg-[#DAA520]/20 text-[#FFE066] border border-[#DAA520]/40">
                          Tuya
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-white/60 mb-4 line-clamp-2">{p.descripcion || "Sin descripción"}</p>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs border ${estadoPlantilla(p).clase}`}>{estadoPlantilla(p).texto}</span>
                      {puedeCertificar === true && (
                        <div className="flex flex-wrap items-center justify-end gap-2">
                          {p.verificado !== 1 && p.fuentes_revisadas === 1 && (
                            <button type="button" onClick={() => cambiarFuentes(p, false)} className="px-2 py-1 rounded-lg text-[11px] font-medium text-white/70 bg-white/5 hover:bg-white/10 transition-all">Quitar fuentes</button>
                          )}
                          {p.verificado === 1 ? (
                            <button type="button" onClick={() => cambiarVerificacion(p)} className="px-3 py-1 rounded-lg text-xs font-semibold text-white bg-white/10 hover:bg-white/20 transition-all">Quitar verificación</button>
                          ) : p.fuentes_revisadas === 1 ? (
                            <button type="button" onClick={() => cambiarVerificacion(p)} className="px-3 py-1 rounded-lg text-xs font-semibold text-white bg-white/10 hover:bg-white/20 transition-all">Marcar verificada</button>
                          ) : (
                            <button type="button" onClick={() => cambiarFuentes(p, true)} className="px-3 py-1 rounded-lg text-xs font-semibold text-white bg-white/10 hover:bg-white/20 transition-all">Marcar fuentes revisadas</button>
                          )}
                        </div>
                      )}
                    </div>
                    <button type="button" onClick={() => setVerPlantilla(p)} className="mb-4 w-full px-3 py-2 rounded-lg text-xs font-semibold text-white bg-white/10 hover:bg-white/20 transition-all">Ver plantilla</button>
                    <div className="flex flex-wrap gap-1 mb-4">
                      {(p.campos_requeridos || "").split(",").filter(Boolean).map((campo: string, i: number) => (
                        <span key={i} className="px-2 py-0.5 rounded-full text-xs bg-white/5 text-white/40">
                          {campo.trim()}
                        </span>
                      ))}
                    </div>
                    {esPropia && (
                      <div className="flex gap-2 pt-3 border-t border-white/10">
                        <button
                          onClick={() => abrirEditar(p)}
                          className="flex-1 px-3 py-2 rounded-lg text-xs font-semibold text-white bg-white/10 hover:bg-white/20 transition-all"
                        >
                          ✏️ Editar
                        </button>
                        <button
                          onClick={() => handleEliminar(p.id)}
                          className="px-3 py-2 rounded-lg text-xs font-semibold text-red-300 bg-red-500/10 hover:bg-red-500/20 transition-all"
                        >
                          🗑️
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {modalAbierto && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div
            className="rounded-2xl border border-white/30 backdrop-blur-md w-full max-w-3xl max-h-[90vh] flex flex-col"
            style={{ background: "rgba(7,24,43,0.98)", boxShadow: "0 25px 50px -12px rgba(0,0,0,0.5)" }}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/20">
              <h2 className="text-xl font-bold text-white">{editando ? "✏️ Editar plantilla" : "➕ Nueva plantilla"}</h2>
              <button onClick={() => setModalAbierto(false)} className="text-white/60 hover:text-white text-2xl">×</button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#E4D2A4] mb-2">Tipo *</label>
                  <select
                    value={form.tipo}
                    onChange={(e) => setForm({ ...form, tipo: e.target.value })}
                    className="w-full px-4 py-2 rounded-xl text-white outline-none focus:ring-2 focus:ring-[#DAA520]/50"
                    style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.2)" }}
                  >
                    {TIPOS.map((t) => (
                      <option key={t.id} value={t.id} style={{ background: "#07182B" }}>{t.icono} {t.nombre}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#E4D2A4] mb-2">Área</label>
                  <select
                    value={form.area}
                    onChange={(e) => setForm({ ...form, area: e.target.value })}
                    className="w-full px-4 py-2 rounded-xl text-white outline-none focus:ring-2 focus:ring-[#DAA520]/50"
                    style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.2)" }}
                  >
                    {AREAS.map((a) => (
                      <option key={a.id} value={a.id} style={{ background: "#07182B" }}>{a.nombre}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#E4D2A4] mb-2">Nombre *</label>
                <input
                  type="text"
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  placeholder="Ej: Demanda de pertenencia"
                  className="w-full px-4 py-2 rounded-xl text-white placeholder-white/40 outline-none focus:ring-2 focus:ring-[#DAA520]/50"
                  style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.2)" }}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#E4D2A4] mb-2">Descripción</label>
                <input
                  type="text"
                  value={form.descripcion}
                  onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                  placeholder="Breve descripción de la plantilla"
                  className="w-full px-4 py-2 rounded-xl text-white placeholder-white/40 outline-none focus:ring-2 focus:ring-[#DAA520]/50"
                  style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.2)" }}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#E4D2A4] mb-2">Campos requeridos (separados por coma)</label>
                <input
                  type="text"
                  value={form.campos_requeridos}
                  onChange={(e) => setForm({ ...form, campos_requeridos: e.target.value })}
                  placeholder="Ej: demandante,demandado,juzgado"
                  className="w-full px-4 py-2 rounded-xl text-white placeholder-white/40 outline-none focus:ring-2 focus:ring-[#DAA520]/50"
                  style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.2)" }}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#E4D2A4] mb-2">Contenido (Markdown) *</label>
                <textarea
                  value={form.contenido}
                  onChange={(e) => setForm({ ...form, contenido: e.target.value })}
                  placeholder="Contenido de la plantilla en formato Markdown. Usa [CAMPO] para los campos editables."
                  rows={15}
                  className="w-full px-4 py-3 rounded-xl text-white placeholder-white/40 outline-none focus:ring-2 focus:ring-[#DAA520]/50 resize-none font-mono text-sm"
                  style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.2)" }}
                />
                <p className="text-xs text-white/40 mt-1">
                  💡 Tip: Usa <code className="text-[#FFE066]">[NOMBRE_CAMPO]</code> para marcar campos editables
                </p>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-white/20 flex justify-end gap-3">
              <button
                onClick={() => setModalAbierto(false)}
                className="px-5 py-2.5 rounded-xl font-semibold text-white bg-white/10 border border-white/30 hover:bg-white/20"
              >
                Cancelar
              </button>
              <button
                onClick={handleGuardar}
                className="px-5 py-2.5 rounded-xl font-semibold text-[#07182B] transition-all hover:scale-105"
                style={{
                  background: "linear-gradient(180deg, #FFE066 0%, #DAA520 100%)",
                  boxShadow: "0 4px 0 #8B6914",
                }}
              >
                {editando ? "💾 Guardar cambios" : "✨ Crear plantilla"}
              </button>
            </div>
          </div>
        </div>
      )}

      {verPlantilla && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setVerPlantilla(null)}>
          <div className="rounded-2xl border border-white/30 w-full max-w-3xl max-h-[90vh] flex flex-col" style={{ background: "rgba(7,24,43,0.98)" }} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/20">
              <div>
                <h2 className="text-xl font-bold text-white">{verPlantilla.nombre}</h2>
                <p className="text-xs text-white/50">{verPlantilla.area}</p>
              </div>
              <button type="button" onClick={() => copiarPlantilla(verPlantilla.contenido)} className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#07182B] mr-2" style={{ background: "linear-gradient(180deg, #FFE066 0%, #DAA520 100%)" }}>Copiar</button>
              <button onClick={() => setVerPlantilla(null)} className="text-white/60 hover:text-white text-2xl">&times;</button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-4">
              <pre className="whitespace-pre-wrap text-sm text-white/85 font-mono">{verPlantilla.contenido}</pre>
            </div>
          </div>
        </div>
      )}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </main>
  );
}