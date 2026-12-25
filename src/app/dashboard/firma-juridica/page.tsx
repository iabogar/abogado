"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Info,
  Landmark,
  Library,
  MessageSquareText,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  Workflow,
  X,
} from "lucide-react";
import {
  ESPECIALISTAS_FIRMA,
  MARCO_TRANSVERSAL_FIRMA,
  NUCLEOS_FIRMA,
  RUTAS_TRABAJO_FIRMA,
  obtenerEspecialistaFirma,
  type EspecialistaFirma,
  type NucleoFirmaId,
} from "@/lib/firma-juridica";
import ChatEspecialista from "@/components/firma/ChatEspecialista";
import IconoEspecialista from "@/components/firma/IconoEspecialista";
import estilosIndice from "@/components/firma/IndiceEspecialistas.module.css";
import {
  CLASE_BOTON_CRISTAL,
  CLASE_BOTON_DORADO,
  ESTILO_BOTON_CRISTAL,
  ESTILO_BOTON_DORADO,
  ESTILO_CAMPO_CRISTAL,
  ESTILO_CRISTAL,
  ESTILO_CRISTAL_ACTIVO,
  ESTILO_CRISTAL_SUAVE,
} from "@/components/firma/estilos";

type FiltroNucleo = "todos" | NucleoFirmaId;

const FILTROS: { id: FiltroNucleo; label: string }[] = [
  { id: "todos", label: "Todos" },
  { id: "especialistas", label: "Núcleo de especialistas" },
  { id: "operaciones", label: "Operaciones y estrategia" },
  { id: "adicionales", label: "Especialidades adicionales" },
];

const PASOS_FIRMA = [
  {
    titulo: "Elige tu especialista",
    texto: "Filtra por núcleo o busca por materia y abre su espacio de trabajo.",
  },
  {
    titulo: "Cuéntale el caso",
    texto:
      "Escribe tu consulta y, si quieres, agrega el contexto: hechos, pruebas, fechas y pretensiones.",
  },
  {
    titulo: "Recibe análisis con fuentes",
    texto:
      "El especialista consulta normas y jurisprudencia en la base de IAbogados y verifica las citas antes de responder.",
  },
  {
    titulo: "Revisa, decide y firma",
    texto:
      "Contrasta la respuesta con las fuentes oficiales, ajusta la estrategia y presenta el escrito con tu criterio profesional.",
  },
];

const normalizar = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

function IconoNucleo({ id }: { id: NucleoFirmaId }) {
  if (id === "especialistas") return <Users className="h-4 w-4" aria-hidden="true" />;
  if (id === "operaciones") return <Workflow className="h-4 w-4" aria-hidden="true" />;
  return <Sparkles className="h-4 w-4" aria-hidden="true" />;
}

const PILARES_FIRMA =
  "Cada abogado virtual va a ser construido sobre tres pilares: profundo conocimiento de la legislación colombiana en su área de especialidad, técnicas de razonamiento jurídico estructurado, y prompts de alta precisión que eliminan las respuestas genéricas y entregan análisis concretos y accionables.";

