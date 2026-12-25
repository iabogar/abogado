"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Mic,
  MicOff,
  Paperclip,
  Send,
  Trash2,
  X,
} from "lucide-react";
import {
  MAX_CONTEXTO_FIRMA,
  MAX_PREGUNTA_FIRMA,
  type EspecialistaFirma,
} from "@/lib/firma-juridica";
import {
  MAX_ARCHIVOS_FIRMA,
  MAX_BYTES_ARCHIVOS_FIRMA,
  TIPOS_ARCHIVO_FIRMA,
  notaArchivosHistorial,
} from "@/lib/firma-archivos";
import {
  ESTILO_BOTON_CRISTAL,
  ESTILO_BOTON_DORADO,
  ESTILO_CAMPO_CRISTAL,
  ESTILO_CRISTAL,
  ESTILO_CRISTAL_SUAVE,
} from "./estilos";

interface Mensaje {
  id: string;
  rol: "user" | "assistant";
  contenido: string;
}

interface ArchivoAdjunto {
  id: string;
  nombre: string;
  tipo: string;
  tamano: number;
  datos: string; // base64 sin prefijo
}

function tamanoLegible(bytes: number): string {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function leerComoBase64(archivo: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const lector = new FileReader();
    lector.onload = () => {
      const resultado = String(lector.result || "");
      resolve(resultado.includes(",") ? resultado.split(",")[1] : "");
    };
    lector.onerror = () => reject(lector.error);
    lector.readAsDataURL(archivo);
  });
}

interface ErrorChat {
  mensaje: string;
  status: number;
  codigo?: string;
}

interface ChatEspecialistaProps {
  especialista: EspecialistaFirma;
}

const MAX_MENSAJES_GUARDADOS = 40;
const claveChat = (id: string) => `firma_juridica_chat_${id}`;
const claveContexto = (id: string) => `firma_juridica_contexto_${id}`;

function leerMensajes(id: string): Mensaje[] {
  try {
    const crudo = localStorage.getItem(claveChat(id));
    if (!crudo) return [];
    const parsed = JSON.parse(crudo);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (m: any) =>
          m &&
          (m.rol === "user" || m.rol === "assistant") &&
          typeof m.contenido === "string" &&
          m.contenido.trim().length > 0
      )
      .slice(-MAX_MENSAJES_GUARDADOS)
      .map((m: any, i: number) => ({
        id: typeof m.id === "string" && m.id ? m.id : `hist-${i}`,
        rol: m.rol,
        contenido: m.contenido,
      }));
  } catch {
    return [];
  }
}

function leerContexto(id: string): string {
  try {
    return localStorage.getItem(claveContexto(id)) || "";
  } catch {
    return "";
  }
}

function PuntosCargando() {
  return (
    <div className="flex gap-1" aria-label="El asistente está escribiendo">
      <span className="h-2 w-2 animate-bounce rounded-full bg-white/70" style={{ animationDelay: "0ms" }} />
      <span className="h-2 w-2 animate-bounce rounded-full bg-white/70" style={{ animationDelay: "150ms" }} />
      <span className="h-2 w-2 animate-bounce rounded-full bg-white/70" style={{ animationDelay: "300ms" }} />
    </div>
  );
}

/**
 * Chat directo con un especialista de la Firma Jurídica IA.
 * Las respuestas las genera Claude a través de /api/v1/ia/firma y siempre
 * llevan el logo de IAbogados. El historial y el contexto del caso se guardan
 * en el navegador por especialista; la API solo recibe el historial reciente.
 */
