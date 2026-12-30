"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import PanelMonitoreo from "@/components/PanelMonitoreo";
import { Plus, FolderOpen, Megaphone, FileText, Sparkles, BarChart3, Zap, X, Globe, Landmark, ClipboardList, Gavel } from "lucide-react";

interface Expediente {
  id: string;
  numero: string;
  cliente: string;
  asunto: string;
  juzgado: string;
  radicado?: string;
  ciudad: string;
  estado: string;
  created_at: string;
}

// 🆕 Interfaz actualizada con todas las propiedades del trial y IA
interface Usuario {
  nombre: string;
  iniciales: string;
  plan?: string;
  plan_id?: string;
  usados?: number;
  maximo?: number;
  email?: string;
  especialidad?: string;
  tarjeta_profesional?: string;
  plan_trial?: boolean;
  dias_trial_restantes?: number;
  trial_ends_at?: string | null;
  consultas_ia_usadas?: number;
  consultas_ia_limite?: number;
  consultas_ia_disponibles?: number;
  creditos_disponibles?: number;
}

const ACCESOS_RAPIDOS = [
  { nombre: "Consultas con IAbogados", descripcion: "651 servicios públicos", href: "/dashboard/croma", icono: Globe, color: "#22D3EE" },
  { nombre: "Jurisprudencia", descripcion: "Providencias, fuentes y SUIN", href: "/dashboard/jurisprudencia", icono: Gavel, color: "#F3D46A" },
  { nombre: "Directorio Judicial", descripcion: "Correos de juzgados", href: "/dashboard/calculadoras/directorio-judicial", icono: Landmark, color: "#F3D46A" },
  { nombre: "Reporte", descripcion: "Informes, seguimientos y avisos", href: "/dashboard/reporte", icono: ClipboardList, color: "#F3D46A" },
  { nombre: "Marketing", descripcion: "100 posts + IA", href: "/dashboard/marketing", icono: Megaphone, color: "#DAA520" },
  { nombre: "Plantillas", descripcion: "61 plantillas", href: "/dashboard/plantillas", icono: FileText, color: "#3B82F6" },
  { nombre: "Prompts", descripcion: "1.500+ prompts", href: "/dashboard/prompts", icono: Sparkles, color: "#8B5CF6" },
  { nombre: "Estadísticas", descripcion: "Tu actividad", href: "/dashboard/estadisticas", icono: BarChart3, color: "#10B981" },
];

const AZUL_ACRILICO = "rgba(59, 89, 152, 0.88)";
const AZUL_ACRILICO_OSCURO = "rgba(42, 65, 115, 0.92)";

