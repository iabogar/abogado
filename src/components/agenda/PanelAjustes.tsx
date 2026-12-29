"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Bell,
  BellRing,
  CalendarClock,
  Check,
  CloudOff,
  Database,
  Download,
  HardDrive,
  Lock,
  Mail,
  MessageCircle,
  Plus,
  RefreshCw,
  Save,
  Send,
  ShieldCheck,
  Smartphone,
  Trash2,
  Upload,
  Wifi,
  WifiOff,
} from "lucide-react";
import {
  AgendaConfig,
  CANALES_ALERTA,
  CanalAlerta,
  etiquetaRecordatorio,
  formatearFechaHora,
  RECORDATORIOS_RAPIDOS,
  Recordatorio,
} from "@/lib/agenda";
import { borrarCacheCifrada, infoCacheCifrada } from "./offline";

interface Servicios {
  email: boolean;
  whatsapp: boolean;
  sms: boolean;
}

interface Props {
  token: string;
  config: AgendaConfig;
  permiso: "editar" | "leer";
  esTitular: boolean;
  firmaId: string;
  servicios: Servicios;
  onGuardada: (config: AgendaConfig) => void;
  onGuardarCache?: () => Promise<void>;
  onImportados?: () => void;
  onSincronizarConfig?: () => void;
}

const inputBase =
  "w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/30 outline-none transition-colors focus:border-[#DAA520]/60 focus:bg-white/10 disabled:opacity-50";
const labelBase = "mb-1 block text-[10px] font-bold uppercase tracking-widest text-[#E4D2A4]/75";

const DIAS_SEMANA = [
  { valor: 1, label: "Lun" },
  { valor: 2, label: "Mar" },
  { valor: 3, label: "Mié" },
  { valor: 4, label: "Jue" },
  { valor: 5, label: "Vie" },
  { valor: 6, label: "Sáb" },
  { valor: 0, label: "Dom" },
];

const CANAL_ICONO: Record<CanalAlerta, any> = {
  push: Bell,
  email: Mail,
  whatsapp: MessageCircle,
  sms: Smartphone,
};

