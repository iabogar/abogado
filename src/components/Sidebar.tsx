"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, FolderOpen, Search, Brain, PenLine, Scale,
  BarChart3, Megaphone, FileText, Sparkles, ChevronLeft, ChevronRight,
  Crown, LogOut, User, Settings, Calculator, BookOpen,
  ScrollText, X, Globe,
} from "lucide-react";
import ModalGlosario from "./ModalGlosario";
import ModalTerminos from "./ModalTerminos";

interface SidebarProps {
  onWidthChange?: (width: number) => void;
  usuario?: any;
}
interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: any;
  badge?: number;
  color?: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: "dashboard", label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { id: "expedientes", label: "Expedientes", href: "/dashboard", icon: FolderOpen, badge: 3 },
  { id: "investigacion", label: "Investigación", href: "/dashboard/investigacion", icon: Search },
  { id: "croma", label: "Consulta con IAbogados", href: "/dashboard/croma", icon: Globe },
  { id: "analisis", label: "Análisis", href: "/dashboard/analisis", icon: Brain },
  { id: "redaccion", label: "Redacción", href: "/dashboard/redaccion", icon: PenLine },
  { id: "revision", label: "Revisión", href: "/dashboard/revision", icon: Scale },
  { id: "presentacion", label: "Presentación", href: "/dashboard/presentacion", icon: BarChart3 },
  { id: "marketing", label: "Marketing", href: "/dashboard/marketing", icon: Megaphone },
  { id: "plantillas", label: "Plantillas", href: "/dashboard/plantillas", icon: FileText },
  { id: "prompts", label: "Prompts", href: "/dashboard/prompts", icon: Sparkles },
];

const ACCESOS: NavItem[] = [
  { id: "calculadoras", label: "Calculadoras", href: "/dashboard/calculadoras", icon: Calculator, color: "#F59E0B" },
  { id: "glosario", label: "Glosario", href: "#", icon: BookOpen, color: "#10B981" },
  { id: "terminos", label: "Términos procesales", href: "#", icon: ScrollText, color: "#EC4899" },
];

const AZUL_ACRILICO = "rgba(59, 89, 152, 0.88)";
const AZUL_ACRILICO_OSCURO = "rgba(42, 65, 115, 0.92)";

