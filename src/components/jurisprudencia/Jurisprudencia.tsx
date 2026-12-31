"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Database,
  Download,
  ExternalLink,
  FileText,
  Gavel,
  Info,
  Library,
  Loader2,
  Search,
  X,
  type LucideIcon,
} from "lucide-react";
import type {
  DocumentoJurisprudencia,
  FilaInventario,
  FuenteJuridica,
  Providencia,
  RespuestaInventario,
} from "@/lib/jurisprudencia/tipos";
import {
  formatearMateria,
  normalizarTexto,
  resumirTexto,
} from "@/lib/jurisprudencia/texto";
import styles from "./jurisprudencia.module.css";

type Pestana = "providencias" | "fuentes" | "inventario" | "documentos";

interface PestanaConfig {
  id: Pestana;
  label: string;
  icono: LucideIcon;
}

const PESTANAS: PestanaConfig[] = [
  { id: "providencias", label: "Providencias", icono: Gavel },
  { id: "fuentes", label: "Fuentes jurídicas", icono: Library },
  { id: "inventario", label: "Inventario SUIN-Juriscol", icono: Database },
  { id: "documentos", label: "Documentos", icono: FileText },
];

const FORMATO_NUMERO = new Intl.NumberFormat("es-CO");

function esPestana(valor: string | undefined): valor is Pestana {
  return valor === "providencias" || valor === "fuentes" || valor === "inventario" || valor === "documentos";
}

function valorVisible(valor: string | undefined | null): string {
  const limpio = String(valor ?? "").trim();
  if (!limpio || limpio === "NULL") return "—";
  return limpio;
}

function etiquetaNorma(fila: FilaInventario): string {
  const partes = [fila.tipo, fila.numero, fila.anio ? `de ${fila.anio}` : ""]
    .map((parte) => parte.trim())
    .filter((parte) => parte && parte !== "NULL");
  return partes.length ? partes.join(" ") : `Registro ${fila.n}`;
}

function esNumeroTruncado(numero: string): boolean {
  return /^[+-]?\d+(?:[.,]\d+)?E[+-]\d+$/i.test(numero.trim());
}

function urlFuenteNorma(fila: FilaInventario): string {
  if (fila.url_fuente) return fila.url_fuente;
  const etiqueta = etiquetaNorma(fila);
  const terminos = esNumeroTruncado(fila.numero)
    ? [fila.tipo, fila.entidad, fila.anio]
        .map((parte) => parte.trim())
        .filter((parte) => parte && parte !== "NULL")
        .join(" ")
    : `"${etiqueta}"`;
  const consulta = `site:suin-juriscol.gov.co ${terminos}`;
  return `https://www.google.com/search?q=${encodeURIComponent(consulta)}`;
}

interface Props {
  providencias: Providencia[];
  fuentes: FuenteJuridica[];
  documentos: DocumentoJurisprudencia[];
  totalInventario: number;
  tabInicial?: string;
}

