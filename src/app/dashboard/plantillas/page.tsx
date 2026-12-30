"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import ToastContainer from "@/components/Toast";
import { useToast } from "@/hooks/useToast";
import type { CambioIA } from "@/lib/cambios-ia";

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

interface CitaFuente {
  texto: string;
  tipo: string;
  referencia: string;
  estado: "verificada" | "no_encontrada" | "no_verificable";
  url_fuente?: string;
  vigencia?: string;
  detalle?: string;
}

interface VerificacionFuentes {
  citas: CitaFuente[];
  total: number;
  verificadas: number;
  no_encontradas: number;
  no_verificables: number;
  marcadores?: number;
  alertas?: { tipo: string; fragmento: string; referencias: string[] }[];
  sinCitas?: boolean;
  puedeVerificar?: boolean;
  motivo?: string | null;
}

interface SugerenciaArticulos {
  norma: string;
  plantillaId: string;
  articulos: { articulo: string; titulo: string; extracto: string; puntaje: number }[];
}

interface ResultadoVerificacionModal {
  id: string;
  nombre: string;
  ok: boolean;
  sinCitas?: boolean;
  mensaje?: string;
  verificacion?: VerificacionFuentes | null;
}

interface ResultadoLote {
  resumen: { total: number; verificadas: number; sin_citas: number; no_verificadas: number };
  resultados: {
    id: string;
    nombre: string;
    estado: "verificada" | "sin_citas" | "no_verificada";
    motivo?: string | null;
    total: number;
    verificadas: number;
    no_encontradas: number;
    no_verificables: number;
    marcadores?: number;
    alertas?: { tipo: string; fragmento: string; referencias: string[] }[];
    citas_sin_verificar: { tipo: string; referencia: string; estado: string; detalle?: string; url_fuente?: string }[];
  }[];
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
  const [verificandoId, setVerificandoId] = useState<string | null>(null);
  const [confirmandoRef, setConfirmandoRef] = useState<string | null>(null);
  const [sugerencias, setSugerencias] = useState<SugerenciaArticulos | null>(null);
  const [seleccion, setSeleccion] = useState<string[]>([]);
  const [aplicando, setAplicando] = useState(false);
  const [cambiosIA, setCambiosIA] = useState<{ plantillaId: string; cambios: CambioIA[]; rechazados: { original: string; razon: string }[] } | null>(null);
  const [marcadosIA, setMarcadosIA] = useState<number[]>([]);
  const [pidiendoIA, setPidiendoIA] = useState(false);
  const [aplicandoIA, setAplicandoIA] = useState(false);
  const [resultadoModal, setResultadoModal] = useState<ResultadoVerificacionModal | null>(null);
  const [resultadoLote, setResultadoLote] = useState<ResultadoLote | null>(null);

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

