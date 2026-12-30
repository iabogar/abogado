"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, FolderOpen, Search, Megaphone, FileText, Sparkles,
  ChevronDown, Crown, LogOut, User, Settings, Calculator, CalendarDays,
  BookOpen, ScrollText, X, Globe, PanelLeftClose, PanelLeftOpen,
  MoreHorizontal, Briefcase, Workflow, Scale, Landmark, ClipboardList, Gavel,
} from "lucide-react";
import ModalGlosario from "./ModalGlosario";
import ModalTerminos from "./ModalTerminos";
import styles from "./IndiceGlass.module.css";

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

// Ciclo de atención: recorrido completo de un caso, desde la consulta hasta el
// cierre. Las cinco fases originales (Fase 1: Investigación … Fase 5:
// Presentación) conservan sus páginas y su numeración; Atención inicial abre el
// ciclo y Seguimiento y cierre lo cierra. Dentro de Investigación se anida
// «Consulta con IAbogados» (Croma), tal como se definió en la estructura.
// El ciclo equivalente dentro de un expediente ya creado vive en
// /dashboard/expediente/[id] y no se toca aquí.
interface PasoCiclo {
  id: string;
  label: string;
  href: string;
  title: string;
  hijos?: { id: string; label: string; href: string; title: string }[];
}

const PASOS_CICLO: PasoCiclo[] = [
  {
    id: "atencion-inicial",
    label: "Atención inicial",
    href: "/dashboard/atencion-inicial",
    title: "Atención inicial: consulta y aceptación del caso",
  },
  {
    id: "investigacion",
    label: "Investigación",
    href: "/dashboard/investigacion",
    title: "Fase 1: Investigación",
    hijos: [
      {
        id: "consulta-iabogados",
        label: "Consulta con IAbogados",
        href: "/dashboard/croma",
        title: "Consulta con IAbogados: normas, jurisprudencia y doctrina",
      },
    ],
  },
  { id: "analisis", label: "Análisis", href: "/dashboard/analisis", title: "Fase 2: Análisis" },
  { id: "redaccion", label: "Redacción", href: "/dashboard/redaccion", title: "Fase 3: Redacción" },
  { id: "revision", label: "Revisión", href: "/dashboard/revision", title: "Fase 4: Revisión" },
  { id: "presentacion", label: "Presentación", href: "/dashboard/presentacion", title: "Fase 5: Presentación" },
  {
    id: "seguimiento-cierre",
    label: "Seguimiento y cierre",
    href: "/dashboard/seguimiento-cierre",
    title: "Seguimiento y cierre: monitoreo judicial y cierre del caso",
  },
];

const GRUPO_CASOS_ID = "gestion-casos";

