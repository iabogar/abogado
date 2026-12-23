"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  BookOpenCheck,
  Building2,
  Car,
  ChevronRight,
  Database,
  Gavel,
  Globe,
  History,
  Loader2,
  RefreshCw,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { CATEGORIAS_DESTACADAS } from "@/lib/croma/destacadas";
import {
  construirCuerpo,
  crearValoresVacios,
  resumenRequeridos,
  valoresDesdeCuerpo,
  type ValoresFormulario,
} from "@/lib/croma/formulario";
import type { EndpointCroma, ResultadoCroma, TrabajoEnCurso } from "@/lib/croma/tipos";
import FormularioCroma, { EtiquetaServicio } from "./FormularioCroma";
import PanelResultadoCroma from "./ResultadoCroma";
import { ESTILO_BOTON_ORO, ESTILO_PANEL } from "./estilos";

type Vista = "inicio" | "catalogo" | "consulta";
type VistaOrigen = "inicio" | "catalogo";

interface EntradaHistorial {
  id: string;
  endpointId: string;
  endpointName: string;
  endpointPath?: string;
  fecha: string;
  ok: boolean;
  status: number;
  duracionMs?: number;
  cuerpo: Record<string, unknown>;
  resultado?: ResultadoCroma;
}

const CLAVE_HISTORIAL = "iabogar_croma_recientes";
const MAX_HISTORIAL = 8;
const MAX_RESULTADO_GUARDADO = 20000;
const TAMANO_PAGINA_CATALOGO = 40;
const ESTADOS_TRABAJO_ACTIVOS = ["queued", "running", "pending"];

const ICONOS_CATEGORIA: Record<string, { icono: typeof Gavel; color: string }> = {
  procesos: { icono: Gavel, color: "#60A5FA" },
  jurisprudencia: { icono: BookOpenCheck, color: "#F59E0B" },
  personas: { icono: Users, color: "#34D399" },
  empresas: { icono: Building2, color: "#A78BFA" },
  bienes: { icono: Car, color: "#FB7185" },
};

function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function formatearFecha(iso: string): string {
  try {
    return new Date(iso).toLocaleString("es-CO", { dateStyle: "short", timeStyle: "short" });
  } catch {
    return iso;
  }
}

function leerHistorialLocal(): EntradaHistorial[] {
  try {
    const bruto = localStorage.getItem(CLAVE_HISTORIAL);
    if (!bruto) return [];
    const datos = JSON.parse(bruto);
    if (!Array.isArray(datos)) return [];
    return datos.filter((d) => d && typeof d.endpointId === "string").slice(0, MAX_HISTORIAL);
  } catch {
    return [];
  }
}

