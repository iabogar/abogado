"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Info,
  MessageSquareText,
  Moon,
  Search,
  Sparkles,
  Sun,
  Users,
  Workflow,
  X,
} from "lucide-react";
import {
  ESPECIALISTAS_FIRMA,
  NUCLEOS_FIRMA,
  type EspecialistaFirma,
  type NucleoFirmaId,
} from "@/lib/firma-juridica";
import estilos from "./IndiceEspecialistas.module.css";

const CLAVE_MODO_NOCHE = "firma_indice_modo_noche";

// Etiquetas cortas para la fila del grupo; el nombre completo del núcleo queda
// como aria-label y como title para no perder información.
const ETIQUETA_NUCLEO: Record<NucleoFirmaId, string> = {
  especialistas: "Especialistas",
  operaciones: "Operaciones",
  adicionales: "Adicionales",
};

const ATAJOS = [
  { href: "#espacio-trabajo", label: "Espacio de trabajo", icono: MessageSquareText },
  { href: "#rutas-trabajo", label: "Rutas de trabajo", icono: Workflow },
  { href: "#como-funciona", label: "Cómo funciona", icono: Info },
];

function IconoNucleo({ id }: { id: NucleoFirmaId }) {
  if (id === "especialistas") return <Users className={estilos.icono} aria-hidden="true" />;
  if (id === "operaciones") return <Workflow className={estilos.icono} aria-hidden="true" />;
  return <Sparkles className={estilos.icono} aria-hidden="true" />;
}

interface Props {
  items: EspecialistaFirma[];
  seleccionadoId: string;
  onElegir: (id: string) => void;
  busqueda: string;
  onBuscar: (valor: string) => void;
  colapsado: boolean;
  onToggleColapsado: () => void;
}

export default function IndiceEspecialistas({
  items,
  seleccionadoId,
  onElegir,
  busqueda,
  onBuscar,
  colapsado,
  onToggleColapsado,
}: Props) {
  const [cerrados, setCerrados] = useState<Record<string, boolean>>({});
  const [modoNoche, setModoNoche] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const enfoquePendiente = useRef(false);

  // Preferencia de modo noche guardada en este dispositivo. Se lee después de
  // montar (fuera del primer render) para no romper la hidratación.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        setModoNoche(window.localStorage.getItem(CLAVE_MODO_NOCHE) === "1");
      } catch {
        /* almacenamiento no disponible: se queda en modo día */
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const alternarModoNoche = () => {
    setModoNoche((previo) => {
      const siguiente = !previo;
      try {
        window.localStorage.setItem(CLAVE_MODO_NOCHE, siguiente ? "1" : "0");
      } catch {
        /* sin persistencia */
      }
      return siguiente;
    });
  };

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

  // Atajo del reel: ⌘K / Ctrl+K lleva el foco al buscador del índice.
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
      aria-label="Índice de especialidades"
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
              aria-label="Expandir índice de especialidades"
              aria-expanded={false}
              title="Expandir índice de especialidades"
              className={estilos.botonExpandir}
            >
              <span className={estilos.expandirCirculo}>
                <ChevronRight className={estilos.icono} aria-hidden="true" />
              </span>
              <span className={estilos.etiquetaVertical}>Especialidades</span>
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
                  <p className={estilos.marcaTitulo}>Firma Jurídica</p>
                  <p className={estilos.marcaSub}>
                    IAbogados · {ESPECIALISTAS_FIRMA.length} especialistas
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onToggleColapsado}
                  aria-label="Colapsar índice de especialidades"
                  aria-expanded
                  title="Colapsar índice de especialidades"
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
                  placeholder="Buscar especialista…"
                  aria-label="Buscar especialista o materia"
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
                <p className={estilos.seccion}>Núcleos</p>
                {items.length === 0 ? (
                  <p className={estilos.vacio}>Sin especialistas para esa búsqueda.</p>
                ) : (
                  <ul className={estilos.lista}>
                    {NUCLEOS_FIRMA.map((nucleo) => {
                      const lista = items.filter((esp) => esp.nucleo === nucleo.id);
                      if (lista.length === 0) return null;
                      const cerrado = Boolean(cerrados[nucleo.id]);
                      const contieneActivo = lista.some((esp) => esp.id === seleccionadoId);
                      return (
                        <li key={nucleo.id} className={estilos.grupo}>
                          <button
                            type="button"
                            onClick={() =>
                              setCerrados((previo) => ({
                                ...previo,
                                [nucleo.id]: !previo[nucleo.id],
                              }))
                            }
                            aria-expanded={!cerrado}
                            aria-label={`${nucleo.titulo} (${lista.length})`}
                            title={nucleo.titulo}
                            className={`${estilos.grupoBoton} ${
                              contieneActivo ? estilos.grupoBotonActivo : ""
                            }`}
                          >
                            <span className={estilos.grupoIcono}>
                              <IconoNucleo id={nucleo.id} />
                            </span>
                            <span className={estilos.grupoLabel}>{ETIQUETA_NUCLEO[nucleo.id]}</span>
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
                              {lista.map((esp) => {
                                const activo = esp.id === seleccionadoId;
                                return (
                                  <li key={esp.id}>
                                    <button
                                      type="button"
                                      onClick={() => onElegir(esp.id)}
                                      aria-current={activo ? "true" : undefined}
                                      title={esp.area}
                                      className={`${estilos.especialista} ${
                                        activo ? estilos.especialistaActivo : ""
                                      }`}
                                    >
                                      <span
                                        className={estilos.punto}
                                        style={{
                                          background: esp.color,
                                          boxShadow: `0 0 9px ${esp.color}`,
                                        }}
                                        aria-hidden="true"
                                      />
                                      <span className={estilos.especialistaNombre}>
                                        {esp.nombre}
                                      </span>
                                    </button>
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
                      <a key={atajo.href} href={atajo.href} className={estilos.atajo}>
                        <span className={estilos.atajoIcono}>
                          <Icono className={estilos.icono} aria-hidden="true" />
                        </span>
                        <span className={estilos.atajoLabel}>{atajo.label}</span>
                      </a>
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
                    onClick={alternarModoNoche}
                    className={`${estilos.switch} ${modoNoche ? estilos.switchActivo : ""}`}
                  >
                    <span className={estilos.switchPerilla} aria-hidden="true" />
                  </button>
                </div>

                <div className={estilos.pie}>
                  <a
                    href="#espacio-trabajo"
                    className={estilos.perfil}
                    title="Ir al espacio de trabajo"
                  >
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
                      <span className={estilos.perfilRol}>Con fuentes verificadas</span>
                    </span>
                    <ChevronsUpDown className={estilos.perfilChevron} aria-hidden="true" />
                  </a>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