// Elementos principales del índice. "Gestión de Casos" es un grupo desplegable
// que contiene Expedientes y el Ciclo de atención (7 pasos, con «Consulta con
// IAbogados» anidada en Investigación). «Firma Jurídica» abre la página de los
// 14 especialistas con el asistente de IA de IAbogados.
const NAV_ITEMS: NavItem[] = [
  { id: "dashboard", label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { id: "agenda", label: "Agenda", href: "/dashboard/agenda", icon: CalendarDays },
  { id: "jurisprudencia", label: "Jurisprudencia", href: "/dashboard/jurisprudencia", icon: Gavel },
  { id: GRUPO_CASOS_ID, label: "Gestión de Casos", href: "/dashboard", icon: Briefcase },
  { id: "firma-juridica", label: "Firma Jurídica", href: "/dashboard/firma-juridica", icon: Scale },
  { id: "marketing", label: "Marketing", href: "/dashboard/marketing", icon: Megaphone },
  { id: "plantillas", label: "Plantillas", href: "/dashboard/plantillas", icon: FileText },
  { id: "prompts", label: "Prompts", href: "/dashboard/prompts", icon: Sparkles },
];

const esGrupoCasos = (item: NavItem) => item.id === GRUPO_CASOS_ID;

const ACCESOS: NavItem[] = [
  { id: "calculadoras", label: "Calculadoras", href: "/dashboard/calculadoras", icon: Calculator, color: "#F59E0B" },
  { id: "directorio", label: "Directorio Judicial", href: "/dashboard/calculadoras/directorio-judicial", icon: Landmark, color: "#F3D46A" },
  { id: "reporte", label: "Reporte", href: "/dashboard/reporte", icon: ClipboardList, color: "#F3D46A" },
  { id: "glosario", label: "Glosario", href: "#", icon: BookOpen, color: "#10B981" },
  { id: "terminos", label: "Términos procesales", href: "#", icon: ScrollText, color: "#EC4899" },
];

const AZUL_ACRILICO_OSCURO = "rgba(42, 65, 115, 0.92)";
const ATAJO_EXPANDIR = "Ctrl/⌘ B";

// Índice glass: ocupa el mismo espacio que el índice anterior más un margen
// de 10 px a cada lado para que el panel flote sobre el contenido.
const MARGEN_LATERAL = 10;
const ANCHO_EXPANDIDO = 290;
const ANCHO_COLAPSADO = 78;
const ANCHO_PANEL_EXPANDIDO = ANCHO_EXPANDIDO - MARGEN_LATERAL * 2;
const ANCHO_PANEL_COLAPSADO = ANCHO_COLAPSADO - MARGEN_LATERAL * 2;

interface TooltipEstado {
  label: string;
  top: number;
  kbd?: string;
}

export default function Sidebar({ onWidthChange, usuario }: SidebarProps) {
  const [expandido, setExpandido] = useState(true);
  const [menuAvatar, setMenuAvatar] = useState(false);
  const [mostrarPerfil, setMostrarPerfil] = useState(false);
  const [mostrarGlosario, setMostrarGlosario] = useState(false);
  const [mostrarTerminos, setMostrarTerminos] = useState(false);
  const [indiceActivo, setIndiceActivo] = useState(0);
  // El grupo y el ciclo se recuerdan cerrados solo para la ruta actual: al
  // cambiar de sección (por ejemplo, a una fase) vuelven a abrirse solos.
  const [grupoCerradoEn, setGrupoCerradoEn] = useState<string | null>(null);
  const [cicloCerradoEn, setCicloCerradoEn] = useState<string | null>(null);
  const [tooltip, setTooltip] = useState<TooltipEstado | null>(null);
  const [enfocarBuscador, setEnfocarBuscador] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const menuRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const touchStartY = useRef<number | null>(null);

  useEffect(() => {
    onWidthChange?.(expandido ? ANCHO_EXPANDIDO : ANCHO_COLAPSADO);
  }, [expandido, onWidthChange]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest?.("[data-avatar-toggle]")) return;
      if (menuRef.current && !menuRef.current.contains(target)) setMenuAvatar(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const toggleExpandido = useCallback(() => {
    setMenuAvatar(false);
    setTooltip(null);
    setExpandido((prev) => !prev);
  }, []);

  // Atajo del reel: ⌘B / Ctrl+B para expandir o colapsar el índice.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.altKey || e.key.toLowerCase() !== "b") return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || target?.isContentEditable) return;
      e.preventDefault();
      toggleExpandido();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggleExpandido]);

  useEffect(() => {
    if (!expandido || !enfocarBuscador) return;
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
      setEnfocarBuscador(false);
    }, 280);
    return () => window.clearTimeout(timer);
  }, [expandido, enfocarBuscador]);

  const handleLogout = () => {
    setMenuAvatar(false);
    localStorage.removeItem("iabogar_token");
    router.push("/login");
  };

  const nombre = usuario?.nombre || "Abogado";
  const iniciales = usuario?.iniciales || "NA";
  const usados = usuario?.usados ?? 0;
  const maximo = usuario?.maximo ?? 100;
  const planLabel = String(usuario?.plan_id || usuario?.plan || "FREE").toUpperCase();
  const iaUsadas = usuario?.consultas_ia_usadas ?? usados;
  const iaLimite = usuario?.consultas_ia_limite ?? 5;
  const porcentajeIA =
    iaLimite > 0 ? Math.min(100, Math.max(0, Math.round((iaUsadas / iaLimite) * 100))) : 0;
  const colorAnillo = iaUsadas >= iaLimite ? "#F87171" : "#FBBF24";
  const creditos = usuario?.creditos_disponibles ?? 0;
  const datosCuenta = `${planLabel}${usuario?.email ? ` · ${usuario.email}` : " · Online"}`;

  const esActivo = (href: string) =>
    href === "/dashboard"
      ? pathname === "/dashboard"
      : pathname === href || pathname.startsWith(`${href}/`);
  const pasoActivo = PASOS_CICLO.find((paso) => esActivo(paso.href));
  const hijoActivo = PASOS_CICLO.flatMap((paso) => paso.hijos || []).find((hijo) => esActivo(hijo.href));
  const cicloActivo = Boolean(pasoActivo || hijoActivo);
  const expedientesActivo = pathname.startsWith("/dashboard/expediente");
  const grupoCasosActivo = expedientesActivo || cicloActivo;
  const itemPrincipalActivo = NAV_ITEMS.find((item) =>
    esGrupoCasos(item) ? grupoCasosActivo : esActivo(item.href)
  );
  const etiquetaCicloActiva = hijoActivo?.label || pasoActivo?.label;
  const etiquetaActiva =
    etiquetaCicloActiva || (expedientesActivo ? "Expedientes" : itemPrincipalActivo?.label || "IAbogados");
  const etiquetaTooltipCasos = etiquetaCicloActiva
    ? `Gestión de Casos · ${etiquetaCicloActiva}`
    : "Gestión de Casos";
  const grupoCasosAbierto = grupoCerradoEn !== pathname;
  const cicloAbierto = cicloCerradoEn !== pathname;

  const alternarGrupoCasos = useCallback(() => {
    setGrupoCerradoEn((prev) => (prev === pathname ? null : pathname));
  }, [pathname]);

  const alternarCiclo = useCallback(() => {
    setCicloCerradoEn((prev) => (prev === pathname ? null : pathname));
  }, [pathname]);

  const abrirGrupoCasos = useCallback(() => {
    setMenuAvatar(false);
    setTooltip(null);
    setExpandido(true);
    setGrupoCerradoEn(null);
    setCicloCerradoEn(null);
  }, []);

  const handleAccesoClick = (item: NavItem) => {
    if (item.id === "glosario") {
      router.push("/dashboard/glosario");
    } else if (item.id === "terminos") {
      setMostrarTerminos(true);
    } else if (item.id === "calculadoras" || item.id === "directorio" || item.id === "reporte") {
      router.push(item.href);
    }
  };

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setMenuAvatar(false);
      return;
    }
    // Navegación con flechas solo cuando el foco está en el propio índice;
    // los enlaces y botones internos conservan su comportamiento nativo.
    if (e.target !== e.currentTarget) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setIndiceActivo((prev) => (prev + 1) % NAV_ITEMS.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setIndiceActivo((prev) => (prev - 1 + NAV_ITEMS.length) % NAV_ITEMS.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const item = NAV_ITEMS[indiceActivo];
      if (!item) return;
      if (esGrupoCasos(item)) {
        if (!expandido) abrirGrupoCasos();
        else alternarGrupoCasos();
      } else {
        router.push(item.href);
      }
    }
  }, [indiceActivo, router, expandido, abrirGrupoCasos, alternarGrupoCasos]);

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

  const mostrarTooltip = (e: React.SyntheticEvent<HTMLElement>, label: string, kbd?: string) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setTooltip({ label, kbd, top: rect.top + rect.height / 2 });
  };
  const ocultarTooltip = () => setTooltip(null);

  const abrirBuscador = () => {
    setEnfocarBuscador(true);
    setMenuAvatar(false);
    setTooltip(null);
    setExpandido(true);
  };

  return (
    <aside
      className={styles.aside}
      style={{
        width: expandido ? ANCHO_EXPANDIDO : ANCHO_COLAPSADO,
        transition: "width 0.45s cubic-bezier(0.4,0,0.2,1)",
      }}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      tabIndex={0}
      role="navigation"
      aria-label="Navegación principal"
    >
      <div
        className={`${styles.panel} ${!expandido ? styles.panelCollapsed : ""}`}
        style={{ width: expandido ? ANCHO_PANEL_EXPANDIDO : ANCHO_PANEL_COLAPSADO }}
      >
        {expandido ? (
          <>
            {/* ===== Riel blanco deslizante ===== */}
            <div className={styles.rail}>
              <div className="flex flex-col items-center gap-[9px]">
                <button
                  type="button"
                  onClick={toggleExpandido}
                  className={styles.railToggle}
                  title="Colapsar menú"
                  aria-label="Colapsar menú"
                >
                  <PanelLeftClose className="w-[17px] h-[17px]" />
                </button>
              </div>
              <span className={styles.railLabel} aria-hidden="true">{etiquetaActiva}</span>
            </div>

            {/* ===== Cabecera ===== */}
            <div className={styles.header}>
              <div className={styles.headerIcon}>
                <Image
                  src="/logo-iabogados.png"
                  alt="IAbogados"
                  width={32}
                  height={32}
                  className="object-contain drop-shadow"
                  priority
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className={styles.brandTitle}>IAbogados</p>
                <p className={styles.brandSub}>Plataforma Jurídica</p>
              </div>
            </div>

            {/* ===== Buscador ===== */}
            <div className={styles.searchWrap}>
              <div className={styles.searchBox}>
                <Search className="w-4 h-4 flex-shrink-0 text-blue-50/85" />
                <input
                  ref={inputRef}
                  placeholder="Buscar..."
                  aria-label="Buscar..."
                  autoComplete="off"
                  className={styles.searchInput}
                />
                <kbd className={styles.kbd}>⌘K</kbd>
              </div>
            </div>

            {/* ===== Navegación ===== */}
            <nav ref={navRef} className={styles.navScroll} aria-label="Secciones del dashboard">
              {NAV_ITEMS.map((item, idx) => {
                if (esGrupoCasos(item)) {
                  const IconoGrupo = item.icon;
                  return (
                    <div key={item.id} className={styles.navGroup}>
                      <button
                        type="button"
                        ref={(el) => { itemRefs.current[idx] = el; }}
                        onClick={() => {
                          setIndiceActivo(idx);
                          alternarGrupoCasos();
                        }}
                        aria-expanded={grupoCasosAbierto}
                        aria-controls="indice-gestion-casos"
                        className={`${styles.navItem} ${styles.groupToggle} ${grupoCasosActivo ? styles.groupToggleActive : ""}`}
                      >
                        <span className={styles.navIcon}>
                          <IconoGrupo className="w-[16px] h-[16px]" strokeWidth={2.1} />
                        </span>
                        <span className={styles.navLabel}>{item.label}</span>
                        <ChevronDown
                          className={`${styles.chevron} ${grupoCasosAbierto ? styles.chevronOpen : ""}`}
                          aria-hidden="true"
                        />
                      </button>

                      {grupoCasosAbierto && (
                        <div id="indice-gestion-casos" className={styles.groupPanel}>
                          <Link
                            href="/dashboard#expedientes"
                            onClick={(e) => {
                              setIndiceActivo(idx);
                              if (pathname === "/dashboard") {
                                e.preventDefault();
                                document
                                  .getElementById("expedientes")
                                  ?.scrollIntoView({ behavior: "smooth", block: "start" });
                                window.history.replaceState(null, "", "/dashboard#expedientes");
                              }
                            }}
                            aria-current={expedientesActivo ? "page" : undefined}
                            title="Mis expedientes"
                            className={`${styles.subItem} ${expedientesActivo ? styles.subItemActive : ""}`}
                          >
                            <span className={styles.subIcon}>
                              <FolderOpen className="w-[14px] h-[14px]" strokeWidth={2.1} />
                            </span>
                            <span className={styles.subLabel}>Expedientes</span>
                          </Link>

                          <div className={styles.cicloBlock}>
                            <button
                              type="button"
                              onClick={alternarCiclo}
                              aria-expanded={cicloAbierto}
                              aria-controls="indice-ciclo-atencion"
                              title="Ciclo de atención: 7 pasos, de la atención inicial al seguimiento y cierre"
                              className={`${styles.subToggle} ${cicloActivo ? styles.subToggleActive : ""}`}
                            >
                              <span className={styles.subToggleTitle}>
                                <Workflow className={styles.subToggleIcon} strokeWidth={2.2} aria-hidden="true" />
                                <span className={styles.subToggleLabel}>Ciclo de atención</span>
                              </span>
                              <ChevronDown
                                className={`${styles.chevron} ${styles.chevronSmall} ${cicloAbierto ? styles.chevronOpen : ""}`}
                                aria-hidden="true"
                              />
                            </button>

                            {cicloAbierto && (
                              <div id="indice-ciclo-atencion" className={styles.cicloPanel}>
                                {PASOS_CICLO.map((paso, numero) => {
                                  const activo = esActivo(paso.href);
                                  return (
                                    <div key={paso.id} className={styles.stepBlock} data-paso={paso.id}>
                                      <Link
                                        href={paso.href}
                                        onClick={() => setIndiceActivo(idx)}
                                        aria-current={activo ? "page" : undefined}
                                        title={paso.title}
                                        className={`${styles.stepItem} ${activo ? styles.stepItemActive : ""}`}
                                      >
                                        <span className={styles.stepNum}>{numero + 1}</span>
                                        <span className={styles.stepLabel}>{paso.label}</span>
                                      </Link>
                                      {paso.hijos?.map((hijo) => {
                                        const hijoEstaActivo = esActivo(hijo.href);
                                        return (
                                          <Link
                                            key={hijo.id}
                                            href={hijo.href}
                                            onClick={() => setIndiceActivo(idx)}
                                            aria-current={hijoEstaActivo ? "page" : undefined}
                                            title={hijo.title}
                                            className={`${styles.stepChild} ${hijoEstaActivo ? styles.stepChildActive : ""}`}
                                          >
                                            <Globe className={styles.stepChildIcon} strokeWidth={2.2} aria-hidden="true" />
                                            <span className={styles.stepChildLabel}>{hijo.label}</span>
                                          </Link>
                                        );
                                      })}
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }
                const Icono = item.icon;
                const activo = esActivo(item.href);
                return (
                  <Link
                    key={item.id}
                    ref={(el) => { itemRefs.current[idx] = el; }}
                    href={item.href}
                    onClick={() => setIndiceActivo(idx)}
                    aria-current={activo ? "page" : undefined}
                    className={`${styles.navItem} ${activo ? styles.navItemActive : ""}`}
                  >
                    <span className={styles.navIcon}>
                      <Icono className="w-[16px] h-[16px]" strokeWidth={2.1} />
                    </span>
                    <span className={styles.navLabel}>{item.label}</span>
                    {item.badge ? <span className={styles.navBadge}>{item.badge}</span> : null}
                  </Link>
                );
              })}

              <div className={styles.accessHeader}>
                <span>Accesos</span>
              </div>
              {ACCESOS.map((item) => {
                const Icono = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleAccesoClick(item)}
                    className={styles.accessItem}
                  >
                    <span
                      className={styles.accessDot}
                      style={{ background: item.color, boxShadow: `0 0 10px ${item.color}` }}
                    />
                    <span className={styles.accessLabel}>{item.label}</span>
                    <span className={styles.accessIcon}>
                      <Icono className="w-[14px] h-[14px]" style={{ color: item.color }} />
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* ===== Plan, consumo IA y cuenta ===== */}
            <div className={styles.bottom}>
              {usuario?.plan_trial && (usuario?.dias_trial_restantes ?? 0) > 0 && (
                <div className={styles.trialCard}>
                  <span className="text-[14px] leading-none">🎁</span>
                  <div className={styles.trialText}>
                    <p className={styles.trialTitle}>Trial PRO Activo</p>
                    <p className={styles.trialSub}>
                      Te quedan <span className="font-bold text-emerald-200">{usuario?.dias_trial_restantes} días</span> de acceso completo
                    </p>
                  </div>
                  <Link href="/planes" className={styles.trialLink}>Mantener PRO →</Link>
                </div>
              )}

              <div className={styles.usageCard}>
                <div className={styles.ringWrap} title={`${iaUsadas}/${iaLimite} consultas IA usadas`}>
                  <svg className={styles.ringSvg} viewBox="0 0 36 36" aria-hidden="true">
                    <circle className={styles.ringTrack} cx="18" cy="18" r="15" />
                    <circle
                      className={styles.ringValue}
                      cx="18"
                      cy="18"
                      r="15"
                      pathLength={100}
                      strokeDasharray={100}
                      strokeDashoffset={100 - porcentajeIA}
                      stroke={colorAnillo}
                    />
                  </svg>
                  <span className={styles.ringIcon}>
                    <Crown className="w-[13px] h-[13px]" style={{ color: colorAnillo }} />
                  </span>
                </div>
                <div className={styles.usageInfo}>
                  <p className={styles.usageTitle}>Plan {planLabel}</p>
                  <p className={styles.usageSub}>{iaUsadas}/{iaLimite} consultas IA</p>
                  {creditos > 0 && <p className={styles.usageExtra}>+ {creditos} créditos extra</p>}
                </div>
                {!usuario?.plan_trial && (
                  <Link href="/planes" className={styles.upgradeBtn}>Upgrade</Link>
                )}
              </div>

              <div className={styles.divider} />

              <div className={styles.avatarRow}>
                <button
                  type="button"
                  data-avatar-toggle
                  onClick={() => setMenuAvatar((prev) => !prev)}
                  className={styles.avatarBtn}
                  title="Mi cuenta"
                  aria-haspopup="menu"
                  aria-expanded={menuAvatar}
                >
                  <span className={styles.avatarCircle}>
                    {iniciales}
                    <span className={styles.onlineDot} />
                  </span>
                  <span className={styles.avatarInfo}>
                    <span className={styles.avatarName} title={nombre}>{nombre}</span>
                    <span className={styles.avatarSub} title={usuario?.email || `${planLabel} · Online`}>
                      {usuario?.email || `${planLabel} · Online`}
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  data-avatar-toggle
                  onClick={() => setMenuAvatar((prev) => !prev)}
                  className={styles.moreBtn}
                  aria-label="Opciones de cuenta"
                  aria-haspopup="menu"
                  aria-expanded={menuAvatar}
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        ) : (
          /* ===== MODO COLAPSADO ===== */
          <div className={styles.collapsed}>
            <div className={styles.collapsedTop}>
              <button
                type="button"
                onClick={toggleExpandido}
                onMouseEnter={(e) => mostrarTooltip(e, "Expandir", ATAJO_EXPANDIR)}
                onMouseLeave={ocultarTooltip}
                onFocus={(e) => mostrarTooltip(e, "Expandir", ATAJO_EXPANDIR)}
                onBlur={ocultarTooltip}
                className={`${styles.orb} ${styles.orbTop}`}
                aria-label="Expandir menú"
                aria-expanded={false}
              >
                <PanelLeftOpen className="w-[17px] h-[17px]" />
              </button>
              <button
                type="button"
                onClick={abrirBuscador}
                onMouseEnter={(e) => mostrarTooltip(e, "Buscar")}
                onMouseLeave={ocultarTooltip}
                onFocus={(e) => mostrarTooltip(e, "Buscar")}
                onBlur={ocultarTooltip}
                className={`${styles.orb} ${styles.orbTop}`}
                aria-label="Buscar"
              >
                <Search className="w-[17px] h-[17px]" />
              </button>
            </div>

            <div className={styles.dividerSmall} />

            <div className={styles.collapsedScroll}>
              {NAV_ITEMS.map((item, idx) => {
                const Icono = item.icon;
                if (esGrupoCasos(item)) {
                  return (
                    <button
                      key={item.id}
                      type="button"
                      ref={(el) => { itemRefs.current[idx] = el; }}
                      onClick={() => {
                        setIndiceActivo(idx);
                        abrirGrupoCasos();
                      }}
                      onMouseEnter={(e) => mostrarTooltip(e, etiquetaTooltipCasos)}
                      onMouseLeave={ocultarTooltip}
                      onFocus={(e) => mostrarTooltip(e, etiquetaTooltipCasos)}
                      onBlur={ocultarTooltip}
                      aria-label={etiquetaTooltipCasos}
                      aria-expanded={false}
                      className={`${styles.orb} ${grupoCasosActivo ? styles.orbActive : ""}`}
                    >
                      {grupoCasosActivo && <span className={styles.orbActiveDot} />}
                      <Icono className="w-[17px] h-[17px]" strokeWidth={2.1} />
                    </button>
                  );
                }
                const activo = esActivo(item.href);
                return (
                  <Link
                    key={item.id}
                    ref={(el) => { itemRefs.current[idx] = el; }}
                    href={item.href}
                    onClick={() => {
                      setIndiceActivo(idx);
                      ocultarTooltip();
                    }}
                    onMouseEnter={(e) => mostrarTooltip(e, item.label)}
                    onMouseLeave={ocultarTooltip}
                    onFocus={(e) => mostrarTooltip(e, item.label)}
                    onBlur={ocultarTooltip}
                    aria-label={item.label}
                    aria-current={activo ? "page" : undefined}
                    className={`${styles.orb} ${activo ? styles.orbActive : ""}`}
                  >
                    {activo && <span className={styles.orbActiveDot} />}
                    <Icono className="w-[17px] h-[17px]" strokeWidth={2.1} />
                    {item.badge ? <span className={styles.orbBadge}>{item.badge}</span> : null}
                  </Link>
                );
              })}

              <div className={styles.dividerSmall} />

              {ACCESOS.map((item) => {
                const Icono = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      handleAccesoClick(item);
                      ocultarTooltip();
                    }}
                    onMouseEnter={(e) => mostrarTooltip(e, item.label)}
                    onMouseLeave={ocultarTooltip}
                    onFocus={(e) => mostrarTooltip(e, item.label)}
                    onBlur={ocultarTooltip}
                    className={styles.orb}
                    aria-label={item.label}
                  >
                    <Icono className="w-[17px] h-[17px]" style={{ color: item.color }} />
                    <span
                      className={styles.orbDot}
                      style={{ background: item.color, boxShadow: `0 0 8px ${item.color}` }}
                    />
                  </button>
                );
              })}
            </div>

            <div className={styles.dividerSmall} />

            <div className={styles.collapsedBottom}>
              <Link
                href="/planes"
                onClick={ocultarTooltip}
                onMouseEnter={(e) => mostrarTooltip(e, `Consultas IA: ${iaUsadas}/${iaLimite} · Plan ${planLabel}`)}
                onMouseLeave={ocultarTooltip}
                onFocus={(e) => mostrarTooltip(e, `Consultas IA: ${iaUsadas}/${iaLimite} · Plan ${planLabel}`)}
                onBlur={ocultarTooltip}
                className={`${styles.orb} ${styles.orbUsage}`}
                aria-label={`Consultas IA ${iaUsadas} de ${iaLimite}. Ver planes`}
              >
                <svg className={styles.ringSvg} viewBox="0 0 38 38" aria-hidden="true">
                  <circle className={styles.ringTrack} cx="19" cy="19" r="16.6" />
                  <circle
                    className={styles.ringValue}
                    cx="19"
                    cy="19"
                    r="16.6"
                    pathLength={100}
                    strokeDasharray={100}
                    strokeDashoffset={100 - porcentajeIA}
                    stroke={colorAnillo}
                  />
                </svg>
                <Crown className="w-[14px] h-[14px]" style={{ color: colorAnillo }} />
              </Link>

              <button
                type="button"
                data-avatar-toggle
                onClick={() => {
                  ocultarTooltip();
                  setMenuAvatar((prev) => !prev);
                }}
                onMouseEnter={(e) => mostrarTooltip(e, "Mi cuenta")}
                onMouseLeave={ocultarTooltip}
                onFocus={(e) => mostrarTooltip(e, "Mi cuenta")}
                onBlur={ocultarTooltip}
                className={`${styles.orb} ${styles.orbAvatar}`}
                aria-label="Mi cuenta"
                aria-haspopup="menu"
                aria-expanded={menuAvatar}
              >
                <span className={styles.avatarCircleSmall}>
                  {iniciales}
                  <span className={styles.onlineDot} />
                </span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ===== MENÚ DE CUENTA ===== */}
      {menuAvatar && (
        <div
          ref={menuRef}
          className={styles.avatarMenu}
          style={{ left: (expandido ? ANCHO_EXPANDIDO : ANCHO_COLAPSADO) + 6, bottom: 16 }}
          role="menu"
          aria-label="Opciones de cuenta"
        >
          <div className={styles.menuHeader}>
            <span className={`${styles.avatarCircle} ${styles.menuAvatar}`}>
              {iniciales}
              <span className={styles.onlineDot} />
            </span>
            <div className="min-w-0 flex-1">
              <p className={styles.menuName}>{nombre}</p>
              <p className={styles.menuSub}>{datosCuenta}</p>
            </div>
          </div>
          <button
            type="button"
            role="menuitem"
            className={styles.menuItem}
            onClick={() => {
              setMenuAvatar(false);
              setMostrarPerfil(true);
            }}
          >
            <User className="w-4 h-4" />
            Perfil
          </button>
          <button
            type="button"
            role="menuitem"
            className={styles.menuItem}
            onClick={() => {
              setMenuAvatar(false);
              router.push("/dashboard/marketing");
            }}
          >
            <Settings className="w-4 h-4" />
            Configuración
          </button>
          <button
            type="button"
            role="menuitem"
            className={`${styles.menuItem} ${styles.menuItemDanger}`}
            onClick={handleLogout}
          >
            <LogOut className="w-4 h-4" />
            Cerrar sesión
          </button>
        </div>
      )}

      {/* ===== TOOLTIP DEL MODO COLAPSADO ===== */}
      {tooltip && !expandido && (
        <div
          className={styles.tooltip}
          role="tooltip"
          style={{ left: ANCHO_COLAPSADO + 2, top: tooltip.top }}
        >
          <span>{tooltip.label}</span>
          {tooltip.kbd && <span className={styles.tooltipKbd}>{tooltip.kbd}</span>}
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
    </aside>
  );
}