  const quitarFuentes = async (p: Plantilla) => {
    try {
      const token = localStorage.getItem("iabogar_token");
      const res = await fetch(`/api/v1/plantillas/${p.id}/verificar`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ fuentes_revisadas: 0 }),
      });
      const data = await res.json();
      if (res.ok) {
        addToast("Revisión de fuentes retirada", "success", 3000);
        await cargarPlantillas();
      } else {
        addToast(data.message || "No se pudo actualizar", "error", 4000);
      }
    } catch {
      addToast("Error de conexion", "error", 4000);
    }
  };

  const verificarPlantilla = async (p: Plantilla) => {
    setVerificandoId(p.id);
    try {
      const token = localStorage.getItem("iabogar_token");
      const res = await fetch(`/api/v1/plantillas/${p.id}/verificar`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        addToast(data.sinCitas ? "Plantilla verificada: no cita fuentes legales" : "Plantilla verificada con fuentes reales", "success", 3500);
        setResultadoModal({
          id: p.id,
          nombre: p.nombre,
          ok: true,
          sinCitas: Boolean(data.sinCitas),
          verificacion: data.verificacion,
        });
        await cargarPlantillas();
      } else if (data.verificacion) {
        setResultadoModal({
          id: p.id,
          nombre: p.nombre,
          ok: false,
          mensaje: data.message || "Las fuentes citadas no se pudieron verificar.",
          verificacion: data.verificacion,
        });
      } else {
        addToast(data.message || "No se pudo verificar la plantilla", "error", 4000);
      }
    } catch {
      addToast("Error de conexion", "error", 4000);
    } finally {
      setVerificandoId(null);
    }
  };

  const confirmarVigencia = async (referencia: string) => {
    setConfirmandoRef(referencia);
    try {
      const token = localStorage.getItem("iabogar_token");
      const res = await fetch("/api/v1/normas/confirmar-vigencia", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ referencia }),
      });
      const data = await res.json();
      if (res.ok) {
        addToast(`Vigencia confirmada: ${referencia}. Vuelve a pulsar "Verificar con fuentes reales".`, "success", 5000);
      } else {
        addToast(data.message || "No se pudo confirmar la vigencia", "error", 4000);
      }
    } catch {
      addToast("Error de conexion", "error", 4000);
    } finally {
      setConfirmandoRef(null);
    }
  };

  const descartarPlantilla = async (p: Plantilla) => {
    if (!window.confirm(`¿Descartar "${p.nombre}"? Deja de aparecer en el catálogo. Se puede volver a activar después.`)) return;
    try {
      const token = localStorage.getItem("iabogar_token");
      const res = await fetch(`/api/v1/plantillas/${p.id}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ activo: 0 }),
      });
      const data = await res.json();
      if (res.ok) {
        addToast("Plantilla descartada", "success", 3500);
        await cargarPlantillas();
      } else {
        addToast(data.message || "No se pudo descartar la plantilla", "error", 4000);
      }
    } catch {
      addToast("Error de conexion", "error", 4000);
    }
  };

  const pedirCambiosIA = async (plantillaId: string) => {
    setPidiendoIA(true);
    setCambiosIA(null);
    setMarcadosIA([]);
    try {
      const token = localStorage.getItem("iabogar_token");
      const res = await fetch(`/api/v1/plantillas/${plantillaId}/sugerir-cambios-ia`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        addToast(data.message || "No se pudieron pedir cambios", "error", 5000);
        return;
      }
      if (data.cambios.length === 0) {
        addToast("La IA no propone cambios para esta plantilla.", "success", 4000);
      }
      setCambiosIA({ plantillaId, cambios: data.cambios, rechazados: data.rechazados || [] });
      setMarcadosIA(data.cambios.map((_: unknown, i: number) => i));
    } catch {
      addToast("Error de conexion", "error", 4000);
    } finally {
      setPidiendoIA(false);
    }
  };

  const aplicarCambiosIAAprobados = async () => {
    if (!cambiosIA) return;
    const aprobados = cambiosIA.cambios
      .filter((_, i) => marcadosIA.includes(i))
      .map((c) => ({ original: c.original, propuesto: c.propuesto }));
    if (aprobados.length === 0) return;
    setAplicandoIA(true);
    try {
      const token = localStorage.getItem("iabogar_token");
      const res = await fetch(`/api/v1/plantillas/${cambiosIA.plantillaId}/aplicar-cambios-ia`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ cambios: aprobados }),
      });
      const data = await res.json();
      if (res.ok) {
        addToast(data.message || "Cambios aplicados", "success", 4000);
        setCambiosIA(null);
        setMarcadosIA([]);
        setResultadoModal(null);
        await cargarPlantillas();
      } else {
        addToast(data.message || "No se pudieron aplicar los cambios", "error", 5000);
      }
    } catch {
      addToast("Error de conexion", "error", 4000);
    } finally {
      setAplicandoIA(false);
    }
  };

  const proponerArticulos = async (plantillaId: string, norma: string) => {
    setSugerencias(null);
    setSeleccion([]);
    try {
      const token = localStorage.getItem("iabogar_token");
      const res = await fetch(`/api/v1/plantillas/${plantillaId}/sugerir-articulos`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ norma }),
      });
      const data = await res.json();
      if (!res.ok) {
        addToast(data.message || "No se pudieron proponer artículos", "error", 4000);
        return;
      }
      if (!data.articulos || data.articulos.length === 0) {
        addToast(`No encontré artículos vigentes de ${norma} que traten este tema. Revisa la norma a mano.`, "error", 5000);
        return;
      }
      setSugerencias({ norma, plantillaId, articulos: data.articulos });
    } catch {
      addToast("Error de conexion", "error", 4000);
    }
  };

  const aplicarSugerencias = async () => {
    if (!sugerencias || seleccion.length === 0) return;
    setAplicando(true);
    try {
      const token = localStorage.getItem("iabogar_token");
      const res = await fetch(`/api/v1/plantillas/${sugerencias.plantillaId}/aplicar-articulos`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ norma: sugerencias.norma, articulos: seleccion }),
      });
      const data = await res.json();
      if (res.ok) {
        addToast(data.message || "Artículos aplicados", "success", 4000);
        setSugerencias(null);
        setSeleccion([]);
        setResultadoModal(null);
        await cargarPlantillas();
      } else {
        addToast(data.message || "No se pudieron aplicar los artículos", "error", 5000);
      }
    } catch {
      addToast("Error de conexion", "error", 4000);
    } finally {
      setAplicando(false);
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
              Solo abogados con tarjeta profesional verificada pueden certificar plantillas.
            </div>
          )}
          {puedeCertificar === true && (
            <div className="mb-6 rounded-xl border border-sky-400/25 bg-sky-500/10 px-4 py-3 text-sm text-sky-100">
              La verificación contrasta las citas de cada plantilla contra la base de fuentes oficiales (textos de normas y sentencias con su enlace oficial) y revisa que cifras y citas textuales coincidan con el artículo citado. Solo se certifica si todas las fuentes citadas existen en esa base y no hay advertencias de exactitud; las plantillas sin citas legales se informan como tales.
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
                          {p.verificado === 1 ? (
                            <button type="button" onClick={() => cambiarVerificacion(p)} className="px-3 py-1 rounded-lg text-xs font-semibold text-white bg-white/10 hover:bg-white/20 transition-all">Quitar verificación</button>
                          ) : (
                            <>
                              {p.fuentes_revisadas === 1 && (
                                <button type="button" onClick={() => quitarFuentes(p)} className="px-2 py-1 rounded-lg text-[11px] font-medium text-white/70 bg-white/5 hover:bg-white/10 transition-all">Quitar fuentes</button>
                              )}
                              <button
                                type="button"
                                onClick={() => verificarPlantilla(p)}
                                disabled={verificandoId === p.id}
                                className="px-3 py-1 rounded-lg text-xs font-semibold text-white bg-white/10 hover:bg-white/20 transition-all disabled:opacity-60"
                              >
                                {verificandoId === p.id ? "Verificando fuentes..." : "Verificar con fuentes reales"}
                              </button>
                            </>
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
                    {(esPropia || puedeCertificar === true) && (
                      <div className="flex gap-2 pt-3 border-t border-white/10">
                        <button
                          onClick={() => abrirEditar(p)}
                          className="flex-1 px-3 py-2 rounded-lg text-xs font-semibold text-white bg-white/10 hover:bg-white/20 transition-all"
                        >
                          ✏️ Editar
                        </button>
                        {esPropia ? (
                          <button
                            onClick={() => handleEliminar(p.id)}
                            className="px-3 py-2 rounded-lg text-xs font-semibold text-red-300 bg-red-500/10 hover:bg-red-500/20 transition-all"
                          >
                            🗑️
                          </button>
                        ) : (
                          <button
                            onClick={() => descartarPlantilla(p)}
                            className="px-3 py-2 rounded-lg text-xs font-semibold text-red-300 bg-red-500/10 hover:bg-red-500/20 transition-all"
                          >
                            Descartar
                          </button>
                        )}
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
      {resultadoModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setResultadoModal(null)}>
          <div className="rounded-2xl border border-white/30 w-full max-w-2xl max-h-[90vh] flex flex-col" style={{ background: "rgba(7,24,43,0.98)" }} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/20">
              <div>
                <h2 className="text-xl font-bold text-white">Verificación con fuentes reales</h2>
                <p className="text-xs text-white/50">{resultadoModal.nombre}</p>
              </div>
              <button onClick={() => setResultadoModal(null)} className="text-white/60 hover:text-white text-2xl">&times;</button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              <div className={`rounded-xl border px-4 py-3 text-sm ${resultadoModal.ok ? "border-green-400/40 bg-green-500/15 text-green-100" : "border-red-400/40 bg-red-500/15 text-red-100"}`}>
                {resultadoModal.ok
                  ? resultadoModal.sinCitas
                    ? "No se detectaron citas de fuentes legales en el texto. La plantilla quedó certificada tras la comprobación."
                    : "Todas las fuentes citadas existen en la base de fuentes oficiales. La plantilla quedó certificada."
                  : resultadoModal.mensaje || "No se pudo verificar la plantilla."}
              </div>

              {resultadoModal.verificacion && (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
                    <div className="rounded-lg bg-white/5 border border-white/10 px-2 py-2 text-white/70">Citas: <b className="text-white">{resultadoModal.verificacion.total}</b></div>
                    <div className="rounded-lg bg-green-500/10 border border-green-400/20 px-2 py-2 text-green-200">Verificadas: <b>{resultadoModal.verificacion.verificadas}</b></div>
                    <div className="rounded-lg bg-red-500/10 border border-red-400/20 px-2 py-2 text-red-200">No encontradas: <b>{resultadoModal.verificacion.no_encontradas}</b></div>
                    <div className="rounded-lg bg-amber-500/10 border border-amber-400/20 px-2 py-2 text-amber-200">No verificables: <b>{resultadoModal.verificacion.no_verificables}</b></div>
                  </div>

                  {resultadoModal.verificacion.citas.length > 0 && (
                    <ul className="space-y-2">
                      {resultadoModal.verificacion.citas.map((c, i) => (
                        <li key={`${c.tipo}-${c.referencia}-${i}`} className="rounded-lg border border-white/10 bg-white/5 px-3 py-2">
                          <div className="flex flex-wrap items-center gap-2 text-sm">
                            <span>{c.estado === "verificada" ? "✅" : c.estado === "no_encontrada" ? "❌" : "⚠️"}</span>
                            <span className="font-medium text-white break-words">{c.referencia}</span>
                            <span className="text-[11px] text-white/45 uppercase">{c.tipo}</span>
                            {c.url_fuente && (
                              <a href={c.url_fuente} target="_blank" rel="noreferrer" className="text-[11px] text-sky-300 hover:text-sky-200 underline">
                                Fuente oficial ↗
                              </a>
                            )}
                          </div>
                          <p className="text-xs text-white/55 mt-1">
                            {c.estado === "verificada"
                              ? "Existe en la base de fuentes oficiales."
                              : c.estado === "no_encontrada"
                              ? "No está en la base de fuentes oficiales."
                              : "No se puede verificar automáticamente."}
                            {c.detalle ? ` ${c.detalle}` : ""}
                          </p>
                          {c.tipo === "articulo" && c.estado === "no_verificable" && (c.vigencia === "vigente" || c.vigencia === "modificado") && (
                            <div className="mt-2 flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                disabled={confirmandoRef === c.referencia}
                                onClick={() => confirmarVigencia(c.referencia)}
                                className="px-3 py-1 rounded-lg text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 disabled:opacity-50 transition-all"
                              >
                                {confirmandoRef === c.referencia ? "Confirmando..." : "Confirmar vigencia"}
                              </button>
                              <span className="text-[11px] text-white/45">Confirma que revisaste la vigencia en la fuente oficial.</span>
                            </div>
                          )}
                          {c.tipo === "norma" && c.estado !== "verificada" && resultadoModal.id && (
                            <div className="mt-2 flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => proponerArticulos(resultadoModal.id, c.referencia)}
                                className="px-3 py-1 rounded-lg text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 transition-all"
                              >
                                Proponer artículos
                              </button>
                              <span className="text-[11px] text-white/45">Busca en la base los artículos vigentes que tratan este tema.</span>
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}

                  {sugerencias && (
                    <div className="rounded-xl border border-sky-400/30 bg-sky-500/10 px-4 py-3 space-y-3">
                      <p className="text-xs font-semibold text-sky-200">
                        Artículos propuestos de {sugerencias.norma}. Marca los que sustentan la plantilla; la plantilla queda con esos artículos en lugar de la ley completa.
                      </p>
                      <ul className="space-y-2">
                        {sugerencias.articulos.map((a) => (
                          <li key={a.articulo} className="flex gap-2 items-start">
                            <input
                              type="checkbox"
                              className="mt-1"
                              checked={seleccion.includes(a.articulo)}
                              onChange={(e) =>
                                setSeleccion((prev) =>
                                  e.target.checked ? [...prev, a.articulo] : prev.filter((x) => x !== a.articulo)
                                )
                              }
                            />
                            <div className="text-xs text-white/80">
                              <p className="font-medium text-white">Artículo {a.articulo}{a.titulo && a.titulo !== `Artículo ${a.articulo}` ? ` · ${a.titulo}` : ""}</p>
                              <p className="text-white/55">{a.extracto}…</p>
                            </div>
                          </li>
                        ))}
                      </ul>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={aplicarSugerencias}
                          disabled={aplicando || seleccion.length === 0}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 disabled:opacity-40 transition-all"
                        >
                          {aplicando ? "Aplicando..." : `Aplicar ${seleccion.length} artículo(s) a la plantilla`}
                        </button>
                        <button
                          type="button"
                          onClick={() => { setSugerencias(null); setSeleccion([]); }}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white/70 bg-white/10 hover:bg-white/20 transition-all"
                        >
                          Descartar propuesta
                        </button>
                      </div>
                    </div>
                  )}

                  {resultadoModal.id && (
                    <div className="rounded-xl border border-violet-400/30 bg-violet-500/10 px-4 py-3 space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => pedirCambiosIA(resultadoModal.id)}
                          disabled={pidiendoIA}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-violet-600 hover:bg-violet-500 disabled:opacity-50 transition-all"
                        >
                          {pidiendoIA ? "Pidiendo sugerencias..." : "✨ Sugerir cambios con IA"}
                        </button>
                        <span className="text-[11px] text-white/45">La IA solo propone. Tú apruebas cada cambio antes de guardarlo.</span>
                      </div>

                      {cambiosIA && cambiosIA.cambios.length > 0 && (
                        <>
                          <ul className="space-y-3">
                            {cambiosIA.cambios.map((c, i) => (
                              <li key={i} className="flex gap-2 items-start">
                                <input
                                  type="checkbox"
                                  className="mt-1"
                                  checked={marcadosIA.includes(i)}
                                  onChange={(e) =>
                                    setMarcadosIA((prev) =>
                                      e.target.checked ? [...prev, i] : prev.filter((x) => x !== i)
                                    )
                                  }
                                />
                                <div className="text-xs space-y-1 min-w-0">
                                  <p className="text-red-300 line-through break-words">{c.original}</p>
                                  <p className="text-emerald-300 break-words">{c.propuesto}</p>
                                  {c.motivo && <p className="text-white/55">{c.motivo}</p>}
                                </div>
                              </li>
                            ))}
                          </ul>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={aplicarCambiosIAAprobados}
                              disabled={aplicandoIA || marcadosIA.length === 0}
                              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-violet-600 hover:bg-violet-500 disabled:opacity-40 transition-all"
                            >
                              {aplicandoIA ? "Aplicando..." : `Aplicar ${marcadosIA.length} cambio(s) aprobado(s)`}
                            </button>
                            <button
                              type="button"
                              onClick={() => { setCambiosIA(null); setMarcadosIA([]); }}
                              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white/70 bg-white/10 hover:bg-white/20 transition-all"
                            >
                              Descartar
                            </button>
                          </div>
                        </>
                      )}

                      {cambiosIA && cambiosIA.rechazados.length > 0 && (
                        <p className="text-[11px] text-white/50">
                          No se pudieron usar {cambiosIA.rechazados.length} sugerencia(s) porque su texto no coincide exactamente con la plantilla.
                        </p>
                      )}
                    </div>
                  )}

                  {resultadoModal.verificacion.alertas && resultadoModal.verificacion.alertas.length > 0 && (
                    <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 px-4 py-3">
                      <p className="text-xs font-semibold text-amber-200 mb-2">Advertencias de exactitud (revisar antes de radicar)</p>
                      <ul className="space-y-1 text-xs text-amber-100/90">
                        {resultadoModal.verificacion.alertas.slice(0, 12).map((a, i) => (
                          <li key={i}>
                            {a.tipo === "cita_textual" ? "Comentario entre comillas no coincide con el artículo citado: " : "Cifra o plazo no aparece en el artículo citado: "}
                            <span className="font-medium">{a.fragmento.slice(0, 160)}</span> ({a.referencias.join(", ")})
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}
            </div>
            <div className="px-6 py-4 border-t border-white/20 flex justify-end">
              <button onClick={() => setResultadoModal(null)} className="px-5 py-2 rounded-xl font-semibold text-white bg-white/10 border border-white/30 hover:bg-white/20">Cerrar</button>
            </div>
          </div>
        </div>
      )}

      {resultadoLote && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setResultadoLote(null)}>
          <div className="rounded-2xl border border-white/30 w-full max-w-3xl max-h-[90vh] flex flex-col" style={{ background: "rgba(7,24,43,0.98)" }} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/20">
              <div>
                <h2 className="text-xl font-bold text-white">Verificación de pendientes con fuentes reales</h2>
                <p className="text-xs text-white/50">Solo se certificaron las plantillas con todas sus fuentes citadas en la base oficial.</p>
              </div>
              <button onClick={() => setResultadoLote(null)} className="text-white/60 hover:text-white text-2xl">&times;</button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
                <div className="rounded-lg bg-white/5 border border-white/10 px-2 py-2 text-white/70">Revisadas: <b className="text-white">{resultadoLote.resumen.total}</b></div>
                <div className="rounded-lg bg-green-500/10 border border-green-400/20 px-2 py-2 text-green-200">Verificadas: <b>{resultadoLote.resumen.verificadas}</b></div>
                <div className="rounded-lg bg-sky-500/10 border border-sky-400/20 px-2 py-2 text-sky-200">Sin citas: <b>{resultadoLote.resumen.sin_citas}</b></div>
                <div className="rounded-lg bg-red-500/10 border border-red-400/20 px-2 py-2 text-red-200">No verificadas: <b>{resultadoLote.resumen.no_verificadas}</b></div>
              </div>
              <ul className="space-y-2">
                {resultadoLote.resultados.map((r) => (
                  <li key={r.id} className="rounded-lg border border-white/10 bg-white/5 px-3 py-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-medium text-white">{r.nombre}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[11px] border ${r.estado === "verificada" ? "bg-green-500/20 text-green-200 border-green-400/40" : r.estado === "sin_citas" ? "bg-sky-500/20 text-sky-200 border-sky-400/40" : "bg-red-500/20 text-red-200 border-red-400/40"}`}>
                        {r.estado === "verificada" ? "Verificada" : r.estado === "sin_citas" ? "Sin citas legales" : "No verificada"}
                      </span>
                    </div>
                    <p className="text-xs text-white/55 mt-1">
                      Citas: {r.total} · verificadas: {r.verificadas} · no encontradas: {r.no_encontradas} · no verificables: {r.no_verificables}
                      {r.marcadores ? ` · marcadores: ${r.marcadores}` : ""}
                    </p>
                    {r.motivo && <p className="text-xs text-red-200/90 mt-1">{r.motivo}</p>}
                    {r.estado === "no_verificada" && r.citas_sin_verificar.length > 0 && (
                      <ul className="mt-1 space-y-0.5 text-xs text-white/60">
                        {r.citas_sin_verificar.map((c, i) => (
                          <li key={i}>
                            {c.estado === "no_encontrada" ? "❌" : "⚠️"} {c.referencia}
                            {c.detalle ? ` — ${c.detalle}` : ""}
                            {c.url_fuente && (
                              <a href={c.url_fuente} target="_blank" rel="noreferrer" className="ml-1 text-sky-300 hover:text-sky-200 underline">Fuente oficial ↗</a>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                    {r.estado === "no_verificada" && r.alertas && r.alertas.length > 0 && (
                      <ul className="mt-1 space-y-0.5 text-xs text-amber-200/80">
                        {r.alertas.slice(0, 8).map((a, i) => (
                          <li key={i}>
                            ⚠️ {a.tipo === "cita_textual" ? "Cita textual no coincide: " : "Cifra/plazo no aparece en el artículo citado: "}
                            {a.fragmento.slice(0, 140)} ({a.referencias.join(", ")})
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </div>
            <div className="px-6 py-4 border-t border-white/20 flex justify-end">
              <button onClick={() => setResultadoLote(null)} className="px-5 py-2 rounded-xl font-semibold text-white bg-white/10 border border-white/30 hover:bg-white/20">Cerrar</button>
            </div>
          </div>
        </div>
      )}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </main>
  );
}