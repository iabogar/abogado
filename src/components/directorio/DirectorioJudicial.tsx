"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Landmark,
  Mail,
  MapPin,
  RefreshCw,
  Scale,
  Search,
  SearchX,
  ShieldCheck,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type {
  DespachoJudicial,
  FacetasDirectorio,
  RespuestaDirectorio,
} from "@/lib/directorio/tipos";
import styles from "./directorio.module.css";

interface Entidad {
  nombre: string;
  descripcion: string;
  url: string;
}

interface CategoriaEnlaces {
  titulo: string;
  Icono: LucideIcon;
  entidades: Entidad[];
}

const ENLACES_OFICIALES: CategoriaEnlaces[] = [
  {
    titulo: "Altas cortes y gobierno judicial",
    Icono: Scale,
    entidades: [
      {
        nombre: "Rama Judicial",
        descripcion: "Portal oficial del poder judicial colombiano: sedes, servicios, acuerdos y normatividad.",
        url: "https://www.ramajudicial.gov.co",
      },
      {
        nombre: "Corte Suprema de Justicia",
        descripcion: "Relatoría, providencias y comunicados de las salas civil, laboral, penal y plena.",
        url: "https://www.cortesuprema.gov.co",
      },
      {
        nombre: "Consejo de Estado",
        descripcion: "Jurisdicción de lo contencioso administrativo: sentencias, conceptos y normatividad.",
        url: "https://www.consejodeestado.gov.co",
      },
      {
        nombre: "Corte Constitucional",
        descripcion: "Sentencias de control de constitucionalidad, tutelas y relatoría.",
        url: "https://www.corteconstitucional.gov.co",
      },
      {
        nombre: "Consejo Superior de la Judicatura",
        descripcion: "Administración de la Rama Judicial, disciplina y acuerdos administrativos.",
        url: "https://www.ramajudicial.gov.co/web/consejo-superior-de-la-judicatura",
      },
    ],
  },
  {
    titulo: "Justicia y ministerio público",
    Icono: ShieldCheck,
    entidades: [
      {
        nombre: "Fiscalía General de la Nación",
        descripcion: "Noticias, transparencia, atención al usuario y servicios de la entidad.",
        url: "https://www.fiscalia.gov.co",
      },
      {
        nombre: "Procuraduría General de la Nación",
        descripcion: "Vigilancia del cumplimiento de la Constitución y las leyes, y actuación disciplinaria.",
        url: "https://www.procuraduria.gov.co",
      },
      {
        nombre: "Defensoría del Pueblo",
        descripcion: "Protección y promoción de los derechos humanos y defensa pública.",
        url: "https://www.defensoria.gov.co",
      },
      {
        nombre: "Ministerio de Justicia y del Derecho",
        descripcion: "Política pública de justicia, normatividad y servicios al ciudadano.",
        url: "https://www.minjusticia.gov.co",
      },
      {
        nombre: "INPEC",
        descripcion: "Instituto Nacional Penitenciario y Carcelario: establecimientos y servicios.",
        url: "https://www.inpec.gov.co",
      },
    ],
  },
  {
    titulo: "Notariado, registro y consulta de procesos",
    Icono: BookOpen,
    entidades: [
      {
        nombre: "Superintendencia de Notariado y Registro",
        descripcion: "Notarías, oficinas de registro de instrumentos públicos y trámites registrales.",
        url: "https://www.supernotariado.gov.co",
      },
      {
        nombre: "Registraduría Nacional del Estado Civil",
        descripcion: "Identificación, registro civil, certificados y trámites ciudadanos.",
        url: "https://www.registraduria.gov.co",
      },
      {
        nombre: "Consulta de procesos de la Rama Judicial",
        descripcion: "Consulta de actuaciones y estados de procesos judiciales en todo el país.",
        url: "https://consultaprocesos.ramajudicial.gov.co/",
      },
    ],
  },
  {
    titulo: "Consulta financiera, tributaria y estadística",
    Icono: Landmark,
    entidades: [
      {
        nombre: "Superintendencia Financiera de Colombia",
        descripcion: "Certificaciones de tasas de interés, usura, entidades vigiladas y normatividad.",
        url: "https://www.superfinanciera.gov.co",
      },
      {
        nombre: "Dirección de Impuestos y Aduanas Nacionales (DIAN)",
        descripcion: "Tributos, UVT, resoluciones, trámites y servicios tributarios.",
        url: "https://www.dian.gov.co",
      },
      {
        nombre: "Banco de la República",
        descripcion: "Estadísticas, series del IPC, tasas de interés y normatividad cambiaria.",
        url: "https://www.banrep.gov.co",
      },
      {
        nombre: "DANE",
        descripcion: "Estadísticas oficiales, IPC, población y encuestas.",
        url: "https://www.dane.gov.co",
      },
    ],
  },
];