export default function Jurisprudencia({
  providencias,
  fuentes,
  documentos,
  totalInventario,
  tabInicial,
}: Props) {
  const [tab, setTab] = useState<Pestana>(() => (esPestana(tabInicial) ? tabInicial : "providencias"));

  // ----- Providencias -----
  const [qProv, setQProv] = useState("");
  const [tipoProv, setTipoProv] = useState("todos");
  const tiposProv = useMemo(
    () => Array.from(new Set(providencias.map((p) => p.tipo_titulo))).sort((a, b) => a.localeCompare(b, "es")),
    [providencias]
  );
  const providenciasFiltradas = useMemo(() => {
    const palabras = normalizarTexto(qProv).split(/\s+/).filter(Boolean);
    return providencias.filter((p) => {
      if (tipoProv !== "todos" && p.tipo_titulo !== tipoProv) return false;
      if (!palabras.length) return true;
      const texto = normalizarTexto(
        [
          p.numero,
          p.numero_oficial,
          p.referencia,
          p.expediente,
          p.ponente,
          p.sala,
          p.actuacion,
          p.fecha,
          p.fecha_publicacion,
          p.decision,
          p.derechos,
          p.derechos_invocados,
          p.instancias,
        ].join(" ")
      );
      return palabras.every((palabra) => texto.includes(palabra));
    });
  }, [providencias, qProv, tipoProv]);

  // ----- Fuentes jurídicas -----
  const [qFuente, setQFuente] = useState("");
  const [catFuente, setCatFuente] = useState("todas");
  const categoriasFuente = useMemo(() => {
    const conteo = new Map<string, number>();
    for (const fuente of fuentes) {
      conteo.set(fuente.categoria, (conteo.get(fuente.categoria) ?? 0) + 1);
    }
    return Array.from(conteo.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "es"))
      .map(([nombre, total]) => ({ nombre, total }));
  }, [fuentes]);
  const fuentesFiltradas = useMemo(() => {
    const palabras = normalizarTexto(qFuente).split(/\s+/).filter(Boolean);
    return fuentes.filter((f) => {
      if (catFuente !== "todas" && f.categoria !== catFuente) return false;
      if (!palabras.length) return true;
      const texto = normalizarTexto(`${f.n} ${f.nombre} ${f.descripcion} ${f.categoria} ${f.url}`);
      return palabras.every((palabra) => texto.includes(palabra));
    });
  }, [fuentes, qFuente, catFuente]);

  // ----- Inventario SUIN-Juriscol -----
  const [invQ, setInvQ] = useState("");
  const [invQDebounced, setInvQDebounced] = useState("");
  const [invTipo, setInvTipo] = useState("");
  const [invVigencia, setInvVigencia] = useState("");
  const [invSector, setInvSector] = useState("");
  const [invPagina, setInvPagina] = useState(1);
  const [invPaginas, setInvPaginas] = useState(1);
  const [invTotal, setInvTotal] = useState(totalInventario);
  const [invTamanoPagina, setInvTamanoPagina] = useState(25);
  const [invFilas, setInvFilas] = useState<FilaInventario[]>([]);
  const [invOpciones, setInvOpciones] = useState<RespuestaInventario["opciones"]>({
    tipos: [],
    vigencias: [],
    sectores: [],
  });
  const [invCargando, setInvCargando] = useState(false);
  const [invError, setInvError] = useState("");
  const invResultadosRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setInvQDebounced(invQ);
      setInvPagina(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [invQ]);

  useEffect(() => {
    if (tab !== "inventario") return;
    const controlador = new AbortController();
    const cargar = async () => {
      setInvCargando(true);
      setInvError("");
      try {
        const qs = new URLSearchParams({
          page: String(invPagina),
          pageSize: "25",
        });
        if (invQDebounced.trim()) qs.set("q", invQDebounced.trim());
        if (invTipo) qs.set("tipo", invTipo);
        if (invVigencia) qs.set("vigencia", invVigencia);
        if (invSector) qs.set("sector", invSector);

        const res = await fetch(`/api/v1/jurisprudencia/inventario?${qs.toString()}`, {
          signal: controlador.signal,
        });
        if (!res.ok) throw new Error("Error de consulta");
        const data = (await res.json()) as RespuestaInventario;
        if (controlador.signal.aborted) return;
        setInvFilas(data.filas);
        setInvTotal(data.total);
        setInvPaginas(data.totalPages);
        setInvTamanoPagina(data.pageSize);
        setInvOpciones(data.opciones);
        if (data.page !== invPagina) setInvPagina(data.page);
      } catch (error) {
        if ((error as Error).name !== "AbortError") {
          setInvError("No se pudo consultar el inventario. Intenta de nuevo.");
        }
      } finally {
        if (!controlador.signal.aborted) setInvCargando(false);
      }
    };
    cargar();
    return () => controlador.abort();
  }, [tab, invQDebounced, invTipo, invVigencia, invSector, invPagina]);

  const cambiarTab = (nuevo: Pestana) => {
    setTab(nuevo);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", nuevo);
      window.history.replaceState(null, "", `${url.pathname}?${url.searchParams.toString()}`);
    }
  };

  const limpiarInventario = () => {
    setInvQ("");
    setInvQDebounced("");
    setInvTipo("");
    setInvVigencia("");
    setInvSector("");
    setInvPagina(1);
  };

  const irPaginaInventario = (pagina: number) => {
    if (pagina < 1 || pagina > invPaginas || pagina === invPagina) return;
    setInvPagina(pagina);
    if (typeof window !== "undefined") {
      window.requestAnimationFrame(() =>
        invResultadosRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
      );
    }
  };

  const hayFiltrosInventario = Boolean(invQ.trim() || invTipo || invVigencia || invSector);
  const inicioRango = invTotal === 0 ? 0 : (invPagina - 1) * invTamanoPagina + 1;
  const finRango = Math.min(invPagina * invTamanoPagina, invTotal);

  const contadores: Record<Pestana, string> = {
    providencias: FORMATO_NUMERO.format(providencias.length),
    fuentes: FORMATO_NUMERO.format(fuentes.length),
    inventario: FORMATO_NUMERO.format(totalInventario),
    documentos: FORMATO_NUMERO.format(documentos.length),
  };

  return (
    <main className={styles.pagina}>
      <div className={styles.contenedor}>
        <header className={styles.encabezado}>
          <div>
            <p className={styles.saludo}>Investigación jurídica</p>
            <h1 className={styles.titulo}>Jurisprudencia</h1>
            <p className={styles.subtitulo}>
              Providencias de la Corte Constitucional, catálogo de fuentes jurídicas oficiales e inventario
              legislativo de SUIN-Juriscol, con fichas de consulta y acceso directo a los documentos.
            </p>
          </div>
          <div className={styles.botones}>
            <Link
              href="/dashboard"
              className={styles.botonRedondo}
              aria-label="Volver al dashboard"
              title="Volver al dashboard"
            >
              <ArrowLeft size={17} />
            </Link>
          </div>
        </header>

        <section className={styles.resumen} aria-label="Resumen del contenido">
          <button
            type="button"
            className={styles.tarjetaResumen}
            onClick={() => cambiarTab("providencias")}
            aria-label={`Ver ${providencias.length} providencias`}
          >
            <span className={styles.resumenIcono}>
              <Gavel size={19} />
            </span>
            <span className={styles.resumenNumero}>{contadores.providencias}</span>
            <span className={styles.resumenTexto}>Providencias de la Corte Constitucional</span>
          </button>
          <button
            type="button"
            className={styles.tarjetaResumen}
            onClick={() => cambiarTab("fuentes")}
            aria-label={`Ver ${fuentes.length} fuentes jurídicas`}
          >
            <span className={styles.resumenIcono}>
              <Library size={19} />
            </span>
            <span className={styles.resumenNumero}>{contadores.fuentes}</span>
            <span className={styles.resumenTexto}>Fuentes jurídicas catalogadas</span>
          </button>
          <button
            type="button"
            className={styles.tarjetaResumen}
            onClick={() => cambiarTab("inventario")}
            aria-label={`Ver ${totalInventario} registros del inventario`}
          >
            <span className={styles.resumenIcono}>
              <Database size={19} />
            </span>
            <span className={styles.resumenNumero}>{contadores.inventario}</span>
            <span className={styles.resumenTexto}>Registros SUIN-Juriscol (15 partes)</span>
          </button>
          <button
            type="button"
            className={styles.tarjetaResumen}
            onClick={() => cambiarTab("documentos")}
            aria-label={`Ver ${documentos.length} documentos descargables`}
          >
            <span className={styles.resumenIcono}>
              <FileText size={19} />
            </span>
            <span className={styles.resumenNumero}>{contadores.documentos}</span>
            <span className={styles.resumenTexto}>Documentos PDF descargables</span>
          </button>
        </section>

        <nav className={styles.pestanas} role="tablist" aria-label="Secciones de jurisprudencia">
          {PESTANAS.map((pestana) => {
            const Icono = pestana.icono;
            const activa = tab === pestana.id;
            return (
              <button
                key={pestana.id}
                type="button"
                role="tab"
                id={`pestana-${pestana.id}`}
                aria-selected={activa}
                aria-controls={`panel-${pestana.id}`}
                className={`${styles.pestana} ${activa ? styles.pestanaActiva : ""}`}
                onClick={() => cambiarTab(pestana.id)}
              >
                <Icono size={16} />
                <span>{pestana.label}</span>
                <span className={styles.pestanaContador}>{contadores[pestana.id]}</span>
              </button>
            );
          })}
        </nav>

        {/* ===================== PROVIDENCIAS ===================== */}
        {tab === "providencias" && (
          <section
            role="tabpanel"
            id="panel-providencias"
            aria-labelledby="pestana-providencias"
            className={styles.panel}
          >
            <div className={styles.barraFiltros}>
              <div className={styles.campoBusqueda}>
                <Search size={17} aria-hidden="true" />
                <input
                  type="search"
                  value={qProv}
                  onChange={(e) => setQProv(e.target.value)}
                  placeholder="Buscar por número, expediente, ponente, tema o texto de la decisión..."
                  aria-label="Buscar providencias"
                />
                {qProv && (
                  <button
                    type="button"
                    className={styles.limpiarCampo}
                    onClick={() => setQProv("")}
                    aria-label="Limpiar búsqueda de providencias"
                    title="Limpiar búsqueda"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>
              <select
                className={styles.selector}
                value={tipoProv}
                onChange={(e) => setTipoProv(e.target.value)}
                aria-label="Filtrar por tipo de providencia"
              >
                <option value="todos">Todos los tipos</option>
                {tiposProv.map((tipo) => (
                  <option key={tipo} value={tipo}>
                    {tipo}
                  </option>
                ))}
              </select>
            </div>

            <p className={styles.contadorResultados} aria-live="polite">
              Mostrando {providenciasFiltradas.length} de {providencias.length} providencias
            </p>

            {providenciasFiltradas.length === 0 ? (
              <div className={styles.vacio}>
                <Search size={26} aria-hidden="true" />
                <h3>Sin resultados</h3>
                <p>No se encontraron providencias con esos criterios. Prueba con otros términos.</p>
                <button
                  type="button"
                  className={styles.botonSecundario}
                  onClick={() => {
                    setQProv("");
                    setTipoProv("todos");
                  }}
                >
                  Limpiar búsqueda
                </button>
              </div>
            ) : (
              <div className={styles.listaProvidencias}>
                {providenciasFiltradas.map((p) => (
                  <article key={p.id} className={styles.tarjetaProvidencia}>
                    <div className={styles.cabeceraTarjeta}>
                      <div className={styles.etiquetas}>
                        <span
                          className={`${styles.insignia} ${
                            p.codigo_tipo === "A" ? styles.insigniaAuto : styles.insigniaSentencia
                          }`}
                        >
                          {p.tipo_titulo}
                        </span>
                        {p.actuacion && <span className={styles.insigniaSuave}>{p.actuacion}</span>}
                      </div>
                      <span className={styles.fecha}>{p.fecha || p.anio}</span>
                    </div>
                    <h3 className={styles.tituloProvidencia}>
                      <Link href={`/dashboard/jurisprudencia/providencias/${p.id}`}>
                        {p.tipo_titulo} {p.numero}
                      </Link>
                    </h3>
                    <p className={styles.metaProvidencia}>
                      <span>Expediente / referencia: {p.expediente || p.referencia}</span>
                      {p.ponente && <span>Ponente: {p.ponente}</span>}
                      {p.sala && <span>{p.sala}</span>}
                    </p>
                    <p className={styles.extracto}>{resumirTexto(p.decision, 340)}</p>
                    <div className={styles.accionesTarjeta}>
                      <Link
                        href={`/dashboard/jurisprudencia/providencias/${p.id}`}
                        className={styles.botonPrimario}
                      >
                        Ver ficha <ChevronRight size={15} aria-hidden="true" />
                      </Link>
                      <a
                        href={p.url_oficial}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.botonSecundario}
                      >
                        Documento oficial <ExternalLink size={14} aria-hidden="true" />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ===================== FUENTES ===================== */}
        {tab === "fuentes" && (
          <section
            role="tabpanel"
            id="panel-fuentes"
            aria-labelledby="pestana-fuentes"
            className={styles.panel}
          >
            <div className={styles.barraFiltros}>
              <div className={styles.campoBusqueda}>
                <Search size={17} aria-hidden="true" />
                <input
                  type="search"
                  value={qFuente}
                  onChange={(e) => setQFuente(e.target.value)}
                  placeholder="Buscar entidad, fuente o tipo de documento (por ejemplo: corte, laudos, contraloría)..."
                  aria-label="Buscar fuentes jurídicas"
                />
                {qFuente && (
                  <button
                    type="button"
                    className={styles.limpiarCampo}
                    onClick={() => setQFuente("")}
                    aria-label="Limpiar búsqueda de fuentes"
                    title="Limpiar búsqueda"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>
            </div>

            <div className={styles.filtrosCategoria} role="group" aria-label="Filtrar por categoría">
              <button
                type="button"
                className={`${styles.chipCategoria} ${catFuente === "todas" ? styles.chipCategoriaActiva : ""}`}
                onClick={() => setCatFuente("todas")}
                aria-pressed={catFuente === "todas"}
              >
                Todas <span>{fuentes.length}</span>
              </button>
              {categoriasFuente.map((categoria) => (
                <button
                  key={categoria.nombre}
                  type="button"
                  className={`${styles.chipCategoria} ${
                    catFuente === categoria.nombre ? styles.chipCategoriaActiva : ""
                  }`}
                  onClick={() => setCatFuente(categoria.nombre)}
                  aria-pressed={catFuente === categoria.nombre}
                >
                  {categoria.nombre} <span>{categoria.total}</span>
                </button>
              ))}
            </div>

            <p className={styles.contadorResultados} aria-live="polite">
              Mostrando {fuentesFiltradas.length} de {fuentes.length} fuentes jurídicas
            </p>

            {fuentesFiltradas.length === 0 ? (
              <div className={styles.vacio}>
                <Library size={26} aria-hidden="true" />
                <h3>Sin resultados</h3>
                <p>No se encontraron fuentes con esos criterios. Prueba con otra categoría o término.</p>
                <button
                  type="button"
                  className={styles.botonSecundario}
                  onClick={() => {
                    setQFuente("");
                    setCatFuente("todas");
                  }}
                >
                  Limpiar filtros
                </button>
              </div>
            ) : (
              <div className={styles.gridFuentes}>
                {fuentesFiltradas.map((f) => (
                  <article key={f.id} className={styles.tarjetaFuente}>
                    <div className={styles.fuenteCabecera}>
                      <span className={styles.numeroFuente}>#{String(f.n).padStart(2, "0")}</span>
                      <span className={styles.insigniaSuave}>{f.categoria}</span>
                    </div>
                    <h3 className={styles.tituloFuente}>
                      <Link href={`/dashboard/jurisprudencia/fuentes/${f.id}`}>{f.nombre}</Link>
                    </h3>
                    <p className={styles.descripcionFuente}>{f.descripcion}</p>
                    <div className={styles.accionesTarjeta}>
                      <Link
                        href={`/dashboard/jurisprudencia/fuentes/${f.id}`}
                        className={styles.botonPrimario}
                      >
                        Ver ficha <ChevronRight size={15} aria-hidden="true" />
                      </Link>
                      {f.url && (
                        <a
                          href={f.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.botonSecundario}
                        >
                          Portal oficial <ExternalLink size={14} aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ===================== INVENTARIO ===================== */}
        {tab === "inventario" && (
          <section
            role="tabpanel"
            id="panel-inventario"
            aria-labelledby="pestana-inventario"
            className={styles.panel}
          >
            <div className={styles.aviso}>
              <Info size={17} aria-hidden="true" />
              <p>
                Inventario de registros del conjunto de datos de SUIN-Juriscol (15 partes, 89.366 registros). Es un inventario de registros, no un certificado de vigencia.{" "}
                <Link href="/dashboard/jurisprudencia/documentos/inventario-suin-juriscol-parte-1">
                  Ver ficha y PDF del inventario
                </Link>
                .
              </p>
            </div>

            <div className={styles.filtrosInventario}>
              <div className={styles.campoBusqueda}>
                <Search size={17} aria-hidden="true" />
                <input
                  type="search"
                  value={invQ}
                  onChange={(e) => setInvQ(e.target.value)}
                  placeholder="Buscar por norma, número, año, entidad o materia..."
                  aria-label="Buscar en el inventario SUIN-Juriscol"
                />
                {invQ && (
                  <button
                    type="button"
                    className={styles.limpiarCampo}
                    onClick={() => setInvQ("")}
                    aria-label="Limpiar búsqueda del inventario"
                    title="Limpiar búsqueda"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>
              <select
                className={styles.selector}
                value={invTipo}
                onChange={(e) => {
                  setInvTipo(e.target.value);
                  setInvPagina(1);
                }}
                aria-label="Filtrar por tipo de norma"
              >
                <option value="">Todos los tipos</option>
                {invOpciones.tipos.map((tipo) => (
                  <option key={tipo} value={tipo}>
                    {valorVisible(tipo)}
                  </option>
                ))}
              </select>
              <select
                className={styles.selector}
                value={invVigencia}
                onChange={(e) => {
                  setInvVigencia(e.target.value);
                  setInvPagina(1);
                }}
                aria-label="Filtrar por vigencia"
              >
                <option value="">Todas las vigencias</option>
                {invOpciones.vigencias.map((vigencia) => (
                  <option key={vigencia} value={vigencia}>
                    {valorVisible(vigencia)}
                  </option>
                ))}
              </select>
              <select
                className={styles.selector}
                value={invSector}
                onChange={(e) => {
                  setInvSector(e.target.value);
                  setInvPagina(1);
                }}
                aria-label="Filtrar por sector"
              >
                <option value="">Todos los sectores</option>
                {invOpciones.sectores.map((sector) => (
                  <option key={sector} value={sector}>
                    {valorVisible(sector)}
                  </option>
                ))}
              </select>
              {hayFiltrosInventario && (
                <button type="button" className={styles.botonLimpiar} onClick={limpiarInventario}>
                  Limpiar filtros
                </button>
              )}
            </div>

            <div ref={invResultadosRef} className={styles.resultadosInventario}>
              <div className={styles.inventarioCabecera}>
                <p className={styles.contadorResultados} aria-live="polite">
                  {invTotal === 0
                    ? "Sin registros"
                    : `Mostrando ${FORMATO_NUMERO.format(inicioRango)}–${FORMATO_NUMERO.format(finRango)} de ${FORMATO_NUMERO.format(invTotal)} registros`}
                </p>
                {invCargando && (
                  <span className={styles.cargandoTexto}>
                    <Loader2 size={15} className={styles.girando} aria-hidden="true" /> Buscando…
                  </span>
                )}
              </div>

              {invError && (
                <div className={styles.avisoError}>
                  <AlertTriangle size={17} aria-hidden="true" />
                  <p>{invError}</p>
                </div>
              )}

              <div className={styles.tablaContenedor}>
                <table className={styles.tabla}>
                  <thead>
                    <tr>
                      <th scope="col">#</th>
                      <th scope="col">Tipo</th>
                      <th scope="col">Número</th>
                      <th scope="col">Año</th>
                      <th scope="col">Vigencia</th>
                      <th scope="col">Entidad</th>
                      <th scope="col">Sector</th>
                      <th scope="col">Materia</th>
                      <th scope="col">Art.</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invCargando && invFilas.length === 0 ? (
                      <tr>
                        <td colSpan={9} className={styles.celdaEstado}>
                          Cargando registros…
                        </td>
                      </tr>
                    ) : invFilas.length === 0 ? (
                      <tr>
                        <td colSpan={9} className={styles.celdaEstado}>
                          No se encontraron registros con esos criterios.
                        </td>
                      </tr>
                    ) : (
                      invFilas.map((fila) => {
                        const etiqueta = etiquetaNorma(fila);
                        const urlFuente = urlFuenteNorma(fila);
                        const accion = fila.url_fuente
                          ? `Abrir ${etiqueta} en SUIN-Juriscol`
                          : `Buscar ${etiqueta} en SUIN-Juriscol`;
                        return (
                          <tr key={fila.n}>
                            <td className={styles.celdaNumero}>
                              <a
                                href={urlFuente}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={styles.enlaceNumero}
                                title={accion}
                                aria-label={`${accion} (se abre en una pestaña nueva)`}
                              >
                                {fila.n}
                                <ExternalLink size={11} aria-hidden="true" />
                              </a>
                            </td>
                            <td>{valorVisible(fila.tipo)}</td>
                            <td className={styles.celdaNumero}>{valorVisible(fila.numero)}</td>
                            <td>{valorVisible(fila.anio)}</td>
                            <td>
                              <span className={styles.insigniaSuave}>{valorVisible(fila.vigencia)}</span>
                            </td>
                            <td>{valorVisible(fila.entidad)}</td>
                            <td>{valorVisible(fila.sector)}</td>
                            <td>{formatearMateria(fila.materia)}</td>
                            <td className={styles.celdaNumero}>{valorVisible(fila.articulos)}</td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {invPaginas > 1 && (
                <div className={styles.paginacion} aria-label="Paginación del inventario">
                  <button
                    type="button"
                    className={styles.botonPagina}
                    onClick={() => irPaginaInventario(invPagina - 1)}
                    disabled={invPagina <= 1}
                    aria-label="Página anterior"
                  >
                    <ChevronLeft size={16} aria-hidden="true" /> Anterior
                  </button>
                  <span className={styles.paginaActual}>
                    Página {invPagina} de {invPaginas}
                  </span>
                  <button
                    type="button"
                    className={styles.botonPagina}
                    onClick={() => irPaginaInventario(invPagina + 1)}
                    disabled={invPagina >= invPaginas}
                    aria-label="Página siguiente"
                  >
                    Siguiente <ChevronRight size={16} aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ===================== DOCUMENTOS ===================== */}
        {tab === "documentos" && (
          <section
            role="tabpanel"
            id="panel-documentos"
            aria-labelledby="pestana-documentos"
            className={styles.panel}
          >
            <div className={styles.listaDocumentos}>
              {documentos.map((doc) => (
                <article key={doc.id} className={styles.tarjetaDocumento}>
                  <div className={styles.docIcono} aria-hidden="true">
                    <FileText size={26} />
                  </div>
                  <div className={styles.docCuerpo}>
                    <span className={styles.insigniaSuave}>{doc.etiqueta}</span>
                    <h3 className={styles.tituloDocumento}>
                      <Link href={`/dashboard/jurisprudencia/documentos/${doc.id}`}>{doc.titulo}</Link>
                    </h3>
                    <p className={styles.descripcionDocumento}>{doc.descripcion}</p>
                    <p className={styles.datosDocumento}>
                      <span>{doc.formato}</span>
                      <span>{doc.paginas} páginas</span>
                      <span>{doc.tamano}</span>
                      {doc.fecha && <span>{doc.fecha}</span>}
                    </p>
                    <p className={styles.fuenteDocumento}>
                      <BookOpen size={14} aria-hidden="true" /> {doc.fuente}
                    </p>
                    {doc.nota && (
                      <p className={styles.notaDocumento}>
                        <Info size={14} aria-hidden="true" /> {doc.nota}
                      </p>
                    )}
                    <div className={styles.accionesTarjeta}>
                      <Link
                        href={`/dashboard/jurisprudencia/documentos/${doc.id}`}
                        className={styles.botonPrimario}
                      >
                        Ver ficha <ChevronRight size={15} aria-hidden="true" />
                      </Link>
                      <a
                        href={doc.archivo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.botonSecundario}
                      >
                        Abrir PDF <ExternalLink size={14} aria-hidden="true" />
                      </a>
                      <a href={doc.archivo} download className={styles.botonSecundario}>
                        Descargar <Download size={14} aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        <footer className={styles.pie}>
          <p>
            Contenido de consulta elaborado a partir de fuentes públicas: Relatoría de la Corte Constitucional
            de Colombia, catálogo de fuentes jurídicas públicas y Portal Nacional de Datos Abiertos
            (SUIN-Juriscol, Ministerio de Justicia y del Derecho). Verifica siempre la vigencia y el texto
            oficial en la fuente enlazada.
          </p>
        </footer>
      </div>
    </main>
  );
}