export default function DashboardClient() {
  const router = useRouter();
  const [sidebarWidth, setSidebarWidth] = useState(290);
  const [expedientes, setExpedientes] = useState<Expediente[]>([]);
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);
  const [mostrarCrear, setMostrarCrear] = useState(false);
  const [formExpediente, setFormExpediente] = useState({
    numero: "",
    cliente: "",
    asunto: "",
    juzgado: "",
    radicado: "",
    cedula_cliente: "",
    consentimiento: false,
    ciudad: "",
  });
  const [creando, setCreando] = useState(false);

  // 🆕 Cargar usuario real y sus expedientes
  useEffect(() => {
    const cargar = async () => {
      const token = localStorage.getItem("iabogar_token");
      if (!token) {
        router.push("/login");
        return;
      }

      try {
        // 1. Obtener usuario real
        const resUser = await fetch("/api/v1/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const dataUser = await resUser.json();

        if (resUser.ok && dataUser.abogado) {
          const a = dataUser.abogado;
          const iniciales = a.nombre
            .split(" ")
            .map((n: string) => n[0])
            .join("")
            .slice(0, 2)
            .toUpperCase();
          
          // 🆕 Objeto usuario COMPLETO con trial y límites de IA
          setUsuario({
            nombre: a.nombre,
            iniciales,
            plan: a.plan_id || "FREE",
            plan_id: a.plan_id || "FREE",
            usados: a.consultas_ia_usadas || 0,
            maximo: a.consultas_ia_limite || 5,
            email: a.email || "",
            especialidad: a.especialidad || "",
            tarjeta_profesional: a.tarjeta_profesional || "",
            // 🆕 Propiedades del trial
            plan_trial: a.plan_trial === 1 || a.plan_trial === true,
            dias_trial_restantes: a.dias_trial_restantes || 0,
            trial_ends_at: a.trial_ends_at || null,
            // 🆕 Límites de IA
            consultas_ia_usadas: a.consultas_ia_usadas || 0,
            consultas_ia_limite: a.consultas_ia_limite || 5,
            consultas_ia_disponibles: a.consultas_ia_disponibles || 0,
            creditos_disponibles: a.creditos_disponibles || 0,
          });
        }

        // 2. Obtener expedientes del usuario
        const resExp = await fetch("/api/v1/expedientes", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const dataExp = await resExp.json();

        if (resExp.ok) {
          setExpedientes(dataExp.expedientes || []);
        }
      } catch (err) {
        console.error("Error cargando datos:", err);
      } finally {
        setCargando(false);
      }
    };
    cargar();
  }, [router]);

  // Lleva al ancla solicitada (por ejemplo /dashboard#expedientes desde el
  // índice) cuando el contenido ya terminó de cargar.
  useEffect(() => {
    if (cargando || !usuario) return;
    const irAlAncla = () => {
      const hash = window.location.hash;
      if (!hash) return;
      const destino = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (!destino) return;
      window.requestAnimationFrame(() =>
        destino.scrollIntoView({ behavior: "smooth", block: "start" })
      );
    };
    irAlAncla();
    window.addEventListener("hashchange", irAlAncla);
    return () => window.removeEventListener("hashchange", irAlAncla);
  }, [cargando, usuario]);

  // 🆕 Crear expediente
  const handleCrear = async () => {
    if (!formExpediente.numero || !formExpediente.cliente || !formExpediente.asunto) {
      alert("Completa los campos obligatorios (*)");
      return;
    }

    setCreando(true);
    try {
      const token = localStorage.getItem("iabogar_token");
      const res = await fetch("/api/v1/expedientes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formExpediente),
      });
      const data = await res.json();

      if (res.ok) {
        setExpedientes((prev) => [data.expediente, ...prev]);
        setMostrarCrear(false);
        setFormExpediente({ numero: "", cliente: "", asunto: "", juzgado: "", ciudad: "", radicado: "", cedula_cliente: "", consentimiento: false });
      } else {
        alert("❌ " + (data.message || "Error al crear"));
      }
    } catch (err) {
      alert("❌ Error de conexión");
    } finally {
      setCreando(false);
    }
  };

  if (cargando) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: AZUL_ACRILICO_OSCURO }}>
        <div className="text-white text-xl">Cargando...</div>
      </div>
    );
  }

  if (!usuario) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: AZUL_ACRILICO_OSCURO }}>
        <div className="text-white text-xl">No autenticado</div>
      </div>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden">
      {/* Sidebar */}
      <Sidebar
        onWidthChange={setSidebarWidth}
        usuario={usuario}
      />

      {/* Contenido */}
      <div
        className="relative z-10 min-h-screen flex flex-col"
        style={{ marginLeft: sidebarWidth, transition: "margin-left 0.45s cubic-bezier(0.4,0,0.2,1)" }}
      >
        <div className="fixed inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: "url('/abogado2.png')" }} />
        <div className="fixed inset-0 bg-gradient-to-br from-[#07182B]/20 via-[#102B4E]/15 to-[#07182B]/25" />

        {/* Navbar horizontal */}
        <header
          className="relative z-10 border-b"
          style={{
            background: `linear-gradient(180deg, ${AZUL_ACRILICO} 0%, ${AZUL_ACRILICO_OSCURO} 100%)`,
            backdropFilter: "blur(20px) saturate(1.4)",
            WebkitBackdropFilter: "blur(20px) saturate(1.4)",
            borderColor: "rgba(147,197,253,0.25)",
            boxShadow: "0 4px 20px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1)",
          }}
        >
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div>
              <h1 className="text-xl font-serif font-bold text-white drop-shadow-md">IAbogados Dashboard</h1>
              <p className="text-xs text-[#E4D2A4]">Expedientes Jurídicos</p>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Botón de acceso a las consultas con IAbogados */}
              <Link
                href="/dashboard/croma"
                className="flex items-center gap-2 px-3 sm:px-4 py-2.5 rounded-xl transition-all hover:-translate-y-1 hover:scale-105 cursor-pointer"
                style={{
                  background: "linear-gradient(180deg, rgba(34,211,238,0.38) 0%, rgba(37,99,235,0.55) 100%)",
                  boxShadow: "0 5px 0 rgba(29,78,216,0.6), 0 10px 20px rgba(37,99,235,0.3)",
                  border: "1px solid rgba(125,211,252,0.55)",
                }}
                title="Consultas con IAbogados"
              >
                <Globe className="w-4 h-4 text-[#E4D2A4]" />
                <span className="text-xs sm:text-sm font-bold text-white whitespace-nowrap">
                  Consultas con IAbogados
                </span>
              </Link>
              {/* 🆕 Chip plan con info del trial */}
              <Link
                href="/planes"
                className="hidden sm:flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all hover:-translate-y-1 hover:scale-105 cursor-pointer"
                style={{
                  background: "linear-gradient(180deg, #E4D2A4 0%, #DAA520 40%, #B8860B 100%)",
                  boxShadow: "0 6px 0 #8B6914, 0 10px 20px rgba(218,165,32,0.45)",
                  border: "1px solid rgba(255,255,255,0.4)",
                }}
                title="Ver planes y actualizar"
              >
                <Zap className="w-4 h-4 text-[#0d1b2a]" />
                <span className="text-xs font-bold text-[#0d1b2a] uppercase tracking-wider">
                  {usuario.plan_trial ? "PRO Trial" : (usuario.plan_id || usuario.plan || "FREE")}
                </span>
                <span className="text-xs text-[#0d1b2a]/70 font-semibold">
                  {usuario.consultas_ia_usadas ?? 0}/{usuario.consultas_ia_limite ?? 5}
                </span>
              </Link>
            </div>
          </div>
        </header>

        <div className="relative z-10 flex-1 max-w-7xl mx-auto px-6 py-8 w-full">
          {/* Accesos rápidos */}
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 mb-8">
            {ACCESOS_RAPIDOS.map((acc) => {
              const Icono = acc.icono;
              return (
                <Link
                  key={acc.nombre}
                  href={acc.href}
                  className="rounded-2xl border border-white/20 p-5 transition-all hover:-translate-y-1.5 hover:scale-[1.03] hover:border-[#DAA520]/50"
                  style={{
                    background: "rgba(59, 89, 152, 0.15)",
                    backdropFilter: "blur(20px)",
                    boxShadow: "0 15px 30px -8px rgba(0,0,0,0.25)",
                  }}
                >
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: `${acc.color}22`, border: `1px solid ${acc.color}55` }}>
                    <Icono className="w-5 h-5" style={{ color: acc.color }} />
                  </div>
                  <h3 className="text-sm font-bold text-white">{acc.nombre}</h3>
                  <p className="text-xs text-white/50 mt-0.5">{acc.descripcion}</p>
                </Link>
              );
            })}
          </div>

          <PanelMonitoreo />

          {/* Header expedientes */}
          <div id="expedientes" className="flex items-center justify-between mb-6 scroll-mt-6">
            <h2 className="text-2xl font-serif font-bold text-white drop-shadow-md flex items-center gap-2">
              <FolderOpen className="w-6 h-6 text-[#E4D2A4]" />
              Mis Expedientes
              <span className="text-sm font-normal text-white/50">({expedientes.length})</span>
            </h2>
            <button
              onClick={() => setMostrarCrear(true)}
              className="px-5 py-2.5 rounded-xl font-semibold text-[#07182B] flex items-center gap-2 transition-all hover:-translate-y-1 hover:scale-105 active:translate-y-0"
              style={{
                background: "linear-gradient(180deg, #E4D2A4 0%, #DAA520 40%, #B8860B 100%)",
                boxShadow: "0 6px 0 #8B6914, 0 10px 20px rgba(218,165,32,0.45)",
              }}
            >
              <Plus className="w-4 h-4" />
              Nuevo expediente
            </button>
          </div>

          {/* Grid expedientes */}
          {expedientes.length === 0 ? (
            <div className="rounded-2xl border border-white/20 p-12 text-center" style={{ background: "rgba(59, 89, 152, 0.15)", backdropFilter: "blur(20px)" }}>
              <div className="text-6xl mb-4">📁</div>
              <h3 className="text-xl font-serif font-bold text-white mb-2">Aún no tienes expedientes</h3>
              <p className="text-white/60 mb-6">Crea tu primer expediente para comenzar</p>
              <button
                onClick={() => setMostrarCrear(true)}
                className="px-6 py-3 rounded-xl font-bold text-[#07182B] transition-all hover:-translate-y-1 hover:scale-105"
                style={{ background: "linear-gradient(180deg,#E4D2A4,#DAA520,#B8860B)", boxShadow: "0 6px 0 #8B6914, 0 10px 20px rgba(218,165,32,0.45)" }}
              >
                ✨ Crear primer expediente
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {expedientes.map((exp) => (
                <Link
                  key={exp.id}
                  href={`/dashboard/expediente/${exp.id}`}
                  className="rounded-2xl border border-white/20 p-5 transition-all hover:-translate-y-1.5 hover:scale-[1.02] hover:border-[#DAA520]/50 group"
                  style={{
                    background: "rgba(59, 89, 152, 0.15)",
                    backdropFilter: "blur(20px)",
                    boxShadow: "0 15px 30px -8px rgba(0,0,0,0.25)",
                  }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <span className="text-xs font-mono text-[#E4D2A4]">{exp.numero}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${exp.estado === "activo" ? "bg-green-500/20 text-green-300 border border-green-500/40" : "bg-gray-500/20 text-gray-300 border border-gray-500/40"}`}>
                      {exp.estado}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white mb-1 group-hover:text-[#E4D2A4] transition-colors">{exp.cliente}</h3>
                  <p className="text-sm text-white/60 mb-3 line-clamp-2">{exp.asunto}</p>
                  <div className="flex items-center gap-3 text-xs text-white/40">
                    {exp.ciudad && <span>📍 {exp.ciudad}</span>}
                    <span>📅 {new Date(exp.created_at).toLocaleDateString("es-CO")}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ===== MODAL CREAR EXPEDIENTE ===== */}
      {mostrarCrear && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }}
          onClick={() => setMostrarCrear(false)}
        >
          <div
            className="rounded-2xl border border-white/30 p-8 max-w-lg w-full"
            style={{
              background: AZUL_ACRILICO_OSCURO,
              boxShadow: "0 25px 50px rgba(0,0,0,0.6)",
              backdropFilter: "blur(20px)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-serif font-bold text-white">📁 Nuevo expediente</h2>
              <button onClick={() => setMostrarCrear(false)} className="text-white/60 hover:text-white text-2xl">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#E4D2A4] mb-1">Número de expediente *</label>
                <input
                  type="text"
                  value={formExpediente.numero}
                  onChange={(e) => setFormExpediente({ ...formExpediente, numero: e.target.value })}
                  placeholder="EXP-2026-001"
                  className="w-full px-4 py-2.5 rounded-xl text-white placeholder-white/40 outline-none focus:ring-2 focus:ring-[#DAA520]/50"
                  style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.25)" }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#E4D2A4] mb-1">Cliente *</label>
                <input
                  type="text"
                  value={formExpediente.cliente}
                  onChange={(e) => setFormExpediente({ ...formExpediente, cliente: e.target.value })}
                  placeholder="Nombre completo del cliente"
                  className="w-full px-4 py-2.5 rounded-xl text-white placeholder-white/40 outline-none focus:ring-2 focus:ring-[#DAA520]/50"
                  style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.25)" }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#E4D2A4] mb-1">Asunto *</label>
                <input
                  type="text"
                  value={formExpediente.asunto}
                  onChange={(e) => setFormExpediente({ ...formExpediente, asunto: e.target.value })}
                  placeholder="Ej: Despido sin justa causa"
                  className="w-full px-4 py-2.5 rounded-xl text-white placeholder-white/40 outline-none focus:ring-2 focus:ring-[#DAA520]/50"
                  style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.25)" }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#E4D2A4] mb-1">Radicado (23 dígitos, opcional)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={23}
                  value={formExpediente.radicado}
                  onChange={(e) => setFormExpediente({ ...formExpediente, radicado: e.target.value.replace(/\D/g, "") })}
                  placeholder="23 dígitos"
                  className="w-full px-4 py-2.5 rounded-xl text-white placeholder-white/40 outline-none focus:ring-2 focus:ring-[#DAA520]/50"
                  style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.25)" }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#E4D2A4] mb-1">Cédula del cliente (opcional)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={12}
                  value={formExpediente.cedula_cliente}
                  onChange={(e) => setFormExpediente({ ...formExpediente, cedula_cliente: e.target.value.replace(/\D/g, "") })}
                  placeholder="Solo números"
                  className="w-full px-4 py-2.5 rounded-xl text-white placeholder-white/40 outline-none focus:ring-2 focus:ring-[#DAA520]/50"
                  style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.25)" }}
                />
              </div>
              <label className="flex items-center gap-2 text-xs text-[#E4D2A4]">
                <input
                  type="checkbox"
                  checked={formExpediente.consentimiento}
                  onChange={(e) => setFormExpediente({ ...formExpediente, consentimiento: e.target.checked })}
                />
                El cliente autorizó consultar sus procesos judiciales
              </label>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#E4D2A4] mb-1">Juzgado</label>
                  <input
                    type="text"
                    value={formExpediente.juzgado}
                    onChange={(e) => setFormExpediente({ ...formExpediente, juzgado: e.target.value })}
                    placeholder="Juzgado..."
                    className="w-full px-4 py-2.5 rounded-xl text-white placeholder-white/40 outline-none focus:ring-2 focus:ring-[#DAA520]/50"
                    style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.25)" }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#E4D2A4] mb-1">Ciudad</label>
                  <input
                    type="text"
                    value={formExpediente.ciudad}
                    onChange={(e) => setFormExpediente({ ...formExpediente, ciudad: e.target.value })}
                    placeholder="Bogotá D.C."
                    className="w-full px-4 py-2.5 rounded-xl text-white placeholder-white/40 outline-none focus:ring-2 focus:ring-[#DAA520]/50"
                    style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.25)" }}
                  />
                </div>
              </div>

              <button
                onClick={handleCrear}
                disabled={creando}
                className="w-full py-3 rounded-xl font-bold text-[#07182B] transition-all hover:scale-[1.02] disabled:opacity-60"
                style={{
                  background: "linear-gradient(180deg, #E4D2A4 0%, #DAA520 40%, #B8860B 100%)",
                  boxShadow: "0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.4)",
                }}
              >
                {creando ? "⏳ Creando..." : "✨ Crear expediente"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}