const PASOS = [
  "Escribe el nombre del despacho, la ciudad o el código del despacho en el buscador.",
  "Filtra por departamento, ciudad o especialidad para acotar.",
  "Copia el correo oficial con un clic y úsalo para tu comunicación.",
];

const FAQ = [
  {
    pregunta: "¿Cómo encuentro el correo de un juzgado en Colombia?",
    respuesta:
      "Busca por el nombre del despacho, la ciudad o el código. Cada resultado muestra el correo oficial publicado por la Rama Judicial, listo para copiar.",
  },
  {
    pregunta: "¿De dónde salen estos correos?",
    respuesta:
      "Provienen del directorio oficial de cuentas de correo de la Rama Judicial de Colombia y se actualizan periódicamente.",
  },
  {
    pregunta: "¿Es gratis y necesito registrarme?",
    respuesta:
      "Es totalmente gratis y no requiere registro: puedes buscar y copiar cualquier correo sin crear una cuenta.",
  },
  {
    pregunta: "¿Puedo notificar o presentar memoriales a estos correos?",
    respuesta:
      "Sí. Son las cuentas oficiales que la Rama Judicial dispuso para recibir comunicaciones, tutelas, memoriales y notificaciones electrónicas de cada despacho.",
  },
];

const TAMANO_PAGINA = 20;

const formatearFecha = (iso: string | null) => {
  if (!iso) return "—";
  const fecha = new Date(`${iso.slice(0, 10)}T12:00:00`);
  if (Number.isNaN(fecha.getTime())) return iso;
  return fecha
    .toLocaleDateString("es-CO", { day: "numeric", month: "short", year: "numeric" })
    .replace(/\./g, "");
};