export default function Sidebar({ onWidthChange, usuario }: SidebarProps) {
  const [expandido, setExpandido] = useState(true);
  const [menuAvatar, setMenuAvatar] = useState(false);
  const [mostrarPerfil, setMostrarPerfil] = useState(false);
  const [mostrarGlosario, setMostrarGlosario] = useState(false);
  const [mostrarTerminos, setMostrarTerminos] = useState(false);
  const [indiceActivo, setIndiceActivo] = useState(0);
  const [hoveredIcon, setHoveredIcon] = useState<string | null>(null);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const pathname = usePathname();
  const router = useRouter();
  const menuRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  const ANCHO_COLAPSADO = 72;
  const ANCHO_EXPANDIDO = 260;

  useEffect(() => {
    onWidthChange?.(expandido ? ANCHO_EXPANDIDO : ANCHO_COLAPSADO);
  }, [expandido, onWidthChange]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuAvatar(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("iabogar_token");
    router.push("/login");
  };

  const nombre = usuario?.nombre || "Abogado";
  const iniciales = usuario?.iniciales || "NA";
  const usados = usuario?.usados ?? 0;
  const maximo = usuario?.maximo ?? 100;
  const porcentaje = Math.round((usados / maximo) * 100);

  const esActivo = (href: string) =>
    href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href);

  const handleAccesoClick = (item: NavItem) => {
    if (item.id === "glosario") {
      router.push("/dashboard/glosario");
    } else if (item.id === "terminos") {
      setMostrarTerminos(true);
    } else if (item.id === "calculadoras") {
      router.push(item.href);
    }
  };

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setIndiceActivo((prev) => (prev + 1) % NAV_ITEMS.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setIndiceActivo((prev) => (prev - 1 + NAV_ITEMS.length) % NAV_ITEMS.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const item = NAV_ITEMS[indiceActivo];
      if (item) router.push(item.href);
    }
  }, [indiceActivo, router]);

  const touchStartY = useRef<number | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartY.current === null) return;
    const deltaY = e.changedTouches[0].clientY - touchStartY.current;
    if (Math.abs(deltaY) > 40) {
      if (deltaY < 0) setIndiceActivo((prev) => (prev + 1) % NAV_ITEMS.length);
      else setIndiceActivo((prev) => (prev - 1 + NAV_ITEMS.length) % NAV_ITEMS.length);
    }
    touchStartY.current = null;
  };

  useEffect(() => {
    const el = itemRefs.current[indiceActivo];
    if (el && navRef.current) el.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [indiceActivo]);

  return (
    <aside
      className="fixed left-0 top-0 h-screen z-40 flex flex-col overflow-hidden"
      style={{
        width: expandido ? ANCHO_EXPANDIDO : ANCHO_COLAPSADO,
        background: `linear-gradient(180deg, ${AZUL_ACRILICO} 0%, ${AZUL_ACRILICO_OSCURO} 100%)`,
        backdropFilter: "blur(20px) saturate(1.4)",
        WebkitBackdropFilter: "blur(20px) saturate(1.4)",
        borderRight: "1px solid rgba(147,197,253,0.25)",
        boxShadow: "8px 0 32px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.1)",
        transition: "width 0.45s cubic-bezier(0.4,0,0.2,1)",
      }}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      tabIndex={0}
      role="navigation"
      aria-label="Navegación principal"
    >
      {/* ===== MODO EXPANDIDO ===== */}
      {expandido && (
        <div className="flex flex-col h-full">
          {/* Logo IAbogados */}
          <div className="flex items-center gap-3 p-4">
            <Image
              src="/logo-iabogados.png"
              alt="IAbogados"
              width={48}
              height={48}
              className="flex-shrink-0 drop-shadow-lg"
              style={{ objectFit: "contain" }}
              priority
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-white leading-tight drop-shadow-md">IAbogados</p>
              <p className="text-[10px] text-[#E4D2A4] leading-tight">Plataforma Jurídica</p>
            </div>
            <button
              onClick={() => setExpandido(false)}
              className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 transition-all hover:scale-110 hover:bg-white/10"
              style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)" }}
            >
              <ChevronLeft className="w-4 h-4 text-blue-100" />
            </button>
          </div>

          {/* Search */}
          <div className="px-3 pb-3">
            <div
              className="flex items-center gap-2 rounded-xl px-3 py-2"
              style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)", boxShadow: "inset 0 1px 3px rgba(0,0,0,0.2)" }}
            >
              <Search className="w-4 h-4 text-blue-200/80" />
              <input placeholder="Buscar..." className="bg-transparent outline-none text-xs text-white placeholder-white/40 w-full" />
              <kbd className="text-[9px] px-1.5 py-0.5 rounded-md text-blue-200/70" style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)" }}>⌘K</kbd>
            </div>
          </div>

          {/* Nav */}
          <nav
            ref={navRef}
            className="flex-1 overflow-y-auto px-3 space-y-1.5 pb-2"
            style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(255,255,255,0.4) transparent" }}
          >
            {NAV_ITEMS.map((item, idx) => {
              const Icono = item.icon;
              const activo = esActivo(item.href);
              const enfocado = idx === indiceActivo;
              const hovered = hoveredItem === item.id;
              return (
                <div key={item.id} className="flex items-center gap-2">
                  <Link
                    ref={(el) => { itemRefs.current[idx] = el; }}
                    href={item.href}
                    onClick={() => setIndiceActivo(idx)}
                    onMouseEnter={() => setHoveredItem(item.id)}
                    onMouseLeave={() => setHoveredItem(null)}
                    className={`group relative flex-1 flex items-center gap-3 rounded-xl transition-all duration-300 ${activo ? "pr-0" : "px-3 py-2.5"} ${enfocado && !activo ? "ring-2 ring-white/40" : ""}`}
                    style={{
                      background: activo
                        ? "linear-gradient(135deg, rgba(248,250,252,0.95) 0%, rgba(226,232,240,0.92) 100%)"
                        : hovered
                        ? "linear-gradient(135deg, #0d1b2a 0%, #1d4ed8 100%)"
                        : enfocado
                        ? "rgba(255,255,255,0.12)"
                        : "rgba(255,255,255,0.06)",
                      border: activo
                        ? "1px solid rgba(255,255,255,0.7)"
                        : hovered
                        ? "1px solid rgba(255,255,255,0.3)"
                        : "1px solid rgba(255,255,255,0.15)",
                      boxShadow: activo
                        ? "0 6px 18px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.9)"
                        : hovered
                        ? "0 6px 18px rgba(13,27,42,0.5), inset 0 1px 0 rgba(255,255,255,0.15)"
                        : "none",
                      transform: hovered && !activo ? "scale(1.04)" : "scale(1)",
                      ...(activo ? { marginRight: "-8px", paddingRight: "8px", borderRadius: "12px 0 0 12px" } : {}),
                    }}
                  >
                    <Icono className="w-5 h-5 flex-shrink-0" style={{ color: activo ? "#0d1b2a" : hovered ? "#ffffff" : "#dbeafe" }} />
                    <span className={`${item.id === "croma" ? "text-xs" : "text-sm"} font-semibold whitespace-nowrap`} style={{ color: activo ? "#0d1b2a" : hovered ? "#ffffff" : "#dbeafe" }}>{item.label}</span>
                    {item.badge && (
                      <span className="absolute right-3 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center" style={{ background: "linear-gradient(135deg,#E4D2A4,#DAA520)", color: "#0d1b2a", boxShadow: "0 2px 6px rgba(218,165,32,0.5)" }}>
                        {item.badge}
                      </span>
                    )}
                  </Link>
                  <Link
                    href={item.href}
                    onClick={() => setIndiceActivo(idx)}
                    onMouseEnter={() => setHoveredItem(item.id)}
                    onMouseLeave={() => setHoveredItem(null)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-all duration-300"
                    style={{
                      background: activo || hovered ? "linear-gradient(135deg,#0d1b2a,#1d4ed8)" : "rgba(255,255,255,0.1)",
                      boxShadow: activo || hovered ? "0 4px 10px rgba(13,27,42,0.4)" : "none",
                      transform: hovered ? "scale(1.15)" : "scale(1)",
                    }}
                  >
                    <Icono className="w-4 h-4" style={{ color: activo || hovered ? "#ffffff" : "#dbeafe" }} />
                  </Link>
                </div>
              );
            })}

            {/* ===== ACCESOS ===== */}
            <div className="pt-4 px-1">
              <p className="text-[10px] font-bold uppercase tracking-widest text-blue-200/70 mb-2">Accesos</p>
            </div>
            {ACCESOS.map((item) => {
              const Icono = item.icon;
              const hovered = hoveredItem === item.id;
              return (
                <div key={item.id} className="flex items-center gap-2">
                  <button
                    onClick={() => handleAccesoClick(item)}
                    onMouseEnter={() => setHoveredItem(item.id)}
                    onMouseLeave={() => setHoveredItem(null)}
                    className="flex-1 flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-300 text-left"
                    style={{
                      background: hovered ? "linear-gradient(135deg, #0d1b2a 0%, #1d4ed8 100%)" : "rgba(255,255,255,0.06)",
                      border: hovered ? "1px solid rgba(255,255,255,0.3)" : "1px solid rgba(255,255,255,0.15)",
                      boxShadow: hovered ? "0 6px 18px rgba(13,27,42,0.5), inset 0 1px 0 rgba(255,255,255,0.15)" : "none",
                      transform: hovered ? "scale(1.04)" : "scale(1)",
                    }}
                  >
                    <Icono className="w-5 h-5 flex-shrink-0" style={{ color: hovered ? "#ffffff" : item.color }} />
                    <span className="text-sm font-semibold whitespace-nowrap" style={{ color: hovered ? "#ffffff" : "#dbeafe" }}>{item.label}</span>
                    <span className="ml-auto w-2 h-2 rounded-full" style={{ background: item.color, boxShadow: `0 0 6px ${item.color}` }} />
                  </button>
                  <button
                    onClick={() => handleAccesoClick(item)}
                    onMouseEnter={() => setHoveredItem(item.id)}
                    onMouseLeave={() => setHoveredItem(null)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-all duration-300"
                    style={{
                      background: hovered ? "linear-gradient(135deg,#0d1b2a,#1d4ed8)" : "rgba(255,255,255,0.1)",
                      boxShadow: hovered ? "0 4px 10px rgba(13,27,42,0.4)" : "none",
                      transform: hovered ? "scale(1.15)" : "scale(1)",
                    }}
                  >
                    <Icono className="w-4 h-4" style={{ color: hovered ? "#ffffff" : item.color }} />
                  </button>
                </div>
              );
            })}
          </nav>

          {/* Go Pro */}
          {/* Plan + Trial + IA Usage */}
<div className="p-3 space-y-2">
  {/* Banner de Trial (solo si está en trial) */}
  {usuario?.plan_trial && usuario?.dias_trial_restantes > 0 && (
    <div className="rounded-xl p-3 border" style={{ 
      background: "linear-gradient(135deg, rgba(16,185,129,0.15) 0%, rgba(5,150,105,0.15) 100%)",
      border: "1px solid rgba(16,185,129,0.4)",
      boxShadow: "0 0 20px rgba(16,185,129,0.2)"
    }}>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-lg">🎁</span>
        <p className="text-xs font-bold text-emerald-300">Trial PRO Activo</p>
      </div>
      <p className="text-[10px] text-white/90 mb-2">
        Te quedan <span className="font-bold text-emerald-300">{usuario?.dias_trial_restantes} días</span> de acceso completo
      </p>
      <Link 
        href="/planes"
        className="block text-center text-[10px] font-bold py-1.5 rounded-lg transition-all hover:scale-[1.02]"
        style={{ 
          background: "linear-gradient(180deg,#10B981,#059669)",
          color: "#ffffff",
          boxShadow: "0 2px 0 #047857"
        }}
      >
        Mantener PRO →
      </Link>
    </div>
  )}

  {/* Chip de IA Usage */}
  <div className="rounded-xl p-3" style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)" }}>
    <div className="flex items-center justify-between mb-2">
      <p className="text-[10px] font-bold text-white/90">🧠 Consultas IA</p>
      <p className="text-[9px] text-blue-200/80">
        {usuario?.consultas_ia_usadas ?? 0}/{usuario?.consultas_ia_limite ?? 5}
      </p>
    </div>
    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.15)" }}>
      <div 
        className="h-full rounded-full transition-all"
        style={{ 
          width: `${Math.min(((usuario?.consultas_ia_usadas ?? 0) / (usuario?.consultas_ia_limite ?? 5)) * 100, 100)}%`,
          background: (usuario?.consultas_ia_usadas ?? 0) >= (usuario?.consultas_ia_limite ?? 5) 
            ? "linear-gradient(90deg,#EF4444,#DC2626)" 
            : "linear-gradient(90deg,#E4D2A4,#DAA520)"
        }}
      />
    </div>
    {(usuario?.creditos_disponibles ?? 0) > 0 && (
      <p className="text-[9px] text-[#FFE066] mt-1">+ {usuario?.creditos_disponibles} créditos extra</p>
    )}
  </div>

  {/* Botón Upgrade (solo si NO está en trial) */}
  {!usuario?.plan_trial && (
    <Link
      href="/planes"
      className="rounded-xl p-3 flex items-center gap-3 transition-all hover:scale-[1.02]"
      style={{ background: "rgba(218,165,32,0.15)", border: "1px solid rgba(218,165,32,0.35)", boxShadow: "inset 0 1px 0 rgba(255,224,102,0.15)" }}
    >
      <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: "rgba(218,165,32,0.2)", border: "2px solid #DAA520", boxShadow: "0 0 12px rgba(218,165,32,0.4)" }}>
        <Crown className="w-4 h-4 text-[#FFE066]" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-bold text-white leading-tight">Plan {usuario?.plan_id || usuario?.plan || "FREE"}</p>
        <p className="text-[9px] text-blue-200/80 mt-0.5">{usados}/{maximo} IA usadas</p>
      </div>
      <span className="px-2.5 py-1.5 rounded-lg text-[10px] font-bold text-[#0d1b2a] flex-shrink-0" style={{ background: "linear-gradient(180deg,#FFE066,#DAA520)", boxShadow: "0 3px 0 #8B6914" }}>
        Upgrade
      </span>
    </Link>
  )}
