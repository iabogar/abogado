"use client";

import Link from "next/link";
import { useState, useEffect, useRef, Suspense } from "react";
import type { CSSProperties } from "react";
import { useParams, useRouter } from "next/navigation";
import { Search, Brain, PenLine, Scale, Presentation } from "lucide-react";
import { exportarAPDF, exportarAWord } from "@/lib/exportar";
import styles from "./expediente.module.css";
import { fetchWithRetry } from "@/lib/fetch-retry";
import MarkdownViewer from "@/components/MarkdownViewer";
import ModalGlosario from "@/components/ModalGlosario";
import GlosarioExpediente from "@/components/GlosarioExpediente";
import SubirDocumentos from "@/components/SubirDocumentos";
import ToastContainer from "@/components/Toast";
import ChatIA from "@/components/ChatIA";
import ModalPlantillas from "@/components/ModalPlantillas";
import { CHECKLIST_REVISION } from "@/lib/checklist-revision";
import Recordatorios from "@/components/Recordatorios";
import EditarDatosLegales from "@/components/EditarDatosLegales";
import MonitoreoJudicial from "@/components/MonitoreoJudicial";
import { useToast } from "@/hooks/useToast";
import { useAtajos } from "@/hooks/useAtajos";

interface Expediente {
  id: string;
  numero: string;
  cliente: string;
  asunto: string;
  juzgado: string;
  ciudad: string;
  radicado?: string;
  cedula_cliente?: string;
  consentimiento_fecha?: string;
  estado: string;
  created_at: string;
}

interface Fase {
  id: string;
  fase: string;
  datos: string;
}

const fasesConfig = [
  { id: "investigacion", nombre: "Investigación", icono: "🔍", color: "#3B82F6" },
  { id: "analisis", nombre: "Análisis", icono: "🧠", color: "#8B5CF6" },
  { id: "redaccion", nombre: "Redacción", icono: "✍️", color: "#10B981" },
  { id: "revision", nombre: "Revisión", icono: "⚖️", color: "#F59E0B" },
  { id: "presentacion", nombre: "Presentación", icono: "📊", color: "#EF4444" },
];

// Iconos de las etapas para las pestañas y la cabecera del panel.
const ICONOS_FASE: Record<string, typeof Search> = {
  investigacion: Search,
  analisis: Brain,
  redaccion: PenLine,
  revision: Scale,
  presentacion: Presentation,
};

// Estilos de botón: oro acrílico y azul acrílico, ambos en 3D
const ESTILO_ORO_3D = {
  background: "linear-gradient(180deg, rgba(240,230,140,0.45) 0%, rgba(218,165,32,0.45) 45%, rgba(184,134,11,0.45) 100%)",
  backdropFilter: "blur(12px)",
  border: "1px solid rgba(253,230,138,0.6)",
  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.4), 0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.35)",
};
const ESTILO_AZUL_3D = {
  background: "linear-gradient(180deg, rgba(96,165,250,0.45) 0%, rgba(37,99,235,0.45) 45%, rgba(30,64,175,0.45) 100%)",
  backdropFilter: "blur(12px)",
  border: "1px solid rgba(147,197,253,0.6)",
  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.4), 0 4px 0 #1E3A8A, 0 8px 16px rgba(37,99,235,0.35)",
};
const CLASES_BOTON_3D = "font-semibold text-white transition-all hover:scale-105 active:translate-y-0.5 disabled:opacity-50 disabled:hover:scale-100";

// ========== FORMULARIO INVESTIGACIÓN ==========
function FormInvestigacion({ datos, onChange }: { datos: any; onChange: (d: any) => void }) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-[#E4D2A4] mb-2">Contenido de la investigación</label>
        <textarea
          value={datos?.contenido || ""}
          onChange={(e) => onChange({ ...datos, contenido: e.target.value })}
          placeholder="Normas aplicables, hechos, pretensiones, pruebas..."
          rows={12}
          className="w-full px-4 py-3 rounded-xl text-white placeholder-white/40 outline-none focus:ring-2 focus:ring-[#3B82F6]/50 resize-none"
          style={{ background: "rgba(255, 255, 255, 0.08)", border: "1px solid rgba(255, 255, 255, 0.25)" }}
        />
      </div>
    </div>
  );
}