export default function PanelAjustes({
  token,
  config,
  permiso,
  esTitular,
  firmaId,
  servicios,
  onGuardada,
  onGuardarCache,
  onImportados,
  onSincronizarConfig,
}: Props) {
  const [form, setForm] = useState<AgendaConfig>(config);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [nuevoFestivo, setNuevoFestivo] = useState("");
  const [nuevoMinutos, setNuevoMinutos] = useState(1440);
  const [nuevoCanal, setNuevoCanal] = useState<CanalAlerta>("push");

  const [icsTexto, setIcsTexto] = useState("");
  const [nombreIcs, setNombreIcs] = useState("");
  const [importando, setImportando] = useState(false);
  const [exportando, setExportando] = useState(false);
  const archivoIcsRef = useRef<HTMLInputElement>(null);

  const [enLinea, setEnLinea] = useState(true);
  const [permisoPush, setPermisoPush] = useState<string>("default");
  const [cacheInfo, setCacheInfo] = useState<{ existe: boolean; actualizado_en: string }>({
    existe: false,
    actualizado_en: "",
  });
  const [guardandoCache, setGuardandoCache] = useState(false);
  const [swActivo, setSwActivo] = useState(false);

  const puedeEditar = esTitular && permiso === "editar";

  useEffect(() => {
    setForm(config);
  }, [config]);

  useEffect(() => {
    if (typeof navigator !== "undefined") {
      setEnLinea(navigator.onLine);
      const on = () => setEnLinea(true);
      const off = () => setEnLinea(false);
      window.addEventListener("online", on);
      window.addEventListener("offline", off);
      if (typeof Notification !== "undefined") setPermisoPush(Notification.permission);
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker
          .getRegistration("/sw-agenda.js")
          .then((reg) => setSwActivo(Boolean(reg)))
          .catch(() => {});
      }
      return () => {
        window.removeEventListener("online", on);
        window.removeEventListener("offline", off);
      };
    }
    return undefined;
  }, []);

  useEffect(() => {
    setCacheInfo(infoCacheCifrada());
  }, [guardandoCache]);

  const campo = <K extends keyof AgendaConfig>(clave: K, valor: AgendaConfig[K]) => {
    setForm((prev) => ({ ...prev, [clave]: valor }));
  };

  const alternarDia = (dia: number) => {
    const set = new Set(form.dias_laborables || []);
    if (set.has(dia)) set.delete(dia);
    else set.add(dia);
    campo("dias_laborables", Array.from(set).sort((a, b) => a - b));
  };

  const agregarFestivo = () => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(nuevoFestivo)) return;
    if ((form.festivos_extra || []).includes(nuevoFestivo)) return;
    campo("festivos_extra", [...(form.festivos_extra || []), nuevoFestivo].sort());
    setNuevoFestivo("");
  };

  const quitarFestivo = (fecha: string) => {
    campo(
      "festivos_extra",
      (form.festivos_extra || []).filter((f) => f !== fecha)
    );
  };

  const agregarRecordatorio = () => {
    if ((form.recordatorios_default || []).some((r) => r.minutos_antes === nuevoMinutos)) {
      setError("Ese tiempo de aviso ya está configurado. Cambia la antelación o elimina el existente.");
      return;
    }
    setError("");
    campo(
      "recordatorios_default",
      [...(form.recordatorios_default || []), { minutos_antes: nuevoMinutos, canal: nuevoCanal }].sort(
        (a, b) => b.minutos_antes - a.minutos_antes
      )
    );
  };

  const quitarRecordatorio = (minutos: number) => {
    campo(
      "recordatorios_default",
      (form.recordatorios_default || []).filter((r) => r.minutos_antes !== minutos)
    );
  };

  const guardar = async () => {
    setError("");
    setAviso("");
    if (!form.horario_inicio || !form.horario_fin || form.horario_fin <= form.horario_inicio) {
      setError("El horario de fin debe ser posterior al horario de inicio.");
      return;
    }
    if ((form.dias_laborables || []).length === 0) {
      setError("Selecciona al menos un día laborable.");
      return;
    }
    setGuardando(true);
    try {
      const res = await fetch("/api/v1/agenda/config", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          firma_nombre: form.firma_nombre,
          jurisdiccion: form.jurisdiccion,
          horario_inicio: form.horario_inicio,
          horario_fin: form.horario_fin,
          dias_laborables: form.dias_laborables,
          vacancia_activa: Number(form.vacancia_activa) === 1,
          vacancia_inicio: form.vacancia_inicio,
          vacancia_fin: form.vacancia_fin,
          festivos_extra: form.festivos_extra,
          canales: form.canales,
          recordatorios_default: form.recordatorios_default,
          notificar_email: form.notificar_email,
          telefono_whatsapp: form.telefono_whatsapp,
          telefono_sms: form.telefono_sms,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "No se pudo guardar la configuración.");
        return;
      }
      setForm(data.config);
      onGuardada(data.config);
      setAviso("Configuración guardada. Los cálculos de términos y las alertas ya usan estos ajustes.");
    } catch {
      setError("Error de conexión al guardar la configuración.");
    } finally {
      setGuardando(false);
    }
  };

  const exportarICS = async () => {
    setError("");
    setAviso("");
    setExportando(true);
    try {
      const query = firmaId ? `?firma_id=${encodeURIComponent(firmaId)}` : "";
      const res = await fetch(`/api/v1/agenda/ics${query}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        setError("No se pudo exportar la agenda.");
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "agenda-iabogados.ics";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
      setAviso(
        "Archivo .ics descargado. Impórtalo en Google Calendar (Configuración → Importar), Outlook (Archivo → Abrir y exportar → Importar) o Apple Calendar (Archivo → Importar)."
      );
    } catch {
      setError("Error de conexión al exportar la agenda.");
    } finally {
      setExportando(false);
    }
  };

  const leerArchivoICS = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const texto = await file.text();
      setIcsTexto(texto);
      setNombreIcs(file.name);
    } catch {
      setError("No se pudo leer el archivo .ics.");
    }
  };

  const importarICS = async () => {
    setError("");
    setAviso("");
    if (icsTexto.trim().length < 10) {
      setError("Selecciona un archivo .ics o pega su contenido para importar.");
      return;
    }
    setImportando(true);
    try {
      const res = await fetch("/api/v1/agenda/ics", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ics: icsTexto, firma_id: firmaId || undefined }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "No se pudo importar el archivo .ics.");
        return;
      }
      setAviso(`Se importaron ${data.importados} evento(s) desde el archivo .ics.`);
      setIcsTexto("");
      setNombreIcs("");
      if (archivoIcsRef.current) archivoIcsRef.current.value = "";
      onImportados?.();
    } catch {
      setError("Error de conexión al importar el archivo .ics.");
    } finally {
      setImportando(false);
    }
  };

  const pedirPush = async () => {
    if (typeof Notification === "undefined") {
      setError("Este navegador no admite notificaciones push.");
      return;
    }
    const p = await Notification.requestPermission();
    setPermisoPush(p);
    if (p === "granted") setAviso("Notificaciones del navegador activadas para recordatorios push.");
    else setError("No se concedió permiso para las notificaciones del navegador.");
  };

  const guardarCacheAhora = async () => {
    if (!onGuardarCache) return;
    setGuardandoCache(true);
    try {
      await onGuardarCache();
      setCacheInfo(infoCacheCifrada());
      setAviso("Copia cifrada de la agenda guardada en este dispositivo para consulta sin conexión.");
    } finally {
      setGuardandoCache(false);
    }
  };

  const borrarCache = () => {
    if (!window.confirm("¿Borrar la copia cifrada de la agenda guardada en este dispositivo?")) return;
    borrarCacheCifrada();
    setCacheInfo(infoCacheCifrada());
    setAviso("Copia local eliminada.");
  };

  const canalesActivos = useMemo(
    () => (Object.keys(form.canales || {}) as CanalAlerta[]).filter((c) => form.canales[c]),
    [form.canales]
  );

  return (
    <div className="space-y-5">
      {!puedeEditar && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-400/40 bg-amber-500/10 px-3 py-2.5 text-sm text-amber-50">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Estás viendo la configuración de una agenda compartida. Solo el titular puede modificarla;
            selecciona tu propia agenda en el selector superior para editar tus ajustes.
          </span>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-400/40 bg-red-500/15 px-3 py-2.5 text-sm text-red-100">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {aviso && (
        <div className="flex items-start gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3 py-2.5 text-sm text-emerald-50">
          <Check className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{aviso}</span>
        </div>
      )}

      {/* Firma y jornada */}
      <section className="rounded-2xl border border-white/10 bg-[#07182B]/80 p-5 backdrop-blur-xl">
        <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-[#F5E6C8]">
          <CalendarClock className="h-4 w-4 text-[#DAA520]" /> Firma, jurisdicción y jornada laboral
        </h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block sm:col-span-2">
            <span className={labelBase}>Nombre de la firma</span>
            <input
              value={form.firma_nombre}
              disabled={!puedeEditar}
              onChange={(e) => campo("firma_nombre", e.target.value)}
              placeholder="Ej. Pérez & Asociados S.A.S."
              className={inputBase}
            />
            <span className="mt-1 block text-[10px] text-white/40">
              Se muestra en la página pública de reservas y en el nombre del archivo .ics.
            </span>
          </label>
          <label className="block">
            <span className={labelBase}>Jurisdicción</span>
            <input
              value={form.jurisdiccion}
              disabled={!puedeEditar}
              onChange={(e) => campo("jurisdiccion", e.target.value)}
              placeholder="Colombia"
              className={inputBase}
            />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="block">
              <span className={labelBase}>Inicio jornada</span>
              <input
                type="time"
                value={form.horario_inicio}
                disabled={!puedeEditar}
                onChange={(e) => campo("horario_inicio", e.target.value)}
                className={`${inputBase} [color-scheme:dark]`}
              />
            </label>
            <label className="block">
              <span className={labelBase}>Fin jornada</span>
              <input
                type="time"
                value={form.horario_fin}
                disabled={!puedeEditar}
                onChange={(e) => campo("horario_fin", e.target.value)}
                className={`${inputBase} [color-scheme:dark]`}
              />
            </label>
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <span className={labelBase}>Días laborables</span>
            <div className="flex flex-wrap gap-2">
              {DIAS_SEMANA.map((d) => {
                const activo = form.dias_laborables.includes(d.valor);
                return (
                  <button
                    key={d.valor}
                    type="button"
                    disabled={!puedeEditar}
                    onClick={() => alternarDia(d.valor)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors disabled:cursor-not-allowed ${
                      activo
                        ? "border-[#DAA520]/60 bg-[#DAA520]/20 text-[#F5E6C8]"
                        : "border-white/10 bg-white/5 text-white/40"
                    }`}
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Calendario judicial */}
      <section className="rounded-2xl border border-white/10 bg-[#07182B]/80 p-5 backdrop-blur-xl">
        <h3 className="mb-1 flex items-center gap-2 text-sm font-bold text-[#F5E6C8]">
          <Database className="h-4 w-4 text-[#DAA520]" /> Calendario judicial y festivos
        </h3>
        <p className="mb-4 text-xs text-white/50">
          Los festivos nacionales de Colombia se calculan automáticamente (fijos, Ley Emiliani y
          Semana Santa). Agrega aquí días no laborables locales o suspensiones especiales.
        </p>
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={Number(form.vacancia_activa) === 1}
                disabled={!puedeEditar}
                onChange={(e) => campo("vacancia_activa", e.target.checked ? 1 : 0)}
                className="mt-0.5 accent-[#DAA520]"
              />
              <span>
                <span className="block text-xs font-bold text-white/90">
                  Descontar vacancia judicial
                </span>
                <span className="mt-0.5 block text-[11px] leading-relaxed text-white/50">
                  Aplica solo a términos en días hábiles judiciales. Por regla general la vacancia
                  va del 20 de diciembre al 10 de enero; ajústala según el calendario de tu
                  jurisdicción.
                </span>
              </span>
            </label>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <label className="block">
                <span className={labelBase}>Inicio (MM-DD)</span>
                <input
                  value={form.vacancia_inicio}
                  disabled={!puedeEditar || Number(form.vacancia_activa) !== 1}
                  onChange={(e) => campo("vacancia_inicio", e.target.value)}
                  placeholder="12-20"
                  maxLength={5}
                  className={inputBase}
                />
              </label>
              <label className="block">
                <span className={labelBase}>Fin (MM-DD)</span>
                <input
                  value={form.vacancia_fin}
                  disabled={!puedeEditar || Number(form.vacancia_activa) !== 1}
                  onChange={(e) => campo("vacancia_fin", e.target.value)}
                  placeholder="01-10"
                  maxLength={5}
                  className={inputBase}
                />
              </label>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 lg:col-span-2">
            <span className={labelBase}>Festivos o días no laborables adicionales</span>
            <div className="flex flex-wrap gap-2">
              {(form.festivos_extra || []).length === 0 && (
                <span className="text-xs text-white/40">
                  Sin días adicionales. Ejemplo: festivo local de tu municipio o día de cierre de la firma.
                </span>
              )}
              {(form.festivos_extra || []).map((f) => (
                <span
                  key={f}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#DAA520]/30 bg-[#DAA520]/10 px-2.5 py-1 text-xs text-[#F5E6C8]"
                >
                  {f}
                  {puedeEditar && (
                    <button
                      type="button"
                      onClick={() => quitarFestivo(f)}
                      className="text-white/50 hover:text-red-300"
                      aria-label={`Quitar ${f}`}
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </span>
              ))}
            </div>
            {puedeEditar && (
              <div className="mt-3 flex flex-wrap gap-2">
                <input
                  type="date"
                  value={nuevoFestivo}
                  onChange={(e) => setNuevoFestivo(e.target.value)}
                  className={`${inputBase} max-w-[190px] [color-scheme:dark]`}
                />
                <button
                  type="button"
                  onClick={agregarFestivo}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#DAA520]/40 bg-[#DAA520]/15 px-3 py-2 text-xs font-bold text-[#F5E6C8] hover:bg-[#DAA520]/25"
                >
                  <Plus className="h-3.5 w-3.5" /> Agregar día
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Alertas */}
      <section className="rounded-2xl border border-white/10 bg-[#07182B]/80 p-5 backdrop-blur-xl">
        <h3 className="mb-1 flex items-center gap-2 text-sm font-bold text-[#F5E6C8]">
          <BellRing className="h-4 w-4 text-[#DAA520]" /> Alertas escalonadas multicanal
        </h3>
        <p className="mb-4 text-xs text-white/50">
          Define con cuánta antelación y por qué canales se avisa cada evento nuevo. Cada evento
          conserva sus propios recordatorios y puede personalizarse.
        </p>

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(CANALES_ALERTA) as CanalAlerta[]).map((canal) => {
                const Icono = CANAL_ICONO[canal];
                const activo = Boolean(form.canales[canal]);
                const listo =
                  canal === "push" ||
                  (canal === "email" && servicios.email) ||
                  (canal === "whatsapp" && servicios.whatsapp) ||
                  (canal === "sms" && servicios.sms);
                return (
                  <button
                    key={canal}
                    type="button"
                    disabled={!puedeEditar}
                    onClick={() => campo("canales", { ...form.canales, [canal]: !activo })}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition-colors disabled:cursor-not-allowed ${
                      activo
                        ? "border-[#DAA520]/55 bg-[#DAA520]/15 text-[#F5E6C8]"
                        : "border-white/10 bg-white/5 text-white/50"
                    }`}
                  >
                    <span className="flex items-center gap-2 text-xs font-bold">
                      <Icono className="h-4 w-4" />
                      {CANALES_ALERTA[canal]}
                    </span>
                    <span
                      className={`h-2 w-2 rounded-full ${
                        activo ? (listo ? "bg-emerald-400" : "bg-amber-400") : "bg-white/20"
                      }`}
                      title={
                        listo
                          ? "Canal listo"
                          : "Falta configurar credenciales del proveedor en el servidor"
                      }
                    />
                  </button>
                );
              })}
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-[11px] leading-relaxed text-white/55">
              <p className="mb-1.5 font-bold uppercase tracking-widest text-[#E4D2A4]/70">
                Estado de los servicios del servidor
              </p>
              <ul className="space-y-1">
                <li className="flex items-center justify-between gap-2">
                  <span>Correo (Gmail)</span>
                  <span className={servicios.email ? "text-emerald-300" : "text-amber-300"}>
                    {servicios.email ? "Configurado" : "Sin credenciales (GMAIL_USER / GMAIL_APP_PASSWORD)"}
                  </span>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <span>WhatsApp (webhook)</span>
                  <span className={servicios.whatsapp ? "text-emerald-300" : "text-amber-300"}>
                    {servicios.whatsapp ? "Configurado" : "Sin WHATSAPP_WEBHOOK_URL"}
                  </span>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <span>SMS (webhook)</span>
                  <span className={servicios.sms ? "text-emerald-300" : "text-amber-300"}>
                    {servicios.sms ? "Configurado" : "Sin SMS_WEBHOOK_URL"}
                  </span>
                </li>
              </ul>
              <p className="mt-2 text-white/40">
                El cron protegido <code>/api/cron/agenda-alertas</code> despacha los avisos con
                <code> CRON_SECRET</code>. Las alertas push se muestran en el navegador con la agenda abierta.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className={labelBase}>Correo de notificación</span>
                <input
                  type="email"
                  value={form.notificar_email}
                  disabled={!puedeEditar}
                  onChange={(e) => campo("notificar_email", e.target.value)}
                  placeholder="Si lo dejas vacío se usa el correo de tu cuenta"
                  className={inputBase}
                />
              </label>
              <label className="block">
                <span className={labelBase}>WhatsApp</span>
                <input
                  value={form.telefono_whatsapp}
                  disabled={!puedeEditar}
                  onChange={(e) => campo("telefono_whatsapp", e.target.value)}
                  placeholder="+57 300 000 0000"
                  className={inputBase}
                />
              </label>
              <label className="block">
                <span className={labelBase}>SMS</span>
                <input
                  value={form.telefono_sms}
                  disabled={!puedeEditar}
                  onChange={(e) => campo("telefono_sms", e.target.value)}
                  placeholder="+57 300 000 0000"
                  className={inputBase}
                />
              </label>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <span className={labelBase}>Recordatorios por defecto</span>
              <div className="flex flex-wrap gap-1.5">
                {(form.recordatorios_default || []).length === 0 && (
                  <span className="text-xs text-white/40">Sin recordatorios por defecto.</span>
                )}
                {(form.recordatorios_default || []).map((r) => (
                  <span
                    key={r.minutos_antes}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#DAA520]/30 bg-[#DAA520]/10 px-2.5 py-1 text-[11px] text-[#F5E6C8]"
                  >
                    {etiquetaRecordatorio(r.minutos_antes)} · {CANALES_ALERTA[r.canal]}
                    {puedeEditar && (
                      <button
                        type="button"
                        onClick={() => quitarRecordatorio(r.minutos_antes)}
                        className="text-white/50 hover:text-red-300"
                        aria-label="Quitar recordatorio"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </span>
                ))}
              </div>
              {puedeEditar && (
                <div className="mt-3 flex flex-wrap items-end gap-2">
                  <label className="block min-w-[140px] flex-1">
                    <span className={labelBase}>Antelación</span>
                    <select
                      value={nuevoMinutos}
                      onChange={(e) => setNuevoMinutos(Number(e.target.value))}
                      className={`${inputBase} bg-[#0d2238]`}
                    >
                      {RECORDATORIOS_RAPIDOS.map((r) => (
                        <option key={r.minutos_antes} value={r.minutos_antes}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block min-w-[130px] flex-1">
                    <span className={labelBase}>Canal</span>
                    <select
                      value={nuevoCanal}
                      onChange={(e) => setNuevoCanal(e.target.value as CanalAlerta)}
                      className={`${inputBase} bg-[#0d2238]`}
                    >
                      {(Object.keys(CANALES_ALERTA) as CanalAlerta[]).map((c) => (
                        <option key={c} value={c}>
                          {CANALES_ALERTA[c]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    type="button"
                    onClick={agregarRecordatorio}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#DAA520]/40 bg-[#DAA520]/15 px-3 py-2 text-xs font-bold text-[#F5E6C8] hover:bg-[#DAA520]/25"
                  >
                    <Plus className="h-3.5 w-3.5" /> Agregar
                  </button>
                </div>
              )}
              <p className="mt-2 text-[10px] text-white/40">
                Canales activos en tu configuración:{" "}
                {canalesActivos.length ? canalesActivos.map((c) => CANALES_ALERTA[c]).join(", ") : "ninguno"}.
              </p>
            </div>
          </div>
        </div>

        {puedeEditar && (
          <div className="mt-5 flex justify-end border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={guardar}
              disabled={guardando}
              className="inline-flex items-center gap-2 rounded-xl px-5 py-2 text-sm font-bold text-[#07182B] transition-all hover:scale-[1.02] disabled:opacity-50"
              style={{
                background: "linear-gradient(180deg, #E4D2A4 0%, #DAA520 45%, #B8860B 100%)",
                boxShadow: "0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.3)",
              }}
            >
              <Save className="h-4 w-4" />
              {guardando ? "Guardando..." : "Guardar configuración"}
            </button>
          </div>
        )}
      </section>

      {/* Sincronización */}
      <section className="rounded-2xl border border-white/10 bg-[#07182B]/80 p-5 backdrop-blur-xl">
        <h3 className="mb-1 flex items-center gap-2 text-sm font-bold text-[#F5E6C8]">
          <RefreshCw className="h-4 w-4 text-[#DAA520]" /> Sincronización con Google Calendar, Outlook y Apple Calendar
        </h3>
        <p className="mb-4 text-xs leading-relaxed text-white/50">
          Exporta tu agenda como archivo estándar <strong className="text-white/75">.ics</strong> e
          impórtala en Google Calendar, Outlook o Apple Calendar; también puedes importar a
          IAbogados los eventos de esos calendarios. Un mismo .ics es compatible con los tres
          servicios. Para sincronización automática continua se requiere configurar credenciales
          OAuth del proveedor en el servidor.
        </p>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
            <p className="mb-2 text-xs font-bold text-[#F5E6C8]">1. Exportar agenda a .ics</p>
            <p className="mb-3 text-[11px] leading-relaxed text-white/50">
              Descarga todos los eventos de la agenda seleccionada (incluye título, fecha, lugar,
              enlace virtual, radicado, contraparte y descripción).
            </p>
            <button
              type="button"
              onClick={exportarICS}
              disabled={exportando}
              className="inline-flex items-center gap-2 rounded-xl border border-[#DAA520]/40 bg-[#DAA520]/15 px-4 py-2 text-xs font-bold text-[#F5E6C8] hover:bg-[#DAA520]/25 disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              {exportando ? "Generando..." : "Descargar agenda .ics"}
            </button>
            <ul className="mt-3 space-y-1 text-[11px] leading-relaxed text-white/45">
              <li><strong className="text-white/70">Google Calendar:</strong> Configuración → Importar y exportar → Importar.</li>
              <li><strong className="text-white/70">Outlook:</strong> Archivo → Abrir y exportar → Importar o exportar → Importar un archivo iCalendar.</li>
              <li><strong className="text-white/70">Apple Calendar:</strong> Archivo → Importar (o abrir el .ics descargado).</li>
            </ul>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
            <p className="mb-2 text-xs font-bold text-[#F5E6C8]">2. Importar eventos desde .ics</p>
            <p className="mb-3 text-[11px] leading-relaxed text-white/50">
              Sube un archivo .ics exportado de Google Calendar, Outlook o Apple Calendar. Los
              eventos se crean en la agenda seleccionada y luego puedes clasificarlos y vincularlos a
              expedientes.
            </p>
            <input
              ref={archivoIcsRef}
              type="file"
              accept=".ics,text/calendar"
              onChange={leerArchivoICS}
              className="block w-full text-[11px] text-white/70 file:mr-2 file:rounded-lg file:border-0 file:bg-[#DAA520]/20 file:px-2.5 file:py-1.5 file:text-[11px] file:font-bold file:text-[#F5E6C8]"
            />
            {nombreIcs && (
              <p className="mt-1 text-[11px] text-emerald-300">
                Archivo cargado: {nombreIcs} ({icsTexto.length.toLocaleString("es-CO")} caracteres)
              </p>
            )}
            <textarea
              value={icsTexto}
              onChange={(e) => setIcsTexto(e.target.value)}
              rows={3}
              placeholder="O pega aquí el contenido del archivo .ics..."
              className={`${inputBase} mt-2 font-mono text-[11px]`}
            />
            <button
              type="button"
              onClick={importarICS}
              disabled={importando}
              className="mt-2.5 inline-flex items-center gap-2 rounded-xl border border-[#DAA520]/40 bg-[#DAA520]/15 px-4 py-2 text-xs font-bold text-[#F5E6C8] hover:bg-[#DAA520]/25 disabled:opacity-50"
            >
              <Upload className="h-4 w-4" />
              {importando ? "Importando..." : "Importar eventos"}
            </button>
          </div>
        </div>
      </section>

      {/* Offline y seguridad */}
      <section className="rounded-2xl border border-white/10 bg-[#07182B]/80 p-5 backdrop-blur-xl">
        <h3 className="mb-1 flex items-center gap-2 text-sm font-bold text-[#F5E6C8]">
          <ShieldCheck className="h-4 w-4 text-[#DAA520]" /> Modo sin conexión, cifrado y secreto profesional
        </h3>
        <p className="mb-4 text-xs leading-relaxed text-white/50">
          La agenda guarda una copia local cifrada en tu dispositivo para consulta de solo lectura
          cuando no tengas internet. Los datos se cifran con AES-GCM de 256 bits y la clave se deriva
          de tu sesión con PBKDF2-SHA256; nunca se guarda en texto plano.
        </p>
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
            <p className="mb-2 flex items-center gap-2 text-xs font-bold text-[#F5E6C8]">
              {enLinea ? <Wifi className="h-4 w-4 text-emerald-400" /> : <WifiOff className="h-4 w-4 text-amber-400" />}
              Conectividad
            </p>
            <p className="text-[11px] text-white/55">
              Estado actual:{" "}
              <strong className={enLinea ? "text-emerald-300" : "text-amber-300"}>
                {enLinea ? "En línea" : "Sin conexión · modo solo lectura"}
              </strong>
            </p>
            <p className="mt-2 text-[11px] leading-relaxed text-white/45">
              Service worker de la agenda: {swActivo ? "activo" : "se registra al abrir la agenda"}. Sin
              internet se muestra la última copia cifrada y se bloquean las modificaciones.
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
            <p className="mb-2 flex items-center gap-2 text-xs font-bold text-[#F5E6C8]">
              <HardDrive className="h-4 w-4 text-[#DAA520]" /> Copia local cifrada
            </p>
            <p className="text-[11px] text-white/55">
              {cacheInfo.existe
                ? `Última actualización: ${formatearFechaHora(cacheInfo.actualizado_en.slice(0, 16).replace(" ", "T"))}`
                : "Aún no hay copia local guardada."}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {onGuardarCache && (
                <button
                  type="button"
                  onClick={guardarCacheAhora}
                  disabled={guardandoCache || !enLinea}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#DAA520]/40 bg-[#DAA520]/15 px-2.5 py-1.5 text-[11px] font-bold text-[#F5E6C8] hover:bg-[#DAA520]/25 disabled:opacity-50"
                >
                  <Lock className="h-3.5 w-3.5" />
                  {guardandoCache ? "Guardando..." : "Guardar copia cifrada"}
                </button>
              )}
              {cacheInfo.existe && (
                <button
                  type="button"
                  onClick={borrarCache}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-400/25 bg-red-500/10 px-2.5 py-1.5 text-[11px] font-bold text-red-200 hover:bg-red-500/20"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Borrar copia
                </button>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
            <p className="mb-2 flex items-center gap-2 text-xs font-bold text-[#F5E6C8]">
              <Bell className="h-4 w-4 text-[#DAA520]" /> Notificaciones del navegador
            </p>
            <p className="text-[11px] text-white/55">
              Permiso push:{" "}
              <strong
                className={
                  permisoPush === "granted"
                    ? "text-emerald-300"
                    : permisoPush === "denied"
                      ? "text-red-300"
                      : "text-amber-300"
                }
              >
                {permisoPush === "granted"
                  ? "Concedido"
                  : permisoPush === "denied"
                    ? "Denegado (habilítalo en el navegador)"
                    : "Sin solicitar"}
              </strong>
            </p>
            {permisoPush !== "granted" && (
              <button
                type="button"
                onClick={pedirPush}
                className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-[#DAA520]/40 bg-[#DAA520]/15 px-2.5 py-1.5 text-[11px] font-bold text-[#F5E6C8] hover:bg-[#DAA520]/25"
              >
                <BellRing className="h-3.5 w-3.5" /> Activar notificaciones
              </button>
            )}
            <p className="mt-2 text-[11px] leading-relaxed text-white/45">
              Los recordatorios push se disparan mientras la agenda esté abierta en el navegador. La
              copia cifrada puede borrarse manualmente; al cerrar sesión se recomienda eliminarla en
              equipos compartidos.
            </p>
          </div>
        </div>
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-[11px] leading-relaxed text-white/50">
          <CloudOff className="mt-0.5 h-4 w-4 shrink-0 text-[#DAA520]" />
          <span>
            <strong className="text-white/70">Reserva profesional:</strong> los adjuntos y el
            contexto de expedientes solo son accesibles para integrantes autorizados de la agenda.
            Evita guardar la copia sin conexión en dispositivos ajenos y cierra sesión en equipos
            compartidos.
          </span>
        </div>
      </section>

      {onSincronizarConfig && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onSincronizarConfig}
            className="text-[11px] text-white/40 underline hover:text-white/70"
          >
            Recargar configuración del servidor
          </button>
        </div>
      )}
    </div>
  );
}