export default function DirectorioJudicial() {
  const [facetas, setFacetas] = useState<FacetasDirectorio | null>(null);
  const [cargandoFacetas, setCargandoFacetas] = useState(true);
  const [errorFacetas, setErrorFacetas] = useState(false);

  const [items, setItems] = useState<DespachoJudicial[]>([]);
  const [meta, setMeta] = useState<RespuestaDirectorio | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const [busqueda, setBusqueda] = useState("");
  const [termino, setTermino] = useState("");
  const [departamento, setDepartamento] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [especialidad, setEspecialidad] = useState("");
  const [pagina, setPagina] = useState(1);
  const [version, setVersion] = useState(0);
  const [copiado, setCopiado] = useState<string | null>(null);

  const resultadosRef = useRef<HTMLDivElement>(null);
  const temporizadorCopia = useRef<number | null>(null);

  // Filtros de ubicación y especialidad: se cargan al entrar y al cambiar de
  // departamento (las ciudades se reducen a las de ese departamento).
  useEffect(() => {
    const controlador = new AbortController();
    const cargarFacetas = async () => {
      setCargandoFacetas(true);
      setErrorFacetas(false);
      try {
        const qs = departamento ? `?departamento=${encodeURIComponent(departamento)}` : "";
        const res = await fetch(`/api/v1/directorio-judicial/facets${qs}`, {
          signal: controlador.signal,
          cache: "no-store",
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.message || "No se pudieron cargar los filtros.");
        setFacetas({
          departamentos: Array.isArray(data.departamentos) ? data.departamentos : [],
          ciudades: Array.isArray(data.ciudades) ? data.ciudades : [],
          especialidades: Array.isArray(data.especialidades) ? data.especialidades : [],
          totalCount: Number(data.totalCount) || 0,
          lastSyncDate: data.lastSyncDate ?? null,
        });
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setErrorFacetas(true);
      } finally {
        if (!controlador.signal.aborted) setCargandoFacetas(false);
      }
    };
    void cargarFacetas();
    return () => controlador.abort();
  }, [departamento, version]);

  // La búsqueda escrita se aplica con un pequeño retardo para no consultar en
  // cada pulsación.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setTermino(busqueda.trim());
      setPagina(1);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [busqueda]);

  // Resultados del directorio.
  useEffect(() => {
    const controlador = new AbortController();
    const cargarResultados = async () => {
      setCargando(true);
      setError("");
      try {
        const qs = new URLSearchParams({
          page: String(pagina),
          pageSize: String(TAMANO_PAGINA),
        });
        if (termino) qs.set("search", termino);
        if (departamento) qs.set("departamento", departamento);
        if (ciudad) qs.set("ciudad", ciudad);
        if (especialidad) qs.set("especialidad", especialidad);

        const res = await fetch(`/api/v1/directorio-judicial?${qs.toString()}`, {
          signal: controlador.signal,
          cache: "no-store",
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.message || "No se pudo cargar el directorio judicial.");
        }
        const respuesta = data as RespuestaDirectorio;
        setItems(Array.isArray(respuesta.items) ? respuesta.items : []);
        setMeta(respuesta);
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setError(
          err instanceof Error ? err.message : "No se pudo cargar el directorio judicial."
        );
        setItems([]);
        setMeta(null);
      } finally {
        if (!controlador.signal.aborted) setCargando(false);
      }
    };
    void cargarResultados();
    return () => controlador.abort();
  }, [termino, departamento, ciudad, especialidad, pagina, version]);

  useEffect(
    () => () => {
      if (temporizadorCopia.current) window.clearTimeout(temporizadorCopia.current);
    },
    []
  );

  const total = meta?.totalCount ?? facetas?.totalCount ?? 0;
  const inicio = meta && meta.totalCount > 0 ? (meta.page - 1) * meta.pageSize + 1 : 0;
  const fin = meta ? Math.min(meta.totalCount, meta.page * meta.pageSize) : 0;
  const hayFiltros = Boolean(
    busqueda.trim() || termino || departamento || ciudad || especialidad
  );
  const fechaCorte = formatearFecha(facetas?.lastSyncDate ?? null);

  const cambiarDepartamento = (valor: string) => {
    setDepartamento(valor);
    setCiudad("");
    setPagina(1);
  };

  const limpiarFiltros = () => {
    setBusqueda("");
    setTermino("");
    setDepartamento("");
    setCiudad("");
    setEspecialidad("");
    setPagina(1);
  };

  const irAPagina = (nuevaPagina: number) => {
    setPagina(nuevaPagina);
    window.requestAnimationFrame(() => {
      resultadosRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const seleccionarDepartamentoRegion = (valor: string) => {
    cambiarDepartamento(valor);
    window.requestAnimationFrame(() => {
      resultadosRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const copiarCorreo = useCallback(async (email: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
      } else {
        const area = document.createElement("textarea");
        area.value = email;
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        area.remove();
      }
      setCopiado(email);
      if (temporizadorCopia.current) window.clearTimeout(temporizadorCopia.current);
      temporizadorCopia.current = window.setTimeout(() => setCopiado(null), 1800);
    } catch {
      window.prompt("Copia el correo del despacho:", email);
    }
  }, []);

  return (
    <main className={styles.pagina}>
      <div className={styles.contenedor}>
        <header className={styles.encabezado}>
          <div>
            <p className={styles.saludo}>Directorio judicial · gratis y sin registro</p>
            <h1 className={styles.titulo}>Directorio de juzgados</h1>
            <p className={styles.subtitulo}>
              Encuentra el correo oficial de cualquier despacho de la Rama Judicial de Colombia.
              Busca por despacho, ciudad, especialidad o código.
            </p>
          </div>
          <div className={styles.botones}>
            <Link
              href="/dashboard/calculadoras"
              className={styles.botonRedondo}
              aria-label="Volver a calculadoras"
              title="Volver a calculadoras"
            >
              <ArrowLeft size={17} />
            </Link>
            <button
              type="button"
              onClick={() => setVersion((valor) => valor + 1)}
              className={`${styles.botonRedondo} ${styles.botonAcento}`}
              aria-label="Actualizar directorio"
              title="Actualizar directorio"
            >
              <RefreshCw size={16} />
            </button>
          </div>
        </header>

        {/* Héroe: total de despachos y estado de la última sincronización */}
        <section className={styles.heroe} aria-label="Resumen del directorio judicial">
          <div className={styles.heroeLiquido} style={{ height: "58%" }} aria-hidden="true" />
          <div className={styles.heroeContenido}>
            <div className={styles.heroeFila}>
              <span className={styles.heroeEtiqueta}>
                <Landmark size={15} aria-hidden="true" />
                Despachos en el directorio
              </span>
              <span className={styles.heroeRayo} aria-hidden="true">
                <Zap size={15} />
              </span>
            </div>
            <div className={styles.heroeCentro}>
              <p className={styles.heroeNumero}>
                {total > 0 ? total.toLocaleString("es-CO") : "—"}
                <small>despachos</small>
              </p>
              <div className={styles.heroeLado}>
                <span>Última actualización</span>
                <strong>{fechaCorte}</strong>
              </div>
            </div>
            <div className={styles.heroePie}>
              <span>
                <strong>{facetas?.departamentos.length ?? "—"}</strong> departamentos
              </span>
              <span>
                <strong>{facetas?.especialidades.length ?? "—"}</strong> especialidades
              </span>
              <span>
                <strong>{facetas?.ciudades.length ?? "—"}</strong> ciudades
              </span>
              <span>
                Correos oficiales de la <strong>Rama Judicial</strong>
              </span>
            </div>
          </div>
        </section>

        {/* Buscador y filtros */}
        <section
          className={`${styles.tarjeta} ${styles.buscador}`}
          aria-label="Buscar despachos judiciales"
        >
          <div className={styles.graficaCabecera}>
            <span className={styles.graficaIcono}>
              <Search size={15} />
            </span>
            <div>
              <h2>Encuentra tu despacho</h2>
              <p>
                Busca por nombre del despacho, ciudad, código o correo y filtra por departamento o
                especialidad.
              </p>
            </div>
          </div>

          <div className={styles.campos}>
            <label className={`${styles.campo} ${styles.campoBusqueda}`}>
              <span className={styles.campoEtiqueta}>Buscar despacho</span>
              <span className={styles.inputConIcono}>
                <Search size={15} aria-hidden="true" />
                <input
                  type="search"
                  value={busqueda}
                  onChange={(evento) => setBusqueda(evento.target.value)}
                  placeholder="Ej: Juzgado 001 Civil de Bogotá o 110013103001"
                  autoComplete="off"
                />
              </span>
            </label>

            <label className={styles.campo}>
              <span className={styles.campoEtiqueta}>Departamento</span>
              <span className={styles.selectConIcono}>
                <select
                  value={departamento}
                  onChange={(evento) => cambiarDepartamento(evento.target.value)}
                >
                  <option value="">Todos los departamentos</option>
                  {(facetas?.departamentos ?? []).map((nombre) => (
                    <option key={nombre} value={nombre}>
                      {nombre}
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} aria-hidden="true" />
              </span>
            </label>

            <label className={styles.campo}>
              <span className={styles.campoEtiqueta}>Ciudad</span>
              <span className={styles.selectConIcono}>
                <select
                  value={ciudad}
                  onChange={(evento) => {
                    setCiudad(evento.target.value);
                    setPagina(1);
                  }}
                  disabled={cargandoFacetas && !facetas}
                >
                  <option value="">Todas las ciudades</option>
                  {(facetas?.ciudades ?? []).map((nombre) => (
                    <option key={nombre} value={nombre}>
                      {nombre}
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} aria-hidden="true" />
              </span>
            </label>

            <label className={styles.campo}>
              <span className={styles.campoEtiqueta}>Especialidad</span>
              <span className={styles.selectConIcono}>
                <select
                  value={especialidad}
                  onChange={(evento) => {
                    setEspecialidad(evento.target.value);
                    setPagina(1);
                  }}
                >
                  <option value="">Todas las especialidades</option>
                  {(facetas?.especialidades ?? []).map((nombre) => (
                    <option key={nombre} value={nombre}>
                      {nombre}
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} aria-hidden="true" />
              </span>
            </label>
          </div>

          {errorFacetas && (
            <div className={styles.facetaAviso} role="alert">
              <span>No se pudieron cargar los filtros del directorio.</span>
              <button type="button" onClick={() => setVersion((valor) => valor + 1)}>
                Reintentar
              </button>
            </div>
          )}

          <div className={styles.buscadorPie}>
            <span>
              {hayFiltros
                ? "Puedes combinar la búsqueda con departamento, ciudad y especialidad."
                : "Escribe el nombre del juzgado, la ciudad o su código para empezar."}
            </span>
            {hayFiltros && (
              <button type="button" className={styles.botonLimpiar} onClick={limpiarFiltros}>
                Limpiar filtros
              </button>
            )}
          </div>
        </section>

        {/* Resultados */}
        <div className={styles.resultadoCabecera} ref={resultadosRef}>
          <div>
            <h2>{hayFiltros ? "Resultados de búsqueda" : "Correos de despachos judiciales"}</h2>
            <p aria-live="polite">
              {cargando
                ? "Buscando despachos…"
                : error
                  ? "No se pudieron cargar los resultados."
                  : meta && meta.totalCount > 0
                    ? `Mostrando ${inicio.toLocaleString("es-CO")}–${fin.toLocaleString("es-CO")} de ${total.toLocaleString("es-CO")} despachos`
                    : "Sin resultados"}
            </p>
          </div>
          {facetas?.lastSyncDate && (
            <span className={styles.insignia}>
              <RefreshCw size={12} aria-hidden="true" />
              Datos al {fechaCorte}
            </span>
          )}
        </div>

        {error ? (
          <div className={`${styles.tarjeta} ${styles.estadoCaja}`} role="alert">
            <span className={styles.estadoIcono}>
              <AlertTriangle size={22} />
            </span>
            <h3>No se pudo cargar el directorio</h3>
            <p>{error}</p>
            <button
              type="button"
              className={styles.botonReintentar}
              onClick={() => setVersion((valor) => valor + 1)}
            >
              Reintentar
            </button>
          </div>
        ) : cargando && items.length === 0 ? (
          <div
            className={`${styles.tarjeta} ${styles.estadoCaja}`}
            role="status"
            aria-live="polite"
          >
            <div className={styles.cargador} aria-hidden="true" />
            <p className={styles.estadoTexto}>Cargando despachos judiciales…</p>
          </div>
        ) : items.length === 0 ? (
          <div className={`${styles.tarjeta} ${styles.estadoCaja}`}>
            <span className={styles.estadoIcono}>
              <SearchX size={22} />
            </span>
            <h3>No se encontraron despachos con esos criterios.</h3>
            <p>Prueba con el nombre del juzgado, la ciudad, el código o quita algún filtro.</p>
            {hayFiltros && (
              <button type="button" className={styles.botonReintentar} onClick={limpiarFiltros}>
                Limpiar filtros
              </button>
            )}
          </div>
        ) : (
          <>
            <div
              className={`${styles.despachosGrid} ${cargando ? styles.gridCargando : ""}`}
              aria-busy={cargando}
            >
              {items.map((despacho, indice) => (
                <article
                  key={`${despacho.despachoCode}-${despacho.email}-${despacho.despacho}-${indice}`}
                  className={styles.despacho}
                >
                  <div className={styles.despachoTop}>
                    <span className={styles.despachoIcono} aria-hidden="true">
                      <Landmark size={17} />
                    </span>
                    <div className={styles.despachoTexto}>
                      <h3>{despacho.despacho}</h3>
                      <p className={styles.despachoUbicacion}>
                        <MapPin size={12} aria-hidden="true" />
                        <span>{[despacho.ciudad, despacho.departamento].filter(Boolean).join(", ")}</span>
                        {despacho.despachoCode && (
                          <span className={styles.codigo}>{despacho.despachoCode}</span>
                        )}
                      </p>
                    </div>
                  </div>

                  {(despacho.especialidad || despacho.tipoCuenta) && (
                    <div className={styles.despachoEtiquetas}>
                      {despacho.especialidad && (
                        <span className={styles.etiqueta}>{despacho.especialidad}</span>
                      )}
                      {despacho.tipoCuenta && (
                        <span className={`${styles.etiqueta} ${styles.etiquetaSuave}`}>
                          {despacho.tipoCuenta}
                        </span>
                      )}
                    </div>
                  )}

                  <div className={styles.correoFila}>
                    <span className={styles.correoCaja} title={despacho.email}>
                      <Mail size={14} aria-hidden="true" />
                      <span className={styles.correoTexto}>{despacho.email}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => void copiarCorreo(despacho.email)}
                      className={`${styles.botonCopiar} ${
                        copiado === despacho.email ? styles.botonCopiado : ""
                      }`}
                      aria-label={`Copiar correo de ${despacho.despacho}`}
                    >
                      {copiado === despacho.email ? (
                        <Check size={14} aria-hidden="true" />
                      ) : (
                        <Copy size={14} aria-hidden="true" />
                      )}
                      {copiado === despacho.email ? "Copiado" : "Copiar"}
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {meta && meta.totalPages > 1 && (
              <nav className={styles.paginacion} aria-label="Paginación de resultados">
                <button
                  type="button"
                  className={styles.botonPagina}
                  onClick={() => irAPagina(Math.max(1, meta.page - 1))}
                  disabled={!meta.hasPreviousPage || cargando}
                >
                  <ChevronLeft size={15} aria-hidden="true" />
                  Anterior
                </button>
                <span className={styles.paginaInfo}>
                  Página {meta.page.toLocaleString("es-CO")} de{" "}
                  {meta.totalPages.toLocaleString("es-CO")}
                </span>
                <button
                  type="button"
                  className={styles.botonPagina}
                  onClick={() => irAPagina(Math.min(meta.totalPages, meta.page + 1))}
                  disabled={!meta.hasNextPage || cargando}
                >
                  Siguiente
                  <ChevronRight size={15} aria-hidden="true" />
                </button>
              </nav>
            )}
          </>
        )}

        {/* Navegación por departamento */}
        <section
          className={`${styles.tarjeta} ${styles.regiones}`}
          aria-label="Navegar por departamento"
        >
          <div className={styles.graficaCabecera}>
            <span className={styles.graficaIcono}>
              <MapPin size={15} />
            </span>
            <div>
              <h2>Navega por departamento</h2>
              <p>Selecciona una región para ver sus despachos judiciales</p>
            </div>
          </div>
          <div className={styles.chips}>
            {(facetas?.departamentos ?? []).map((nombre) => (
              <button
                key={nombre}
                type="button"
                onClick={() => seleccionarDepartamentoRegion(nombre)}
                className={`${styles.chip} ${departamento === nombre ? styles.chipActivo : ""}`}
                aria-pressed={departamento === nombre}
              >
                {nombre}
              </button>
            ))}
            {!facetas && cargandoFacetas && (
              <span className={styles.chipsCargando}>Cargando departamentos…</span>
            )}
            {errorFacetas && !facetas && (
              <button
                type="button"
                className={styles.chip}
                onClick={() => setVersion((valor) => valor + 1)}
              >
                Reintentar filtros
              </button>
            )}
          </div>
          <p className={styles.regionesNota}>
            Los departamentos y especialidades corresponden a los registros del directorio
            sincronizado{fechaCorte !== "—" ? ` al ${fechaCorte}` : ""}.
          </p>
        </section>

        {/* Explicación y preguntas frecuentes */}
        <section className={styles.infoGrid} aria-label="Cómo buscar y preguntas frecuentes">
          <article className={`${styles.tarjeta} ${styles.infoTarjeta}`}>
            <div className={styles.graficaCabecera}>
              <span className={styles.graficaIcono}>
                <BookOpen size={15} />
              </span>
              <div>
                <h2>Cómo buscar el correo de un juzgado</h2>
                <p>Tres pasos para encontrar y copiar el correo oficial</p>
              </div>
            </div>
            <p className={styles.parrafo}>
              Este directorio reúne las cuentas de correo electrónico oficiales de los juzgados,
              tribunales y altas cortes de la Rama Judicial de Colombia. Es la herramienta para
              encontrar rápido el correo de un despacho cuando necesitas presentar una tutela, un
              derecho de petición, un memorial o recibir notificaciones electrónicas. Cubre todos
              los departamentos —de Amazonas a La Guajira— y las principales especialidades:
              civil, penal, laboral, familia, administrativo y promiscuo.
            </p>
            <ol className={styles.pasos}>
              {PASOS.map((paso, indice) => (
                <li key={paso}>
                  <span className={styles.pasoNumero}>{indice + 1}</span>
                  <span>{paso}</span>
                </li>
              ))}
            </ol>
          </article>

          <article className={`${styles.tarjeta} ${styles.infoTarjeta}`}>
            <div className={styles.graficaCabecera}>
              <span className={styles.graficaIcono}>
                <Scale size={15} />
              </span>
              <div>
                <h2>Preguntas frecuentes</h2>
                <p>Lo que debes saber antes de escribir a un despacho</p>
              </div>
            </div>
            <div className={styles.faqLista}>
              {FAQ.map((item) => (
                <details key={item.pregunta} className={styles.faqItem}>
                  <summary>
                    <span>{item.pregunta}</span>
                    <ChevronDown size={15} aria-hidden="true" />
                  </summary>
                  <p>{item.respuesta}</p>
                </details>
              ))}
            </div>
          </article>
        </section>

        {/* Enlaces oficiales */}
        <div className={styles.seccionTitulo}>
          <h2>Enlaces oficiales de la Rama Judicial y entidades de justicia</h2>
          <span>Accesos directos a corporaciones, entidades y fuentes de consulta</span>
        </div>
        <section className={styles.enlacesGrid}>
          {ENLACES_OFICIALES.map((categoria) => {
            const Icono = categoria.Icono;
            return (
              <article key={categoria.titulo} className={`${styles.tarjeta} ${styles.categoria}`}>
                <div className={styles.graficaCabecera}>
                  <span className={styles.graficaIcono}>
                    <Icono size={15} />
                  </span>
                  <div>
                    <h2>{categoria.titulo}</h2>
                    <p>{categoria.entidades.length} entidades</p>
                  </div>
                </div>
                <ul className={styles.enlacesLista}>
                  {categoria.entidades.map((entidad) => (
                    <li key={entidad.nombre}>
                      <a
                        href={entidad.url}
                        target="_blank"
                        rel="noreferrer"
                        className={styles.enlaceItem}
                      >
                        <span className={styles.enlaceTexto}>
                          <span className={styles.enlaceNombre}>{entidad.nombre}</span>
                          <span className={styles.enlaceDesc}>{entidad.descripcion}</span>
                        </span>
                        <ExternalLink
                          size={14}
                          className={styles.enlaceIcono}
                          aria-hidden="true"
                        />
                      </a>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </section>

        <p className={styles.aviso}>
          Directorio informativo de acceso a sitios oficiales y a los correos publicados por la
          Rama Judicial. Los datos y enlaces pueden cambiar; verifica siempre la sede, el canal
          oficial y la competencia de la entidad antes de radicar una actuación. Este directorio
          no sustituye los sistemas oficiales de consulta de procesos.
        </p>
      </div>
    </main>
  );
}
