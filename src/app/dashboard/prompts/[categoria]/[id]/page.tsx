"use client";

import { useState, useEffect, Suspense } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import CampoDictable from "@/components/CampoDictable";
import AsistentePromptIA from "@/components/AsistentePromptIA";
import { obtenerCategoriaPrompt } from "@/lib/prompts/categorias";
import { generarPromptConValores } from "@/lib/prompts/plantilla";

interface Campo { key: string; label: string; placeholder?: string; obligatorio?: boolean }
interface Prompt {
  id: string;
  titulo: string;
  descripcion: string;
  campos: Campo[];
  prompt_base: string;
  advertencia: string;
  area?: string;
}

function PromptDetalleContent() {
  const params = useParams();
  const id = params.id as string;
  const categoria = params.categoria as string;

  const [prompt, setPrompt] = useState<Prompt | null>(null);
  const [valores, setValores] = useState<Record<string, string>>({});
  const [mostrarPrompt, setMostrarPrompt] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const [loading, setLoading] = useState(true);
  const [asistenteAbierto, setAsistenteAbierto] = useState(false);
  const [valoresAsistente, setValoresAsistente] = useState<Record<string, string>>({});

  useEffect(() => {
    let activo = true;
    const cargar = async () => {
      try {
        const res = await fetch(`/api/v1/prompts?id=${encodeURIComponent(id)}`);
        const data = await res.json();
        if (activo && res.ok) setPrompt(data.prompt);
      } catch (err) {
        console.error("Error cargando prompt:", err);
      } finally {
        if (activo) setLoading(false);
      }
    };
    cargar();
    return () => {
      activo = false;
    };
  }, [id]);

  const promptGenerado = prompt
    ? generarPromptConValores(prompt.prompt_base, prompt.campos, valores)
    : "";

  const categoriaInfo = obtenerCategoriaPrompt(categoria);
  const nombreCategoria = categoriaInfo?.nombre || prompt?.area || categoria;
  const etiquetaSuperior = prompt?.area && prompt.area !== categoria ? prompt.area : nombreCategoria;

  const camposCompletos = prompt
    ? prompt.campos.filter((c) => c.obligatorio).every((c) => valores[c.key]?.trim())
    : false;

  const abrirAsistente = () => {
    if (!camposCompletos) return;
    setValoresAsistente({ ...valores });
    setAsistenteAbierto(true);
  };

  const handleCopiar = async () => {
    try {
      await navigator.clipboard.writeText(promptGenerado);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch (err) {
      console.error("Error copiando:", err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#07182B]">
        <div className="text-white">⏳ Cargando...</div>
      </div>
    );
  }

  if (!prompt) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#07182B]">
        <div className="text-white">Prompt no encontrado</div>
      </div>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: "url('/Abogado.jpg')" }} />
      <div className="absolute inset-0 bg-gradient-to-br from-[#07182B]/70 via-[#102B4E]/60 to-[#07182B]/80" />

      <div className="relative z-10 min-h-screen flex flex-col">
        <header className="border-b border-white/20 backdrop-blur-md bg-white/5">
          <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              {/* 🆕 BOTÓN DORADO 3D: Volver al Dashboard */}
              <Link
                href="/dashboard"
                className="px-4 py-2 rounded-xl font-semibold text-[#07182B] flex items-center gap-2 transition-all hover:scale-105 active:scale-95"
                style={{
                  background: "linear-gradient(180deg, #E4D2A4 0%, #DAA520 40%, #B8860B 100%)",
                  boxShadow: "0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.4)",
                }}
              >
                ← Dashboard
              </Link>

              {/* 🆕 BOTÓN SECUNDARIO: Volver a la categoría */}
              <Link
                href={`/dashboard/prompts/${categoria}`}
                className="px-3 py-2 rounded-xl text-xs font-semibold text-white/80 flex items-center gap-1.5 transition-all hover:text-white hover:bg-white/10"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.2)",
                }}
              >
                ← Volver a {nombreCategoria}
              </Link>
            </div>

            <div className="text-right">
              <span className="px-2 py-0.5 rounded-full text-xs bg-[#DAA520]/20 text-[#FFE066] border border-[#DAA520]/40">
                {etiquetaSuperior}
              </span>
              <h1 className="text-xl font-serif font-bold text-white mt-1">{prompt.titulo}</h1>
            </div>
          </div>
        </header>

        <div className="max-w-4xl mx-auto px-6 py-8 w-full flex-1">
          <p className="text-white/70 text-sm mb-6">{prompt.descripcion}</p>

          <div className="space-y-5">
            {prompt.campos.map((campo) => (
              <CampoDictable
                key={campo.key}
                label={campo.label}
                value={valores[campo.key] || ""}
                onChange={(v) => setValores({ ...valores, [campo.key]: v })}
                placeholder={campo.placeholder || "Escribe aquí"}
                obligatorio={campo.obligatorio}
              />
            ))}
          </div>

          {/* Asistente IA: ejecuta el prompt diligenciado con Claude */}
          <div className="mt-8">
            <button
              type="button"
              onClick={abrirAsistente}
              disabled={!camposCompletos}
              title={
                camposCompletos
                  ? "Abrir el Asistente Jurídico IA"
                  : "Completa los campos obligatorios para ejecutar el prompt con IA"
              }
              className="btn-asistente-ia group flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left sm:px-5"
            >
              <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#07182B]/30 bg-[#07182B] p-1 shadow-[inset_0_2px_4px_rgba(0,0,0,0.6),0_1px_0_rgba(255,255,255,0.35)]">
                <Image
                  src="/logo-iabogados.png"
                  alt="Logo de IAbogados"
                  width={38}
                  height={38}
                  className="h-full w-full object-contain"
                />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-[#07182B] sm:text-base">
                  Ejecutar con el Asistente Jurídico IA
                </span>
                <span className="block text-[11px] font-medium leading-snug text-[#07182B]/80 sm:text-xs">
                  Claude ejecuta este prompt y resuelve tus dudas sin salir de la página
                </span>
              </span>
              <span aria-hidden="true" className="flex-shrink-0 text-lg font-bold text-[#07182B]">
                →
              </span>
            </button>
            <p className="mt-2 text-center text-xs text-white/50">
              {camposCompletos
                ? "Conectado a Claude · cada mensaje consume 1 consulta IA de tu plan"
                : "Completa los campos obligatorios (*) para generar el prompt y ejecutarlo con IA"}
            </p>
          </div>

          {/* Botón ver/ocultar prompt */}
          <button
            onClick={() => setMostrarPrompt(!mostrarPrompt)}
            disabled={!camposCompletos}
            className="w-full mt-4 px-5 py-3 rounded-xl font-semibold text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all hover:scale-[1.01]"
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(218,165,32,0.4)",
              boxShadow: "0 4px 16px rgba(218,165,32,0.15)",
            }}
          >
            {mostrarPrompt ? "🙈 Ocultar prompt completo" : "👁️ Ver el prompt completo antes de copiar"}
          </button>

          {mostrarPrompt && (
            <div className="mt-4 rounded-2xl backdrop-blur-xl overflow-hidden" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.15)" }}>
              <div className="px-4 py-2 border-b border-white/10 flex items-center justify-between">
                <span className="text-xs text-[#E4D2A4] font-semibold">PROMPT GENERADO</span>
                <button
                  onClick={handleCopiar}
                  className="px-3 py-1 rounded-lg text-xs font-semibold text-[#07182B] transition-all hover:scale-105"
                  style={{ background: "linear-gradient(180deg, #FFE066 0%, #DAA520 100%)" }}
                >
                  {copiado ? "✅ Copiado" : "📋 Copiar"}
                </button>
              </div>
              <pre className="px-4 py-4 text-xs text-white/80 whitespace-pre-wrap font-mono leading-relaxed max-h-96 overflow-y-auto">
                {promptGenerado}
              </pre>
            </div>
          )}

          {/* Advertencia */}
          {prompt.advertencia && (
            <div className="mt-6 rounded-xl p-4" style={{ background: "rgba(218,165,32,0.08)", border: "1px solid rgba(218,165,32,0.3)" }}>
              <p className="text-xs font-bold text-[#FFE066] mb-1">⚠️ Antes de usar el resultado:</p>
              <p className="text-xs text-white/70">{prompt.advertencia}</p>
            </div>
          )}

          <p className="text-center text-xs text-white/40 mt-8">
            También puedes copiarlo y usarlo en ChatGPT, Gemini o tu IA de preferencia.
          </p>
        </div>
      </div>

      {asistenteAbierto && (
        <AsistentePromptIA
          abierto={asistenteAbierto}
          onClose={() => setAsistenteAbierto(false)}
          promptId={prompt.id}
          promptTitulo={prompt.titulo}
          valores={valoresAsistente}
        />
      )}
    </main>
  );
}

export default function PromptDetallePage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-[#07182B]"><div className="text-white">⏳ Cargando...</div></div>}>
      <PromptDetalleContent />
    </Suspense>
  );
}