</div>
          {/* Avatar */}
          <div className="relative p-3 pt-2 border-t" style={{ borderColor: "rgba(255,255,255,0.15)" }}>
            <button onClick={() => setMenuAvatar(!menuAvatar)} className="flex items-center gap-3 w-full rounded-xl p-1 hover:bg-white/10 transition-colors">
              <div className="relative flex-shrink-0">
                <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-[#0d1b2a]" style={{ background: "linear-gradient(135deg,#F59E0B,#EA580C)", boxShadow: "0 3px 10px rgba(234,88,12,0.4)", border: "2px solid rgba(255,255,255,0.3)" }}>
                  {iniciales}
                </div>
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2" style={{ background: "#10B981", borderColor: AZUL_ACRILICO_OSCURO }} />
              </div>
              <div className="text-left min-w-0">
                <p className="text-xs font-semibold text-white truncate">{nombre}</p>
                <p className="text-[10px] text-blue-200/80">{usuario?.plan?.toUpperCase() || "FREE"} · Online</p>
              </div>
            </button>
            {menuAvatar && (
              <div ref={menuRef} className="absolute left-3 bottom-16 w-44 rounded-xl overflow-hidden z-50" style={{ background: AZUL_ACRILICO_OSCURO, border: "1px solid rgba(255,255,255,0.25)", boxShadow: "0 12px 32px rgba(0,0,0,0.5)", backdropFilter: "blur(20px)", animation: "fadeInUp 0.25s ease" }}>
                <div className="px-3 py-2.5 border-b" style={{ borderColor: "rgba(255,255,255,0.15)" }}>
                  <p className="text-xs font-bold text-white">{nombre}</p>
                  <p className="text-[10px] text-blue-200/80">{usuario?.plan?.toUpperCase() || "FREE"} · {usados}/{maximo} IA</p>
                </div>
                <button
                  onClick={() => { setMenuAvatar(false); setMostrarPerfil(true); }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs transition-colors hover:bg-white/10 text-[#dbeafe]"
                >
                  <User className="w-3.5 h-3.5" />
                  Perfil
                </button>
                <button
                  onClick={() => { setMenuAvatar(false); router.push("/dashboard/marketing"); }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs transition-colors hover:bg-white/10 text-[#dbeafe]"
                >
                  <Settings className="w-3.5 h-3.5" />
                  Configuración
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs transition-colors hover:bg-white/10 text-[#FCA5A5]"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Cerrar sesión
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===== MODO COLAPSADO ===== */}
      {!expandido && (
        <div className="flex flex-col h-full items-center py-3 gap-1.5 overflow-y-auto" style={{ scrollbarWidth: "none" }}>
          <button
            onClick={() => setExpandido(true)}
            className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all hover:scale-110 hover:bg-white/10"
            style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)" }}
            title="Expandir"
          >
            <ChevronRight className="w-5 h-5 text-blue-100" />
          </button>

          <div className="w-8 h-px my-1" style={{ background: "rgba(255,255,255,0.2)" }} />

          {NAV_ITEMS.map((item, idx) => {
            const Icono = item.icon;
            const activo = esActivo(item.href);
            const hovered = hoveredIcon === item.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => setIndiceActivo(idx)}
                onMouseEnter={() => setHoveredIcon(item.id)}
                onMouseLeave={() => setHoveredIcon(null)}
                title={item.label}
                className="relative w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300"
                style={{
                  background: activo
                    ? "linear-gradient(135deg, #0d1b2a 0%, #1d4ed8 100%)"
                    : hovered
                    ? "linear-gradient(135deg, #0d1b2a 0%, #1d4ed8 100%)"
                    : "rgba(255,255,255,0.06)",
                  boxShadow: activo || hovered ? "0 4px 12px rgba(13,27,42,0.5), inset 0 1px 0 rgba(255,255,255,0.1)" : "none",
                  border: activo ? "1px solid rgba(255,255,255,0.3)" : "1px solid rgba(255,255,255,0.1)",
                  transform: hovered && !activo ? "scale(1.15)" : "scale(1)",
                }}
              >
                <Icono className="w-5 h-5" style={{ color: activo || hovered ? "#ffffff" : "#dbeafe" }} />
                {item.badge && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-0.5 rounded-full text-[8px] font-bold flex items-center justify-center" style={{ background: "linear-gradient(135deg,#E4D2A4,#DAA520)", color: "#0d1b2a", boxShadow: "0 2px 6px rgba(218,165,32,0.5)" }}>
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}

          <div className="w-8 h-px my-1" style={{ background: "rgba(255,255,255,0.2)" }} />

          {/* ACCESOS en modo colapsado */}
          {ACCESOS.map((item) => {
            const Icono = item.icon;
            const hovered = hoveredIcon === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleAccesoClick(item)}
                onMouseEnter={() => setHoveredIcon(item.id)}
                onMouseLeave={() => setHoveredIcon(null)}
                title={item.label}
                className="relative w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300"
                style={{
                  background: hovered ? "linear-gradient(135deg, #0d1b2a 0%, #1d4ed8 100%)" : "rgba(255,255,255,0.06)",
                  boxShadow: hovered ? "0 4px 12px rgba(13,27,42,0.5), inset 0 1px 0 rgba(255,255,255,0.1)" : "none",
                  border: "1px solid rgba(255,255,255,0.1)",
                  transform: hovered ? "scale(1.15)" : "scale(1)",
                }}
              >
                <Icono className="w-5 h-5" style={{ color: hovered ? "#ffffff" : item.color }} />
                <span className="absolute bottom-0.5 w-1.5 h-1.5 rounded-full" style={{ background: item.color, boxShadow: `0 0 6px ${item.color}` }} />
              </button>
            );
          })}

          <div className="flex-1" />

          <div className="relative">
            <button
              onClick={() => setMenuAvatar(!menuAvatar)}
              className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold text-[#0d1b2a] flex-shrink-0 hover:scale-110 transition-all"
              style={{ background: "linear-gradient(135deg,#F59E0B,#EA580C)", boxShadow: "0 3px 10px rgba(234,88,12,0.5)", border: "2px solid rgba(255,255,255,0.3)" }}
            >
              {iniciales}
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2" style={{ background: "#10B981", borderColor: AZUL_ACRILICO_OSCURO }} />
            </button>
            {menuAvatar && (
              <div ref={menuRef} className="absolute left-12 bottom-0 w-44 rounded-xl overflow-hidden z-50" style={{ background: AZUL_ACRILICO_OSCURO, border: "1px solid rgba(255,255,255,0.25)", boxShadow: "0 12px 32px rgba(0,0,0,0.5)", backdropFilter: "blur(20px)", animation: "fadeInUp 0.25s ease" }}>
                <div className="px-3 py-2.5 border-b" style={{ borderColor: "rgba(255,255,255,0.15)" }}>
                  <p className="text-xs font-bold text-white">{nombre}</p>
                  <p className="text-[10px] text-blue-200/80">{usuario?.plan?.toUpperCase() || "FREE"} · {usados}/{maximo} IA</p>
                </div>
                <button
                  onClick={() => { setMenuAvatar(false); setMostrarPerfil(true); }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs transition-colors hover:bg-white/10 text-[#dbeafe]"
                >
                  <User className="w-3.5 h-3.5" />
                  Perfil
                </button>
                <button
                  onClick={() => { setMenuAvatar(false); router.push("/dashboard/marketing"); }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs transition-colors hover:bg-white/10 text-[#dbeafe]"
                >
                  <Settings className="w-3.5 h-3.5" />
                  Configuración
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs transition-colors hover:bg-white/10 text-[#FCA5A5]"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Cerrar sesión
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===== MODAL PERFIL ===== */}
      {mostrarPerfil && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }}
          onClick={() => setMostrarPerfil(false)}
        >
          <div
            className="rounded-2xl border border-white/30 p-8 max-w-md w-full"
            style={{
              background: AZUL_ACRILICO_OSCURO,
              boxShadow: "0 25px 50px rgba(0,0,0,0.6)",
              backdropFilter: "blur(20px)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-serif font-bold text-white">👤 Perfil del Abogado</h2>
              <button onClick={() => setMostrarPerfil(false)} className="text-white/60 hover:text-white text-2xl">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex items-center gap-4 mb-6 pb-6 border-b" style={{ borderColor: "rgba(255,255,255,0.15)" }}>
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center text-xl font-bold text-[#0d1b2a]"
                style={{
                  background: "linear-gradient(135deg,#F59E0B,#EA580C)",
                  boxShadow: "0 4px 15px rgba(234,88,12,0.5)",
                  border: "2px solid rgba(255,255,255,0.3)",
                }}
              >
                {iniciales}
              </div>
              <div>
                <p className="text-lg font-bold text-white">{nombre}</p>
                <p className="text-sm text-[#E4D2A4]">Plan {usuario?.plan?.toUpperCase() || "FREE"}</p>
                <p className="text-xs text-blue-200/70">{usados}/{maximo} IA usadas</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-blue-200/60 mb-1">Email</p>
                <p className="text-sm text-white">{usuario?.email || "—"}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-blue-200/60 mb-1">Especialidad</p>
                <p className="text-sm text-white">{usuario?.especialidad || "No especificada"}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-blue-200/60 mb-1">Tarjeta Profesional</p>
                <p className="text-sm text-white">{usuario?.tarjeta_profesional || "No registrada"}</p>
              </div>
            </div>

            <button
              onClick={() => setMostrarPerfil(false)}
              className="w-full mt-6 py-3 rounded-xl font-bold text-[#07182B] transition-all hover:scale-[1.02]"
              style={{
                background: "linear-gradient(180deg, #E4D2A4 0%, #DAA520 40%, #B8860B 100%)",
                boxShadow: "0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.4)",
              }}
            >
              Cerrar
            </button>
          </div>
        </div>
      )}

      {/* ===== MODAL GLOSARIO ===== */}
      <ModalGlosario
        abierto={mostrarGlosario}
        onClose={() => setMostrarGlosario(false)}
      />

      {/* ===== MODAL TÉRMINOS PROCESALES ===== */}
      <ModalTerminos
        abierto={mostrarTerminos}
        onClose={() => setMostrarTerminos(false)}
      />

      <style>{`
        @keyframes fadeInUp { from { opacity:0; transform:translateY(8px);} to { opacity:1; transform:translateY(0);} }
        nav::-webkit-scrollbar { width: 14px; }
        nav::-webkit-scrollbar-track { background: transparent; border-radius: 7px; margin: 4px 0; }
        nav::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.35); border-radius: 7px; border: 3px solid transparent; background-clip: content-box; }
        nav::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.5); background-clip: content-box; }
        nav { scrollbar-width: thin; scrollbar-color: rgba(255,255,255,0.35) transparent; }
        aside:focus-visible { outline: 2px solid rgba(218,165,32,0.6); outline-offset: -2px; }
      `}</style>
    </aside>
  );
}