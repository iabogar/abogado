"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";

interface MensajeAsistente {
  id: string;
  rol: "user" | "assistant";
  contenido: string;
}

interface AsistentePromptIAProps {
  abierto: boolean;
  onClose: () => void;
  promptId: string;
  promptTitulo: string;
  valores: Record<string, string>;
}

const PREGUNTAS_SUGERIDAS = [
  "¿Qué normas aplican a este caso?",
  "¿Qué jurisprudencia hay sobre este tema?",
  "¿Qué pruebas necesito allegar?",
  "¿Cuál es el término para contestar?",
  "Explícame los riesgos de este caso",
];

function PuntosCargando() {
  return (
    <div className="flex gap-1" aria-label="El asistente está escribiendo">
      <span className="h-2 w-2 animate-bounce rounded-full bg-white/60" style={{ animationDelay: "0ms" }} />
      <span className="h-2 w-2 animate-bounce rounded-full bg-white/60" style={{ animationDelay: "150ms" }} />
      <span className="h-2 w-2 animate-bounce rounded-full bg-white/60" style={{ animationDelay: "300ms" }} />
    </div>
  );
}

export default function AsistentePromptIA({
  abierto,
  onClose,
  promptId,
  promptTitulo,
  valores,
}: AsistentePromptIAProps) {
  const [mensajes, setMensajes] = useState<MensajeAsistente[]>([]);
  const [input, setInput] = useState("");
  const [enviando, setEnviando] = useState(true);
  const [error, setError] = useState("");
  const [errorLimite, setErrorLimite] = useState(false);
  const [errorAuth, setErrorAuth] = useState(false);
  const [errorSaldo, setErrorSaldo] = useState(false);
  const [copiadoId, setCopiadoId] = useState<string | null>(null);
  const finMensajesRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const inicioHechoRef = useRef(false);

  const pedirAlAsistente = useCallback(
    async (extra: { pregunta?: string; historial?: { rol: string; contenido: string }[] }) => {
      const token = localStorage.getItem("iabogar_token");
      const res = await fetch("/api/v1/ia/prompts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ promptId, valores, ...extra }),
      });
      const texto = await res.text();
      let data: any = {};
      try {
        data = texto ? JSON.parse(texto) : {};
      } catch {
        throw new Error("El servidor no devolvió una respuesta válida");
      }
      return { ok: res.ok, status: res.status, data };
    },
    [promptId, valores]
  );

  const aplicarError = (status: number, mensaje: string, codigo?: string) => {
    setError(mensaje);
    setErrorLimite(status === 429);
    setErrorAuth(status === 401 || status === 403);
    setErrorSaldo(codigo === "SALDO_IA_AGOTADO");
  };

  // Ejecuta el prompt apenas se abre el modal (una sola vez, también en StrictMode).
  useEffect(() => {
    if (!abierto || inicioHechoRef.current) return;
    inicioHechoRef.current = true;

    const ejecutar = async () => {
      try {
        const r = await pedirAlAsistente({});
        if (r.ok) {
          setMensajes([
            {
              id: `ia-${Date.now()}`,
              rol: "assistant",
              contenido: r.data.respuesta || "El asistente no devolvió texto.",
            },
          ]);
        } else {
          aplicarError(r.status, r.data.message || "No se pudo ejecutar el prompt con IA.", r.data.error);
        }
      } catch (err: any) {
        setError(err?.message || "Error de conexión. Intenta de nuevo.");
      } finally {
        setEnviando(false);
      }
    };
    void ejecutar();
  }, [abierto, pedirAlAsistente]);

  // Cerrar con Escape.
  useEffect(() => {
    if (!abierto) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [abierto, onClose]);

  // Mantener visible el último mensaje.
  useEffect(() => {
    finMensajesRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [mensajes, enviando, error]);

  // Enfocar el campo cuando termina una respuesta.
  useEffect(() => {
    if (abierto && !enviando) inputRef.current?.focus();
  }, [abierto, enviando]);

  const reintentarInicial = async () => {
    if (enviando) return;
    setError("");
    setErrorLimite(false);
    setErrorAuth(false);
    setErrorSaldo(false);
    setEnviando(true);
    try {
      const r = await pedirAlAsistente({});
      if (r.ok) {
        setMensajes((prev) => [
          ...prev,
          {
            id: `ia-${Date.now()}`,
            rol: "assistant",
            contenido: r.data.respuesta || "El asistente no devolvió texto.",
          },
        ]);
      } else {
        aplicarError(r.status, r.data.message || "No se pudo ejecutar el prompt con IA.", r.data.error);
      }
    } catch (err: any) {
      setError(err?.message || "Error de conexión. Intenta de nuevo.");
    } finally {
      setEnviando(false);
    }
  };

  const enviarMensaje = async () => {
    const pregunta = input.trim();
    if (!pregunta || enviando) return;

    const historial = mensajes.map((m) => ({ rol: m.rol, contenido: m.contenido }));
    const idUsuario = `user-${Date.now()}`;
    setMensajes((prev) => [...prev, { id: idUsuario, rol: "user", contenido: pregunta }]);
    setInput("");
    setError("");
    setErrorLimite(false);
    setErrorAuth(false);
    setErrorSaldo(false);
    setEnviando(true);

    try {
      const r = await pedirAlAsistente({ pregunta, historial });
      if (r.ok) {
        setMensajes((prev) => [
          ...prev,
          {
            id: `ia-${Date.now()}`,
            rol: "assistant",
            contenido: r.data.respuesta || "El asistente no devolvió texto.",
          },
        ]);
      } else {
        // Si falla, se retira la pregunta del historial y se devuelve al campo para reintentar.
        setMensajes((prev) => prev.filter((m) => m.id !== idUsuario));
        setInput(pregunta);
        aplicarError(r.status, r.data.message || "No se pudo procesar la pregunta.", r.data.error);
      }
    } catch (err: any) {
      setMensajes((prev) => prev.filter((m) => m.id !== idUsuario));
      setInput(pregunta);
      setError(err?.message || "Error de conexión. Intenta de nuevo.");
    } finally {
      setEnviando(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void enviarMensaje();
    }
  };

  const copiarRespuesta = async (id: string, contenido: string) => {
    try {
      await navigator.clipboard.writeText(contenido);
      setCopiadoId(id);
      setTimeout(() => setCopiadoId((actual) => (actual === id ? null : actual)), 2000);
    } catch (err) {
      console.error("Error copiando respuesta:", err);
    }
  };

  const usarSugerencia = (sugerencia: string) => {
    setInput(sugerencia);
    inputRef.current?.focus();
  };

  if (!abierto) return null;

  const hayConversacion = mensajes.length > 0;
  const hayPreguntasUsuario = mensajes.some((m) => m.rol === "user");
  const mostrarSugerencias = hayConversacion && !hayPreguntasUsuario && !enviando && !error;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-asistente-prompt"
        className="flex w-full max-w-[480px] flex-col overflow-hidden rounded-2xl border border-white/30 backdrop-blur-md"
        style={{
          background: "rgba(7, 24, 43, 0.98)",
          boxShadow: "0 25px 60px -12px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(218,165,32,0.15)",
          height: "min(88vh, 680px)",
          maxHeight: "88vh",
        }}
      >
        {/* Cabecera */}
        <div
          className="flex items-center justify-between gap-3 border-b border-white/20 px-5 py-3"
          style={{ background: "rgba(218,165,32,0.15)" }}
        >
          <div className="flex min-w-0 items-center gap-3">
            <span className="relative flex h-10 w-10 flex-shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#DAA520]/60 bg-[#07182B] p-1 shadow-[0_0_18px_rgba(218,165,32,0.35)]">
              <Image
                src="/logo-iabogados.png"
                alt="Logo de IAbogados"
                width={36}
                height={36}
                className="h-full w-full object-contain"
              />
            </span>
            <div className="min-w-0">
              <h3 id="titulo-asistente-prompt" className="truncate text-sm font-bold text-white">
                Asistente Jurídico IA
              </h3>
              <p className="truncate text-xs text-[#E4D2A4]">Pregúntame sobre este prompt</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar asistente"
            className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg text-xl text-white/60 transition-colors hover:bg-white/10 hover:text-white"
          >
            ×
          </button>
        </div>

        {/* Explicación */}
        <div className="border-b border-white/10 px-5 py-2.5" style={{ background: "rgba(255,255,255,0.03)" }}>
          <p className="text-[11px] leading-relaxed text-white/65">
            <span className="font-semibold text-[#E4D2A4]">¿Para qué sirve?</span> Ejecuta con Claude el prompt
            que diligenciaste y te permite hacerle preguntas de seguimiento sobre el resultado sin salir de esta
            página. Cada mensaje consume 1 consulta IA de tu plan.
          </p>
        </div>

        {/* Mensajes */}
        <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
          {!hayConversacion && (
            <div className="flex flex-col items-center px-2 py-4 text-center">
              <div className="relative mb-3 flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border-2 border-[#DAA520]/70 bg-[#07182B] p-1.5 shadow-[0_0_30px_rgba(218,165,32,0.35)]">
                <Image
                  src="/logo-iabogados.png"
                  alt="IAbogados"
                  width={56}
                  height={56}
                  className="h-full w-full object-contain"
                />
              </div>
              <p className="text-sm text-white/75">
                {enviando
                  ? `Hola, soy tu asistente jurídico. Estoy ejecutando el prompt «${promptTitulo}»...`
                  : error
                    ? "Hola, soy tu asistente jurídico."
                    : "Hola, soy tu asistente jurídico. ¿En qué puedo ayudarte?"}
              </p>
              {enviando && (
                <div className="mt-4">
                  <PuntosCargando />
                </div>
              )}
            </div>
          )}

          {mensajes.map((msg) => (
            <div key={msg.id} className={`flex ${msg.rol === "user" ? "justify-end" : "justify-start"}`}>
              {msg.rol === "assistant" && (
                <span className="mr-2 mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#DAA520]/50 bg-[#07182B] p-0.5">
                  <Image
                    src="/logo-iabogados.png"
                    alt=""
                    width={20}
                    height={20}
                    className="h-full w-full object-contain"
                  />
                </span>
              )}
              <div
                className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${
                  msg.rol === "user"
                    ? "rounded-br-sm bg-[#DAA520] text-[#07182B]"
                    : "rounded-bl-sm bg-white/10 text-white"
                }`}
              >
                <p className="whitespace-pre-wrap leading-relaxed">{msg.contenido}</p>
                {msg.rol === "assistant" && (
                  <div className="mt-1.5 flex justify-end">
                    <button
                      type="button"
                      onClick={() => void copiarRespuesta(msg.id, msg.contenido)}
                      className="rounded bg-white/10 px-2 py-0.5 text-[10px] text-white/60 transition-colors hover:bg-white/20 hover:text-white"
                      title="Copiar respuesta"
                    >
                      {copiadoId === msg.id ? "✅ Copiado" : "📋 Copiar"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}

          {enviando && hayConversacion && (
            <div className="flex justify-start">
              <span className="mr-2 mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#DAA520]/50 bg-[#07182B] p-0.5">
                <Image
                  src="/logo-iabogados.png"
                  alt=""
                  width={20}
                  height={20}
                  className="h-full w-full object-contain"
                />
              </span>
              <div className="rounded-xl rounded-bl-sm bg-white/10 px-4 py-2 text-white">
                <PuntosCargando />
              </div>
            </div>
          )}

          {mostrarSugerencias && (
            <div className="space-y-2 pt-1">
              <p className="px-1 text-[11px] font-semibold uppercase tracking-wide text-[#E4D2A4]/80">
                Preguntas sugeridas
              </p>
              {PREGUNTAS_SUGERIDAS.map((sugerencia) => (
                <button
                  key={sugerencia}
                  type="button"
                  onClick={() => usarSugerencia(sugerencia)}
                  className="w-full rounded-lg px-3 py-2 text-left text-xs text-white/70 transition-all hover:text-white"
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.1)",
                  }}
                >
                  💡 {sugerencia}
                </button>
              ))}
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-red-500/40 bg-red-500/20 px-3 py-2 text-xs text-red-200">
              <p>⚠️ {error}</p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                {errorLimite && (
                  <Link href="/planes" className="font-semibold text-[#FFE066] underline underline-offset-2">
                    Ver planes
                  </Link>
                )}
                {errorAuth && (
                  <Link href="/login" className="font-semibold text-[#FFE066] underline underline-offset-2">
                    Iniciar sesión
                  </Link>
                )}
                {!hayConversacion && !errorAuth && !errorLimite && !errorSaldo && (
                  <button
                    type="button"
                    onClick={() => void reintentarInicial()}
                    disabled={enviando}
                    className="font-semibold text-[#FFE066] underline underline-offset-2 disabled:opacity-50"
                  >
                    Reintentar
                  </button>
                )}
              </div>
            </div>
          )}
          <div ref={finMensajesRef} />
        </div>

        {/* Campo de texto */}
        <div className="border-t border-white/20 px-4 py-3">
          <div className="flex gap-2">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Escribe tu pregunta..."
              rows={2}
              disabled={enviando}
              aria-label="Escribe tu pregunta para el asistente"
              className="flex-1 resize-none rounded-xl px-3 py-2 text-sm text-white placeholder-white/40 outline-none focus:ring-2 focus:ring-[#DAA520]/50 disabled:opacity-50"
              style={{
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.2)",
              }}
            />
            <button
              type="button"
              onClick={() => void enviarMensaje()}
              disabled={enviando || !input.trim()}
              aria-label={enviando ? "Enviando" : "Enviar pregunta"}
              className="rounded-xl px-4 font-semibold text-[#07182B] transition-all hover:scale-105 active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
              style={{
                background: "linear-gradient(180deg, #FFE066 0%, #DAA520 100%)",
                boxShadow: "0 3px 0 #8B6914",
              }}
            >
              {enviando ? "⏳" : "📤"}
            </button>
          </div>
          <p className="mt-1 text-center text-[10px] text-white/40">
            Enter para enviar · Shift+Enter para nueva línea
          </p>
        </div>
      </div>
    </div>
  );
}