export default function ConsultasCroma() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [catalogo, setCatalogo] = useState<EndpointCroma[] | null>(null);
  const [versionCatalogo, setVersionCatalogo] = useState<string>("");
  const [fechaCatalogo, setFechaCatalogo] = useState<string>("");
  const [cargandoCatalogo, setCargandoCatalogo] = useState(true);
  const [errorCatalogo, setErrorCatalogo] = useState<string | null>(null);
  const [intentoCarga, setIntentoCarga] = useState(0);

  const [vista, setVista] = useState<Vista>("inicio");
  const [vistaOrigen, setVistaOrigen] = useState<VistaOrigen>("inicio");
  const [seleccionadoId, setSeleccionadoId] = useState<string | null>(null);
  const [valores, setValores] = useState<ValoresFormulario>({});
  const [formKey, setFormKey] = useState(0);

  const [resultado, setResultado] = useState<ResultadoCroma | null>(null);
  const [ejecutando, setEjecutando] = useState(false);
  const [errorLocal, setErrorLocal] = useState<string | null>(null);
  const [trabajo, setTrabajo] = useState<TrabajoEnCurso | null>(null);
  const [recientes, setRecientes] = useState<EntradaHistorial[]>([]);

  const [busqueda, setBusqueda] = useState("");
  const [pais, setPais] = useState("Colombia");
  const [fuente, setFuente] = useState("todas");
  const [servedFrom, setServedFrom] = useState("todas");
  const [mostrarPaises, setMostrarPaises] = useState(false);
  const [visibles, setVisibles] = useState(TAMANO_PAGINA_CATALOGO);
  const [cuerpoEjecutado, setCuerpoEjecutado] = useState<Record<string, unknown> | null>(null);

  const consultaActivaRef = useRef<{ endpoint: EndpointCroma; cuerpo: Record<string, unknown> } | null>(null);
  const resultadoRef = useRef<HTMLDivElement>(null);

  // Sesión + historial local (la lectura de localStorage se difiere al siguiente
  // ciclo para no encadenar renders síncronos dentro del efecto).
  useEffect(() => {
    let activo = true;
    const t = localStorage.getItem("iabogar_token");
    if (!t) {
      router.replace("/login");
      return;
    }
    Promise.resolve().then(() => {
      if (!activo) return;
      setToken(t);
      setRecientes(leerHistorialLocal());
    });
    return () => {
      activo = false;
    };
  }, [router]);

  // Catálogo de servicios
  useEffect(() => {
    if (!token) return;
    let activo = true;

    fetch("/api/v1/croma/catalogo", { headers: { Authorization: `Bearer ${token}` } })
      .then(async (res) => {
        const data = await res.json().catch(() => null);
        if (res.status === 401) {
          localStorage.removeItem("iabogar_token");
          router.replace("/login");
          return;
        }
        if (!res.ok || !data?.ok || !Array.isArray(data.endpoints)) {
          throw new Error(data?.message || "No se pudo cargar el catálogo de Croma.");
        }
        if (!activo) return;
        setCatalogo(data.endpoints as EndpointCroma[]);
        setVersionCatalogo(String(data.version || ""));
        setFechaCatalogo(String(data.generated_at || ""));
      })
      .catch((error) => {
        if (!activo) return;
        setErrorCatalogo(error instanceof Error ? error.message : "No se pudo cargar el catálogo de Croma.");
      })
      .finally(() => {
        if (activo) setCargandoCatalogo(false);
      });

    return () => {
      activo = false;
    };
  }, [token, router, intentoCarga]);

  const porId = useMemo(() => {
    const mapa = new Map<string, EndpointCroma>();
    for (const ep of catalogo ?? []) mapa.set(ep.id, ep);
    return mapa;
  }, [catalogo]);

  const titulosDestacados = useMemo(() => {
    const mapa = new Map<string, string>();
    for (const categoria of CATEGORIAS_DESTACADAS) {
      for (const consulta of categoria.consultas) mapa.set(consulta.endpointId, consulta.titulo);
    }
    return mapa;
  }, []);

  const endpoint = seleccionadoId ? porId.get(seleccionadoId) ?? null : null;

  const nombreBonito = useCallback(
    (ep: EndpointCroma) => titulosDestacados.get(ep.id) ?? ep.name,
    [titulosDestacados]
  );

  const paises = useMemo(() => {
    const conteo = new Map<string, number>();
    for (const ep of catalogo ?? []) conteo.set(ep.country, (conteo.get(ep.country) ?? 0) + 1);
    return [...conteo.entries()]
      .map(([nombre, total]) => ({ nombre, total }))
      .sort((a, b) => {
        if (a.nombre === "Colombia") return -1;
        if (b.nombre === "Colombia") return 1;
        return a.nombre.localeCompare(b.nombre, "es");
      });
  }, [catalogo]);

  const fuentes = useMemo(() => {
    const conjunto = new Set<string>();
    for (const ep of catalogo ?? []) {
      if (pais !== "todos" && ep.country !== pais) continue;
      if (servedFrom !== "todas" && ep.served_from !== servedFrom) continue;
      conjunto.add(ep.source);
    }
    return [...conjunto].sort((a, b) => a.localeCompare(b, "es"));
  }, [catalogo, pais, servedFrom]);

  const filtrados = useMemo(() => {
    const terminos = normalizar(busqueda.trim()).split(/\s+/).filter(Boolean);
    const lista = (catalogo ?? []).filter((ep) => {
      if (pais !== "todos" && ep.country !== pais) return false;
      if (fuente !== "todas" && ep.source !== fuente) return false;
      if (servedFrom !== "todas" && ep.served_from !== servedFrom) return false;
      if (terminos.length === 0) return true;
      const texto = normalizar(
        [ep.name, ep.source, ep.path, ep.description, ep.id, ep.country, titulosDestacados.get(ep.id) ?? ""].join(" ")
      );
      return terminos.every((t) => texto.includes(t));
    });
    return lista.sort(
      (a, b) => a.source.localeCompare(b.source, "es") || a.name.localeCompare(b.name, "es")
    );
  }, [catalogo, pais, fuente, servedFrom, busqueda, titulosDestacados]);

  const estadisticas = useMemo(() => {
    const lista = catalogo ?? [];
    const paisesUnicos = new Set(lista.map((e) => e.country)).size;
    const enVivo = lista.filter((e) => e.served_from === "live").length;
    const colombia = lista.filter((e) => e.country === "Colombia").length;
    return { total: lista.length, paises: paisesUnicos, enVivo, colombia };
  }, [catalogo]);

  const guardarHistorial = useCallback(
    (ep: EndpointCroma, cuerpo: Record<string, unknown>, res: ResultadoCroma) => {
      let resultadoGuardado: ResultadoCroma;
      try {
        const candidato: ResultadoCroma = { ...res };
        if (JSON.stringify(candidato).length > MAX_RESULTADO_GUARDADO) {
          resultadoGuardado = { ...res, response: undefined, details: undefined };
        } else {
          resultadoGuardado = candidato;
        }
      } catch {
        resultadoGuardado = { ...res, response: undefined, details: undefined };
      }

      const entrada: EntradaHistorial = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        endpointId: ep.id,
        endpointName: nombreBonito(ep),
        endpointPath: ep.path,
        fecha: new Date().toISOString(),
        ok: res.ok,
        status: res.status,
        duracionMs: res.durationMs,
        cuerpo,
        resultado: resultadoGuardado,
      };

      setRecientes((prev) => {
        const siguiente = [entrada, ...prev.filter((x) => x.endpointId !== ep.id)].slice(0, MAX_HISTORIAL);
        try {
          localStorage.setItem(CLAVE_HISTORIAL, JSON.stringify(siguiente));
        } catch {
          try {
            const liviano = siguiente.map((x) => ({
              ...x,
              resultado: x.resultado ? { ...x.resultado, response: undefined, details: undefined } : undefined,
            }));
            localStorage.setItem(CLAVE_HISTORIAL, JSON.stringify(liviano));
          } catch {
            // Sin espacio en localStorage: el historial queda solo en memoria.
          }
        }
        return siguiente;
      });
    },
    [nombreBonito]
  );

  const limpiarHistorial = () => {
    setRecientes([]);
    try {
      localStorage.removeItem(CLAVE_HISTORIAL);
    } catch {
      // ignorar
    }
  };

  const irA = (destino: Vista) => {
    if (destino === "consulta") return;
    setTrabajo(null);
    setVista(destino);
  };

  const abrirEndpoint = (
    id: string,
    opciones?: {
      cuerpo?: Record<string, unknown>;
      resultado?: ResultadoCroma | null;
      origen?: VistaOrigen;
    }
  ) => {
    const ep = porId.get(id);
    if (!ep) return;
    const origen: VistaOrigen = opciones?.origen ?? (vista === "catalogo" ? "catalogo" : "inicio");
    setVistaOrigen(origen);
    setSeleccionadoId(id);
    setValores(opciones?.cuerpo ? valoresDesdeCuerpo(ep, opciones.cuerpo) : crearValoresVacios(ep));
    setFormKey((k) => k + 1);
    setResultado(opciones?.resultado ?? null);
    setCuerpoEjecutado(opciones?.cuerpo ?? null);
    setErrorLocal(null);
    setTrabajo(null);
    setEjecutando(false);
    consultaActivaRef.current = null;
    setVista("consulta");
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const volverDeConsulta = () => {
    setTrabajo(null);
    setVista(vistaOrigen);
  };

  const ejecutar = async () => {
    if (!endpoint || !token || ejecutando) return;
    const armado = construirCuerpo(endpoint, valores);
    if (!armado.ok) {
      setErrorLocal(armado.error);
      return;
    }
    const ep = endpoint;
    const cuerpo = armado.cuerpo;

    setErrorLocal(null);
    setEjecutando(true);
    setResultado(null);
    setCuerpoEjecutado(cuerpo);
    setTrabajo(null);
    consultaActivaRef.current = { endpoint: ep, cuerpo };

    if (typeof window !== "undefined" && window.innerWidth < 1280) {
      setTimeout(() => resultadoRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 120);
    }

    try {
      const res = await fetch("/api/v1/croma/ejecutar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ endpointId: ep.id, body: cuerpo }),
      });
      const data = await res.json().catch(() => null);

      if (res.status === 401) {
        localStorage.removeItem("iabogar_token");
        router.replace("/login");
        return;
      }

      const infoEndpoint = data?.endpoint ?? {
        id: ep.id,
        name: ep.name,
        path: ep.path,
        country: ep.country,
        source: ep.source,
      };

      if (!data) {
        const fallo: ResultadoCroma = {
          ok: false,
          status: res.status,
          endpoint: infoEndpoint,
          error: "RESPUESTA_INVALIDA",
          message: "El servidor devolvió una respuesta inesperada.",
        };
        setResultado(fallo);
        guardarHistorial(ep, cuerpo, fallo);
        return;
      }

      const base = {
        status: Number(data.status ?? res.status),
        durationMs: data.durationMs,
        meta: data.meta,
        endpoint: infoEndpoint,
      };

      if (res.ok && data.ok) {
        const exito: ResultadoCroma = { ...base, ok: true, response: data.response };
        setResultado(exito);
        const job = data.response?.job;
        if (base.status === 202 && job?.id) {
          setTrabajo({ id: String(job.id), estado: String(job.status || "queued") });
        } else {
          guardarHistorial(ep, cuerpo, exito);
        }
      } else {
        const fallo: ResultadoCroma = {
          ...base,
          ok: false,
          error: data.error || "ERROR",
          message: data.message || "No se pudo completar la consulta.",
          details: data.details,
        };
        setResultado(fallo);
        guardarHistorial(ep, cuerpo, fallo);
      }
    } catch {
      const fallo: ResultadoCroma = {
        ok: false,
        status: 0,
        endpoint: {
          id: ep.id,
          name: ep.name,
          path: ep.path,
          country: ep.country,
          source: ep.source,
        },
        error: "RED",
        message: "No se pudo conectar con el servidor de IAbogados. Revisa tu conexión e intenta de nuevo.",
      };
      setResultado(fallo);
      guardarHistorial(ep, cuerpo, fallo);
    } finally {
      setEjecutando(false);
    }
  };

  // Seguimiento de trabajos asíncronos de Croma (HTTP 202)
  const trabajoId = trabajo?.id ?? null;
  const trabajoEstado = trabajo?.estado ?? null;
  useEffect(() => {
    if (!trabajoId || !trabajoEstado || !token) return;
    if (!ESTADOS_TRABAJO_ACTIVOS.includes(trabajoEstado.toLowerCase())) return;

    let activo = true;
    let intentos = 0;
    const id = trabajoId;
    const estadoInicial = trabajoEstado;

    const dormir = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

    const consultar = async () => {
      while (activo && intentos < 100) {
        await dormir(2500);
        if (!activo) return;
        intentos++;

        try {
          const res = await fetch(`/api/v1/croma/trabajo/${encodeURIComponent(id)}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.status === 401) {
            localStorage.removeItem("iabogar_token");
            router.replace("/login");
            return;
          }
          const data = await res.json().catch(() => null);
          if (!activo) return;

          if (!data) {
            setTrabajo((t) => (t && t.id === id ? { ...t, estado: "error" } : t));
            return;
          }

          const activa = consultaActivaRef.current;
          if (!res.ok || !data.ok) {
            const fallo: ResultadoCroma = {
              ok: false,
              status: Number(data.status ?? res.status),
              endpoint: activa
                ? {
                    id: activa.endpoint.id,
                    name: activa.endpoint.name,
                    path: activa.endpoint.path,
                    country: activa.endpoint.country,
                    source: activa.endpoint.source,
                  }
                : undefined,
              durationMs: data.durationMs,
              meta: data.meta,
              error: data.error || "ERROR",
              message: data.message || "No se pudo consultar el estado del trabajo en Croma.",
              details: data.details,
            };
            setResultado(fallo);
            setTrabajo((t) => (t && t.id === id ? { ...t, estado: "failed" } : t));
            if (activa) guardarHistorial(activa.endpoint, activa.cuerpo, fallo);
            return;
          }

          const job = data.response?.job;
          const estadoJob = String(job?.status || "").toLowerCase();

          if (["completed", "failed", "canceled", "expired"].includes(estadoJob)) {
            const completo: ResultadoCroma = {
              ok: estadoJob === "completed",
              status: 200,
              endpoint: activa
                ? {
                    id: activa.endpoint.id,
                    name: activa.endpoint.name,
                    path: activa.endpoint.path,
                    country: activa.endpoint.country,
                    source: activa.endpoint.source,
                  }
                : undefined,
              durationMs: data.durationMs,
              meta: data.meta,
              response: data.response,
              ...(estadoJob === "completed"
                ? {}
                : {
                    error: `TRABAJO_${estadoJob.toUpperCase()}`,
                    message:
                      estadoJob === "failed"
                        ? data.response?.error?.message || "Croma no pudo completar la consulta."
                        : `El trabajo terminó con estado ${estadoJob}.`,
                  }),
            };
            setResultado(completo);
            setTrabajo((t) => (t && t.id === id ? { ...t, estado: estadoJob } : t));
            if (activa) guardarHistorial(activa.endpoint, activa.cuerpo, completo);
            return;
          }

          setTrabajo((t) => (t && t.id === id ? { ...t, estado: estadoJob || "running" } : t));
          setResultado((r) =>
            r && r.ok
              ? { ...r, status: 202, response: data.response, meta: data.meta ?? r.meta, durationMs: data.durationMs ?? r.durationMs }
              : r
          );
        } catch {
          if (intentos >= 5) {
            if (activo) setTrabajo((t) => (t && t.id === id ? { ...t, estado: "error" } : t));
            return;
          }
        }
      }

      if (activo) {
        setTrabajo((t) =>
          t && t.id === id && ESTADOS_TRABAJO_ACTIVOS.includes(t.estado.toLowerCase())
            ? { ...t, estado: "expirado" }
            : t
        );
      }
    };

    if (ESTADOS_TRABAJO_ACTIVOS.includes(estadoInicial.toLowerCase())) consultar();
    return () => {
      activo = false;
    };
  }, [trabajoId, trabajoEstado, token, router, guardarHistorial]);

  const limpiarFiltros = () => {
    setBusqueda("");
    setPais("todos");
    setFuente("todas");
    setServedFrom("todas");
    setMostrarPaises(false);
    setVisibles(TAMANO_PAGINA_CATALOGO);
  };

  const abrirCatalogoConFiltros = (opciones: {
    pais: string;
    servedFrom?: string;
    mostrarPaises?: boolean;
  }) => {
    setBusqueda("");
    setPais(opciones.pais);
    setFuente("todas");
    setServedFrom(opciones.servedFrom ?? "todas");
    setMostrarPaises(opciones.mostrarPaises ?? false);
    setVisibles(TAMANO_PAGINA_CATALOGO);
    irA("catalogo");
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const alternarPaises = () => {
    setPais("todos");
    setFuente("todas");
    setServedFrom("todas");
    setBusqueda("");
    setVisibles(TAMANO_PAGINA_CATALOGO);
    setMostrarPaises((v) => !v);
  };

  const alternarModalidad = (modalidad: "live" | "dataset" | "lookup") => {
    setServedFrom((v) => (v === modalidad ? "todas" : modalidad));
    setFuente("todas");
    setVisibles(TAMANO_PAGINA_CATALOGO);
  };

  const claseTab = (activo: boolean) =>
    `px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
      activo
        ? "text-[#07182B] shadow-lg"
        : "text-white/70 hover:text-white border border-white/15 bg-white/5 hover:bg-white/10"
    }`;

  const estiloTabActivo = (activo: boolean) => (activo ? ESTILO_BOTON_ORO : undefined);

  const vistaActiva: Vista = vista === "consulta" ? vistaOrigen : vista;

  return (
    <main className="relative min-h-screen overflow-x-hidden">
      <div className="fixed inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: "url('/abogado2.png')" }} />
      <div className="fixed inset-0 bg-gradient-to-br from-[#07182B]/85 via-[#102B4E]/78 to-[#07182B]/90" />

      <div className="relative z-10 min-h-screen flex flex-col">
        <header
          className="sticky top-0 z-30 border-b"
          style={{
            background: "linear-gradient(180deg, rgba(59,89,152,0.94) 0%, rgba(42,65,115,0.96) 100%)",
            backdropFilter: "blur(20px) saturate(1.4)",
            WebkitBackdropFilter: "blur(20px) saturate(1.4)",
            borderColor: "rgba(147,197,253,0.25)",
            boxShadow: "0 4px 20px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.1)",
          }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => router.push("/dashboard")}
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white transition-all hover:scale-105 active:scale-95 shrink-0"
                style={ESTILO_BOTON_ORO}
                title="Volver al dashboard"
                aria-label="Volver al dashboard"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <h1 className="text-lg sm:text-xl font-serif font-bold text-white drop-shadow-md truncate">
                  Consultas con Croma
                </h1>
                <p className="text-[11px] sm:text-xs text-[#E4D2A4] truncate">
                  Datos públicos de Colombia y el mundo, dentro de IAbogados
                </p>
              </div>
            </div>
            {catalogo && (
              <div className="hidden md:flex items-center gap-2 text-[11px] text-white/70 shrink-0">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/20 bg-white/10">
                  <Database className="w-3.5 h-3.5 text-[#E4D2A4]" />
                  {estadisticas.total} servicios
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/20 bg-white/10">
                  <Globe className="w-3.5 h-3.5 text-[#E4D2A4]" />
                  {estadisticas.paises} países
                </span>
              </div>
            )}
          </div>
        </header>

        <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-6 md:py-8 w-full">
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <button type="button" onClick={() => irA("inicio")} className={claseTab(vistaActiva === "inicio")} style={estiloTabActivo(vistaActiva === "inicio")}>
              Consultas destacadas
            </button>
            <button type="button" onClick={() => irA("catalogo")} className={claseTab(vistaActiva === "catalogo")} style={estiloTabActivo(vistaActiva === "catalogo")}>
              Catálogo completo{catalogo ? ` (${catalogo.length})` : ""}
            </button>
            {vista === "consulta" && (
              <span className="ml-auto inline-flex items-center gap-2 text-xs text-white/60 min-w-0">
                <span className="truncate max-w-[50vw]">{endpoint ? nombreBonito(endpoint) : "Consulta"}</span>
              </span>
            )}
          </div>

          {/* ===== ESTADO DE CARGA / ERROR DEL CATÁLOGO ===== */}
          {cargandoCatalogo && !catalogo ? (
            <div className="rounded-2xl p-12 flex flex-col items-center justify-center text-center" style={ESTILO_PANEL}>
              <Loader2 className="w-8 h-8 text-[#E4D2A4] animate-spin mb-4" />
              <p className="text-sm text-white/80">Cargando el catálogo de servicios de Croma…</p>
            </div>
          ) : errorCatalogo && !catalogo ? (
            <div className="rounded-2xl p-8 text-center" style={ESTILO_PANEL}>
              <AlertCircle className="w-9 h-9 text-rose-300 mx-auto mb-3" />
              <p className="text-sm font-semibold text-white">No se pudo cargar el catálogo de Croma</p>
              <p className="text-xs text-white/60 mt-1 mb-5">{errorCatalogo}</p>
              <button
                type="button"
                onClick={() => {
                  setCargandoCatalogo(true);
                  setErrorCatalogo(null);
                  setIntentoCarga((n) => n + 1);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold"
                style={ESTILO_BOTON_ORO}
              >
                <RefreshCw className="w-4 h-4" /> Reintentar
              </button>
            </div>
          ) : vista === "inicio" ? (
            /* ===== INICIO: DESTACADAS + HISTORIAL ===== */
            <div className="space-y-8">
              <section className="rounded-2xl p-6 md:p-8 relative overflow-hidden" style={ESTILO_PANEL}>
                <div className="absolute -right-16 -top-16 w-56 h-56 rounded-full bg-[#DAA520]/15 blur-3xl pointer-events-none" />
                <div className="relative">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-[#E4D2A4] border border-[#DAA520]/40 bg-[#DAA520]/10 mb-4">
                    <Globe className="w-3.5 h-3.5" /> Servicios Croma
                  </span>
                  <h2 className="text-2xl md:text-3xl font-serif font-bold text-white mb-2">
                    Consulta información pública sin salir de IAbogados
                  </h2>
                  <p className="text-sm text-white/65 max-w-3xl leading-relaxed">
                    Accede a procesos judiciales, jurisprudencia, antecedentes, empresas, contratación estatal,
                    vehículos, salud, predios y cientos de servicios más. Elige una consulta destacada o explora el
                    catálogo completo por país y fuente.
                  </p>
                  {catalogo && (
                    <div className="flex flex-wrap gap-2 mt-5">
                      <button
                        type="button"
                        onClick={() => abrirCatalogoConFiltros({ pais: "todos" })}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs text-white/80 border border-white/15 bg-white/5 hover:border-[#DAA520]/60 hover:bg-[#DAA520]/15 hover:text-white transition-all active:translate-y-0.5"
                        title="Ver todos los servicios del catálogo"
                      >
                        <Database className="w-3.5 h-3.5 text-[#E4D2A4] shrink-0" />
                        <span>
                          <strong className="text-[#E4D2A4]">{estadisticas.total}</strong> servicios
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => abrirCatalogoConFiltros({ pais: "Colombia" })}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs text-white/80 border border-white/15 bg-white/5 hover:border-[#DAA520]/60 hover:bg-[#DAA520]/15 hover:text-white transition-all active:translate-y-0.5"
                        title="Ver solo los servicios de Colombia"
                      >
                        <Building2 className="w-3.5 h-3.5 text-[#E4D2A4] shrink-0" />
                        <span>
                          <strong className="text-[#E4D2A4]">{estadisticas.colombia}</strong> de Colombia
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => abrirCatalogoConFiltros({ pais: "todos", servedFrom: "live" })}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs text-white/80 border border-white/15 bg-white/5 hover:border-[#DAA520]/60 hover:bg-[#DAA520]/15 hover:text-white transition-all active:translate-y-0.5"
                        title="Ver solo las consultas en vivo (consultan la fuente en tiempo real)"
                      >
                        <RefreshCw className="w-3.5 h-3.5 text-[#E4D2A4] shrink-0" />
                        <span>
                          <strong className="text-[#E4D2A4]">{estadisticas.enVivo}</strong> consultas en vivo
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => abrirCatalogoConFiltros({ pais: "todos", mostrarPaises: true })}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs text-white/80 border border-white/15 bg-white/5 hover:border-[#DAA520]/60 hover:bg-[#DAA520]/15 hover:text-white transition-all active:translate-y-0.5"
                        title="Explorar el catálogo por país"
                      >
                        <Globe className="w-3.5 h-3.5 text-[#E4D2A4] shrink-0" />
                        <span>
                          <strong className="text-[#E4D2A4]">{estadisticas.paises}</strong> países
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              </section>

              {recientes.length > 0 && (
                <section>
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <h2 className="text-lg font-serif font-bold text-white flex items-center gap-2">
                      <History className="w-5 h-5 text-[#E4D2A4]" /> Consultas recientes
                    </h2>
                    <button
                      type="button"
                      onClick={limpiarHistorial}
                      className="inline-flex items-center gap-1.5 text-xs text-white/50 hover:text-rose-200 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Limpiar historial
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {recientes.map((entrada) => (
                      <button
                        key={entrada.id}
                        type="button"
                        disabled={!porId.has(entrada.endpointId)}
                        onClick={() =>
                          abrirEndpoint(entrada.endpointId, {
                            cuerpo: entrada.cuerpo,
                            resultado: entrada.resultado ?? null,
                            origen: "inicio",
                          })
                        }
                        className="text-left rounded-xl p-4 transition-all hover:-translate-y-0.5 hover:border-[#DAA520]/50 disabled:opacity-50 disabled:cursor-not-allowed"
                        style={ESTILO_PANEL}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-semibold text-white line-clamp-1">{entrada.endpointName}</p>
                          <span
                            className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              entrada.ok
                                ? "bg-emerald-500/15 text-emerald-200 border-emerald-400/40"
                                : "bg-rose-500/15 text-rose-200 border-rose-400/40"
                            }`}
                          >
                            {entrada.ok ? "OK" : "Error"}
                          </span>
                        </div>
                        <p className="text-[11px] text-white/45 mt-1">
                          {formatearFecha(entrada.fecha)}
                          {entrada.endpointPath ? ` · ${entrada.endpointPath}` : ""}
                        </p>
                        {entrada.resultado?.response === undefined && entrada.resultado?.ok && (
                          <p className="text-[11px] text-white/40 mt-1">
                            La respuesta completa no se guardó por su tamaño; vuelve a consultar para verla.
                          </p>
                        )}
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {CATEGORIAS_DESTACADAS.map((categoria) => {
                const meta = ICONOS_CATEGORIA[categoria.id] ?? { icono: Database, color: "#E4D2A4" };
                const Icono = meta.icono;
                const consultas = categoria.consultas.filter((c) => porId.has(c.endpointId));
                if (consultas.length === 0) return null;
                return (
                  <section key={categoria.id}>
                    <div className="flex items-center gap-3 mb-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                        style={{ background: `${meta.color}20`, border: `1px solid ${meta.color}45` }}
                      >
                        <Icono className="w-5 h-5" style={{ color: meta.color }} />
                      </div>
                      <div>
                        <h2 className="text-lg font-serif font-bold text-white leading-tight">{categoria.titulo}</h2>
                        <p className="text-xs text-white/50">{categoria.descripcion}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                      {consultas.map((consulta) => {
                        const ep = porId.get(consulta.endpointId);
                        if (!ep) return null;
                        return (
                          <button
                            key={consulta.endpointId}
                            type="button"
                            onClick={() => abrirEndpoint(consulta.endpointId, { origen: "inicio" })}
                            className="group text-left rounded-2xl p-4 transition-all hover:-translate-y-1 hover:border-[#DAA520]/50 flex flex-col"
                            style={ESTILO_PANEL}
                          >
                            <div className="flex items-start justify-between gap-2 mb-1.5">
                              <h3 className="text-sm font-bold text-white group-hover:text-[#E4D2A4] transition-colors leading-snug">
                                {consulta.titulo}
                              </h3>
                              <ChevronRight className="w-4 h-4 text-white/30 group-hover:text-[#E4D2A4] group-hover:translate-x-0.5 transition-all shrink-0 mt-0.5" />
                            </div>
                            <p className="text-xs text-white/55 leading-relaxed line-clamp-2 mb-3">{consulta.descripcion}</p>
                            <div className="mt-auto flex flex-wrap items-center gap-1.5">
                              {consulta.etiqueta && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold border border-[#DAA520]/45 bg-[#DAA520]/15 text-[#E4D2A4]">
                                  {consulta.etiqueta}
                                </span>
                              )}
                              <EtiquetaServicio tipo={ep.served_from} />
                              <span className="text-[10px] text-white/35 ml-auto truncate max-w-full">
                                {resumenRequeridos(ep)}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                );
              })}

              <section className="rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center gap-4" style={ESTILO_PANEL}>
                <div className="flex-1">
                  <h3 className="text-sm font-bold text-white">¿No encuentras lo que buscas?</h3>
                  <p className="text-xs text-white/55 mt-0.5">
                    El catálogo completo tiene {estadisticas.total} servicios de Croma: búscalos por nombre, fuente o
                    palabra clave.
                  </p>
                </div>
                <button type="button" onClick={() => irA("catalogo")} className={claseTab(false)}>
                  Explorar catálogo completo
                </button>
              </section>

              <p className="text-[11px] text-white/35 text-center">
                Catálogo de Croma {versionCatalogo ? `v${versionCatalogo}` : ""}
                {fechaCatalogo ? ` · actualizado ${fechaCatalogo}` : ""} · Las consultas se ejecutan desde el servidor
                de IAbogados.
              </p>
            </div>
          ) : vista === "catalogo" ? (
            /* ===== CATÁLOGO COMPLETO ===== */
            <div className="space-y-5">
              <section className="rounded-2xl p-5" style={ESTILO_PANEL}>
                <div className="relative">
                  <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={busqueda}
                    onChange={(e) => {
                      setBusqueda(e.target.value);
                      setVisibles(TAMANO_PAGINA_CATALOGO);
                    }}
                    placeholder="Buscar por nombre, descripción, fuente o ruta… (ej.: NIT, vehículo, jurisprudencia)"
                    className="w-full pl-10 pr-10 py-3 rounded-xl text-sm text-white placeholder-white/35 outline-none focus:ring-2 focus:ring-[#DAA520]/60"
                    style={{ background: "rgba(7,24,43,0.5)", border: "1px solid rgba(255,255,255,0.22)" }}
                    aria-label="Buscar servicios de Croma"
                  />
                  {busqueda && (
                    <button
                      type="button"
                      onClick={() => {
                        setBusqueda("");
                        setVisibles(TAMANO_PAGINA_CATALOGO);
                      }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
                      aria-label="Limpiar búsqueda"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3">
                  <div>
                    <label htmlFor="croma-pais" className="block text-[10px] uppercase tracking-wide text-white/45 mb-1">
                      País
                    </label>
                    <select
                      id="croma-pais"
                      value={pais}
                      onChange={(e) => {
                        setPais(e.target.value);
                        setFuente("todas");
                        setVisibles(TAMANO_PAGINA_CATALOGO);
                      }}
                      className="w-full px-3 py-2.5 rounded-xl text-sm text-white outline-none focus:ring-2 focus:ring-[#DAA520]/60"
                      style={{ background: "rgba(7,24,43,0.5)", border: "1px solid rgba(255,255,255,0.22)", colorScheme: "dark" }}
                    >
                      <option value="todos" style={{ background: "#0f2744" }}>
                        Todos los países ({estadisticas.total})
                      </option>
                      {paises.map((p) => (
                        <option key={p.nombre} value={p.nombre} style={{ background: "#0f2744" }}>
                          {p.nombre} ({p.total})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="croma-fuente" className="block text-[10px] uppercase tracking-wide text-white/45 mb-1">
                      Fuente
                    </label>
                    <select
                      id="croma-fuente"
                      value={fuente}
                      onChange={(e) => {
                        setFuente(e.target.value);
                        setVisibles(TAMANO_PAGINA_CATALOGO);
                      }}
                      className="w-full px-3 py-2.5 rounded-xl text-sm text-white outline-none focus:ring-2 focus:ring-[#DAA520]/60"
                      style={{ background: "rgba(7,24,43,0.5)", border: "1px solid rgba(255,255,255,0.22)", colorScheme: "dark" }}
                    >
                      <option value="todas" style={{ background: "#0f2744" }}>
                        Todas las fuentes
                      </option>
                      {fuentes.map((f) => (
                        <option key={f} value={f} style={{ background: "#0f2744" }}>
                          {f}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="croma-modalidad" className="block text-[10px] uppercase tracking-wide text-white/45 mb-1">
                      Modalidad del servicio
                    </label>
                    <select
                      id="croma-modalidad"
                      value={servedFrom}
                      onChange={(e) => {
                        setServedFrom(e.target.value);
                        setFuente("todas");
                        setVisibles(TAMANO_PAGINA_CATALOGO);
                      }}
                      className="w-full px-3 py-2.5 rounded-xl text-sm text-white outline-none focus:ring-2 focus:ring-[#DAA520]/60"
                      style={{ background: "rgba(7,24,43,0.5)", border: "1px solid rgba(255,255,255,0.22)", colorScheme: "dark" }}
                    >
                      <option value="todas" style={{ background: "#0f2744" }}>
                        Todas las modalidades
                      </option>
                      <option value="live" style={{ background: "#0f2744" }}>
                        En vivo ({estadisticas.enVivo})
                      </option>
                      <option value="dataset" style={{ background: "#0f2744" }}>
                        Base de datos
                      </option>
                      <option value="lookup" style={{ background: "#0f2744" }}>
                        Consulta directa
                      </option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-white/55">
                  <span>
                    <strong className="text-white">{filtrados.length}</strong> servicios encontrados
                  </span>
                  {(busqueda || pais !== "Colombia" || fuente !== "todas" || servedFrom !== "todas" || mostrarPaises) && (
                    <button
                      type="button"
                      onClick={limpiarFiltros}
                      className="text-[#E4D2A4] hover:text-white underline underline-offset-2"
                    >
                      Limpiar filtros
                    </button>
                  )}
                  <span className="ml-auto flex flex-wrap items-center gap-1.5 text-[10px] text-white/50">
                    <button
                      type="button"
                      onClick={() => alternarModalidad("live")}
                      aria-pressed={servedFrom === "live"}
                      title="Filtrar por consultas en vivo"
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-full border transition-colors ${
                        servedFrom === "live"
                          ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-100"
                          : "border-transparent hover:border-white/20 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full bg-emerald-400" /> En vivo
                    </button>
                    <button
                      type="button"
                      onClick={() => alternarModalidad("dataset")}
                      aria-pressed={servedFrom === "dataset"}
                      title="Filtrar por servicios de base de datos"
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-full border transition-colors ${
                        servedFrom === "dataset"
                          ? "border-sky-400/60 bg-sky-500/20 text-sky-100"
                          : "border-transparent hover:border-white/20 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full bg-sky-400" /> Base de datos
                    </button>
                    <button
                      type="button"
                      onClick={() => alternarModalidad("lookup")}
                      aria-pressed={servedFrom === "lookup"}
                      title="Filtrar por consultas directas"
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-full border transition-colors ${
                        servedFrom === "lookup"
                          ? "border-violet-400/60 bg-violet-500/20 text-violet-100"
                          : "border-transparent hover:border-white/20 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full bg-violet-400" /> Consulta directa
                    </button>
                    <button
                      type="button"
                      onClick={alternarPaises}
                      aria-expanded={mostrarPaises}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-full border transition-colors ${
                        mostrarPaises
                          ? "border-[#DAA520]/60 bg-[#DAA520]/20 text-[#E4D2A4]"
                          : "border-transparent hover:border-white/20 hover:bg-white/5 hover:text-white"
                      }`}
                      title="Mostrar u ocultar el selector de países"
                    >
                      <Globe className="w-3 h-3" /> Países
                    </button>
                  </span>
                </div>
              </section>

              {mostrarPaises && (
                <section className="rounded-2xl p-5" style={ESTILO_PANEL}>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <h2 className="text-sm font-bold text-white inline-flex items-center gap-2">
                      <Globe className="w-4 h-4 text-[#E4D2A4]" /> Explora por país ({paises.length})
                    </h2>
                    <button
                      type="button"
                      onClick={() => setMostrarPaises(false)}
                      className="inline-flex items-center gap-1 text-xs text-white/50 hover:text-white transition-colors"
                    >
                      <X className="w-3.5 h-3.5" /> Ocultar
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPais("todos");
                        setFuente("todas");
                        setVisibles(TAMANO_PAGINA_CATALOGO);
                      }}
                      aria-pressed={pais === "todos"}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                        pais === "todos"
                          ? "border-[#DAA520]/70 bg-[#DAA520]/20 text-[#E4D2A4]"
                          : "border-white/15 bg-white/5 text-white/75 hover:border-[#DAA520]/50 hover:text-white"
                      }`}
                    >
                      Todos ({estadisticas.total})
                    </button>
                    {paises.map((p) => (
                      <button
                        key={p.nombre}
                        type="button"
                        onClick={() => {
                          setPais(p.nombre);
                          setFuente("todas");
                          setVisibles(TAMANO_PAGINA_CATALOGO);
                        }}
                        aria-pressed={pais === p.nombre}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                          pais === p.nombre
                            ? "border-[#DAA520]/70 bg-[#DAA520]/20 text-[#E4D2A4]"
                            : "border-white/15 bg-white/5 text-white/75 hover:border-[#DAA520]/50 hover:text-white"
                        }`}
                      >
                        {p.nombre} <span className="opacity-60 font-normal">({p.total})</span>
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {filtrados.length === 0 ? (
                <div className="rounded-2xl p-10 text-center" style={ESTILO_PANEL}>
                  <Search className="w-8 h-8 text-white/30 mx-auto mb-3" />
                  <p className="text-sm text-white/80">No encontramos servicios con esos filtros.</p>
                  <p className="text-xs text-white/45 mt-1 mb-4">Prueba con otra palabra o amplía el país.</p>
                  <button type="button" onClick={limpiarFiltros} className="text-xs font-semibold text-[#E4D2A4] hover:text-white underline underline-offset-2">
                    Limpiar filtros
                  </button>
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    {filtrados.slice(0, visibles).map((ep) => (
                      <button
                        key={ep.id}
                        type="button"
                        onClick={() => abrirEndpoint(ep.id, { origen: "catalogo" })}
                        className="w-full text-left rounded-xl p-4 transition-all hover:border-[#DAA520]/50 hover:-translate-y-0.5 group"
                        style={ESTILO_PANEL}
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <h3 className="text-sm font-bold text-white group-hover:text-[#E4D2A4] transition-colors">
                                {ep.name}
                              </h3>
                              <EtiquetaServicio tipo={ep.served_from} />
                              {ep.deprecated && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold border border-amber-400/40 bg-amber-500/15 text-amber-200">
                                  Obsoleto
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-white/55 leading-relaxed line-clamp-2">{ep.description}</p>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-[10px] text-white/40">
                              <span className="text-[#E4D2A4]/80 font-semibold">{ep.source}</span>
                              <span>{ep.country}</span>
                              <span className="font-mono break-all">POST {ep.path}</span>
                              {ep.rate_limit && <span>{ep.rate_limit}</span>}
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-white/25 group-hover:text-[#E4D2A4] group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
                        </div>
                      </button>
                    ))}
                  </div>

                  {visibles < filtrados.length && (
                    <div className="text-center pt-2">
                      <button
                        type="button"
                        onClick={() => setVisibles((v) => v + TAMANO_PAGINA_CATALOGO)}
                        className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white/80 hover:text-white border border-white/20 bg-white/5 hover:bg-white/10 transition-colors"
                      >
                        Mostrar más ({filtrados.length - visibles} restantes)
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          ) : (
            /* ===== CONSULTA ===== */
            <div>
              <div className="flex items-center gap-2 mb-4">
                <button
                  type="button"
                  onClick={volverDeConsulta}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-white/75 hover:text-white border border-white/20 bg-white/5 hover:bg-white/10 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  {vistaOrigen === "catalogo" ? "Volver al catálogo" : "Volver a destacadas"}
                </button>
                {endpoint && (
                  <span className="text-[11px] text-white/40 font-mono truncate hidden sm:block">{endpoint.id}</span>
                )}
              </div>

              {endpoint ? (
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                  <div className="xl:col-span-5">
                    <FormularioCroma
                      key={`${endpoint.id}-${formKey}`}
                      endpoint={endpoint}
                      valores={valores}
                      onCambiar={setValores}
                      onLimpiar={() => {
                        setValores(crearValoresVacios(endpoint));
                        setErrorLocal(null);
                      }}
                      onEjecutar={ejecutar}
                      ejecutando={ejecutando}
                      errorLocal={errorLocal}
                      bloqueado={!token}
                    />
                  </div>
                  <div className="xl:col-span-7 xl:sticky xl:top-24" ref={resultadoRef}>
                    <PanelResultadoCroma
                      resultado={resultado}
                      ejecutando={ejecutando}
                      trabajo={trabajo}
                      tituloServicio={endpoint ? nombreBonito(endpoint) : undefined}
                      parametros={cuerpoEjecutado ?? undefined}
                      servedFrom={endpoint?.served_from}
                      onDetenerEspera={
                        trabajo
                          ? () => {
                              setTrabajo(null);
                            }
                          : undefined
                      }
                    />
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl p-8 text-center" style={ESTILO_PANEL}>
                  <p className="text-sm text-white/75">No se encontró el servicio seleccionado en el catálogo.</p>
                  <button type="button" onClick={() => irA("catalogo")} className="mt-4 px-4 py-2 rounded-xl text-sm font-bold" style={ESTILO_BOTON_ORO}>
                    Ir al catálogo
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