export default function ChatEspecialista({ especialista }: ChatEspecialistaProps) {
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [cargadoPara, setCargadoPara] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [contexto, setContexto] = useState("");
  const [mostrarContexto, setMostrarContexto] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<ErrorChat | null>(null);
  const [copiadoId, setCopiadoId] = useState<string | null>(null);
  const [escuchando, setEscuchando] = useState(false);
  const [dictadoDisponible, setDictadoDisponible] = useState(false);
  const reconocimientoRef = useRef<any>(null);
  const [archivos, setArchivos] = useState<ArchivoAdjunto[]>([]);
  const inputArchivosRef = useRef<HTMLInputElement>(null);
  // Intención del usuario: mientras esté en true el dictado sigue aunque haya pausas
  const deseaDictarRef = useRef(false);

  useEffect(() => {
    const w = window as any;
    setDictadoDisponible(Boolean(w.SpeechRecognition || w.webkitSpeechRecognition));
    return () => {
      deseaDictarRef.current = false;
      reconocimientoRef.current?.stop?.();
    };
  }, []);

  const iniciarReconocimiento = () => {
    const w = window as any;
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) return;
    const r = new Ctor();
    r.lang = "es-CO";
    r.interimResults = false;
    r.continuous = true;
    r.onresult = (evento: any) => {
      for (let i = evento.resultIndex; i < evento.results.length; i++) {
        if (!evento.results[i].isFinal) continue;
        const texto = String(evento.results[i][0]?.transcript || "").trim();
        if (texto) setInput((prev) => (prev.trim() ? `${prev.trim()} ${texto}` : texto));
      }
    };
    r.onerror = (evento: any) => {
      // Silencio o interrupción no son fallas: el dictado sigue si el usuario no lo detuvo
      if (evento?.error === "no-speech" || evento?.error === "aborted") return;
      deseaDictarRef.current = false;
      setEscuchando(false);
    };
    r.onend = () => {
      if (deseaDictarRef.current) {
        try {
          iniciarReconocimiento();
        } catch {
          deseaDictarRef.current = false;
          setEscuchando(false);
        }
      } else {
        setEscuchando(false);
      }
    };
    reconocimientoRef.current = r;
    r.start();
  };

  const alternarDictado = () => {
    if (deseaDictarRef.current) {
      deseaDictarRef.current = false;
      reconocimientoRef.current?.stop?.();
      setEscuchando(false);
      return;
    }
    deseaDictarRef.current = true;
    setEscuchando(true);
    iniciarReconocimiento();
  };

  const listaRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const especialistaRef = useRef(especialista.id);

  useEffect(() => {
    especialistaRef.current = especialista.id;
  }, [especialista.id]);

  // Cargar la conversación y el contexto propios del especialista elegido.
  // La lectura de localStorage se difiere al siguiente ciclo para no encadenar
  // renders síncronos dentro del efecto y evitar desajustes de hidratación.
  useEffect(() => {
    let activo = true;
    Promise.resolve().then(() => {
      if (!activo) return;
      const guardados = leerMensajes(especialista.id);
      const contextoGuardado = leerContexto(especialista.id);
      setMensajes(guardados);
      setContexto(contextoGuardado);
      setMostrarContexto(contextoGuardado.trim().length > 0);
      setInput("");
      setArchivos([]);
      setError(null);
      setEnviando(false);
      setCopiadoId(null);
      setCargadoPara(especialista.id);
    });
    return () => {
      activo = false;
    };
  }, [especialista.id]);

  // Guardar el historial local del especialista activo.
  useEffect(() => {
    if (cargadoPara !== especialista.id) return;
    try {
      if (mensajes.length === 0) {
        localStorage.removeItem(claveChat(especialista.id));
      } else {
        localStorage.setItem(
          claveChat(especialista.id),
          JSON.stringify(mensajes.slice(-MAX_MENSAJES_GUARDADOS))
        );
      }
    } catch {
      // Si el navegador bloquea localStorage, el chat sigue funcionando en memoria.
    }
  }, [mensajes, cargadoPara, especialista.id]);

  // Mantener visible el último mensaje dentro de la lista (sin mover la página).
  useEffect(() => {
    const lista = listaRef.current;
    if (lista) lista.scrollTop = lista.scrollHeight;
  }, [mensajes, enviando, error]);

  const guardarContexto = (valor: string) => {
    setContexto(valor);
    try {
      if (valor.trim()) localStorage.setItem(claveContexto(especialista.id), valor);
      else localStorage.removeItem(claveContexto(especialista.id));
    } catch {
      // Sin persistencia local el contexto sigue disponible en memoria.
    }
  };

  const usarSugerencia = (sugerencia: string) => {
    setInput(sugerencia);
    inputRef.current?.focus();
  };

  const nuevaConversacion = () => {
    if (enviando) return;
    setMensajes([]);
    setInput("");
    setError(null);
    setCopiadoId(null);
    inputRef.current?.focus();
  };

  const seleccionarArchivos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const lista = Array.from(e.target.files || []);
    e.target.value = "";
    if (lista.length === 0) return;

    let total = archivos.reduce((suma, a) => suma + a.tamano, 0);
    let cantidad = archivos.length;
    let mensajeError: string | null = null;
    const aceptados: ArchivoAdjunto[] = [];

    for (const archivo of lista) {
      if (cantidad >= MAX_ARCHIVOS_FIRMA) {
        mensajeError = `Puedes adjuntar máximo ${MAX_ARCHIVOS_FIRMA} archivos por consulta.`;
        break;
      }
      if (!(TIPOS_ARCHIVO_FIRMA as readonly string[]).includes(archivo.type)) {
        mensajeError = "Solo se aceptan archivos PDF, JPG o PNG.";
        continue;
      }
      if (total + archivo.size > MAX_BYTES_ARCHIVOS_FIRMA) {
        mensajeError = "Los archivos superan 3 MB en total.";
        continue;
      }
      total += archivo.size;
      cantidad += 1;
      const datos = await leerComoBase64(archivo);
      aceptados.push({
        id: `${Date.now()}-${cantidad}-${archivo.name}`,
        nombre: archivo.name,
        tipo: archivo.type,
        tamano: archivo.size,
        datos,
      });
    }

    if (aceptados.length > 0) setArchivos((prev) => [...prev, ...aceptados]);
    if (mensajeError) setError({ mensaje: mensajeError, status: 400 });
  };

  const quitarArchivo = (id: string) => {
    setArchivos((prev) => prev.filter((a) => a.id !== id));
  };

  const enviar = async () => {
    const pregunta = input.trim();
    const adjuntos = archivos;
    if ((!pregunta && adjuntos.length === 0) || enviando) return;
    if (pregunta.length > MAX_PREGUNTA_FIRMA) {
      setError({
        mensaje: `La consulta es demasiado larga (máximo ${MAX_PREGUNTA_FIRMA} caracteres).`,
        status: 400,
      });
      return;
    }

    const idEspecialista = especialista.id;
    const token = typeof window !== "undefined" ? localStorage.getItem("iabogar_token") : null;
    const historial = mensajes.map((m) => ({ rol: m.rol, contenido: m.contenido }));
    const idUsuario = `user-${Date.now()}`;
    const notaAdjuntos = adjuntos.length > 0 ? `\n\n${notaArchivosHistorial(adjuntos)}` : "";
    const textoMensaje = (pregunta || "Analiza los archivos adjuntos.") + notaAdjuntos;

    setMensajes((prev) => [...prev, { id: idUsuario, rol: "user", contenido: textoMensaje }]);
    setInput("");
    setArchivos([]);
    setError(null);
    setEnviando(true);

    try {
      const res = await fetch("/api/v1/ia/firma", {
        method: "POST",
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          especialistaId: idEspecialista,
          pregunta,
          contexto: contexto.trim() || undefined,
          historial,
          archivos: adjuntos.map((a) => ({ nombre: a.nombre, tipo: a.tipo, datos: a.datos })),
        }),
      });
      const texto = await res.text();
      let data: any = {};
      try {
        data = texto ? JSON.parse(texto) : {};
      } catch {
        throw new Error("El servidor no devolvió una respuesta válida");
      }

      if (especialistaRef.current !== idEspecialista) return;

      if (!res.ok) {
        setMensajes((prev) => prev.filter((m) => m.id !== idUsuario));
        setInput(pregunta);
        setArchivos(adjuntos);
        setError({
          mensaje: data.message || "No se pudo procesar la consulta con IA.",
          status: res.status,
          codigo: data.error,
        });
        return;
      }

      setMensajes((prev) => [
        ...prev,
        {
          id: `ia-${Date.now()}`,
          rol: "assistant",
          contenido: data.respuesta || "El asistente no devolvió texto.",
        },
      ]);
    } catch (err: any) {
      if (especialistaRef.current !== idEspecialista) return;
      setMensajes((prev) => prev.filter((m) => m.id !== idUsuario));
      setInput(pregunta);
      setArchivos(adjuntos);
      setError({ mensaje: err?.message || "Error de conexión. Intenta de nuevo.", status: 0 });
    } finally {
      if (especialistaRef.current === idEspecialista) setEnviando(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void enviar();
    }
  };

  const copiarRespuesta = async (id: string, contenido: string) => {
    try {
      await navigator.clipboard.writeText(contenido);
      setCopiadoId(id);
      window.setTimeout(() => setCopiadoId((actual) => (actual === id ? null : actual)), 2000);
    } catch (err) {
      console.error("Error copiando respuesta:", err);
    }
  };

  const hayMensajes = mensajes.length > 0;

  return (
    <section
      aria-labelledby="chat-titulo"
      className="flex min-w-0 flex-col overflow-hidden rounded-3xl"
      style={ESTILO_CRISTAL}
      data-testid="chat-especialista"
    >
      {/* Cabecera del asistente con el logo de IAbogados */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 px-5 py-4"
        style={{
          background:
            "linear-gradient(180deg, rgba(218,165,32,0.16) 0%, rgba(255,255,255,0.02) 100%)",
        }}
      >
        <div className="flex min-w-0 items-center gap-3">
          <span className="relative flex h-11 w-11 flex-shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E4D2A4]/70 bg-[#07182B]/80 p-1 shadow-[0_0_20px_rgba(218,165,32,0.35)]">
            <Image
              src="/logo-iabogados.png"
              alt="Logo de IAbogados"
              width={40}
              height={40}
              className="h-full w-full object-contain"
            />
          </span>
          <div className="min-w-0">
            <h3 id="chat-titulo" className="truncate text-sm font-bold text-white">
              Asistente Jurídico IAbogados
            </h3>
            <p className="truncate text-xs text-[#E4D2A4]">
              Claude · responde como {especialista.nombre} ({especialista.area})
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full border border-emerald-300/30 bg-emerald-400/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-200 sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
            En línea
          </span>
          {hayMensajes && (
            <button
              type="button"
              onClick={nuevaConversacion}
              disabled={enviando}
              title="Nueva conversación"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-white transition-all hover:bg-white/20 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
              style={ESTILO_BOTON_CRISTAL}
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Nueva conversación</span>
              <span className="sr-only sm:hidden">Nueva conversación</span>
            </button>
          )}
        </div>
      </div>

      {/* Mensajes */}
      <div
        ref={listaRef}
        className="flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-5"
        style={{ minHeight: 380, maxHeight: 580 }}
        data-testid="chat-mensajes"
      >
        {!hayMensajes && (
          <div className="flex flex-col items-center px-2 py-4 text-center">
            <div className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-[#E4D2A4]/75 bg-[#07182B]/80 p-2 shadow-[0_0_34px_rgba(218,165,32,0.38)]">
              <Image
                src="/logo-iabogados.png"
                alt="IAbogados"
                width={64}
                height={64}
                className="h-full w-full object-contain"
              />
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/80">
              Hola, soy{" "}
              <span className="font-semibold text-[#E4D2A4]">{especialista.nombre}</span>, tu
              especialista en {especialista.area}. {especialista.descripcion}
            </p>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-white/55">
              Cuéntame el caso o elige una pregunta para empezar. Consulto la base normativa y
              jurisprudencial de IAbogados antes de citar y te indico qué debes verificar.
            </p>

            <div className="mt-5 w-full max-w-lg space-y-2 text-left">
              <p className="px-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#E4D2A4]/85">
                Preguntas sugeridas
              </p>
              {especialista.sugerencias.map((sugerencia) => (
                <button
                  key={sugerencia}
                  type="button"
                  onClick={() => usarSugerencia(sugerencia)}
                  className="w-full rounded-xl px-3 py-2 text-left text-xs text-white/75 transition-all hover:bg-white/10 hover:text-white"
                  style={ESTILO_CRISTAL_SUAVE}
                  data-sugerencia
                >
                  {sugerencia}
                </button>
              ))}
            </div>
          </div>
        )}

        {mensajes.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.rol === "user" ? "justify-end" : "justify-start"}`}
            data-mensaje={msg.rol}
          >
            {msg.rol === "assistant" && (
              <span className="mr-2 mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E4D2A4]/60 bg-[#07182B]/85 p-0.5">
                <Image
                  src="/logo-iabogados.png"
                  alt="Logo de IAbogados"
                  width={24}
                  height={24}
                  className="h-full w-full object-contain"
                />
              </span>
            )}
            <div
              className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                msg.rol === "user"
                  ? "rounded-br-sm text-[#07182B]"
                  : "rounded-bl-sm text-white"
              }`}
              style={
                msg.rol === "user"
                  ? {
                      background: "linear-gradient(180deg, #FFE066 0%, #DAA520 100%)",
                      boxShadow: "0 3px 0 rgba(139,105,20,0.55)",
                    }
                  : ESTILO_CRISTAL_SUAVE
              }
            >
              <p className="whitespace-pre-wrap break-words">{msg.contenido}</p>
              {msg.rol === "assistant" && (
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-1.5">
                  <span className="text-[10px] text-[#E4D2A4]/80">
                    {especialista.nombre} · IAbogados
                  </span>
                  <button
                    type="button"
                    onClick={() => void copiarRespuesta(msg.id, msg.contenido)}
                    aria-label={copiadoId === msg.id ? "Respuesta copiada" : "Copiar respuesta"}
                    className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-0.5 text-[10px] text-white/70 transition-colors hover:bg-white/20 hover:text-white"
                  >
                    {copiadoId === msg.id ? (
                      <>
                        <Check className="h-3 w-3" aria-hidden="true" /> Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" aria-hidden="true" /> Copiar
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}

        {enviando && hayMensajes && (
          <div className="flex justify-start" data-testid="chat-escribiendo">
            <span className="mr-2 mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E4D2A4]/60 bg-[#07182B]/85 p-0.5">
              <Image
                src="/logo-iabogados.png"
                alt="Logo de IAbogados"
                width={24}
                height={24}
                className="h-full w-full object-contain"
              />
            </span>
            <div
              className="flex items-center gap-2 rounded-2xl rounded-bl-sm px-4 py-3 text-white"
              style={ESTILO_CRISTAL_SUAVE}
            >
              <PuntosCargando />
              <span className="text-xs text-white/65">
                {especialista.nombre} está analizando las fuentes…
              </span>
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-rose-300/40 bg-rose-500/15 px-4 py-3 text-xs text-rose-50"
            data-error-ia={error.codigo || error.status}
          >
            <p className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-rose-200" aria-hidden="true" />
              <span>{error.mensaje}</span>
            </p>
            {error.codigo === "SALDO_IA_AGOTADO" && (
              <p className="mt-1.5 text-rose-100/80">
                No se descontó la consulta de tu plan. Avisa al administrador para recargar el saldo.
              </p>
            )}
            <div className="mt-2 flex flex-wrap items-center gap-3">
              {error.status === 429 && error.codigo === "LIMIT_EXCEEDED" && (
                <Link
                  href="/planes"
                  className="font-semibold text-[#FFE066] underline underline-offset-2"
                >
                  Ver planes
                </Link>
              )}
              {(error.status === 401 || error.status === 403) && (
                <Link
                  href="/login"
                  className="font-semibold text-[#FFE066] underline underline-offset-2"
                >
                  Iniciar sesión
                </Link>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Contexto del caso + campo de texto */}
      <div className="border-t border-white/15 px-4 py-4 sm:px-5">
        <button
          type="button"
          onClick={() => setMostrarContexto((v) => !v)}
          aria-expanded={mostrarContexto}
          aria-controls="contexto-caso-firma"
          className="mb-3 inline-flex items-center gap-2 text-xs font-semibold text-[#E4D2A4] transition-colors hover:text-[#FFE9A8]"
        >
          {mostrarContexto ? (
            <ChevronUp className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          )}
          Contexto del caso (opcional)
          {contexto.trim() && (
            <span className="rounded-full border border-[#E4D2A4]/40 bg-[#DAA520]/15 px-2 py-0.5 text-[10px] font-medium text-[#FDE68A]">
              Agregado
            </span>
          )}
        </button>

        {mostrarContexto && (
          <div id="contexto-caso-firma" className="mb-3">
            <textarea
              value={contexto}
              onChange={(e) => guardarContexto(e.target.value)}
              maxLength={MAX_CONTEXTO_FIRMA}
              rows={3}
              placeholder="Hechos, fechas, partes, pretensiones, pruebas o decisiones previas…"
              aria-label="Contexto del caso para el especialista"
              disabled={enviando}
              className="w-full resize-y rounded-xl px-3 py-2.5 text-xs text-white placeholder-white/35 outline-none focus:ring-2 focus:ring-[#DAA520]/50 disabled:opacity-50"
              style={ESTILO_CAMPO_CRISTAL}
            />
            <div className="mt-1 flex items-center justify-between gap-2 text-[10px] text-white/45">
              <span>Se envía con cada consulta de este especialista.</span>
              <span>
                {contexto.length}/{MAX_CONTEXTO_FIRMA}
              </span>
            </div>
          </div>
        )}

        {archivos.length > 0 && (
          <ul className="mb-2 flex flex-wrap gap-2" aria-label="Archivos adjuntos">
            {archivos.map((a) => (
              <li
                key={a.id}
                className="flex max-w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-white/85"
                style={ESTILO_CRISTAL_SUAVE}
              >
                <Paperclip className="h-3.5 w-3.5 flex-shrink-0 text-[#DAA520]" aria-hidden="true" />
                <span className="max-w-[180px] truncate">{a.nombre}</span>
                <span className="text-white/45">{tamanoLegible(a.tamano)}</span>
                <button
                  type="button"
                  onClick={() => quitarArchivo(a.id)}
                  disabled={enviando}
                  aria-label={`Quitar ${a.nombre}`}
                  className="rounded p-0.5 text-white/60 hover:text-white disabled:opacity-40"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="flex items-end gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Escribe tu consulta para ${especialista.nombre}...`}
            rows={2}
            maxLength={MAX_PREGUNTA_FIRMA}
            disabled={enviando}
            aria-label="Escribe tu consulta para el especialista"
            className="flex-1 resize-none rounded-xl px-3 py-2.5 text-sm text-white placeholder-white/40 outline-none focus:ring-2 focus:ring-[#DAA520]/50 disabled:opacity-50"
            style={ESTILO_CAMPO_CRISTAL}
          />
          <button
            type="button"
            onClick={() => inputArchivosRef.current?.click()}
            disabled={enviando || archivos.length >= MAX_ARCHIVOS_FIRMA}
            aria-label="Adjuntar documentos de soporte o de prueba"
            title="Adjuntar PDF, JPG o PNG (máximo 3 archivos, 3 MB en total)"
            className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl text-white transition-all hover:scale-105 disabled:opacity-50"
            style={ESTILO_BOTON_CRISTAL}
          >
            <Paperclip className="h-5 w-5" aria-hidden="true" />
          </button>
          <input
            ref={inputArchivosRef}
            type="file"
            accept="application/pdf,image/jpeg,image/png"
            multiple
            className="hidden"
            onChange={seleccionarArchivos}
            tabIndex={-1}
            aria-hidden="true"
          />
          {dictadoDisponible && (
            <button
              type="button"
              onClick={alternarDictado}
              disabled={enviando}
              aria-pressed={escuchando}
              aria-label={escuchando ? "Detener dictado" : "Dictar consulta por voz"}
              title={escuchando ? "Detener dictado" : "Dictar por voz"}
              className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl text-white transition-all hover:scale-105 disabled:opacity-50 ${escuchando ? "animate-pulse ring-2 ring-red-400" : ""}`}
              style={ESTILO_BOTON_CRISTAL}
            >
              {escuchando ? (
                <MicOff className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Mic className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => void enviar()}
            disabled={enviando || (!input.trim() && archivos.length === 0)}
            aria-label={enviando ? "Enviando consulta" : "Enviar consulta"}
            className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl text-[#07182B] transition-all hover:scale-105 active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
            style={ESTILO_BOTON_DORADO}
          >
            {enviando ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#07182B]/30 border-t-[#07182B]" />
            ) : (
              <Send className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
        <p className="mt-2 text-center text-[10px] leading-relaxed text-white/45">
          Enter para enviar · Shift+Enter para nueva línea · Adjuntos: PDF, JPG o PNG (máx. 3
          archivos, 3 MB) · Cada mensaje consume 1 consulta IA de tu plan.
        </p>
      </div>
    </section>
  );
}
