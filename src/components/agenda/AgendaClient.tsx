"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  LayoutGrid,
  Link2,
  List,
  Plus,
  RefreshCw,
  Scale,
  Search,
  Settings,
  Users,
  Video,
  WifiOff,
  X,
} from "lucide-react";
import {
  AgendaConfig,
  AgendaEvento,
  ahoraColombia,
  COLORES_SEMAFORO,
  diaSemana,
  estadoSemaforo,
  etiquetaRecordatorio,
  formatearFecha,
  formatearFechaHora,
  formatearHora,
  hoyColombia,
  MiembroEquipo,
  normalizarConfig,
  parseFechaColombia,
  ROLES_EQUIPO,
  sumarDias,
  TIPOS_EVENTO,
  TipoDias,
  TipoEvento,
} from "@/lib/agenda";
import EventoFormModal, { PresetEvento } from "./EventoFormModal";
import EventoDetalleModal from "./EventoDetalleModal";
import PanelTerminos from "./PanelTerminos";
import PanelEquipo from "./PanelEquipo";
import PanelTiempo from "./PanelTiempo";
import PanelReservas from "./PanelReservas";
import PanelAjustes from "./PanelAjustes";
import { guardarCacheCifrada, leerCacheCifrada } from "./offline";

interface Usuario {
  id: string;
  nombre: string;
  email: string;
}

interface FirmaAccesible {
  id: string;
  nombre: string;
  permiso: "editar" | "leer";
  propia: boolean;
}

interface Servicios {
  email: boolean;
  whatsapp: boolean;
  sms: boolean;
}

type Vista = "mes" | "semana" | "lista";
type Pestana = "calendario" | "terminos" | "equipo" | "tiempo" | "reservas" | "ajustes";

const DIAS_SEMANA_CORTOS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

