"use client";

import { useState, useEffect, useRef } from "react";
import { descargarComoTexto, descargarComoMarkdown } from "@/lib/descargarChat";

interface Mensaje {
  id: string;
  rol: "user" | "assistant";
  contenido: string;
  created_at: string;
}

interface ChatIAProps {
  abierto: boolean;
  onClose: () => void;
  expedienteId: string;
  onIntegrado?: () => void;
}

export default function ChatIA({ abierto, onClose, expedienteId, onIntegrado }: ChatIAProps) {
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [input, setInput] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [menuAcciones, setMenuAcciones] = useState<string | null>(null);
  const [integrando, setIntegrando] = useState<string | null>(null);
  const mensajesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (abierto) {
      cargarHistorial();
    }
  }, [abierto, expedienteId]);

  useEffect(() => {
    mensajesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensajes]);

  // Cerrar menú al hacer clic fuera
  useEffect(() => {
    const handleClick = () => setMenuAcciones(null);
    if (menuAcciones) {
      document.addEventListener("click", handleClick);
      return () => document.removeEventListener("click", handleClick);
    }
  }, [menuAcciones]);

  const cargarHistorial = async () => {
    try {
      const token = localStorage.getItem("iabogar_token");
      const res = await fetch(`/api/v1/ia/chat?expedienteId=${expedienteId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setMensajes(data.mensajes || []);
      }
    } catch (err) {
      console.error("Error cargando historial:", err);
    }
  };

  const enviarMensaje = async () => {
    if (!input.trim() || enviando) return;

    const pregunta = input.trim();
    setInput("");
    setError("");
    setEnviando(true);

    const msgUsuario: Mensaje = {
      id: `temp-${Date.now()}`,
      rol: "user",
      contenido: pregunta,
      created_at: new Date().toISOString(),
    };
    setMensajes((prev) => [...prev, msgUsuario]);

    try {
      const token = localStorage.getItem("iabogar_token");
      const res = await fetch("/api/v1/ia/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          expedienteId,
          pregunta,
          historial: mensajes,
        }),
      });

      const texto = await res.text();
      let data;
      try {
        data = JSON.parse(texto);
      } catch {
        throw new Error("El servidor no devolvió JSON válido");
      }

      if (res.ok) {
        const msgIA: Mensaje = {
          id: `ia-${Date.now()}`,
          rol: "assistant",
          contenido: data.respuesta,
          created_at: new Date().toISOString(),
        };
        setMensajes((prev) => [...prev, msgIA]);
      } else if (res.status === 429) {
        setError(data.message || "Límite IA excedido");
        setTimeout(() => {
          if (confirm(`${data.message}\n\n¿Ir a planes?`)) {
            window.location.href = "/planes";
          }
        }, 100);
      } else {
        setError(data.message || "Error al procesar la pregunta");
      }
    } catch (err: any) {
      setError(err.message || "Error de conexión");
    } finally {
      setEnviando(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      enviarMensaje();
    }
  };

  const handleDescargar = (mensaje: Mensaje, formato: "txt" | "md") => {
    const titulo = `chat_${mensaje.id}`;
    if (formato === "txt") {
      descargarComoTexto(mensaje.contenido, titulo);
    } else {
      descargarComoMarkdown(mensaje.contenido, titulo);
    }
    setMenuAcciones(null);
  };

  const handleIntegrar = async (mensaje: Mensaje, fase: string) => {
    setIntegrando(mensaje.id);
    setMenuAcciones(null);
    try {
      const token = localStorage.getItem("iabogar_token");
      const res = await fetch("/api/v1/chat/integrar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          expedienteId,
          fase,
          contenido: mensaje.contenido,
          titulo: `Chat IA - ${new Date(mensaje.created_at).toLocaleString("es-CO")}`,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        alert(`✅ Contenido integrado en la fase "${fase}"\n\nRecarga la página para ver los cambios.`);
        onIntegrado?.();
      } else {
        alert(`❌ Error: ${data.message || "No se pudo integrar"}`);
      }
    } catch (err: any) {
      alert(`❌ Error: ${err.message || "Error de conexión"}`);
    } finally {
      setIntegrando(null);
    }
  };

  if (!abierto) return null;

  const preguntasSugeridas = [
    "¿Qué normas aplican a este caso?",
    "¿Qué jurisprudencia hay sobre este tema?",
    "¿Qué pruebas necesito allegar?",
    "¿Cuál es el término para contestar?",
    "Explícame los riesgos de este caso",
  ];

  const fasesDisponibles = [
    { id: "investigacion", nombre: "🔍 Investigación" },
    { id: "analisis", nombre: "🧠 Análisis" },
    { id: "redaccion", nombre: "✍️ Redacción" },
    { id: "revision", nombre: "⚖️ Revisión" },
    { id: "presentacion", nombre: "📊 Presentación" },
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      <div
        className="rounded-2xl border border-white/30 backdrop-blur-md flex flex-col overflow-hidden"
        style={{
          background: "rgba(7, 24, 43, 0.98)",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
          width: "min(90vw, 450px)",
          height: "min(80vh, 600px)",
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-white/20" style={{ background: "rgba(218,165,32,0.15)" }}>
          <div className="flex items-center gap-2">
            <span className="text-xl">💬</span>
            <div>
              <h3 className="text-sm font-bold text-white">Asistente Jurídico IA</h3>
              <p className="text-xs text-[#E4D2A4]">Pregúntame sobre tu expediente</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/60 hover:text-white text-xl w-7 h-7 flex items-center justify-center rounded-lg hover:bg-white/10"
          >
            ×
          </button>
        </div>

        {/* Mensajes */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
          {mensajes.length === 0 ? (
            <div className="text-center py-6">
              <div className="text-4xl mb-2">🤖</div>
              <p className="text-sm text-white/60 mb-4">Hola, soy tu asistente jurídico. ¿En qué puedo ayudarte?</p>
              <div className="space-y-2">
                {preguntasSugeridas.map((p, i) => (
                  <button
                    key={i}
                    onClick={() => setInput(p)}
                    className="w-full text-left px-3 py-2 rounded-lg text-xs text-white/70 hover:text-white transition-all"
                    style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}
                  >
                    💡 {p}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            mensajes.map((msg) => (
              <div key={msg.id} className={`flex ${msg.rol === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] ${msg.rol === "user" ? "bg-[#DAA520] text-[#07182B] rounded-br-sm" : "bg-white/10 text-white rounded-bl-sm"} px-3 py-2 rounded-xl text-sm relative group`}>
                  <p className="whitespace-pre-wrap leading-relaxed">{msg.contenido}</p>
                  <div className="flex items-center justify-between mt-1">
                    <p className={`text-[10px] ${msg.rol === "user" ? "text-[#07182B]/60" : "text-white/40"}`}>
                      {new Date(msg.created_at).toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" })}
                    </p>
                    {/* Botones de acción solo para mensajes del asistente */}
                    {msg.rol === "assistant" && (
                      <div className="relative">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setMenuAcciones(menuAcciones === msg.id ? null : msg.id);
                          }}
                          className="text-[10px] px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white/60 hover:text-white transition-all"
                          title="Acciones"
                        >
                          ⋯
                        </button>
                        {menuAcciones === msg.id && (
                          <div
                            className="absolute bottom-full right-0 mb-1 rounded-xl border border-white/20 overflow-hidden shadow-xl"
                            style={{ background: "rgba(7, 24, 43, 0.98)", minWidth: "200px" }}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="px-3 py-2 border-b border-white/10">
                              <p className="text-[10px] text-white/40 uppercase tracking-wider">Descargar</p>
                            </div>
                            <button
                              onClick={() => handleDescargar(msg, "txt")}
                              className="w-full text-left px-3 py-2 text-xs text-white/80 hover:bg-white/10 transition-all flex items-center gap-2"
                            >
                              📄 Como texto (.txt)
                            </button>
                            <button
                              onClick={() => handleDescargar(msg, "md")}
                              className="w-full text-left px-3 py-2 text-xs text-white/80 hover:bg-white/10 transition-all flex items-center gap-2"
                            >
                              📝 Como Markdown (.md)
                            </button>
                            <div className="px-3 py-2 border-b border-white/10 border-t border-white/10">
                              <p className="text-[10px] text-white/40 uppercase tracking-wider">Integrar al expediente</p>
                            </div>
                            {fasesDisponibles.map((fase) => (
                              <button
                                key={fase.id}
                                onClick={() => handleIntegrar(msg, fase.id)}
                                disabled={integrando === msg.id}
                                className="w-full text-left px-3 py-2 text-xs text-white/80 hover:bg-white/10 transition-all flex items-center gap-2 disabled:opacity-50"
                              >
                                {integrando === msg.id ? "⏳" : "📎"} {fase.nombre}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
          {enviando && (
            <div className="flex justify-start">
              <div className="bg-white/10 text-white px-4 py-2 rounded-xl rounded-bl-sm">
                <div className="flex gap-1">
                  <span className="w-2 h-2 rounded-full bg-white/60 animate-bounce" style={{ animationDelay: "0ms" }}></span>
                  <span className="w-2 h-2 rounded-full bg-white/60 animate-bounce" style={{ animationDelay: "150ms" }}></span>
                  <span className="w-2 h-2 rounded-full bg-white/60 animate-bounce" style={{ animationDelay: "300ms" }}></span>
                </div>
              </div>
            </div>
          )}
          {error && (
            <div className="px-3 py-2 rounded-lg bg-red-500/20 border border-red-500/40 text-red-300 text-xs">
              ⚠️ {error}
            </div>
          )}
          <div ref={mensajesEndRef} />
        </div>

        {/* Input */}
        <div className="px-4 py-3 border-t border-white/20">
          <div className="flex gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Escribe tu pregunta..."
              rows={2}
              disabled={enviando}
              className="flex-1 px-3 py-2 rounded-xl text-sm text-white placeholder-white/40 outline-none focus:ring-2 focus:ring-[#DAA520]/50 resize-none disabled:opacity-50"
              style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.2)" }}
            />
            <button
              onClick={enviarMensaje}
              disabled={enviando || !input.trim()}
              className="px-4 rounded-xl font-semibold text-[#07182B] disabled:opacity-50 transition-all hover:scale-105"
              style={{
                background: "linear-gradient(180deg, #FFE066 0%, #DAA520 100%)",
                boxShadow: "0 3px 0 #8B6914",
              }}
            >
              {enviando ? "⏳" : "📤"}
            </button>
          </div>
          <p className="text-[10px] text-white/40 mt-1 text-center">
            Enter para enviar • Shift+Enter para nueva línea
          </p>
        </div>
      </div>
    </div>
  );
}