function IndiceEspecialistas({
  items,
  seleccionadoId,
  onElegir,
  colapsado,
  onToggleColapsado,
}: {
  items: EspecialistaFirma[];
  seleccionadoId: string;
  onElegir: (id: string) => void;
  colapsado: boolean;
  onToggleColapsado: () => void;
}) {
  const [cerrados, setCerrados] = useState<Record<string, boolean>>({});
  return (
    <nav
      aria-label="Índice de especialidades"
      className={`${estilosIndice.marco} ${
        colapsado ? estilosIndice.marcoColapsado : ""
      } lg:sticky lg:top-6`}
    >
      <div
        className={`${estilosIndice.vidrio} ${
          colapsado ? estilosIndice.vidrioColapsado : ""
        }`}
      >
        <div
          className={`${estilosIndice.contenido} ${
            colapsado ? estilosIndice.contenidoColapsado : ""
          }`}
        >
          {colapsado ? (
            <button
              type="button"
              onClick={onToggleColapsado}
              aria-label="Expandir índice de especialidades"
              aria-expanded={false}
              className={estilosIndice.botonExpandir}
            >
              <PanelLeftOpen className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
              <span className={estilosIndice.etiquetaVertical}>Especialidades</span>
            </button>
          ) : (
            <>
              <div className={estilosIndice.cabecera}>
                <p className={estilosIndice.titulo}>Índice de especialidades</p>
                <button
                  type="button"
                  onClick={onToggleColapsado}
                  aria-label="Colapsar índice de especialidades"
                  aria-expanded
                  className={estilosIndice.botonColapsar}
                >
                  <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <ul className={estilosIndice.lista}>
            {NUCLEOS_FIRMA.map((nucleo) => {
              const lista = items.filter((esp) => esp.nucleo === nucleo.id);
              if (lista.length === 0) return null;
              const cerrado = Boolean(cerrados[nucleo.id]);
              return (
                <li key={nucleo.id}>
                  <button
                    type="button"
                    onClick={() =>
                      setCerrados((prev) => ({ ...prev, [nucleo.id]: !prev[nucleo.id] }))
                    }
                    aria-expanded={!cerrado}
                    className={estilosIndice.grupoBoton}
                  >
                    <span className="flex items-center gap-2">
                      <span className={estilosIndice.grupoIcono}>
                        <IconoNucleo id={nucleo.id} />
                      </span>
                      {nucleo.titulo} ({lista.length})
                    </span>
                    <ChevronDown
                      className={`${estilosIndice.chevron} ${
                        cerrado ? "" : estilosIndice.chevronAbierto
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {!cerrado && (
                    <ul className={estilosIndice.subLista}>
                      {lista.map((esp) => {
                        const activo = esp.id === seleccionadoId;
                        return (
                          <li key={esp.id}>
                            <button
                              type="button"
                              onClick={() => onElegir(esp.id)}
                              aria-current={activo ? "true" : undefined}
                              className={`${estilosIndice.especialista} ${
                                activo ? estilosIndice.especialistaActivo : ""
                              }`}
                            >
                              <span
                                className={estilosIndice.punto}
                                style={{ background: esp.color, boxShadow: `0 0 8px ${esp.color}` }}
                                aria-hidden="true"
                              />
                              {esp.nombre}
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
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default function FirmaJuridicaPage() {
  const [seleccionadoId, setSeleccionadoId] = useState(ESPECIALISTAS_FIRMA[0].id);
  const [filtroNucleo, setFiltroNucleo] = useState<FiltroNucleo>("todos");
  const [busqueda, setBusqueda] = useState("");
  const [indiceColapsado, setIndiceColapsado] = useState(false);
  const workspaceRef = useRef<HTMLDivElement>(null);

  const seleccionado = obtenerEspecialistaFirma(seleccionadoId) || ESPECIALISTAS_FIRMA[0];

  const filtrados = useMemo(() => {
    const q = normalizar(busqueda);
    return ESPECIALISTAS_FIRMA.filter((esp) => {
      if (filtroNucleo !== "todos" && esp.nucleo !== filtroNucleo) return false;
      if (!q) return true;
      const texto = normalizar(
        `${esp.nombre} ${esp.area} ${esp.descripcion} ${esp.funciones.join(" ")} ${esp.marcoLegal
          .map((m) => m.norma)
          .join(" ")}`
      );
      return texto.includes(q);
    });
  }, [filtroNucleo, busqueda]);

  const nucleosVisibles = useMemo(
    () =>
      NUCLEOS_FIRMA.map((nucleo) => ({
        ...nucleo,
        especialistas: filtrados.filter((esp) => esp.nucleo === nucleo.id),
      })).filter((nucleo) => nucleo.especialistas.length > 0),
    [filtrados]
  );

  const elegir = (id: string) => {
    setSeleccionadoId(id);
    window.setTimeout(() => {
      workspaceRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 30);
  };

  const conteoNucleo = (id: NucleoFirmaId) =>
    ESPECIALISTAS_FIRMA.filter((esp) => esp.nucleo === id).length;

  return (
    <main
      data-testid="firma-juridica"
      className="relative min-h-screen overflow-x-hidden text-white"
      style={{ background: "#07182B" }}
    >
      {/* Fondo de color atractivo, sin imagen */}
      <div
        data-fondo="firma"
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(900px 520px at 8% -10%, rgba(250,204,21,0.17), transparent 60%), radial-gradient(900px 620px at 96% 4%, rgba(56,189,248,0.22), transparent 62%), radial-gradient(820px 620px at 50% 112%, rgba(129,140,248,0.24), transparent 65%), linear-gradient(155deg, #061528 0%, #0B2142 42%, #143A70 100%)",
        }}
      />

      <div className="relative z-10 flex min-h-screen flex-col">
        {/* Cabecera */}
        <header
          className="border-b border-white/15"
          style={{
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.02) 100%)",
            backdropFilter: "blur(6px)",
            WebkitBackdropFilter: "blur(6px)",
          }}
        >
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-8">
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-[#07182B] transition-all hover:scale-[1.02] active:scale-95"
                style={ESTILO_BOTON_DORADO}
                aria-label="Volver al dashboard"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Dashboard
              </Link>
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl border border-white/30 bg-[#07182B]/70 p-1.5">
                  <Image
                    src="/logo-iabogados.png"
                    alt="Logo de IAbogados"
                    width={36}
                    height={36}
                    className="h-full w-full object-contain"
                    priority
                  />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#E4D2A4]/85">
                    IAbogados · {ESPECIALISTAS_FIRMA.length} especialistas
                  </p>
                  <h1 className="font-serif text-xl font-bold text-white drop-shadow-md sm:text-2xl">
                    Firma Jurídica IA
                  </h1>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-semibold text-[#E4D2A4]"
                style={ESTILO_CRISTAL_SUAVE}
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Apoyada en Claude
              </span>
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-semibold text-white/85"
                style={ESTILO_CRISTAL_SUAVE}
              >
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" /> Fuentes
                de IAbogados
              </span>
            </div>
          </div>
        </header>

        <div className="mx-auto w-full max-w-7xl flex-1 px-5 py-8 sm:px-8">
          {/* Presentación */}
          <section className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr] lg:items-stretch">
            <div className="rounded-3xl p-6 sm:p-8" style={ESTILO_CRISTAL}>
              <span
                className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#FDE68A]"
                style={ESTILO_CRISTAL_SUAVE}
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Firma Jurídica IA
              </span>
              <h2 className="mt-4 font-serif text-3xl font-bold leading-tight text-white sm:text-4xl">
                Tu firma jurídica de{" "}
                <span className="text-[#FDE68A]">{ESPECIALISTAS_FIRMA.length} especialistas</span>, con el rigor de
                IAbogados
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
                Elige al especialista según la materia, cuéntale el caso y recibe un análisis
                sustentado en la normativa y la jurisprudencia de la base de IAbogados. Cada
                respuesta se apoya en Claude, consulta las fuentes antes de citar y queda en manos
                del abogado: tú revisas, decides y firmas.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <a
                  href="#especialistas"
                  className={CLASE_BOTON_DORADO}
                  style={ESTILO_BOTON_DORADO}
                >
                  <Users className="h-4 w-4" aria-hidden="true" /> Conoce a los {ESPECIALISTAS_FIRMA.length} especialistas
                </a>
                <a
                  href="#espacio-trabajo"
                  className={CLASE_BOTON_CRISTAL}
                  style={ESTILO_BOTON_CRISTAL}
                >
                  <MessageSquareText className="h-4 w-4" aria-hidden="true" /> Ir al espacio de
                  trabajo
                </a>
              </div>
              <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  [String(ESPECIALISTAS_FIRMA.length), "Especialistas"],
                  ["3", "Núcleos"],
                  ["3", "Rutas de trabajo"],
                  ["100%", "Con fuentes"],
                ].map(([valor, etiqueta]) => (
                  <div
                    key={etiqueta}
                    className="rounded-2xl px-4 py-3"
                    style={ESTILO_CRISTAL_SUAVE}
                  >
                    <dt className="text-[10px] font-semibold uppercase tracking-wide text-white/55">
                      {etiqueta}
                    </dt>
                    <dd className="mt-0.5 font-serif text-2xl font-bold text-[#FDE68A]">
                      {valor}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div
              className="flex flex-col items-center justify-center rounded-3xl p-6 text-center"
              style={ESTILO_CRISTAL}
            >
              <div className="relative flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-2 border-[#E4D2A4]/80 bg-[#07182B]/75 p-3 shadow-[0_0_45px_rgba(218,165,32,0.4)]">
                <Image
                  src="/logo-iabogados.png"
                  alt="Logo de IAbogados, asistente de IA"
                  width={96}
                  height={96}
                  className="h-full w-full object-contain"
                  priority
                />
              </div>
              <p className="mt-4 text-sm font-bold text-white">Asistente Jurídico IAbogados</p>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-white/65">
                El mismo asistente con el logo de IAbogados que ya usas en la plataforma, ahora con
                la voz y el enfoque de cada especialista.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-1.5 text-[10px] font-semibold">
                <span className="rounded-full border border-[#E4D2A4]/35 bg-[#DAA520]/10 px-2.5 py-1 text-[#FDE68A]">
                  Claude
                </span>
                <span className="rounded-full border border-emerald-300/30 bg-emerald-400/10 px-2.5 py-1 text-emerald-200">
                  Normas y jurisprudencia
                </span>
                <span className="rounded-full border border-sky-300/30 bg-sky-400/10 px-2.5 py-1 text-sky-200">
                  Citas verificadas
                </span>
              </div>
            </div>
          </section>

          {/* Especialistas */}
          <section id="especialistas" className="mt-12 scroll-mt-6">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#E4D2A4]/85">
              Los {ESPECIALISTAS_FIRMA.length} especialistas
            </p>
            <h2 className="mt-1 font-serif text-2xl font-bold text-white sm:text-3xl">
              Elige con quién quieres trabajar
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-white/75">
              {PILARES_FIRMA}
            </p>
            <p className="mt-1 max-w-2xl text-sm text-white/65">
              Organizados en tres núcleos. Cada especialista tiene su propio enfoque, marco normativo
              de referencia y preguntas guía; todos consultan la misma base de IAbogados.
            </p>

            <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative w-full lg:max-w-sm">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Buscar especialista o materia…"
                  aria-label="Buscar especialista o materia"
                  className="w-full rounded-xl py-2.5 pl-10 pr-9 text-sm text-white placeholder-white/40 outline-none focus:ring-2 focus:ring-[#DAA520]/50"
                  style={ESTILO_CAMPO_CRISTAL}
                />
                {busqueda && (
                  <button
                    type="button"
                    onClick={() => setBusqueda("")}
                    aria-label="Limpiar búsqueda"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
              <div
                className="flex flex-wrap gap-2"
                role="group"
                aria-label="Filtrar especialistas por núcleo"
              >
                {FILTROS.map((filtro) => {
                  const activo = filtroNucleo === filtro.id;
                  const total =
                    filtro.id === "todos"
                      ? ESPECIALISTAS_FIRMA.length
                      : conteoNucleo(filtro.id as NucleoFirmaId);
                  return (
                    <button
                      key={filtro.id}
                      type="button"
                      onClick={() => setFiltroNucleo(filtro.id)}
                      aria-pressed={activo}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                        activo ? "text-[#07182B]" : "text-white/80 hover:bg-white/15"
                      }`}
                      style={activo ? ESTILO_BOTON_DORADO : ESTILO_BOTON_CRISTAL}
                    >
                      {filtro.label} ({total})
                    </button>
                  );
                })}
              </div>
            </div>

          <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-start">
            <IndiceEspecialistas
              items={filtrados}
              seleccionadoId={seleccionado.id}
              onElegir={elegir}
              colapsado={indiceColapsado}
              onToggleColapsado={() => setIndiceColapsado((prev) => !prev)}
            />
            <div className="min-w-0 flex-1">
            {nucleosVisibles.length === 0 ? (
              <div
                className="mt-6 rounded-2xl p-8 text-center text-sm text-white/70"
                style={ESTILO_CRISTAL}
              >
                No encontramos especialistas para «{busqueda}». Prueba con otra materia o limpia la
                búsqueda.
              </div>
            ) : (
              nucleosVisibles.map((nucleo) => (
                <div key={nucleo.id} className="mt-8" data-nucleo={nucleo.id}>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/25 bg-white/10 text-[#E4D2A4]">
                      <IconoNucleo id={nucleo.id} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-serif text-lg font-bold text-white sm:text-xl">
                        {nucleo.titulo}
                      </h3>
                      <p className="text-xs text-white/60">{nucleo.descripcion}</p>
                    </div>
                    <span className="rounded-full border border-white/20 bg-white/5 px-2.5 py-1 text-[10px] font-semibold text-white/70">
                      {nucleo.especialistas.length}{" "}
                      {nucleo.especialistas.length === 1 ? "especialista" : "especialistas"}
                    </span>
                  </div>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {nucleo.especialistas.map((esp) => {
                      const activo = esp.id === seleccionado.id;
                      return (
                        <button
                          key={esp.id}
                          type="button"
                          data-especialista={esp.id}
                          aria-pressed={activo}
                          onClick={() => elegir(esp.id)}
                          className="group flex h-full flex-col rounded-2xl p-5 text-left transition-all hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FDE68A]"
                          style={activo ? ESTILO_CRISTAL_ACTIVO : ESTILO_CRISTAL}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <span
                              className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl border"
                              style={{
                                background: `${esp.color}1f`,
                                borderColor: `${esp.color}66`,
                                color: esp.color,
                                boxShadow: `0 0 22px -6px ${esp.color}80`,
                              }}
                            >
                              <IconoEspecialista icono={esp.icono} className="h-6 w-6" />
                            </span>
                            {activo && (
                              <span className="rounded-full border border-[#FDE68A]/50 bg-[#DAA520]/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#FDE68A]">
                                Seleccionado
                              </span>
                            )}
                          </div>
                          <h4 className="mt-4 text-base font-bold text-white">{esp.nombre}</h4>
                          <p className="text-xs font-semibold text-[#E4D2A4]">{esp.area}</p>
                          <p className="mt-2 flex-1 text-xs leading-relaxed text-white/65">
                            {esp.descripcion}
                          </p>
                          <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#FDE68A] transition-transform group-hover:translate-x-0.5">
                            Hablar con {esp.nombreCorto}
                            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
            </div>
          </div>
          </section>

          {/* Espacio de trabajo */}
          <section
            id="espacio-trabajo"
            ref={workspaceRef}
            className="mt-14 scroll-mt-6"
            aria-labelledby="titulo-espacio-trabajo"
          >
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#E4D2A4]/85">
              Espacio de trabajo
            </p>
            <div className="mt-1 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2
                  id="titulo-espacio-trabajo"
                  className="font-serif text-2xl font-bold text-white sm:text-3xl"
                >
                  Consulta con{" "}
                  <span className="text-[#FDE68A]" data-nombre-especialista>
                    {seleccionado.nombre}
                  </span>
                </h2>
                <p className="mt-1 text-sm text-white/65">
                  {seleccionado.area} ·{" "}
                  {NUCLEOS_FIRMA.find((n) => n.id === seleccionado.nucleo)?.titulo}. Cuéntale el caso
                  y revisa juntos las fuentes aplicables.
                </p>
              </div>
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold text-white/80"
                style={ESTILO_CRISTAL_SUAVE}
              >
                <BadgeCheck className="h-3.5 w-3.5 text-[#E4D2A4]" aria-hidden="true" /> Respuesta
                con logo de IAbogados
              </span>
            </div>

            <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
              {/* Perfil del especialista */}
              <aside
                className="h-fit rounded-3xl p-5 sm:p-6"
                style={ESTILO_CRISTAL}
                aria-label={`Perfil de ${seleccionado.nombre}`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl border"
                    style={{
                      background: `${seleccionado.color}1f`,
                      borderColor: `${seleccionado.color}66`,
                      color: seleccionado.color,
                      boxShadow: `0 0 26px -6px ${seleccionado.color}80`,
                    }}
                  >
                    <IconoEspecialista icono={seleccionado.icono} className="h-7 w-7" />
                  </span>
                  <div>
                    <h3 className="text-lg font-bold text-white">{seleccionado.nombre}</h3>
                    <p className="text-xs font-semibold text-[#E4D2A4]">{seleccionado.area}</p>
                  </div>
                </div>

                <p className="mt-4 text-xs leading-relaxed text-white/75">
                  {seleccionado.descripcion}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-white/55">{seleccionado.enfoque}</p>

                <h4 className="mt-5 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#E4D2A4]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Qué hace por ti
                </h4>
                <ul className="mt-2 space-y-1.5">
                  {seleccionado.funciones.map((funcion) => (
                    <li key={funcion} className="flex items-start gap-2 text-xs text-white/75">
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-emerald-300"
                        aria-hidden="true"
                      />
                      <span>{funcion}</span>
                    </li>
                  ))}
                </ul>

                <h4 className="mt-5 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#E4D2A4]">
                  <Library className="h-3.5 w-3.5" aria-hidden="true" /> Marco legal de referencia
                </h4>
                <ul className="mt-2 space-y-2">
                  {seleccionado.marcoLegal.map((marco) => (
                    <li key={marco.norma} className="rounded-xl px-3 py-2" style={ESTILO_CRISTAL_SUAVE}>
                      <p className="text-xs font-semibold text-white">{marco.norma}</p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-white/60">{marco.uso}</p>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 flex items-start gap-1.5 text-[10px] leading-relaxed text-white/45">
                  <Info className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" aria-hidden="true" />
                  El marco es una guía de consulta: el especialista verifica cada norma y sentencia en
                  la base antes de citarla y marca lo que no esté en ella.
                </p>
              </aside>

              {/* Chat con Claude */}
              <ChatEspecialista especialista={seleccionado} />
            </div>
          </section>

          {/* Rutas de trabajo */}
          <section className="mt-14" aria-labelledby="titulo-rutas">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#E4D2A4]/85">
              Rutas de trabajo
            </p>
            <h2 id="titulo-rutas" className="mt-1 font-serif text-2xl font-bold text-white sm:text-3xl">
              Combina especialistas según el momento del caso
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-white/65">
              Secuencias sugeridas para pasar de la investigación a la estrategia, la redacción o la
              audiencia. Cada especialista conserva su propia conversación.
            </p>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {RUTAS_TRABAJO_FIRMA.map((ruta) => (
                <div key={ruta.id} className="flex flex-col rounded-2xl p-5" style={ESTILO_CRISTAL}>
                  <div className="flex items-center gap-2">
                    <Workflow className="h-4 w-4 text-[#E4D2A4]" aria-hidden="true" />
                    <h3 className="text-sm font-bold text-white">{ruta.titulo}</h3>
                  </div>
                  <p className="mt-2 flex-1 text-xs leading-relaxed text-white/65">
                    {ruta.descripcion}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {ruta.especialistas.map((id) => {
                      const esp = obtenerEspecialistaFirma(id);
                      if (!esp) return null;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => elegir(id)}
                          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold text-white transition-all hover:bg-white/20"
                          style={ESTILO_BOTON_CRISTAL}
                          aria-label={`Abrir ${esp.nombre} desde la ruta ${ruta.titulo}`}
                        >
                          <span style={{ color: esp.color }}>
                            <IconoEspecialista icono={esp.icono} className="h-3.5 w-3.5" />
                          </span>
                          {esp.nombreCorto}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Marco legal transversal */}
          <section className="mt-14" aria-labelledby="titulo-marco">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#E4D2A4]/85">
              Marco legal transversal
            </p>
            <h2
              id="titulo-marco"
              className="mt-1 flex items-center gap-2 font-serif text-2xl font-bold text-white sm:text-3xl"
            >
              <Landmark className="h-6 w-6 text-[#E4D2A4]" aria-hidden="true" /> Las reglas que
              aplican a toda la firma
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-white/65">
              Más allá de la materia de cada especialista, toda consulta respeta el debido proceso,
              los deberes éticos del abogado, la protección de datos y el uso responsable de la
              tecnología.
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {MARCO_TRANSVERSAL_FIRMA.map((marco) => (
                <div key={marco.norma} className="rounded-2xl p-4" style={ESTILO_CRISTAL}>
                  <p className="text-xs font-bold text-white">{marco.norma}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-white/65">{marco.uso}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Cómo funciona */}
          <section className="mt-14" aria-labelledby="titulo-como-funciona">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#E4D2A4]/85">
              Cómo funciona
            </p>
            <h2
              id="titulo-como-funciona"
              className="mt-1 font-serif text-2xl font-bold text-white sm:text-3xl"
            >
              De la consulta al escrito, en cuatro pasos
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {PASOS_FIRMA.map((paso, i) => (
                <div key={paso.titulo} className="rounded-2xl p-5" style={ESTILO_CRISTAL}>
                  <span
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold text-[#07182B]"
                    style={ESTILO_BOTON_DORADO}
                  >
                    {i + 1}
                  </span>
                  <h3 className="mt-3 text-sm font-bold text-white">{paso.titulo}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/65">{paso.texto}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Aviso final */}
          <footer
            className="mt-12 rounded-2xl p-5 text-center text-[11px] leading-relaxed text-white/55"
            style={ESTILO_CRISTAL_SUAVE}
          >
            <p>
              <span className="font-semibold text-[#E4D2A4]">Firma Jurídica IA de IAbogados</span> ·
              {ESPECIALISTAS_FIRMA.length} especialistas para apoyar tu práctica. Las respuestas se generan con Claude
              consultando la base normativa y jurisprudencial de IAbogados; cada mensaje consume 1
              consulta IA de tu plan.
            </p>
            <p className="mt-1.5">
              Esta herramienta no sustituye el criterio profesional del abogado ni la verificación
              en las fuentes oficiales (Secretaría del Senado, SUIN-Juriscol, relatorías de las
              altas cortes). El abogado revisa, decide y firma.
            </p>
          </footer>
        </div>
      </div>
    </main>
  );
}