function capitalizar(texto: string): string {
  if (!texto) return texto;
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function inicioMes(fecha: string): string {
  return `${fecha.slice(0, 7)}-01`;
}

function desplazarMes(fecha: string, delta: number): string {
  const y = Number(fecha.slice(0, 4));
  const m = Number(fecha.slice(5, 7));
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-01`;
}

function tituloMes(fecha: string): string {
  return capitalizar(
    formatearFecha(inicioMes(fecha), { month: "long", year: "numeric" })
  );
}

function diasCubiertos(ev: AgendaEvento): string[] {
  const inicio =
    ev.tipo === "termino_perentorio" && ev.vencimiento
      ? ev.vencimiento.slice(0, 10)
      : ev.fecha_inicio.slice(0, 10);
  const fin = ev.fecha_fin ? ev.fecha_fin.slice(0, 10) : inicio;
  const dias: string[] = [inicio];
  if (fin > inicio) {
    let cursor = inicio;
    for (let i = 0; i < 14 && cursor < fin; i++) {
      cursor = sumarDias(cursor, 1);
      dias.push(cursor);
    }
  }
  return dias;
}

function horaChip(ev: AgendaEvento): string {
  if (ev.tipo === "termino_perentorio") return "Término";
  if (Number(ev.todo_el_dia) === 1) return "Todo el día";
  return formatearHora(ev.fecha_inicio);
}

const PESTANAS: { id: Pestana; label: string; icon: any }[] = [
  { id: "calendario", label: "Calendario", icon: CalendarDays },
  { id: "terminos", label: "Términos y plazos", icon: Scale },
  { id: "equipo", label: "Equipo", icon: Users },
  { id: "tiempo", label: "Tiempo y facturación", icon: Clock },
  { id: "reservas", label: "Reservas", icon: Link2 },
  { id: "ajustes", label: "Ajustes y sincronización", icon: Settings },
];

const inputBase =
  "w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/30 outline-none transition-colors focus:border-[#DAA520]/60 focus:bg-white/10";

export default function AgendaClient() {
  const router = useRouter();

  const [token, setToken] = useState("");
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");
  const [enLinea, setEnLinea] = useState(true);
  const [modoOffline, setModoOffline] = useState(false);

  const [firmas, setFirmas] = useState<FirmaAccesible[]>([]);
  const [firmaSeleccionada, setFirmaSeleccionada] = useState("");
  const [permisoFirma, setPermisoFirma] = useState<"editar" | "leer">("editar");
  const [propietarioId, setPropietarioId] = useState("");
  const [config, setConfig] = useState<AgendaConfig | null>(null);
  const [servicios, setServicios] = useState<Servicios>({
    email: false,
    whatsapp: false,
    sms: false,
  });

  const [eventos, setEventos] = useState<AgendaEvento[]>([]);
  const [expedientes, setExpedientes] = useState<any[]>([]);
  const [equipos, setEquipos] = useState<Record<string, MiembroEquipo[]>>({});
  const [cargandoEventos, setCargandoEventos] = useState(false);

  const [pestana, setPestana] = useState<Pestana>("calendario");
  const [vista, setVista] = useState<Vista>("mes");
  const [fechaRef, setFechaRef] = useState(hoyColombia());
  const [busqueda, setBusqueda] = useState("");
  const [tipoFiltro, setTipoFiltro] = useState("");
  const [estadoFiltro, setEstadoFiltro] = useState("");
  const [responsableFiltro, setResponsableFiltro] = useState("");
  const [soloUrgentes, setSoloUrgentes] = useState(false);
  const [diaFiltro, setDiaFiltro] = useState("");

  const [aviso, setAviso] = useState("");
  const [errorAccion, setErrorAccion] = useState("");
  const [alertasPush, setAlertasPush] = useState<
    { id: string; titulo: string; detalle: string }[]
  >([]);

  const [formAbierto, setFormAbierto] = useState(false);
  const [eventoEditando, setEventoEditando] = useState<AgendaEvento | null>(null);
  const [preset, setPreset] = useState<PresetEvento | null>(null);
  const [detalleId, setDetalleId] = useState<string | null>(null);

  const sinConexion = !enLinea || modoOffline;
  const firmaActualId =
    firmaSeleccionada && firmaSeleccionada !== "__todas__" ? firmaSeleccionada : "";
  const esMiAgenda = !firmaActualId || firmaActualId === usuario?.id;
  const puedeCrear = !sinConexion && (esMiAgenda || permisoFirma === "editar");
  const firmaParaCrear = firmaActualId || usuario?.id || "";

  // -------------------------------------------------------------------
  // Carga inicial: usuario, expedientes, firmas accesibles, agenda propia
  // -------------------------------------------------------------------
  useEffect(() => {
    const t = typeof window !== "undefined" ? localStorage.getItem("iabogar_token") : null;
    if (!t) {
      router.push("/login");
      return;
    }
    setToken(t);
    setEnLinea(typeof navigator === "undefined" ? true : navigator.onLine);
    let activo = true;

    (async () => {
      try {
        const headers = { Authorization: `Bearer ${t}` };
        const [meRes, expRes] = await Promise.all([
          fetch("/api/v1/auth/me", { headers }),
          fetch("/api/v1/expedientes", { headers }),
        ]);
        if (meRes.status === 401) {
          localStorage.removeItem("iabogar_token");
          router.push("/login");
          return;
        }
        const meData = await meRes.json().catch(() => ({}));
        if (!meRes.ok || !meData.abogado) {
          throw new Error(meData.message || "No se pudo cargar el usuario");
        }
        const u: Usuario = {
          id: String(meData.abogado.id),
          nombre: String(meData.abogado.nombre || "Abogado"),
          email: String(meData.abogado.email || ""),
        };
        const expData = await expRes.json().catch(() => ({}));
        const listaExp = expData.expedientes || [];

        const [evRes, cfgRes, eqRes] = await Promise.all([
          fetch(`/api/v1/agenda/eventos?firma_id=${encodeURIComponent(u.id)}`, { headers }),
          fetch(`/api/v1/agenda/config?firma_id=${encodeURIComponent(u.id)}`, { headers }),
          fetch(`/api/v1/agenda/equipo?firma_id=${encodeURIComponent(u.id)}`, { headers }),
        ]);
        const [evData, cfgData, eqData] = await Promise.all([
          evRes.json().catch(() => ({})),
          cfgRes.json().catch(() => ({})),
          eqRes.json().catch(() => ({})),
        ]);
        if (!evRes.ok) throw new Error(evData.message || "No se pudo cargar la agenda");
        if (!activo) return;

        const firmasData: FirmaAccesible[] = Array.isArray(evData.firmas) ? evData.firmas : [];
        const propias = firmasData.length
          ? firmasData
          : [{ id: u.id, nombre: u.nombre, permiso: "editar" as const, propia: true }];
        const propia = propias.find((f) => f.propia) || propias[0];
        const sel = propia?.id || u.id;
        const cfg = cfgData.config || normalizarConfig(null, u.id);
        const eq: MiembroEquipo[] = eqData.equipo || [];
        const listaEventos: AgendaEvento[] = evData.eventos || [];

        setUsuario(u);
        setExpedientes(listaExp);
        setFirmas(propias);
        setEventos(listaEventos);
        setConfig(cfg);
        setPermisoFirma(cfgData.permiso === "leer" ? "leer" : "editar");
        setPropietarioId(cfgData.propietarioId || sel);
        setServicios(
          cfgData.servicios || { email: false, whatsapp: false, sms: false }
        );
        setFirmaSeleccionada(sel);
        setEquipos({ [u.id]: eq });
        setModoOffline(false);

        void guardarCacheCifrada(t, {
          actualizado_en: ahoraColombia(),
          eventos: listaEventos,
          config: cfg,
          firmas: propias,
          equipo: eq,
          expedientes: listaExp,
          usuario: u,
          firmaSeleccionada: sel,
        });

        // Cargar equipos de las agendas compartidas para poder delegar en cualquier vista
        propias
          .filter((f) => f.id !== u.id)
          .forEach(async (f) => {
            try {
              const r = await fetch(
                `/api/v1/agenda/equipo?firma_id=${encodeURIComponent(f.id)}`,
                { headers }
              );
              const d = await r.json().catch(() => ({}));
              if (r.ok && activo) {
                setEquipos((prev) => ({ ...prev, [f.id]: d.equipo || [] }));
              }
            } catch {
              // sin conexión o sin permiso
            }
          });
      } catch (e: any) {
        const cache = await leerCacheCifrada(t);
        if (cache && activo) {
          setModoOffline(true);
          setUsuario(
            cache.usuario
              ? {
                  id: String(cache.usuario.id),
                  nombre: String(cache.usuario.nombre || "Abogado"),
                  email: String(cache.usuario.email || ""),
                }
              : null
          );
          setEventos(cache.eventos || []);
          setConfig(cache.config || null);
          setFirmas(cache.firmas || []);
          setExpedientes(cache.expedientes || []);
          setEquipos({ [cache.usuario?.id || "own"]: cache.equipo || [] });
          setFirmaSeleccionada(
            cache.firmaSeleccionada ||
              (cache.firmas || []).find((f: any) => f.propia)?.id ||
              ""
          );
          setPropietarioId(cache.usuario?.id || "");
          setPermisoFirma("leer");
          setErrorCarga("");
        } else if (activo) {
          setErrorCarga(
            String(e?.message || "No se pudo cargar la agenda. Verifica tu conexión.")
          );
        }
      } finally {
        if (activo) setCargando(false);
      }
    })();

    return () => {
      activo = false;
    };
  }, [router]);

  // Estado de conexión
  useEffect(() => {
    if (typeof window === "undefined") return;
    const on = () => {
      setEnLinea(true);
      setModoOffline(false);
    };
    const off = () => setEnLinea(false);
    setEnLinea(navigator.onLine);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  // Service worker para abrir el shell de la agenda sin conexión
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw-agenda.js").catch(() => {});
  }, []);

  // Cierre automático de avisos
  useEffect(() => {
    if (!aviso) return;
    const timer = setTimeout(() => setAviso(""), 5500);
    return () => clearTimeout(timer);
  }, [aviso]);

  // Notificaciones push e in-app de recordatorios mientras la agenda está abierta
  useEffect(() => {
    if (!usuario || usuario.id === "") return;
    const disparar = () => {
      const ahora = new Date();
      for (const ev of eventos) {
        if (ev.estado === "cumplido" || ev.estado === "cancelado") continue;
        const inicio = parseFechaColombia(ev.fecha_inicio).getTime();
        if (!Number.isFinite(inicio)) continue;
        for (const r of ev.recordatorios || []) {
          if (r.canal !== "push") continue;
          const diff = inicio - ahora.getTime();
          const umbral = Number(r.minutos_antes) * 60000;
          if (diff > umbral || diff < -15 * 60000) continue;
          const key = `agenda_push_${ev.id}_${r.minutos_antes}`;
          let yaMostrada = false;
          try {
            yaMostrada = Boolean(sessionStorage.getItem(key));
          } catch {
            yaMostrada = false;
          }
          if (yaMostrada) continue;
          try {
            sessionStorage.setItem(key, "1");
          } catch {
            // sin sessionStorage
          }
          const detalle = `${formatearFechaHora(ev.fecha_inicio)} · ${etiquetaRecordatorio(
            r.minutos_antes
          )}`;
          setAlertasPush((prev) => [
            ...prev.slice(-2),
            { id: key, titulo: ev.titulo, detalle },
          ]);
          if (typeof Notification !== "undefined" && Notification.permission === "granted") {
            try {
              new Notification(`Agenda IAbogados · ${ev.titulo}`, {
                body: detalle,
                tag: key,
              });
            } catch {
              // algunos navegadores exigen service worker para notificaciones
            }
          }
        }
      }
    };
    disparar();
    const timer = setInterval(disparar, 30000);
    return () => clearInterval(timer);
  }, [eventos, usuario]);

  // -------------------------------------------------------------------
  // Carga de agenda por firma
  // -------------------------------------------------------------------
  const cargarFirma = async (id: string) => {
    if (!token || !usuario) return;
    setCargandoEventos(true);
    setErrorAccion("");
    const firmaParam = id && id !== "__todas__" ? id : "";
    const headers = { Authorization: `Bearer ${token}` };
    try {
      const [evRes, cfgRes, eqRes] = await Promise.all([
        fetch(
          `/api/v1/agenda/eventos${firmaParam ? `?firma_id=${encodeURIComponent(firmaParam)}` : ""}`,
          { headers }
        ),
        fetch(
          `/api/v1/agenda/config${firmaParam ? `?firma_id=${encodeURIComponent(firmaParam)}` : ""}`,
          { headers }
        ),
        fetch(
          `/api/v1/agenda/equipo${firmaParam ? `?firma_id=${encodeURIComponent(firmaParam)}` : ""}`,
          { headers }
        ),
      ]);
      const [evData, cfgData, eqData] = await Promise.all([
        evRes.json().catch(() => ({})),
        cfgRes.json().catch(() => ({})),
        eqRes.json().catch(() => ({})),
      ]);
      if (!evRes.ok) throw new Error(evData.message || "No se pudieron cargar los eventos");
      setModoOffline(false);
      const nuevosEventos: AgendaEvento[] = evData.eventos || [];
      const nuevasFirmas: FirmaAccesible[] = evData.firmas || firmas;
      const nuevaConfig: AgendaConfig | null =
        cfgRes.ok && cfgData.config ? cfgData.config : config;

      setEventos(nuevosEventos);
      if (evData.firmas) setFirmas(evData.firmas);
      if (cfgRes.ok && cfgData.config) {
        setConfig(cfgData.config);
        setPermisoFirma(cfgData.permiso === "leer" ? "leer" : "editar");
        setPropietarioId(cfgData.propietarioId || firmaParam || usuario.id);
        if (cfgData.servicios) setServicios(cfgData.servicios);
      }
      if (eqRes.ok) {
        const key = firmaParam || usuario.id;
        setEquipos((prev) => ({ ...prev, [key]: eqData.equipo || [] }));
      }

      void guardarCacheCifrada(token, {
        actualizado_en: ahoraColombia(),
        eventos: nuevosEventos,
        config: nuevaConfig,
        firmas: nuevasFirmas,
        equipo: equipos[usuario.id] || [],
        expedientes,
        usuario,
        firmaSeleccionada: id,
      });
    } catch (e: any) {
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        setModoOffline(true);
        const cache = await leerCacheCifrada(token);
        if (cache) {
          setEventos(cache.eventos || []);
          setConfig(cache.config || null);
          setFirmas(cache.firmas || []);
        }
      } else {
        setErrorAccion(String(e?.message || "Error al cargar la agenda."));
      }
    } finally {
      setCargandoEventos(false);
    }
  };

  const cambiarFirma = (id: string) => {
    setFirmaSeleccionada(id);
    setDiaFiltro("");
    setErrorAccion("");
    void cargarFirma(id);
  };

  const recargarEventos = useCallback(async () => {
    if (!token || !usuario) return;
    const firmaParam = firmaSeleccionada && firmaSeleccionada !== "__todas__" ? firmaSeleccionada : "";
    try {
      const res = await fetch(
        `/api/v1/agenda/eventos${firmaParam ? `?firma_id=${encodeURIComponent(firmaParam)}` : ""}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return;
      const nuevos: AgendaEvento[] = data.eventos || [];
      setEventos(nuevos);
      if (data.firmas) setFirmas(data.firmas);
      void guardarCacheCifrada(token, {
        actualizado_en: ahoraColombia(),
        eventos: nuevos,
        config,
        firmas: data.firmas || firmas,
        equipo: equipos[usuario.id] || [],
        expedientes,
        usuario,
        firmaSeleccionada,
      });
    } catch {
      // sin conexión: se conserva la vista actual
    }
  }, [token, usuario, firmaSeleccionada, config, firmas, equipos, expedientes]);

  const guardarCacheActual = useCallback(async () => {
    if (!token || !usuario) return;
    await guardarCacheCifrada(token, {
      actualizado_en: ahoraColombia(),
      eventos,
      config,
      firmas,
      equipo: equipos[usuario.id] || [],
      expedientes,
      usuario,
      firmaSeleccionada,
    });
  }, [token, usuario, eventos, config, firmas, equipos, expedientes, firmaSeleccionada]);

  // -------------------------------------------------------------------
  // Datos derivados
  // -------------------------------------------------------------------
  const configParaFormulario = useMemo(
    () => config || normalizarConfig(null, usuario?.id || ""),
    [config, usuario]
  );

  const equipoParaFormulario = useMemo(
    () => equipos[firmaParaCrear] || [],
    [equipos, firmaParaCrear]
  );

  const expedientesParaFormulario = useMemo(() => {
    if (!usuario) return [];
    if (!firmaActualId || firmaActualId === usuario.id) return expedientes;
    if (eventoEditando?.expediente) return [eventoEditando.expediente];
    return [];
  }, [usuario, firmaActualId, expedientes, eventoEditando]);

  const eventosFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return eventos
      .filter((ev) => {
        if (tipoFiltro && ev.tipo !== tipoFiltro) return false;
        if (estadoFiltro && ev.estado !== estadoFiltro) return false;
        if (responsableFiltro && ev.responsable_id !== responsableFiltro) return false;
        if (soloUrgentes) {
          const nivel = estadoSemaforo(ev).nivel;
          if (nivel !== "rojo" && nivel !== "amarillo") return false;
        }
        if (diaFiltro && !diasCubiertos(ev).includes(diaFiltro)) return false;
        if (q) {
          const texto = [
            ev.titulo,
            ev.descripcion,
            ev.contraparte,
            ev.radicado,
            ev.juzgado,
            ev.ubicacion,
            ev.responsable_nombre,
            ev.delegado_a,
            ev.expediente?.numero,
            ev.expediente?.cliente,
            ev.expediente?.asunto,
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();
          if (!texto.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => a.fecha_inicio.localeCompare(b.fecha_inicio));
  }, [
    eventos,
    busqueda,
    tipoFiltro,
    estadoFiltro,
    responsableFiltro,
    soloUrgentes,
    diaFiltro,
  ]);

  const responsablesOpciones = useMemo(() => {
    const mapa = new Map<string, string>();
    if (usuario) mapa.set(usuario.id, `${usuario.nombre} (titular)`);
    for (const ev of eventos) {
      if (ev.responsable_id && !mapa.has(ev.responsable_id)) {
        mapa.set(ev.responsable_id, ev.responsable_nombre || "Responsable");
      }
    }
    for (const lista of Object.values(equipos)) {
      for (const m of lista) {
        if (Number(m.activo) !== 1) continue;
        mapa.set(m.id, `${m.nombre} · ${ROLES_EQUIPO[m.rol] || m.rol}`);
      }
    }
    return Array.from(mapa.entries()).map(([id, nombre]) => ({ id, nombre }));
  }, [usuario, eventos, equipos]);

  const eventosPorDia = useMemo(() => {
    const mapa = new Map<string, AgendaEvento[]>();
    for (const ev of eventosFiltrados) {
      for (const dia of diasCubiertos(ev)) {
        const lista = mapa.get(dia) || [];
        lista.push(ev);
        mapa.set(dia, lista);
      }
    }
    return mapa;
  }, [eventosFiltrados]);

  const celdasMes = useMemo(() => {
    const primero = inicioMes(fechaRef);
    const inicio = sumarDias(primero, -diaSemana(primero));
    return Array.from({ length: 42 }, (_, i) => sumarDias(inicio, i));
  }, [fechaRef]);

  const diasSemana = useMemo(() => {
    const inicio = sumarDias(fechaRef, -diaSemana(fechaRef));
    return Array.from({ length: 7 }, (_, i) => sumarDias(inicio, i));
  }, [fechaRef]);

  const eventosAgrupadosLista = useMemo(() => {
    const mapa = new Map<string, AgendaEvento[]>();
    for (const ev of eventosFiltrados) {
      const clave =
        ev.tipo === "termino_perentorio" && ev.vencimiento
          ? ev.vencimiento.slice(0, 10)
          : ev.fecha_inicio.slice(0, 10);
      const lista = mapa.get(clave) || [];
      lista.push(ev);
      mapa.set(clave, lista);
    }
    return Array.from(mapa.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [eventosFiltrados]);

  const hoy = hoyColombia();

  const urgentesRojos = useMemo(
    () => eventos.filter((ev) => estadoSemaforo(ev).nivel === "rojo").length,
    [eventos]
  );

  const eventoDetalle = useMemo(
    () => (detalleId ? eventos.find((e) => e.id === detalleId) || null : null),
    [detalleId, eventos]
  );

  // -------------------------------------------------------------------
  // Acciones de UI
  // -------------------------------------------------------------------
  const abrirNuevo = (nuevoPreset?: PresetEvento) => {
    if (!puedeCrear) {
      setErrorAccion(
        sinConexion
          ? "Sin conexión: la agenda está en modo solo lectura."
          : "Tu permiso en esta agenda es de solo lectura."
      );
      return;
    }
    setErrorAccion("");
    setEventoEditando(null);
    setPreset(nuevoPreset || null);
    setFormAbierto(true);
  };

  const abrirDetalle = (id: string) => setDetalleId(id);

  const editarEvento = (ev: AgendaEvento) => {
    setDetalleId(null);
    setEventoEditando(ev);
    setPreset(null);
    setFormAbierto(true);
  };

  const cerrarFormulario = () => {
    setFormAbierto(false);
    setEventoEditando(null);
    setPreset(null);
  };

  const alGuardarEvento = () => {
    setAviso("Evento guardado en la agenda.");
    setFormAbierto(false);
    setEventoEditando(null);
    setPreset(null);
    void recargarEventos();
  };

  const irAnterior = () => {
    setDiaFiltro("");
    setFechaRef((prev) =>
      vista === "mes" ? desplazarMes(prev, -1) : sumarDias(prev, -7)
    );
  };
  const irSiguiente = () => {
    setDiaFiltro("");
    setFechaRef((prev) =>
      vista === "mes" ? desplazarMes(prev, 1) : sumarDias(prev, 7)
    );
  };
  const irHoy = () => {
    setDiaFiltro("");
    setFechaRef(hoyColombia());
  };

  const etiquetaPeriodo =
    vista === "mes"
      ? tituloMes(fechaRef)
      : `${capitalizar(
          formatearFecha(sumarDias(fechaRef, -diaSemana(fechaRef)), {
            day: "numeric",
            month: "short",
          })
        )} – ${capitalizar(
          formatearFecha(sumarDias(fechaRef, 6 - diaSemana(fechaRef)), {
            day: "numeric",
            month: "short",
            year: "numeric",
          })
        )}`;

  // -------------------------------------------------------------------
  // Render inicial / errores de sesión
  // -------------------------------------------------------------------
  if (cargando && !usuario) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#020a14] px-4">
        <div className="w-full max-w-sm space-y-3 rounded-2xl border border-white/10 bg-[#07182B]/80 p-6">
          <div className="mx-auto h-11 w-11 animate-pulse rounded-xl bg-[#DAA520]/20" />
          <div className="mx-auto h-5 w-2/3 animate-pulse rounded bg-white/10" />
          <div className="h-20 animate-pulse rounded-xl bg-white/5" />
          <p className="text-center text-xs text-white/40">Cargando agenda jurídica...</p>
        </div>
      </div>
    );
  }

  if (!usuario) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#020a14] px-4">
        <div className="w-full max-w-md rounded-2xl border border-red-400/35 bg-[#07182B] p-6 text-center">
          <AlertTriangle className="mx-auto mb-3 h-8 w-8 text-red-300" />
          <h1 className="font-serif text-xl font-bold text-[#F5E6C8]">No se pudo abrir la agenda</h1>
          <p className="mt-2 text-sm text-white/60">
            {errorCarga || "Tu sesión expiró o no hay conexión con una copia local disponible."}
          </p>
          <div className="mt-4 flex justify-center gap-2">
            <Link
              href="/dashboard"
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-white/80 hover:bg-white/10"
            >
              Volver al dashboard
            </Link>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-xl border border-[#DAA520]/40 bg-[#DAA520]/15 px-4 py-2 text-xs font-bold text-[#F5E6C8] hover:bg-[#DAA520]/25"
            >
              Reintentar
            </button>
          </div>
        </div>
      </div>
    );
  }

  const opcionesTipo = Object.keys(TIPOS_EVENTO) as TipoEvento[];

  return (
    <div className="agenda-tema relative min-h-screen overflow-x-hidden bg-[#020a14] text-white">
      {/* Fondo */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(1100px 550px at 8% -8%, rgba(218,165,32,0.16), transparent 60%), radial-gradient(900px 520px at 105% 4%, rgba(59,130,246,0.13), transparent 55%), linear-gradient(180deg, #020a14 0%, #07182B 50%, #020a14 100%)",
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-[1520px] px-3 py-4 sm:px-5 lg:px-8 lg:py-6">
        {/* Cabecera */}
        <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-white/75 transition-colors hover:bg-white/10 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" /> Dashboard
            </Link>
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#DAA520]/40 bg-[#DAA520]/15 text-[#F5E6C8]">
                <CalendarDays className="h-5 w-5" />
              </span>
              <div>
                <h1 className="font-serif text-xl font-bold leading-tight text-[#F5E6C8] sm:text-2xl">
                  Agenda Jurídica
                </h1>
                <p className="text-[11px] text-[#E4D2A4]/70 sm:text-xs">
                  Términos procesales, audiencias, equipo, tiempo facturable y reservas
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {sinConexion && (
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/45 bg-amber-500/15 px-3 py-2 text-[11px] font-bold text-amber-100">
                <WifiOff className="h-3.5 w-3.5" /> Sin conexión · solo lectura
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                if (modoOffline && typeof navigator !== "undefined" && navigator.onLine) {
                  setModoOffline(false);
                  setEnLinea(true);
                }
                void cargarFirma(firmaSeleccionada || usuario.id);
              }}
              disabled={cargandoEventos || (typeof navigator !== "undefined" && !navigator.onLine)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-white/75 transition-colors hover:bg-white/10 disabled:opacity-40"
              title="Actualizar agenda"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${cargandoEventos ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Actualizar</span>
            </button>
            <button
              type="button"
              onClick={() => abrirNuevo({ fecha: fechaRef, hora: "09:00" })}
              disabled={!puedeCrear}
              title={
                !puedeCrear
                  ? sinConexion
                    ? "Sin conexión: solo lectura"
                    : "Solo lectura en esta agenda"
                  : "Crear un nuevo evento"
              }
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-[#07182B] transition-all hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
              style={{
                background: "linear-gradient(180deg, #E4D2A4 0%, #DAA520 45%, #B8860B 100%)",
                boxShadow: "0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.3)",
              }}
            >
              <Plus className="h-4 w-4" /> Nuevo evento
            </button>
          </div>
        </header>

        {/* Mensajes globales */}
        <div className="mb-4 space-y-2">
          {modoOffline && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-400/40 bg-amber-500/10 px-3 py-2.5 text-xs text-amber-50">
              <WifiOff className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Estás viendo la última copia cifrada guardada en este dispositivo. La agenda está en
                modo de solo lectura hasta recuperar la conexión.
              </span>
            </div>
          )}
          {errorAccion && (
            <div className="flex items-start gap-2 rounded-xl border border-red-400/40 bg-red-500/15 px-3 py-2.5 text-sm text-red-100">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span className="flex-1">{errorAccion}</span>
              <button
                type="button"
                onClick={() => setErrorAccion("")}
                className="text-red-200/70 hover:text-white"
                aria-label="Cerrar error"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
          {aviso && (
            <div className="flex items-start gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3 py-2.5 text-sm text-emerald-50">
              <Check className="mt-0.5 h-4 w-4 shrink-0" />
              <span className="flex-1">{aviso}</span>
              <button
                type="button"
                onClick={() => setAviso("")}
                className="text-emerald-200/70 hover:text-white"
                aria-label="Cerrar aviso"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
          {alertasPush.map((a) => (
            <div
              key={a.id}
              className="flex items-start gap-2 rounded-xl border border-[#DAA520]/45 bg-[#DAA520]/15 px-3 py-2.5 text-sm text-[#F5E6C8]"
            >
              <Bell className="mt-0.5 h-4 w-4 shrink-0" />
              <div className="flex-1">
                <p className="font-bold">{a.titulo}</p>
                <p className="text-xs opacity-80">{a.detalle}</p>
              </div>
              <button
                type="button"
                onClick={() => setAlertasPush((prev) => prev.filter((x) => x.id !== a.id))}
                className="text-[#F5E6C8]/60 hover:text-white"
                aria-label="Cerrar recordatorio"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Pestañas */}
        <nav className="mb-5 flex gap-1 overflow-x-auto rounded-2xl border border-white/10 bg-[#07182B]/75 p-1.5 backdrop-blur-xl">
          {PESTANAS.map((p) => {
            const activa = pestana === p.id;
            const Icono = p.icon;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setPestana(p.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors sm:text-sm ${
                  activa
                    ? "border border-[#DAA520]/45 bg-[#DAA520]/20 text-[#F5E6C8]"
                    : "border border-transparent text-white/55 hover:bg-white/5 hover:text-white/85"
                }`}
              >
                <Icono className="h-4 w-4" />
                {p.label}
                {p.id === "terminos" && urgentesRojos > 0 && (
                  <span className="rounded-full bg-red-500 px-1.5 py-0.5 text-[9px] font-bold leading-none text-white">
                    {urgentesRojos}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Contenido */}
        {pestana === "calendario" && (
          <div className="space-y-4">
            {/* Barra de herramientas */}
            <div className="rounded-2xl border border-white/10 bg-[#07182B]/80 p-3.5 backdrop-blur-xl sm:p-4">
              <div className="flex flex-wrap items-end gap-2.5">
                <label className="block min-w-[190px] flex-1 sm:max-w-[240px]">
                  <span className="mb-1 block text-[10px] font-bold uppercase tracking-widest text-[#E4D2A4]/70">
                    Agenda
                  </span>
                  <select
                    value={firmaSeleccionada}
                    onChange={(e) => cambiarFirma(e.target.value)}
                    className={`${inputBase} bg-[#0d2238]`}
                  >
                    {firmas.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.nombre}
                        {f.propia ? " (mi agenda)" : ""}
                        {f.permiso === "leer" ? " · solo lectura" : ""}
                      </option>
                    ))}
                    {firmas.length > 1 && (
                      <option value="__todas__">Todas las agendas (vista unificada)</option>
                    )}
                  </select>
                </label>

                <label className="block min-w-[160px] flex-1">
                  <span className="mb-1 block text-[10px] font-bold uppercase tracking-widest text-[#E4D2A4]/70">
                    Buscar
                  </span>
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/35" />
                    <input
                      value={busqueda}
                      onChange={(e) => setBusqueda(e.target.value)}
                      placeholder="Título, cliente, radicado, contraparte..."
                      className={`${inputBase} pl-8`}
                    />
                  </div>
                </label>

                <label className="block min-w-[130px]">
                  <span className="mb-1 block text-[10px] font-bold uppercase tracking-widest text-[#E4D2A4]/70">
                    Tipo
                  </span>
                  <select
                    value={tipoFiltro}
                    onChange={(e) => setTipoFiltro(e.target.value)}
                    className={`${inputBase} bg-[#0d2238]`}
                  >
                    <option value="">Todos</option>
                    {opcionesTipo.map((t) => (
                      <option key={t} value={t}>
                        {TIPOS_EVENTO[t].label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block min-w-[120px]">
                  <span className="mb-1 block text-[10px] font-bold uppercase tracking-widest text-[#E4D2A4]/70">
                    Estado
                  </span>
                  <select
                    value={estadoFiltro}
                    onChange={(e) => setEstadoFiltro(e.target.value)}
                    className={`${inputBase} bg-[#0d2238]`}
                  >
                    <option value="">Todos</option>
                    <option value="pendiente">Pendiente</option>
                    <option value="en_curso">En curso</option>
                    <option value="cumplido">Cumplido</option>
                    <option value="cancelado">Cancelado</option>
                  </select>
                </label>

                <label className="block min-w-[150px] flex-1 sm:max-w-[210px]">
                  <span className="mb-1 block text-[10px] font-bold uppercase tracking-widest text-[#E4D2A4]/70">
                    Responsable
                  </span>
                  <select
                    value={responsableFiltro}
                    onChange={(e) => setResponsableFiltro(e.target.value)}
                    className={`${inputBase} bg-[#0d2238]`}
                  >
                    <option value="">Todos</option>
                    {responsablesOpciones.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.nombre}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/75">
                  <input
                    type="checkbox"
                    checked={soloUrgentes}
                    onChange={(e) => setSoloUrgentes(e.target.checked)}
                    className="accent-[#DAA520]"
                  />
                  Solo urgentes (≤ 3 días)
                </label>

                <div className="ml-auto flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 p-1">
                  {(
                    [
                      { id: "mes", label: "Mes", icon: LayoutGrid },
                      { id: "semana", label: "Semana", icon: CalendarDays },
                      { id: "lista", label: "Lista", icon: List },
                    ] as { id: Vista; label: string; icon: any }[]
                  ).map((v) => {
                    const Icono = v.icon;
                    const activa = vista === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setVista(v.id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors ${
                          activa
                            ? "bg-[#DAA520]/25 text-[#F5E6C8]"
                            : "text-white/50 hover:text-white/85"
                        }`}
                      >
                        <Icono className="h-3.5 w-3.5" />
                        {v.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={irAnterior}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white"
                    aria-label="Periodo anterior"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={irHoy}
                    className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-bold text-white/75 hover:bg-white/10"
                  >
                    Hoy
                  </button>
                  <button
                    type="button"
                    onClick={irSiguiente}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white"
                    aria-label="Periodo siguiente"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <span className="ml-1 font-serif text-base font-bold capitalize text-[#F5E6C8] sm:text-lg">
                    {vista === "lista" ? "Próximos eventos" : etiquetaPeriodo}
                  </span>
                  {diaFiltro && (
                    <button
                      type="button"
                      onClick={() => setDiaFiltro("")}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#DAA520]/40 bg-[#DAA520]/15 px-2 py-1 text-[10px] font-bold text-[#F5E6C8] hover:bg-[#DAA520]/25"
                    >
                      Día {formatearFecha(diaFiltro, { day: "numeric", month: "short" })} <X className="h-3 w-3" />
                    </button>
                  )}
                </div>

                <div className="hidden flex-wrap items-center gap-x-3 gap-y-1 lg:flex">
                  {opcionesTipo.map((t) => (
                    <span key={t} className="inline-flex items-center gap-1.5 text-[10px] text-white/55">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ background: TIPOS_EVENTO[t].color }}
                      />
                      {TIPOS_EVENTO[t].label}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {firmaActualId && !esMiAgenda && (
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-[11px] text-white/55">
                <Users className="h-3.5 w-3.5 text-[#DAA520]" />
                Estás viendo la agenda compartida de{" "}
                <strong className="text-white/85">
                  {firmas.find((f) => f.id === firmaActualId)?.nombre || "la firma"}
                </strong>
                . Tu permiso es{" "}
                <strong className={permisoFirma === "editar" ? "text-emerald-300" : "text-amber-300"}>
                  {permisoFirma === "editar" ? "edición" : "solo lectura"}
                </strong>
                .
              </div>
            )}

            {/* VISTA MES */}
            {vista === "mes" && (
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#07182B]/80 backdrop-blur-xl">
                <div className="grid grid-cols-7 border-b border-white/10 bg-white/[0.03]">
                  {DIAS_SEMANA_CORTOS.map((d) => (
                    <div
                      key={d}
                      className="px-1 py-2 text-center text-[10px] font-bold uppercase tracking-widest text-[#E4D2A4]/70 sm:px-2"
                    >
                      {d}
                    </div>
                  ))}
                </div>
                <div className={`grid grid-cols-7 ${cargandoEventos ? "opacity-60" : ""}`}>
                  {celdasMes.map((dia) => {
                    const esOtroMes = dia.slice(0, 7) !== fechaRef.slice(0, 7);
                    const esHoy = dia === hoy;
                    const evs = eventosPorDia.get(dia) || [];
                    return (
                      <div
                        key={dia}
                        role="button"
                        tabIndex={0}
                        onClick={() => abrirNuevo({ fecha: dia, hora: "09:00" })}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && e.target === e.currentTarget) {
                            abrirNuevo({ fecha: dia, hora: "09:00" });
                          }
                        }}
                        className={`group relative min-h-[96px] cursor-pointer border-b border-r border-white/5 p-1.5 text-left align-top transition-colors hover:bg-white/[0.04] sm:min-h-[120px] sm:p-2 ${
                          esOtroMes ? "bg-black/20" : ""
                        }`}
                      >
                        <div className="mb-1 flex items-center justify-between">
                          <span
                            className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${
                              esHoy
                                ? "bg-[#DAA520] text-[#07182B]"
                                : esOtroMes
                                  ? "text-white/25"
                                  : "text-white/70"
                            }`}
                          >
                            {Number(dia.slice(8, 10))}
                          </span>
                          <span className="hidden h-5 w-5 items-center justify-center rounded-md border border-white/10 text-white/35 opacity-0 transition-opacity group-hover:opacity-100 sm:flex">
                            <Plus className="h-3 w-3" />
                          </span>
                        </div>
                        <div className="space-y-1">
                          {evs.slice(0, 3).map((ev) => {
                            const t = TIPOS_EVENTO[ev.tipo] || TIPOS_EVENTO.otro;
                            const sc = COLORES_SEMAFORO[estadoSemaforo(ev).nivel];
                            return (
                              <div
                                key={ev.id}
                                role="button"
                                tabIndex={0}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  abrirDetalle(ev.id);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    e.stopPropagation();
                                    abrirDetalle(ev.id);
                                  }
                                }}
                                title={`${ev.titulo} · ${t.label}`}
                                className="flex w-full cursor-pointer items-center gap-1 overflow-hidden rounded-md border px-1.5 py-0.5 text-left text-[10px] leading-tight transition-all hover:brightness-125"
                                style={{
                                  borderColor: t.borde,
                                  background: t.bg,
                                  color: t.color,
                                }}
                              >
                                <span
                                  className="h-1.5 w-1.5 shrink-0 rounded-full"
                                  style={{ background: sc.color }}
                                />
                                <span className="hidden shrink-0 text-[9px] font-semibold opacity-80 md:inline">
                                  {horaChip(ev)}
                                </span>
                                <span className="truncate font-semibold text-white/90">
                                  {ev.titulo}
                                </span>
                              </div>
                            );
                          })}
                          {evs.length > 3 && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setDiaFiltro(dia);
                                setVista("lista");
                              }}
                              className="w-full rounded px-1 text-left text-[10px] font-bold text-[#DAA520] hover:underline"
                            >
                              +{evs.length - 3} más
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* VISTA SEMANA */}
            {vista === "semana" && (
              <div
                className={`grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-7 ${
                  cargandoEventos ? "opacity-60" : ""
                }`}
              >
                {diasSemana.map((dia) => {
                  const evs = eventosPorDia.get(dia) || [];
                  const esHoy = dia === hoy;
                  return (
                    <div
                      key={dia}
                      className={`min-h-[210px] rounded-2xl border p-2.5 ${
                        esHoy
                          ? "border-[#DAA520]/50 bg-[#DAA520]/[0.06]"
                          : "border-white/10 bg-[#07182B]/80"
                      }`}
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-widest text-[#E4D2A4]/65">
                            {DIAS_SEMANA_CORTOS[diaSemana(dia)]}
                          </p>
                          <p
                            className={`font-serif text-lg font-bold ${
                              esHoy ? "text-[#F5E6C8]" : "text-white/80"
                            }`}
                          >
                            {Number(dia.slice(8, 10))}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => abrirNuevo({ fecha: dia, hora: "09:00" })}
                          disabled={!puedeCrear}
                          className="flex h-6 w-6 items-center justify-center rounded-md border border-white/10 bg-white/5 text-white/50 hover:bg-white/10 hover:text-white disabled:opacity-30"
                          aria-label={`Crear evento el ${dia}`}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="space-y-1.5">
                        {evs.length === 0 ? (
                          <p className="text-[10px] text-white/25">Sin eventos</p>
                        ) : (
                          evs.map((ev) => {
                            const t = TIPOS_EVENTO[ev.tipo] || TIPOS_EVENTO.otro;
                            const sc = COLORES_SEMAFORO[estadoSemaforo(ev).nivel];
                            return (
                              <button
                                key={ev.id}
                                type="button"
                                onClick={() => abrirDetalle(ev.id)}
                                className="w-full rounded-lg border-l-2 px-2 py-1.5 text-left transition-all hover:brightness-110"
                                style={{
                                  borderLeftColor: t.color,
                                  background: t.bg,
                                }}
                              >
                                <p className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider text-white/65">
                                  <span
                                    className="h-1.5 w-1.5 rounded-full"
                                    style={{ background: sc.color }}
                                  />
                                  {horaChip(ev)}
                                </p>
                                <p className="mt-0.5 truncate text-[11px] font-semibold text-white/90">
                                  {ev.titulo}
                                </p>
                                {ev.enlace_virtual && (
                                  <p className="mt-0.5 flex items-center gap-1 text-[9px] text-sky-200">
                                    <Video className="h-2.5 w-2.5" /> Virtual
                                  </p>
                                )}
                              </button>
                            );
                          })
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* VISTA LISTA */}
            {vista === "lista" && (
              <div className={cargandoEventos ? "opacity-60" : ""}>
                {eventosAgrupadosLista.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-white/15 bg-[#07182B]/70 px-5 py-12 text-center">
                    <CalendarDays className="mx-auto mb-3 h-9 w-9 text-white/20" />
                    <p className="font-serif text-lg font-bold text-[#F5E6C8]">
                      No hay eventos con estos filtros
                    </p>
                    <p className="mt-1 text-sm text-white/45">
                      Ajusta la búsqueda, cambia de agenda o crea un nuevo evento.
                    </p>
                    {puedeCrear && (
                      <button
                        type="button"
                        onClick={() => abrirNuevo({ fecha: fechaRef, hora: "09:00" })}
                        className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-[#DAA520]/40 bg-[#DAA520]/15 px-4 py-2 text-xs font-bold text-[#F5E6C8] hover:bg-[#DAA520]/25"
                      >
                        <Plus className="h-4 w-4" /> Nuevo evento
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {eventosAgrupadosLista.map(([fecha, evs]) => (
                      <div
                        key={fecha}
                        className="overflow-hidden rounded-2xl border border-white/10 bg-[#07182B]/80 backdrop-blur-xl"
                      >
                        <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-4 py-2">
                          <p className="text-xs font-bold capitalize text-[#F5E6C8]">
                            {formatearFecha(fecha, {
                              weekday: "long",
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            })}
                          </p>
                          <span className="text-[10px] text-white/40">
                            {evs.length} evento{evs.length === 1 ? "" : "s"}
                          </span>
                        </div>
                        <div className="divide-y divide-white/5">
                          {evs.map((ev) => {
                            const t = TIPOS_EVENTO[ev.tipo] || TIPOS_EVENTO.otro;
                            const sem = estadoSemaforo(ev);
                            const sc = COLORES_SEMAFORO[sem.nivel];
                            return (
                              <button
                                key={ev.id}
                                type="button"
                                onClick={() => abrirDetalle(ev.id)}
                                className="flex w-full flex-wrap items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-white/[0.03]"
                              >
                                <span className="w-20 shrink-0 text-xs font-bold text-white/70">
                                  {Number(ev.todo_el_dia) === 1
                                    ? "Todo el día"
                                    : ev.tipo === "termino_perentorio"
                                      ? "Vence"
                                      : formatearHora(ev.fecha_inicio)}
                                </span>
                                <span
                                  className="h-9 w-1 shrink-0 rounded-full"
                                  style={{ background: t.color }}
                                />
                                <span className="min-w-0 flex-1">
                                  <span className="flex flex-wrap items-center gap-2">
                                    <span className="truncate text-sm font-semibold text-white/90">
                                      {ev.titulo}
                                    </span>
                                    <span
                                      className="rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider"
                                      style={{ color: t.color, background: t.bg }}
                                    >
                                      {t.label}
                                    </span>
                                    {ev.estado === "cumplido" && (
                                      <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300">
                                        Cumplido
                                      </span>
                                    )}
                                    {ev.estado === "cancelado" && (
                                      <span className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] font-bold text-white/50">
                                        Cancelado
                                      </span>
                                    )}
                                  </span>
                                  <span className="mt-0.5 block truncate text-[11px] text-white/45">
                                    {[
                                      ev.expediente?.cliente || ev.contraparte,
                                      ev.juzgado || ev.expediente?.juzgado,
                                      ev.responsable_nombre,
                                      ev.delegado_a ? `Delegado: ${ev.delegado_a}` : "",
                                    ]
                                      .filter(Boolean)
                                      .join(" · ") ||
                                      ev.descripcion ||
                                      "Sin detalle adicional"}
                                  </span>
                                </span>
                                <span
                                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2 py-1 text-[10px] font-bold"
                                  style={{
                                    borderColor: `${sc.color}55`,
                                    color: sc.color,
                                    background: sc.bg,
                                  }}
                                >
                                  <span
                                    className="h-1.5 w-1.5 rounded-full"
                                    style={{ background: sc.color }}
                                  />
                                  {sem.etiqueta}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {pestana === "terminos" && (
          <PanelTerminos
            eventos={eventos}
            config={config}
            onAbrirEvento={abrirDetalle}
            onNuevoTermino={(datos: {
              fechaNotificacion: string;
              dias: number;
              tipoDias: TipoDias;
              vencimiento: string;
            }) =>
              abrirNuevo({
                fecha: datos.vencimiento,
                hora: "08:00",
                tipo: "termino_perentorio",
                termino: datos,
              })
            }
          />
        )}

        {pestana === "equipo" && (
          <PanelEquipo
            token={token}
            firmaId={firmaActualId || usuario.id}
            usuario={{ id: usuario.id, nombre: usuario.nombre }}
            onEquipoCambio={() => {
              if (firmaActualId || usuario.id) {
                void cargarFirma(firmaSeleccionada || usuario.id);
              }
            }}
          />
        )}

        {pestana === "tiempo" && (
          <PanelTiempo
            token={token}
            firmaId={firmaActualId}
            usuario={{ id: usuario.id, nombre: usuario.nombre }}
            expedientes={
              !firmaActualId || firmaActualId === usuario.id ? expedientes : []
            }
          />
        )}

        {pestana === "reservas" && (
          <PanelReservas
            token={token}
            usuario={{ id: usuario.id, nombre: usuario.nombre }}
          />
        )}

        {pestana === "ajustes" && (
          <PanelAjustes
            token={token}
            config={configParaFormulario}
            permiso={permisoFirma}
            esTitular={propietarioId === usuario.id}
            firmaId={firmaActualId || usuario.id}
            servicios={servicios}
            onGuardada={(nueva) => {
              setConfig(nueva);
              setAviso("Configuración guardada.");
              if (token && usuario) {
                void guardarCacheCifrada(token, {
                  actualizado_en: ahoraColombia(),
                  eventos,
                  config: nueva,
                  firmas,
                  equipo: equipos[usuario.id] || [],
                  expedientes,
                  usuario,
                  firmaSeleccionada,
                });
              }
            }}
            onGuardarCache={guardarCacheActual}
            onImportados={() => {
              setAviso("Eventos importados a la agenda.");
              void recargarEventos();
            }}
            onSincronizarConfig={() => void cargarFirma(firmaSeleccionada || usuario.id)}
          />
        )}

        <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-white/5 pt-4 text-[11px] text-white/30">
          <span>IAbogados · Agenda Jurídica · Fecha y hora de Colombia (GMT-5)</span>
          <span>
            Cifrado local AES-GCM · Alertas escalonadas · Reservas públicas
          </span>
        </footer>
      </div>

      {/* Modales */}
      <EventoFormModal
        abierto={formAbierto}
        onClose={cerrarFormulario}
        token={token}
        usuario={{ id: usuario.id, nombre: usuario.nombre, email: usuario.email }}
        firmaId={firmaParaCrear}
        evento={eventoEditando}
        preset={preset}
        config={configParaFormulario}
        expedientes={expedientesParaFormulario}
        equipo={equipoParaFormulario}
        eventosExistentes={eventos}
        onSaved={alGuardarEvento}
      />

      <EventoDetalleModal
        abierto={Boolean(detalleId)}
        eventoId={detalleId}
        token={token}
        usuario={{ id: usuario.id, nombre: usuario.nombre, email: usuario.email }}
        config={config}
        equipo={eventoDetalle ? equipos[eventoDetalle.abogado_id] || [] : []}
        datosOffline={sinConexion ? eventoDetalle : null}
        onClose={() => setDetalleId(null)}
        onRefresh={() => void recargarEventos()}
        onEditar={editarEvento}
        onEliminado={() => {
          setAviso("Evento eliminado de la agenda.");
          setDetalleId(null);
          void recargarEventos();
        }}
      />
    </div>
  );
}