// ========== FORMULARIO ANÁLISIS CON IA ==========
function FormAnalisis({ datos, onChange, expedienteId, addToast }: { datos: any; onChange: (d: any) => void; expedienteId?: string; addToast: (msg: string, tipo: any, dur?: number) => void }) {
  const [generando, setGenerando] = useState(false);
  const [errorIA, setErrorIA] = useState("");

  const generarConIA = async () => {
    if (!expedienteId) { setErrorIA("No se pudo identificar el expediente"); return; }
    setGenerando(true);
    setErrorIA("");
    try {
      const token = localStorage.getItem("iabogar_token");
      const res = await fetch("/api/v1/ia/analisis", {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ expedienteId }),
      });
      const texto = await res.text();
      let data;
      try { data = JSON.parse(texto); } catch { throw new Error("El servidor no devolvió JSON válido."); }
      if (res.ok) {
        onChange({ ...datos, contenido: data.analisis, generadoPorIA: true });
        addToast("✨ Análisis generado por IA", "success", 4000);
      } else if (res.status === 429) {
        setErrorIA(data.message || "Límite excedido");
        addToast("⚠️ Límite IA excedido. Redirigiendo a planes...", "warning", 3500);
        setTimeout(() => { window.location.href = "/planes"; }, 3000);
      } else {
        setErrorIA(data.message || "Error al generar el análisis");
        addToast("❌ Error al generar el análisis", "error", 4000);
      }
    } catch (err: any) {
      setErrorIA(err.message || "Error de conexión con la IA");
      addToast("❌ Error de conexión con la IA", "error", 4000);
    } finally { setGenerando(false); }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-[#E4D2A4]">Análisis jurídico</label>
        <button type="button" onClick={generarConIA} disabled={generando}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl ${CLASES_BOTON_3D}`}
          style={ESTILO_AZUL_3D}>
          {generando ? <><span className="animate-spin">⚙️</span><span>Generando...</span></> : <><span>🤖</span><span>Generar con IA</span></>}
        </button>
      </div>
      {errorIA && <div className="px-4 py-3 rounded-xl bg-red-500/20 border border-red-500/40 text-red-300 text-sm">⚠️ {errorIA}</div>}
      {datos?.generadoPorIA && <div className="px-4 py-2 rounded-xl bg-[#8B5CF6]/20 border border-[#8B5CF6]/40 text-[#C4B5FD] text-xs">✨ Análisis generado por IA — Revisa y edita antes de guardar</div>}
      <MarkdownViewer content={datos?.contenido || ""} onChange={(value) => onChange({ ...datos, contenido: value, generadoPorIA: false })}
        placeholder="Análisis de procedibilidad, requisitos, jurisprudencia aplicable..." accentColor="#C4B5FD" />
    </div>
  );
}

// ========== FORMULARIO REDACCIÓN CON IA Y PLANTILLAS ==========
const tiposDocumento = [
  { id: "tutela", nombre: "Acción de Tutela", icono: "🛡️" },
  { id: "demanda", nombre: "Demanda", icono: "📜" },
  { id: "poder", nombre: "Poder", icono: "✋" },
  { id: "derecho_peticion", nombre: "Derecho de Petición", icono: "📋" },
  { id: "recurso", nombre: "Recurso", icono: "🔄" },
];

function FormRedaccion({ datos, onChange, expedienteId, addToast, onAbrirPlantillas }: { datos: any; onChange: (d: any) => void; expedienteId?: string; addToast: (msg: string, tipo: any, dur?: number) => void; onAbrirPlantillas: () => void }) {
  const [anexoInput, setAnexoInput] = useState("");
  const [nombresDocs, setNombresDocs] = useState<string[]>([]);

  useEffect(() => {
    if (!expedienteId) return;
    const token = localStorage.getItem("iabogar_token");
    fetch(`/api/v1/expedientes/${expedienteId}/documentos`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((d) => setNombresDocs((d.documentos || []).map((x: any) => String(x.nombre))))
      .catch(() => setNombresDocs([]));
  }, [expedienteId]);

  const [sugerencias, setSugerencias] = useState<any[]>([]);
  const [sugiriendo, setSugiriendo] = useState(false);
  const [errorAnexos, setErrorAnexos] = useState("");

  const sugerirAnexos = async () => {
    if (!expedienteId) return;
    setSugiriendo(true);
    setErrorAnexos("");
    try {
      const token = localStorage.getItem("iabogar_token");
      const res = await fetch("/api/v1/ia/anexos", {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ expedienteId, tipoDocumento: datos?.tipoDocumento || "tutela" }),
      });
      const data = await res.json();
      if (res.ok) {
        setSugerencias(data.anexos || []);
        if ((data.anexos || []).length === 0) setErrorAnexos("La IA no devolvió sugerencias. Intenta de nuevo.");
      } else {
        setErrorAnexos(data.message || "No se pudieron sugerir anexos.");
      }
    } catch {
      setErrorAnexos("Error de conexión al sugerir anexos.");
    } finally {
      setSugiriendo(false);
    }
  };

  const agregarSugerido = (nombre: string) => {
    const actuales: string[] = datos?.anexos || [];
    if (actuales.includes(nombre)) return;
    onChange({ ...datos, anexos: [...actuales, nombre] });
  };

  const usarDocumentosComoAnexos = () => {
    const actuales: string[] = datos?.anexos || [];
    const nuevos = nombresDocs.filter((n) => !actuales.includes(n));
    if (nuevos.length === 0) {
      addToast("No hay documentos nuevos para agregar como anexos", "info", 2500);
      return;
    }
    onChange({ ...datos, anexos: [...actuales, ...nuevos] });
    addToast(`📎 ${nuevos.length} documento(s) agregado(s) como anexos`, "info", 2500);
  };
  const [generando, setGenerando] = useState(false);
  const [errorIA, setErrorIA] = useState("");

  const agregarAnexo = () => {
    if (anexoInput.trim()) {
      const anexos = datos?.anexos || [];
      onChange({ ...datos, anexos: [...anexos, anexoInput.trim()] });
      setAnexoInput("");
      addToast("📎 Anexo agregado", "info", 2000);
    }
  };

  const eliminarAnexo = (idx: number) => {
    const anexos = (datos?.anexos || []).filter((_: any, i: number) => i !== idx);
    onChange({ ...datos, anexos });
  };

  const generarConIA = async () => {
    if (!expedienteId) { setErrorIA("No se pudo identificar el expediente"); return; }
    setGenerando(true);
    setErrorIA("");
    try {
      const token = localStorage.getItem("iabogar_token");
      const res = await fetch("/api/v1/ia/redaccion", {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ expedienteId, tipoDocumento: datos?.tipoDocumento || "tutela", titulo: datos?.titulo || "", cuerpo: datos?.cuerpo || "", anexos: datos?.anexos || [] }),
      });
      const texto = await res.text();
      let data;
      try { data = JSON.parse(texto); } catch { throw new Error("El servidor no devolvió JSON válido."); }
      if (res.ok) {
        onChange({ ...datos, cuerpo: data.documento, generadoPorIA: true });
        addToast("✨ Documento generado por IA", "success", 4000);
      } else if (res.status === 429) {
        setErrorIA(data.message || "Límite excedido");
        addToast("⚠️ Límite IA excedido. Redirigiendo a planes...", "warning", 3500);
        setTimeout(() => { window.location.href = "/planes"; }, 3000);
      } else {
        setErrorIA(data.message || "Error al generar el documento");
        addToast("❌ Error al generar el documento", "error", 4000);
      }
    } catch (err: any) {
      setErrorIA(err.message || "Error de conexión con la IA");
      addToast("❌ Error de conexión con la IA", "error", 4000);
    } finally { setGenerando(false); }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-[#E4D2A4]">Tipo de documento</label>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onAbrirPlantillas}
            disabled={!datos?.tipoDocumento}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl ${CLASES_BOTON_3D}`}
            style={ESTILO_AZUL_3D}
          >
            <span>📋</span>
            <span className="text-xs">Usar plantilla</span>
          </button>
          <button
            type="button"
            onClick={generarConIA}
            disabled={generando || !datos?.tipoDocumento}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl ${CLASES_BOTON_3D}`}
            style={ESTILO_AZUL_3D}
          >
            {generando ? <><span className="animate-spin">⚙️</span><span>Generando...</span></> : <><span>🤖</span><span>Generar documento con IA</span></>}
          </button>
        </div>
      </div>
      {errorIA && <div className="px-4 py-3 rounded-xl bg-red-500/20 border border-red-500/40 text-red-300 text-sm">⚠️ {errorIA}</div>}
      {datos?.generadoPorIA && <div className="px-4 py-2 rounded-xl bg-[#10B981]/20 border border-[#10B981]/40 text-[#A7F3D0] text-xs">✨ Documento generado por IA — Revisa y edita antes de guardar</div>}
      {datos?.plantillaId && (
        <div className="px-4 py-2 rounded-xl bg-[#3B82F6]/20 border border-[#3B82F6]/40 text-[#93C5FD] text-xs">
          📋 Plantilla cargada — Edita los campos entre corchetes [ ] antes de guardar
        </div>
      )}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
        {tiposDocumento.map((tipo) => (
          <button key={tipo.id} type="button" onClick={() => onChange({ ...datos, tipoDocumento: tipo.id, plantillaId: undefined })}
            className={`p-3 rounded-xl text-center transition-all ${datos?.tipoDocumento === tipo.id ? "ring-2 ring-[#10B981] bg-[#10B981]/20" : "bg-white/5 hover:bg-white/10"}`}
            style={{ border: "1px solid rgba(255,255,255,0.2)" }}>
            <div className="text-2xl mb-1">{tipo.icono}</div>
            <div className="text-xs text-white">{tipo.nombre}</div>
          </button>
        ))}
      </div>
      <div>
        <label className="block text-sm font-medium text-[#E4D2A4] mb-2">Título del documento</label>
        <input type="text" value={datos?.titulo || ""} onChange={(e) => onChange({ ...datos, titulo: e.target.value })}
          placeholder="Ej: Acción de tutela en favor de María González"
          className="w-full px-4 py-3 rounded-xl text-white placeholder-white/40 outline-none focus:ring-2 focus:ring-[#10B981]/50"
          style={{ background: "rgba(255, 255, 255, 0.08)", border: "1px solid rgba(255, 255, 255, 0.25)" }} />
      </div>
      <div>
        <label className="block text-sm font-medium text-[#E4D2A4] mb-2">Cuerpo del documento</label>
        <MarkdownViewer content={datos?.cuerpo || ""} onChange={(value) => onChange({ ...datos, cuerpo: value, generadoPorIA: false })}
          placeholder="Redacción completa del documento jurídico..." accentColor="#A7F3D0" />
      </div>
      <div>
        <div className="flex justify-between items-center mb-2">
          <label className="block text-sm font-medium text-[#E4D2A4]">Anexos</label>
          <div className="flex gap-2">
          <button type="button" onClick={sugerirAnexos} disabled={sugiriendo}
            className={`px-3 py-1.5 rounded-xl text-xs ${CLASES_BOTON_3D}`} style={ESTILO_ORO_3D}>
            {sugiriendo ? "Buscando anexos..." : "🤖 Sugerir anexos con IA"}
          </button>
          {nombresDocs.length > 0 && (
            <button type="button" onClick={usarDocumentosComoAnexos}
              className={`px-3 py-1.5 rounded-xl text-xs ${CLASES_BOTON_3D}`} style={ESTILO_AZUL_3D}>
              📎 Usar documentos como anexos
            </button>
          )}
          </div>
        </div>
        {errorAnexos && <div className="px-3 py-2 mb-2 rounded-xl bg-red-500/20 border border-red-500/40 text-red-300 text-xs">⚠️ {errorAnexos}</div>}
        {sugerencias.length > 0 && (
          <div className="mb-3 rounded-xl border border-white/15 bg-white/5 p-3 space-y-2">
            <div className="text-xs text-white/60">Sugerencias de la IA. Revisa cada una antes de agregarla.</div>
            {sugerencias.map((a, i) => {
              const yaAgregado = (datos?.anexos || []).includes(a.nombre);
              return (
                <div key={i} className="flex justify-between items-start gap-3 text-sm">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={a.obligatorio ? "text-red-300 text-xs font-semibold" : "text-white/60 text-xs"}>
                        {a.obligatorio ? "OBLIGATORIO" : "RECOMENDADO"}
                      </span>
                      <span className="text-white">{a.nombre}</span>
                      {a.yaEnExpediente && <span className="text-emerald-300 text-xs">✓ ya en el expediente</span>}
                    </div>
                    <div className="text-xs text-white/50">{a.motivo} · {a.fuente}</div>
                  </div>
                  <button type="button" onClick={() => agregarSugerido(a.nombre)} disabled={yaAgregado}
                    className="text-xs text-amber-300 hover:text-amber-200 disabled:opacity-40 whitespace-nowrap">
                    {yaAgregado ? "Agregado" : "+ Agregar"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
        <div className="flex gap-2 mb-2">
          <input type="text" value={anexoInput} onChange={(e) => setAnexoInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), agregarAnexo())}
            placeholder="Ej: Historia clínica, receta médica"
            className="flex-1 px-4 py-2 rounded-xl text-white placeholder-white/40 outline-none focus:ring-2 focus:ring-[#10B981]/50"
            style={{ background: "rgba(255, 255, 255, 0.08)", border: "1px solid rgba(255, 255, 255, 0.25)" }} />
          <button type="button" onClick={agregarAnexo} className={`px-4 py-2 rounded-xl ${CLASES_BOTON_3D}`} style={ESTILO_ORO_3D}>+ Agregar</button>
        </div>
        {(datos?.anexos || []).length > 0 && (
          <div className="space-y-1">
            {(datos.anexos as string[]).map((anexo: string, idx: number) => (
              <div key={idx} className="flex items-center justify-between px-3 py-2 rounded-lg bg-white/5">
                <span className="text-sm text-white">📎 {anexo}</span>
                <button type="button" onClick={() => eliminarAnexo(idx)} className="text-red-400 hover:text-red-300 text-sm">✕</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ========== FORMULARIO REVISIÓN ==========
// Misma lista de 18 puntos que la página de Revisión del menú
interface SugerenciaRevision { estado: string; comentario: string }
interface CitaRevision { referencia: string; estado: string; vigencia?: string }

function leerSugerenciasRevision(texto: string): Record<number, SugerenciaRevision> {
  const mapa: Record<number, SugerenciaRevision> = {};
  for (const crudo of texto.split(/\r?\n/)) {
    const linea = crudo.replace(/\*\*/g, "").replace(/^[-•*\s]+/, "").trim();
    const m = linea.match(/^ITEM\s+(\d+)\s*\|\s*(cumple|parcial|no cumple|no aplica)\s*\|\s*(.+)$/i);
    if (m) mapa[Number(m[1])] = { estado: m[2].toLowerCase(), comentario: m[3].trim() };
  }
  return mapa;
}

function FormRevision({ datos, onChange, expedienteId, addToast }: { datos: any; onChange: (d: any) => void; expedienteId?: string; addToast: (msg: string, tipo: any, dur?: number) => void }) {
  const guardados: any[] = Array.isArray(datos?.items) ? datos.items : [];
  const items = CHECKLIST_REVISION.map((base) => ({
    ...base,
    completado: !!guardados.find((g) => g.id === base.id && g.completado),
  }));
  const sugerencias: Record<number, SugerenciaRevision> = datos?.sugerencias || {};
  const [revisando, setRevisando] = useState(false);
  const [verificando, setVerificando] = useState(false);
  const [errorIA, setErrorIA] = useState("");
  const [citas, setCitas] = useState<{ total: number; verificadas: number; no_encontradas: number; citas: CitaRevision[] } | null>(null);
  const [abiertas, setAbiertas] = useState<Record<number, boolean>>({});

  const toggleItem = (idx: number) => {
    const nuevos = items.map((item, i) => i === idx ? { ...item, completado: !item.completado } : item);
    onChange({ ...datos, items: nuevos });
  };

  const completados = items.filter((i) => i.completado).length;
  const porcentaje = Math.round((completados / items.length) * 100);

  // Lee el cuerpo guardado en la fase de Redacción
  const obtenerDocumento = async (): Promise<string> => {
    const token = localStorage.getItem("iabogar_token");
    const resFases = await fetch(`/api/v1/expedientes/${expedienteId}/fases`, { headers: { Authorization: `Bearer ${token}` } });
    const dataFases = await resFases.json();
    const faseRedaccion = dataFases.fases?.find((f: any) => f.fase === "redaccion");
    if (!faseRedaccion) return "";
    try { return JSON.parse(faseRedaccion.datos).cuerpo || ""; } catch { return String(faseRedaccion.datos ?? ""); }
  };

  const verificarCitasDelDocumento = async () => {
    if (!expedienteId) return;
    setVerificando(true);
    setErrorIA("");
    try {
      const documento = await obtenerDocumento();
      if (!documento.trim()) {
        setErrorIA("No hay documento en la fase de Redacción. Completa esa fase primero.");
        return;
      }
      const token = localStorage.getItem("iabogar_token");
      const res = await fetch("/api/v1/revision/citas", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ texto: documento }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "No se pudieron verificar las citas.");
      setCitas(data);
    } catch (err: any) {
      setErrorIA(err.message || "Error al verificar las citas.");
    } finally {
      setVerificando(false);
    }
  };

  const revisarConIA = async () => {
    if (!expedienteId) { setErrorIA("No se pudo identificar el expediente"); return; }
    setRevisando(true);
    setErrorIA("");
    try {
      const documento = await obtenerDocumento();
      if (!documento.trim()) {
        setErrorIA("No hay documento en la fase de Redacción. Completa esa fase primero.");
        addToast("⚠️ Primero completa la fase de Redacción", "warning", 3500);
        return;
      }
      const token = localStorage.getItem("iabogar_token");
      const res = await fetch("/api/v1/ia/revision", {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ expedienteId, documento, tipoDocumento: "documento jurídico" }),
      });
      const texto = await res.text();
      let data;
      try { data = JSON.parse(texto); } catch { throw new Error("El servidor no devolvió JSON válido."); }
      if (res.ok) {
        onChange({
          ...datos,
          items,
          contenido: data.revision,
          generadoPorIA: true,
          sugerencias: leerSugerenciasRevision(data.revision || ""),
        });
        addToast("✨ Revisión generada por IA", "success", 4000);
      } else if (res.status === 429) {
        setErrorIA(data.message || "Límite excedido");
        addToast("⚠️ Límite IA excedido. Redirigiendo a planes...", "warning", 3500);
        setTimeout(() => { window.location.href = "/planes"; }, 3000);
      } else {
        setErrorIA(data.message || "Error al revisar el documento");
        addToast("❌ Error al revisar el documento", "error", 4000);
      }
    } catch (err: any) {
      setErrorIA(err.message || "Error de conexión con la IA");
      addToast("❌ Error de conexión con la IA", "error", 4000);
    } finally {
      setRevisando(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <p className="text-sm text-white/60">Progreso de revisión</p>
          <p className="text-2xl font-bold text-white">{completados}/{items.length} items</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button type="button" onClick={verificarCitasDelDocumento} disabled={verificando || !expedienteId}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl ${CLASES_BOTON_3D}`}
            style={ESTILO_ORO_3D}>
            {verificando ? <><span className="animate-spin">⚙️</span><span>Verificando...</span></> : <><span>🔎</span><span>Verificar citas</span></>}
          </button>
          <button type="button" onClick={revisarConIA} disabled={revisando}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl ${CLASES_BOTON_3D}`}
            style={ESTILO_AZUL_3D}>
            {revisando ? <><span className="animate-spin">⚙️</span><span>Revisando...</span></> : <><span>🤖</span><span>Revisar con IA</span></>}
          </button>
        </div>
      </div>
      {errorIA && <div className="px-4 py-3 rounded-xl bg-red-500/20 border border-red-500/40 text-red-300 text-sm">⚠️ {errorIA}</div>}
      {citas && (
        <div className="rounded-xl border border-white/20 p-4 text-sm" style={{ background: "rgba(255,255,255,0.05)" }}>
          <p className="text-white font-semibold mb-2">
            Citas: {citas.total} encontradas · {citas.verificadas} verificadas · {citas.no_encontradas} sin confirmar
          </p>
          {citas.total === 0 ? (
            <p className="text-white/70">No encontré citas identificables en el documento.</p>
          ) : (
            <ul className="space-y-1">
              {citas.citas.map((c, i) => (
                <li key={i} className="text-white/85">
                  {c.estado === "verificada" && <span className="text-green-300">✓ </span>}
                  {c.estado === "no_encontrada" && <span className="text-red-300">✗ </span>}
                  {c.estado === "no_verificable" && <span className="text-white/50">○ </span>}
                  {c.referencia}
                  <span className="text-white/50">
                    {" — "}
                    {c.estado === "verificada" ? "verificada" : c.estado === "no_encontrada" ? "no encontrada: confírmala en la fuente oficial" : "no verificable automáticamente"}
                    {c.vigencia ? ` (${c.vigencia})` : ""}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {datos?.generadoPorIA && <div className="px-4 py-2 rounded-xl bg-[#F59E0B]/20 border border-[#F59E0B]/40 text-[#FDE68A] text-xs">✨ Revisión generada por IA — Revisa las observaciones. Las sugerencias no marcan nada por ti.</div>}
      <div className="w-full bg-white/10 rounded-full h-3">
        <div className="h-3 rounded-full transition-all" style={{ width: `${porcentaje}%`, background: porcentaje === 100 ? "linear-gradient(90deg, #10B981, #059669)" : "linear-gradient(90deg, #F59E0B, #D97706)" }} />
      </div>
      <div className="space-y-2">
        {items.map((item, idx) => {
          const sug = sugerencias[item.id];
          const abierta = !!abiertas[item.id];
          return (
            <div key={item.id} role="checkbox" aria-checked={item.completado} tabIndex={0}
              onClick={() => toggleItem(idx)}
              onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); toggleItem(idx); } }}
              className={`cursor-pointer w-full flex items-start gap-3 p-3 rounded-xl text-left transition-all ${item.completado ? "bg-[#10B981]/20" : "bg-white/5"}`}
              style={{ border: `1px solid ${item.completado ? "rgba(16,185,129,0.5)" : "rgba(255,255,255,0.2)"}` }}>
              <div className={`w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 ${item.completado ? "bg-[#10B981]" : "bg-white/20"}`}>
                {item.completado && <span className="text-white text-sm">✓</span>}
              </div>
              <div className="flex-1">
                <span className={`text-sm ${item.completado ? "text-white line-through" : "text-white/80"}`}>{item.texto}</span>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <span className="text-xs text-white/50">{item.categoria}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full border border-white/20 text-white/70">{item.peso}</span>
                  {sug && (
                    <button type="button"
                      onClick={(e) => { e.stopPropagation(); setAbiertas({ ...abiertas, [item.id]: !abierta }); }}
                      className="text-xs px-2 py-0.5 rounded-full border border-[#DAA520]/60 text-[#E4D2A4] hover:bg-[#DAA520]/10">
                      {abierta ? "Ocultar sugerencia IA ▲" : "Ver sugerencia IA ▼"}
                    </button>
                  )}
                </div>
                {sug && abierta && (
                  <div onClick={(e) => e.stopPropagation()} className="mt-2 rounded-lg border border-white/20 px-3 py-2 text-xs text-white/90">
                    <span className="font-bold uppercase mr-2">{sug.estado}</span>{sug.comentario}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div>
        <label className="block text-sm font-medium text-[#E4D2A4] mb-2">Informe de revisión IA</label>
        <MarkdownViewer content={datos?.contenido || ""} onChange={(value) => onChange({ ...datos, contenido: value, generadoPorIA: false })}
          placeholder="El informe de revisión de la IA aparecerá aquí..." accentColor="#FDE68A" />
      </div>
      <div>
        <label className="block text-sm font-medium text-[#E4D2A4] mb-2">Observaciones adicionales</label>
        <textarea value={datos?.observaciones || ""} onChange={(e) => onChange({ ...datos, observaciones: e.target.value })}
          placeholder="Notas sobre la revisión..." rows={4}
          className="w-full px-4 py-3 rounded-xl text-white placeholder-white/40 outline-none focus:ring-2 focus:ring-[#F59E0B]/50 resize-none"
          style={{ background: "rgba(255, 255, 255, 0.08)", border: "1px solid rgba(255, 255, 255, 0.25)" }} />
      </div>
    </div>
  );
}

// ========== FORMULARIO PRESENTACIÓN ==========
function FormPresentacion({ datos, onChange, expediente, expedienteId, fases, addToast }: { datos: any; onChange: (d: any) => void; expediente: Expediente; expedienteId?: string; fases: Record<string, Fase>; addToast: (msg: string, tipo: any, dur?: number) => void }) {
  // Cada fase guarda su texto en un campo distinto
  const CAMPO_TEXTO_FASE: Record<string, string> = { redaccion: "cuerpo", presentacion: "resumenEjecutivo" };
  const textoDeFase = (id: string): string => {
    if (id === "presentacion") return typeof datos?.resumenEjecutivo === "string" ? datos.resumenEjecutivo : "";
    const fila = fases[id];
    if (!fila) return "";
    let d: any;
    try { d = typeof fila.datos === "string" ? JSON.parse(fila.datos) : fila.datos; } catch { return String(fila.datos ?? ""); }
    const valor = d?.[CAMPO_TEXTO_FASE[id] ?? "contenido"];
    return typeof valor === "string" ? valor : "";
  };
  const fasesCompletadas: string[] = fasesConfig.filter((f) => textoDeFase(f.id).trim().length > 0).map((f) => f.id);
  const [generando, setGenerando] = useState(false);
  const [errorIA, setErrorIA] = useState("");
  const [exportando, setExportando] = useState(false);
  const faltantes = faltantesExpediente(fases);
  const listo = faltantes.length === 0;


  const generarResumenIA = async () => {
    if (!expedienteId) { setErrorIA("No se pudo identificar el expediente"); return; }
    setGenerando(true);
    setErrorIA("");
    try {
      const token = localStorage.getItem("iabogar_token");
      const res = await fetch("/api/v1/ia/presentacion", {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ expedienteId }),
      });
      const texto = await res.text();
      let data;
      try { data = JSON.parse(texto); } catch { throw new Error("El servidor no devolvió JSON válido."); }
      if (res.ok) {
        onChange({ ...datos, resumenEjecutivo: data.resumen, generadoPorIA: true });
        addToast("✨ Resumen ejecutivo generado por IA", "success", 4000);
      } else if (res.status === 429) {
        setErrorIA(data.message || "Límite excedido");
        addToast("⚠️ Límite IA excedido. Redirigiendo a planes...", "warning", 3500);
        setTimeout(() => { window.location.href = "/planes"; }, 3000);
      } else {
        setErrorIA(data.message || "Error al generar el resumen");
        addToast("❌ Error al generar el resumen", "error", 4000);
      }
    } catch (err: any) {
      setErrorIA(err.message || "Error de conexión con la IA");
      addToast("❌ Error de conexión con la IA", "error", 4000);
    } finally { setGenerando(false); }
  };

  const prepararFasesParaExportar = () => {
    const fasesData: any = {};
    Object.entries(fases).forEach(([key, fase]) => {
      try { fasesData[key] = JSON.parse(fase.datos); } catch { fasesData[key] = { contenido: fase.datos }; }
    });
    return fasesData;
  };

  const handleExportarPDF = async () => {
    if (faltantes.length > 0) { addToast("Faltan etapas para exportar", "warning", 3500); return; }
    setExportando(true);
    try {
      const fasesData = prepararFasesParaExportar();
      await exportarAPDF(expediente, fasesData);
      addToast("📄 PDF exportado correctamente", "success", 3000);
    } catch (err) { console.error("Error exportando PDF:", err); addToast("❌ Error al exportar PDF", "error", 4000); }
    finally { setExportando(false); }
  };

  const handleExportarWord = async () => {
    if (faltantes.length > 0) { addToast("Faltan etapas para exportar", "warning", 3500); return; }
    setExportando(true);
    try {
      const fasesData = prepararFasesParaExportar();
      await exportarAWord(expediente, fasesData);
      addToast("📝 Word exportado correctamente", "success", 3000);
    } catch (err) { console.error("Error exportando Word:", err); addToast("❌ Error al exportar Word", "error", 4000); }
    finally { setExportando(false); }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-white">📋 Resumen del expediente</h3>
        <button type="button" onClick={generarResumenIA} disabled={generando}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl ${CLASES_BOTON_3D}`}
          style={ESTILO_AZUL_3D}>
          {generando ? <><span className="animate-spin">⚙️</span><span>Generando...</span></> : <><span>🤖</span><span>Generar resumen para cliente</span></>}
        </button>
      </div>
      {errorIA && <div className="px-4 py-3 rounded-xl bg-red-500/20 border border-red-500/40 text-red-300 text-sm">⚠️ {errorIA}</div>}
      {datos?.generadoPorIA && <div className="px-4 py-2 rounded-xl bg-[#EF4444]/20 border border-[#EF4444]/40 text-[#FCA5A5] text-xs">✨ Resumen ejecutivo generado por IA — Listo para entregar al cliente</div>}

      <div className="rounded-xl p-4" style={{ background: "rgba(255, 255, 255, 0.05)", border: "1px solid rgba(255, 255, 255, 0.15)" }}>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div><span className="text-white/50">Número:</span> <span className="text-white">{expediente.numero}</span></div>
          <div><span className="text-white/50">Cliente:</span> <span className="text-white">{expediente.cliente}</span></div>
          <div className="col-span-2"><span className="text-white/50">Asunto:</span> <span className="text-white">{expediente.asunto}</span></div>
          <div><span className="text-white/50">Juzgado:</span> <span className="text-white">{expediente.juzgado || "—"}</span></div>
          <div><span className="text-white/50">Cédula del cliente:</span> <span className="text-white">{expediente.cedula_cliente || "No registrada"}</span></div>
          <div><span className="text-white/50">Consentimiento:</span> <span className="text-white">{expediente.consentimiento_fecha ? "Sí, desde " + expediente.consentimiento_fecha : "No"}</span></div>
          <div><span className="text-white/50">Radicado:</span> <span className="text-white">{expediente.radicado || "—"}</span></div>
          <div><span className="text-white/50">Ciudad:</span> <span className="text-white">{expediente.ciudad || "—"}</span></div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-[#E4D2A4] mb-2">Contenido de cada fase</label>
        <div className="space-y-2">
          {fasesConfig.map((fase) => {
            const completada = fasesCompletadas.includes(fase.id);
            return (
              <div key={fase.id}
                className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${completada ? "bg-[#EF4444]/20 border-[#EF4444]/50" : "bg-white/5 border-white/20"}`}
                style={{ border: "1px solid" }}>
                <div className={`w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 ${completada ? "bg-[#EF4444]" : "bg-white/20"}`}>
                  {completada && <span className="text-white text-sm">✓</span>}
                </div>
                <span className="text-lg">{fase.icono}</span>
                <span className="text-white text-sm">{fase.nombre}</span>
                <span className="text-xs text-white/50 ml-auto">{completada ? "con contenido" : "sin contenido todavía"}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-[#E4D2A4] mb-2">Resumen ejecutivo para el cliente</label>
        <MarkdownViewer content={datos?.resumenEjecutivo || ""} onChange={(value) => onChange({ ...datos, resumenEjecutivo: value, generadoPorIA: false })}
          placeholder="El resumen ejecutivo generado por la IA aparecerá aquí." accentColor="#FCA5A5" />
      </div>

      <div className={`mb-4 rounded-xl p-4 text-sm ${listo ? "bg-[#10B981]/20 border border-[#10B981]/40 text-[#A7F3D0]" : "bg-amber-500/15 border border-amber-400/40 text-[#FDE68A]"}`}>
          <p className="font-semibold mb-1">{listo ? "Expediente completo: listo para exportar" : "Faltan etapas para exportar"}</p>
          {!listo && <ul className="list-disc pl-5 space-y-1">{faltantes.map((f) => <li key={f}>{f}</li>)}</ul>}
        </div>
      <div className="pt-4 border-t border-white/10">
        <label className="block text-sm font-medium text-[#E4D2A4] mb-3">📥 Exportar expediente completo</label>
        <div className="flex gap-3 justify-center">
          <button type="button" onClick={handleExportarPDF} disabled={exportando || !listo}
            className={`group relative flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm uppercase tracking-wide ${CLASES_BOTON_3D}`}
            style={ESTILO_ORO_3D}>
            <span className="text-lg">📄</span><span>{exportando ? "Exportando..." : "PDF"}</span>
          </button>
          <button type="button" onClick={handleExportarWord} disabled={exportando || !listo}
            className={`group relative flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm uppercase tracking-wide ${CLASES_BOTON_3D}`}
            style={ESTILO_AZUL_3D}>
            <span className="text-lg">📝</span><span>{exportando ? "Exportando..." : "Word"}</span>
          </button>
        </div>
        <p className="text-xs text-white/50 mt-3 text-center">Se exportan todas las fases completadas del expediente</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-[#E4D2A4] mb-2">Notas finales</label>
        <textarea value={datos?.notasFinales || ""} onChange={(e) => onChange({ ...datos, notasFinales: e.target.value })}
          placeholder="Observaciones para la presentación final..." rows={4}
          className="w-full px-4 py-3 rounded-xl text-white placeholder-white/40 outline-none focus:ring-2 focus:ring-[#EF4444]/50 resize-none"
          style={{ background: "rgba(255, 255, 255, 0.08)", border: "1px solid rgba(255, 255, 255, 0.25)" }} />
      </div>
    </div>
  );
}

// Cada etapa parte de lo guardado en la anterior, sin bloquear el flujo.
// Solo aplica si la etapa todavia no tiene datos guardados.
const PUNTO_DE_PARTIDA: Record<string, { desde: string; campoOrigen: string; campoDestino: string }> = {
  analisis: { desde: "investigacion", campoOrigen: "contenido", campoDestino: "contenido" },
  redaccion: { desde: "analisis", campoOrigen: "contenido", campoDestino: "cuerpo" },
};

function puntoDePartida(faseId: string, fases: Record<string, Fase>): any {
  const regla = PUNTO_DE_PARTIDA[faseId];
  if (!regla) return {};
  const origen = fases[regla.desde];
  if (!origen) return {};
  let d: any;
  try { d = JSON.parse(origen.datos); } catch { return {}; }
  const texto = d?.[regla.campoOrigen];
  if (typeof texto !== "string" || !texto.trim()) return {};
  return { [regla.campoDestino]: texto };
}

function leerCampoFase(fases: Record<string, Fase>, id: string, campo: string): any {
  const fila = fases[id];
  if (!fila) return undefined;
  try {
    const d = typeof fila.datos === "string" ? JSON.parse(fila.datos) : fila.datos;
    return d?.[campo];
  } catch { return undefined; }
}

// Lo que falta para que el expediente este completo y se pueda exportar. Usa solo lo guardado.
function faltantesExpediente(fases: Record<string, Fase>): string[] {
  const falta: string[] = [];
  const tieneTexto = (id: string, campo: string) => {
    const v = leerCampoFase(fases, id, campo);
    return typeof v === "string" && v.trim().length > 0;
  };
  if (!tieneTexto("investigacion", "contenido")) falta.push("Investigaci\u00f3n: falta guardar el contenido");
  if (!tieneTexto("analisis", "contenido")) falta.push("An\u00e1lisis: falta guardar el an\u00e1lisis");
  if (!tieneTexto("redaccion", "cuerpo")) falta.push("Redacci\u00f3n: falta guardar el documento");
  const items = leerCampoFase(fases, "revision", "items");
  const completados = Array.isArray(items) ? items.filter((i: any) => i?.completado).length : 0;
  if (completados < CHECKLIST_REVISION.length) falta.push(`Revisi\u00f3n: ${completados} de ${CHECKLIST_REVISION.length} puntos del checklist completados`);
  if (!tieneTexto("presentacion", "resumenEjecutivo")) falta.push("Presentaci\u00f3n: falta guardar el resumen ejecutivo");
  return falta;
}

// ========== COMPONENTE PRINCIPAL ==========
function ExpedienteContent() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [expediente, setExpediente] = useState<Expediente | null>(null);
  const [fases, setFases] = useState<Record<string, Fase>>({});
  const [faseActiva, setFaseActiva] = useState("investigacion");
  const [datosFase, setDatosFase] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [modalGlosario, setModalGlosario] = useState(false);
  const [modalGlosarioExp, setModalGlosarioExp] = useState(false);
  const [chatAbierto, setChatAbierto] = useState(false);
  const [modalPlantillas, setModalPlantillas] = useState(false);
  const [mostrarRecordatorios, setMostrarRecordatorios] = useState(false);
  const cargado = useRef(false);
  // Borradores sin guardar por etapa: se conservan al cambiar de pestana.
  const [borradores, setBorradores] = useState<Record<string, any>>({});
  const cambiarFase = (nueva: string) => {
    setBorradores((b) => ({ ...b, [faseActiva]: datosFase }));
    setFaseActiva(nueva);
  };

  const { toasts, addToast, removeToast } = useToast();

  useEffect(() => {
    if (cargado.current) return;
    cargado.current = true;
    const token = localStorage.getItem("iabogar_token");
    if (!token) { router.push("/login"); return; }
    cargarDatos();
  }, [id]);

  useEffect(() => {
    if (borradores[faseActiva] !== undefined) { setDatosFase(borradores[faseActiva]); return; }
    if (fases[faseActiva]) {
      try { setDatosFase(JSON.parse(fases[faseActiva].datos)); } catch { setDatosFase({}); }
    } else { setDatosFase(puntoDePartida(faseActiva, fases)); }
  }, [faseActiva, fases]);

  const cargarDatos = async () => {
    try {
      const token = localStorage.getItem("iabogar_token");
      if (!token) { router.push("/login"); return; }
      const headers = { Authorization: `Bearer ${token}` };

      let resExp: Response;
      try { resExp = await fetchWithRetry("/api/v1/expedientes", { headers }); }
      catch (error: any) { setError("Error de conexión con el servidor."); setLoading(false); return; }

      const dataExp = await resExp.json();
      if (!resExp.ok) {
        if (resExp.status === 401) { localStorage.removeItem("iabogar_token"); router.push("/login"); return; }
        throw new Error(`Error ${resExp.status}: ${dataExp.message}`);
      }

      const exp = dataExp.expedientes?.find((e: Expediente) => e.id === id);
      if (exp) { setExpediente(exp); } else { setError("Expediente no encontrado"); setLoading(false); return; }

      let resFases: Response;
      try { resFases = await fetchWithRetry(`/api/v1/expedientes/${id}/fases`, { headers }); }
      catch (error: any) { setError("Error cargando las fases."); setLoading(false); return; }

      const dataFases = await resFases.json();
      if (dataFases.fases) {
        const fasesMap: Record<string, Fase> = {};
        dataFases.fases.forEach((f: Fase) => { fasesMap[f.fase] = f; });
        setFases(fasesMap);
      }
    } catch (err: any) { setError(err.message || "Error desconocido"); }
    finally { setLoading(false); }
  };

  const handleGuardar = async () => {
    setGuardando(true);
    try {
      const token = localStorage.getItem("iabogar_token");
      const res = await fetch(`/api/v1/expedientes/${id}/fases`, {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ fase: faseActiva, datos: datosFase }),
      });
      if (res.ok) { addToast("✅ Fase guardada correctamente", "success", 3000); setBorradores((b) => { const c = { ...b }; delete c[faseActiva]; return c; }); await cargarDatos(); }
      else { addToast("❌ Error al guardar la fase", "error", 4000); }
    } catch (err) { console.error("Error guardando:", err); addToast("❌ Error de conexión al guardar", "error", 4000); }
    finally { setGuardando(false); }
  };

  const faseActual = fasesConfig.find((f) => f.id === faseActiva)!;
  const IconoFaseActual = ICONOS_FASE[faseActual.id] ?? Search;

  useAtajos({
    onGlosario: () => setModalGlosarioExp(true),
    onGuardar: handleGuardar,
    onNuevaFase: () => {
      const idx = fasesConfig.findIndex((f) => f.id === faseActiva);
      if (idx < fasesConfig.length - 1) {
        cambiarFase(fasesConfig[idx + 1].id);
        addToast(`📍 Fase cambiada a: ${fasesConfig[idx + 1].nombre}`, "info", 2500);
      } else { addToast("📍 Ya estás en la última fase", "info", 2500); }
    },
  });

  const usarDocumentoEnInvestigacion = (doc: { nombre: string; texto: string }) => {
    setDatosFase((prev: any) => ({
      ...prev,
      contenido: `${prev?.contenido ? prev.contenido + "\n\n" : ""}[Fuente: ${doc.nombre}]\n${doc.texto}`,
    }));
  };

  const renderFormulario = () => {
    switch (faseActiva) {
      case "investigacion": return <FormInvestigacion datos={datosFase} onChange={setDatosFase} />;
      case "analisis": return <FormAnalisis datos={datosFase} onChange={setDatosFase} expedienteId={id} addToast={addToast} />;
      case "redaccion": return <FormRedaccion datos={datosFase} onChange={setDatosFase} expedienteId={id} addToast={addToast} onAbrirPlantillas={() => {
        if (!datosFase?.tipoDocumento) {
          addToast("⚠️ Primero selecciona un tipo de documento", "warning", 3000);
          return;
        }
        setModalPlantillas(true);
      }} />;
      case "revision": return <FormRevision datos={datosFase} onChange={setDatosFase} expedienteId={id} addToast={addToast} />;
      case "presentacion": return <FormPresentacion datos={datosFase} onChange={setDatosFase} expediente={expediente!} expedienteId={id} fases={fases} addToast={addToast} />;
      default: return null;
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-[#07182B]"><div className="text-white text-xl">⏳ Cargando expediente...</div></div>;
  }

  if (error || !expediente) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#07182B]">
        <div className="text-center">
          <div className="text-6xl mb-4">❌</div>
          <h2 className="text-xl font-bold text-white mb-4">{error || "Expediente no encontrado"}</h2>
          <div className="flex gap-3 justify-center">
            <button onClick={() => { setError(null); setLoading(true); cargarDatos(); }}
              className={`px-6 py-3 rounded-xl ${CLASES_BOTON_3D}`}
              style={ESTILO_ORO_3D}>🔄 Reintentar</button>
            <button onClick={() => router.push("/dashboard")}
              className={`px-6 py-3 rounded-xl ${CLASES_BOTON_3D}`} style={ESTILO_AZUL_3D}>← Volver al Dashboard</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: "url('/Abogado.jpg')" }} />
      <div className="absolute inset-0 bg-gradient-to-br from-[#07182B]/80 via-[#102B4E]/70 to-[#07182B]/90" />

      <div className="relative z-10 min-h-screen flex flex-col">
        <header className="border-b border-white/20 backdrop-blur-md bg-white/5">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link
                href="/dashboard"
                className={`px-4 py-2 rounded-xl flex items-center gap-2 ${CLASES_BOTON_3D}`}
                style={ESTILO_ORO_3D}
              >
                ← Dashboard
              </Link>
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={styles.badgeExpediente}
                  title={`Expediente ${expediente.numero}`}
                  aria-label={`Expediente ${expediente.numero}`}
                >
                  {expediente.numero}
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-white/45">Expediente</p>
                  <h1 className="text-lg sm:text-xl font-serif font-bold text-[#E4D2A4] truncate">{expediente.cliente}</h1>
                </div>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-500/20 text-green-300 border border-green-500/30">{expediente.estado}</span>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-6 py-6 w-full">
          <div className="rounded-2xl border border-white/20 backdrop-blur-md p-6 mb-6" style={{ background: "rgba(255, 255, 255, 0.05)" }}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><p className="text-xs text-white/50 uppercase">Asunto</p><p className="text-white font-medium">{expediente.asunto}</p></div>
              <div><p className="text-xs text-white/50 uppercase">Juzgado</p><p className="text-white font-medium">{expediente.juzgado || "—"}</p></div>
              <div><p className="text-xs text-white/50 uppercase">Cédula del cliente</p><p className="text-white font-medium">{expediente.cedula_cliente || "No registrada"}</p></div>
              <div><p className="text-xs text-white/50 uppercase">Consentimiento</p><p className="text-white font-medium">{expediente.consentimiento_fecha ? "Sí, desde " + expediente.consentimiento_fecha : "No"}</p></div>
              <div><p className="text-xs text-white/50 uppercase">Radicado</p><p className="text-white font-medium">{expediente.radicado || "—"}</p></div>
              <div><p className="text-xs text-white/50 uppercase">Ciudad</p><p className="text-white font-medium">{expediente.ciudad || "—"}</p></div>
              <div><p className="text-xs text-white/50 uppercase">Creado</p><p className="text-white font-medium">{new Date(expediente.created_at).toLocaleDateString("es-CO")}</p></div>
            </div>
          </div>

          <EditarDatosLegales
            expedienteId={id}
            radicado={expediente.radicado}
            cedulaCliente={expediente.cedula_cliente}
            consentimientoFecha={expediente.consentimiento_fecha}
            onGuardado={cargarDatos}
          />

          <MonitoreoJudicial
            expedienteId={id}
            radicado={expediente.radicado}
            consentimientoFecha={expediente.consentimiento_fecha}
          />

          <div className={styles.tabs} role="tablist" aria-label="Etapas del expediente">
            {fasesConfig.map((fase) => {
              const tieneDatos = fases[fase.id];
              const activa = fase.id === faseActiva;
              const IconoFase = ICONOS_FASE[fase.id] ?? Search;
              return (
                <button
                  key={fase.id}
                  type="button"
                  role="tab"
                  aria-selected={activa}
                  onClick={() => cambiarFase(fase.id)}
                  className={`${styles.tab} ${activa ? styles.tabActiva : ""}`}
                >
                  <span className={styles.tabIcono} style={{ "--fase-color": fase.color } as CSSProperties}>
                    <IconoFase size={16} strokeWidth={2.2} />
                  </span>
                  <span>{fase.nombre}</span>
                  {tieneDatos && <span className={styles.tabPunto} aria-label="Datos guardados"></span>}
                </button>
              );
            })}
          </div>

          <div className={styles.panel}>
            <div className={styles.panelCabecera}>
              <div className={styles.panelTitulo}>
                <span className={styles.panelIcono} style={{ "--fase-color": faseActual.color } as CSSProperties}>
                  <IconoFaseActual size={22} strokeWidth={2.2} />
                </span>
                <div>
                  <h2 className={styles.panelNombre}>{faseActual.nombre}</h2>
                  <p className={styles.panelEstado}>
                    <span className={`${styles.panelEstadoPunto} ${fases[faseActiva] ? "" : styles.panelEstadoVacio}`}></span>
                    {fases[faseActiva] ? "Datos guardados" : "Sin datos guardados"}
                  </p>
                </div>
              </div>
              <div className={styles.atajos}>
                <span className={styles.atajo}><kbd className={styles.tecla}>Ctrl+K</kbd><span>Glosario</span></span>
                <span className={styles.atajo}><kbd className={styles.tecla}>Ctrl+S</kbd><span>Guardar</span></span>
                <span className={styles.atajo}><kbd className={styles.tecla}>Ctrl+N</kbd><span>Siguiente</span></span>
              </div>
            </div>

            {renderFormulario()}
            <SubirDocumentos expedienteId={id} onUsar={faseActiva === "investigacion" ? usarDocumentoEnInvestigacion : undefined} />

            <div className="flex justify-between items-center mt-6 pt-4 border-t border-white/10">
              <div className="flex gap-2">
                <button
                  onClick={() => setModalGlosarioExp(true)}
                  className={`px-4 py-2.5 rounded-xl text-sm ${CLASES_BOTON_3D}`}
                  style={ESTILO_AZUL_3D}
                >
                  📖 Glosario
                </button>
                <button
                  onClick={() => setMostrarRecordatorios(!mostrarRecordatorios)}
                  className={`px-4 py-2.5 rounded-xl text-sm ${CLASES_BOTON_3D}`}
                  style={ESTILO_ORO_3D}
                >
                  ⏰ Términos {mostrarRecordatorios ? "▼" : "▲"}
                </button>
              </div>
              <button
                onClick={handleGuardar}
                disabled={guardando}
                className={`px-6 py-3 rounded-xl ${CLASES_BOTON_3D}`}
                style={ESTILO_ORO_3D}
              >
                {guardando ? "Guardando..." : "💾 Guardar fase"}
              </button>
            </div>

            {/* Panel de Recordatorios */}
            {mostrarRecordatorios && (
              <div className="mt-6">
                <Recordatorios
                  expedienteId={id}
                  tipoProceso={faseActiva === "redaccion" ? (datosFase?.tipoDocumento || "tutela") : faseActiva}
                  fechaRadicacion={expediente?.created_at}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal de Glosario */}
      <GlosarioExpediente abierto={modalGlosarioExp} onClose={() => setModalGlosarioExp(false)} expedienteId={id} />

      <ModalGlosario abierto={modalGlosario} onClose={() => setModalGlosario(false)} />

      {/* Modal de Plantillas */}
      <ModalPlantillas
        abierto={modalPlantillas}
        onClose={() => setModalPlantillas(false)}
        tipoDocumento={datosFase?.tipoDocumento || "tutela"}
        onSeleccionar={(plantilla) => {
          setDatosFase({
            ...datosFase,
            cuerpo: plantilla.contenido,
            titulo: plantilla.nombre,
            plantillaId: plantilla.id,
          });
          addToast(`📋 Plantilla "${plantilla.nombre}" cargada`, "success", 3000);
        }}
      />

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />

      {/* Botón flotante del chat */}
      <button
        onClick={() => setChatAbierto(true)}
        className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full flex items-center justify-center text-2xl text-[#07182B] transition-all hover:scale-110 active:scale-95"
        style={ESTILO_ORO_3D}
        title="💬 Chat con IA"
      >
        💬
      </button>

      {/* Chat IA */}
      <ChatIA abierto={chatAbierto} onClose={() => setChatAbierto(false)} expedienteId={id} onIntegrado={cargarDatos} />
    </main>
  );
}

export default function ExpedientePage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-[#07182B]"><div className="text-white text-xl">⏳ Cargando...</div></div>}>
      <ExpedienteContent />
    </Suspense>
  );
}