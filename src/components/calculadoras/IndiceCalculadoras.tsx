"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  LayoutDashboard,
  Moon,
  Search,
  Sparkles,
  Sun,
  X,
  type LucideIcon,
} from "lucide-react";
import estilos from "./IndiceCalculadoras.module.css";

export interface AreaCalculadora {
  id: string;
  titulo: string;
  icono: LucideIcon;
}

export interface CalculadoraIndice {
  area: string;
  href: string;
  titulo: string;
  descripcion: string;
  norma: string;
}

const ATAJOS: { href: string; label: string; icono: LucideIcon }[] = [
  { href: "/dashboard", label: "Panel general", icono: LayoutDashboard },
  { href: "/dashboard/firma-juridica", label: "Firma Jurídica", icono: Sparkles },
  { href: "/dashboard/estadisticas", label: "Estadísticas", icono: BarChart3 },
];

interface Props {
  areas: AreaCalculadora[];
  items: CalculadoraIndice[];
  total: number;
  busqueda: string;
  onBuscar: (valor: string) => void;
  colapsado: boolean;
  onToggleColapsado: () => void;
  modoNoche: boolean;
  onAlternarModoNoche: () => void;
}

export default function IndiceCalculadoras({
  areas,
  items,
  total,
  busqueda,
  onBuscar,
  colapsado,
  onToggleColapsado,
  modoNoche,
  onAlternarModoNoche,
}: Props) {
  const [cerrados, setCerrados] = useState<Record<string, boolean>>({});
  const inputRef = useRef<HTMLInputElement>(null);
  const enfoquePendiente = useRef(false);
  const pathname = usePathname();

  const enfocarBuscador = useCallback(() => {
    if (colapsado) {
      enfoquePendiente.current = true;
      onToggleColapsado();
      return;
    }
    inputRef.current?.focus();
    inputRef.current?.select();
  }, [colapsado, onToggleColapsado]);

  useEffect(() => {
    if (colapsado || !enfoquePendiente.current) return;
    enfoquePendiente.current = false;
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 280);
    return () => window.clearTimeout(timer);
  }, [colapsado]);

  // Atajo ⌘K / Ctrl+K para llevar el foco al buscador del índice.
  useEffect(() => {
    const onKey = (evento: KeyboardEvent) => {
      if (!(evento.metaKey || evento.ctrlKey) || evento.altKey) return;
      if (evento.key.toLowerCase() !== "k") return;
      evento.preventDefault();
      enfocarBuscador();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enfocarBuscador]);

  return (
    <nav
      aria-label="Índice de calculadoras"
      className={`${estilos.marco} ${colapsado ? estilos.marcoColapsado : ""} ${
        modoNoche ? estilos.marcoNoche : ""
      }`}
    >
      <div
        className={`${estilos.vidrio} ${modoNoche ? estilos.vidrioNoche : ""} ${
          colapsado ? estilos.vidrioColapsado : ""
        }`}
      >
        <div className={`${estilos.contenido} ${colapsado ? estilos.contenidoColapsado : ""}`}>
          {colapsado ? (
            <button
              type="button"
              onClick={onToggleColapsado}
              aria-label="Expandir índice de calculadoras"
              aria-expanded={false}
              title="Expandir índice de calculadoras"
              className={estilos.botonExpandir}
            >
              <span className={estilos.expandirCirculo}>
                <ChevronRight className={estilos.icono} aria-hidden="true" />
              </span>
              <span className={estilos.etiquetaVertical}>Calculadoras</span>
            </button>
          ) : (
            <>
              <div className={estilos.cabecera}>
                <span className={estilos.logoMarca}>
                  <Image
                    src="/logo-iabogados.png"
                    alt=""
                    width={34}
                    height={34}
                    className="h-full w-full object-contain"
                    draggable={false}
                  />
                </span>
                <div className={estilos.marcaTexto}>
                  <p className={estilos.marcaTitulo}>Calculadoras Jurídicas</p>
                  <p className={estilos.marcaSub}>IAbogados · {total} calculadoras</p>
                </div>
                <button
                  type="button"
                  onClick={onToggleColapsado}
                  aria-label="Colapsar índice de calculadoras"
                  aria-expanded
                  title="Colapsar índice de calculadoras"
                  className={estilos.botonColapsar}
                >
                  <ChevronLeft className={estilos.icono} aria-hidden="true" />
                </button>
              </div>

              <div className={estilos.buscador}>
                <Search className={estilos.buscadorIcono} aria-hidden="true" />
                <input
                  ref={inputRef}
                  type="search"
                  value={busqueda}
                  onChange={(e) => onBuscar(e.target.value)}
                  placeholder="Buscar calculadora…"
                  aria-label="Buscar calculadora por nombre"
                  autoComplete="off"
                  className={estilos.buscadorCampo}
                />
                {busqueda ? (
                  <button
                    type="button"
                    onClick={() => {
                      onBuscar("");
                      inputRef.current?.focus();
                    }}
                    aria-label="Limpiar búsqueda"
                    title="Limpiar búsqueda"
                    className={estilos.limpiar}
                  >
                    <X className={estilos.iconoMini} aria-hidden="true" />
                  </button>
                ) : (
                  <kbd className={estilos.kbd} aria-hidden="true">
                    ⌘K
                  </kbd>
                )}
              </div>

              <div className={estilos.desplazable}>
                <p className={estilos.seccion}>Áreas</p>
                {items.length === 0 ? (
                  <p className={estilos.vacio}>No hay calculadoras con ese nombre.</p>
                ) : (
                  <ul className={estilos.lista}>
                    {areas.map((area) => {
                      const lista = items.filter((c) => c.area === area.id);
                      if (lista.length === 0) return null;
                      const cerrado = Boolean(cerrados[area.id]);
                      const contieneActivo = lista.some((c) => c.href === pathname);
                      const IconoArea = area.icono;
                      return (
                        <li key={area.id} className={estilos.grupo}>
                          <button
                            type="button"
                            onClick={() =>
                              setCerrados((previo) => ({
                                ...previo,
                                [area.id]: !previo[area.id],
                              }))
                            }
                            aria-expanded={!cerrado}
                            aria-label={`${area.titulo} (${lista.length})`}
                            title={area.titulo}
                            className={`${estilos.grupoBoton} ${
                              contieneActivo ? estilos.grupoBotonActivo : ""
                            }`}
                          >
                            <span className={estilos.grupoIcono}>
                              <IconoArea className={estilos.icono} aria-hidden="true" />
                            </span>
                            <span className={estilos.grupoLabel}>{area.titulo}</span>
                            <span className={estilos.grupoBadge}>{lista.length}</span>
                            <ChevronDown
                              className={`${estilos.chevron} ${
                                cerrado ? "" : estilos.chevronAbierto
                              }`}
                              aria-hidden="true"
                            />
                          </button>
                          {!cerrado && (
                            <ul className={estilos.subLista}>
                              {lista.map((c) => {
                                const activo = c.href === pathname;
                                return (
                                  <li key={c.href}>
                                    <Link
                                      href={c.href}
                                      aria-current={activo ? "page" : undefined}
                                      title={c.descripcion}
                                      className={`${estilos.item} ${
                                        activo ? estilos.itemActivo : ""
                                      }`}
                                    >
                                      <span className={estilos.punto} aria-hidden="true" />
                                      <span className={estilos.itemNombre}>{c.titulo}</span>
                                    </Link>
                                  </li>
                                );
                              })}
                            </ul>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div className={estilos.inferior}>
                <p className={estilos.seccion}>Atajos</p>
                <div className={estilos.atajos}>
                  {ATAJOS.map((atajo) => {
                    const Icono = atajo.icono;
                    return (
                      <Link key={atajo.href} href={atajo.href} className={estilos.atajo}>
                        <span className={estilos.atajoIcono}>
                          <Icono className={estilos.icono} aria-hidden="true" />
                        </span>
                        <span className={estilos.atajoLabel}>{atajo.label}</span>
                      </Link>
                    );
                  })}
                </div>

                <div className={estilos.modoFila}>
                  <span className={estilos.modoIcono}>
                    {modoNoche ? (
                      <Moon className={estilos.icono} aria-hidden="true" />
                    ) : (
                      <Sun className={estilos.icono} aria-hidden="true" />
                    )}
                  </span>
                  <span className={estilos.modoLabel}>Modo noche</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={modoNoche}
                    aria-label="Modo noche"
                    onClick={onAlternarModoNoche}
                    className={`${estilos.switch} ${modoNoche ? estilos.switchActivo : ""}`}
                  >
                    <span className={estilos.switchPerilla} aria-hidden="true" />
                  </button>
                </div>

                <div className={estilos.pie}>
                  <Link href="/dashboard" className={estilos.perfil} title="Ir al panel general">
                    <span className={estilos.avatar}>
                      <Image
                        src="/logo-iabogados.png"
                        alt=""
                        width={28}
                        height={28}
                        className="h-full w-full object-contain"
                        draggable={false}
                      />
                      <span className={estilos.estado} aria-hidden="true" />
                    </span>
                    <span className={estilos.perfilTexto}>
                      <span className={estilos.perfilNombre}>Asistente IAbogados</span>
                      <span className={estilos.perfilRol}>Cálculos con fuentes verificadas</span>
                    </span>
                    <ChevronsUpDown className={estilos.perfilChevron} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
