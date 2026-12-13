"use client";

import { useState } from "react";
import Link from "next/link";

export default function PresentacionPage() {
  const [expediente, setExpediente] = useState({
    numero: "",
    cliente: "",
    asunto: "",
    juzgado: "",
    ciudad: "",
  });
  const [generado, setGenerado] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setExpediente({ ...expediente, [e.target.name]: e.target.value });
  };

  const handleGenerar = () => {
    if (!expediente.numero || !expediente.cliente) return;
    setGenerado(true);
  };

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/Abogado.jpg')" }}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-[#07182B]/60 via-[#102B4E]/50 to-[#07182B]/70" />

      <div className="relative z-10 min-h-screen flex flex-col">
        <header className="border-b border-[#C0C0C0]/40 backdrop-blur-md bg-gradient-to-r from-[#07182B]/80 via-[#102B4E]/70 to-[#07182B]/80">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              {/* 🆕 BOTÓN DORADO 3D DE REGRESO */}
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
              <div>
                <h1 className="text-xl font-serif font-bold bg-gradient-to-r from-[#E4D2A4] via-[#DAA520] to-[#E4D2A4] bg-clip-text text-transparent drop-shadow-lg">
                  Fase 5: Presentación
                </h1>
                <p className="text-xs text-[#C0C0C0] tracking-wider">
                  Exportación y radicación de expedientes
                </p>
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 max-w-7xl mx-auto px-6 py-8 w-full">
          {!generado ? (
            <div className="space-y-6">
              <div className="mb-6">
                <h2 className="text-2xl font-serif font-bold bg-gradient-to-r from-[#E4D2A4] via-[#DAA520] to-[#E4D2A4] bg-clip-text text-transparent drop-shadow-lg mb-2">
                  Datos del expediente
                </h2>
                <p className="text-[#C0C0C0]">
                  Completa la información para generar el paquete de radicación
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#E4D2A4] mb-2">
                    📋 Número de expediente
                  </label>
                  <input
                    type="text"
                    name="numero"
                    value={expediente.numero}
                    onChange={handleChange}
                    placeholder="EXP-2026-001"
                    className="w-full px-5 py-3 rounded-xl text-white placeholder-[#A8A8A8] outline-none focus:ring-2 focus:ring-[#DAA520]/50"
                    style={{
                      background: "linear-gradient(135deg, #2a2a2a 0%, #1a1a1a 50%, #2a2a2a 100%)",
                      border: "2px solid #C0C0C0",
                      boxShadow: "inset 0 2px 4px rgba(0,0,0,0.5), 0 1px 0 rgba(192,192,192,0.3)",
                    }}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#E4D2A4] mb-2">
                    👤 Nombre del cliente
                  </label>
                  <input
                    type="text"
                    name="cliente"
                    value={expediente.cliente}
                    onChange={handleChange}
                    placeholder="María González Pérez"
                    className="w-full px-5 py-3 rounded-xl text-white placeholder-[#A8A8A8] outline-none focus:ring-2 focus:ring-[#DAA520]/50"
                    style={{
                      background: "linear-gradient(135deg, #2a2a2a 0%, #1a1a1a 50%, #2a2a2a 100%)",
                      border: "2px solid #C0C0C0",
                      boxShadow: "inset 0 2px 4px rgba(0,0,0,0.5), 0 1px 0 rgba(192,192,192,0.3)",
                    }}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-[#E4D2A4] mb-2">
                    ⚖️ Asunto
                  </label>
                  <input
                    type="text"
                    name="asunto"
                    value={expediente.asunto}
                    onChange={handleChange}
                    placeholder="Acción de tutela - Derecho a la salud"
                    className="w-full px-5 py-3 rounded-xl text-white placeholder-[#A8A8A8] outline-none focus:ring-2 focus:ring-[#DAA520]/50"
                    style={{
                      background: "linear-gradient(135deg, #2a2a2a 0%, #1a1a1a 50%, #2a2a2a 100%)",
                      border: "2px solid #C0C0C0",
                      boxShadow: "inset 0 2px 4px rgba(0,0,0,0.5), 0 1px 0 rgba(192,192,192,0.3)",
                    }}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#E4D2A4] mb-2">
                    🏛️ Juzgado o entidad
                  </label>
                  <input
                    type="text"
                    name="juzgado"
                    value={expediente.juzgado}
                    onChange={handleChange}
                    placeholder="Juzgado Primero Civil del Circuito"
                    className="w-full px-5 py-3 rounded-xl text-white placeholder-[#A8A8A8] outline-none focus:ring-2 focus:ring-[#DAA520]/50"
                    style={{
                      background: "linear-gradient(135deg, #2a2a2a 0%, #1a1a1a 50%, #2a2a2a 100%)",
                      border: "2px solid #C0C0C0",
                      boxShadow: "inset 0 2px 4px rgba(0,0,0,0.5), 0 1px 0 rgba(192,192,192,0.3)",
                    }}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#E4D2A4] mb-2">
                    📍 Ciudad
                  </label>
                  <input
                    type="text"
                    name="ciudad"
                    value={expediente.ciudad}
                    onChange={handleChange}
                    placeholder="Bogotá D.C."
                    className="w-full px-5 py-3 rounded-xl text-white placeholder-[#A8A8A8] outline-none focus:ring-2 focus:ring-[#DAA520]/50"
                    style={{
                      background: "linear-gradient(135deg, #2a2a2a 0%, #1a1a1a 50%, #2a2a2a 100%)",
                      border: "2px solid #C0C0C0",
                      boxShadow: "inset 0 2px 4px rgba(0,0,0,0.5), 0 1px 0 rgba(192,192,192,0.3)",
                    }}
                  />
                </div>
              </div>

              <button
                onClick={handleGenerar}
                disabled={!expediente.numero || !expediente.cliente}
                className="w-full md:w-auto px-8 py-4 rounded-xl font-bold text-[#07182B] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                style={{
                  background: "linear-gradient(180deg, #F0E68C 0%, #DAA520 40%, #B8860B 100%)",
                  border: "2px solid #E4D2A4",
                  boxShadow: "0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.4), inset 0 1px 0 rgba(255,255,255,0.5)",
                }}
              >
                📊 Generar paquete de radicación
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-serif font-bold bg-gradient-to-r from-[#E4D2A4] via-[#DAA520] to-[#E4D2A4] bg-clip-text text-transparent drop-shadow-lg">
                  Paquete de radicación generado
                </h2>
                <button
                  onClick={() => setGenerado(false)}
                  className="px-4 py-2 rounded-xl bg-gradient-to-br from-[#E8E8E8] via-[#C0C0C0] to-[#A8A8A8] border border-[#D3D3D3] text-[#07182B] text-sm font-semibold hover:from-[#F0F0F0] hover:to-[#B0B0B0] transition-all shadow-[0_2px_4px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.5)]"
                >
                  ← Editar datos
                </button>
              </div>

              {/* Resumen del expediente */}
              <div
                className="rounded-xl border-2 border-[#C0C0C0] p-6"
                style={{
                  background: "linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 50%, #1a1a1a 100%)",
                  boxShadow: "0 8px 24px rgba(0,0,0,0.5), inset 0 1px 0 rgba(192,192,192,0.3)",
                }}
              >
                <h3 className="text-lg font-bold text-[#E4D2A4] mb-4">📋 Resumen del expediente</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-[#C0C0C0]">Número:</span>
                    <p className="text-white font-semibold">{expediente.numero}</p>
                  </div>
                  <div>
                    <span className="text-[#C0C0C0]">Cliente:</span>
                    <p className="text-white font-semibold">{expediente.cliente}</p>
                  </div>
                  <div>
                    <span className="text-[#C0C0C0]">Asunto:</span>
                    <p className="text-white font-semibold">{expediente.asunto || "No especificado"}</p>
                  </div>
                  <div>
                    <span className="text-[#C0C0C0]">Juzgado:</span>
                    <p className="text-white font-semibold">{expediente.juzgado || "No especificado"}</p>
                  </div>
                  <div>
                    <span className="text-[#C0C0C0]">Ciudad:</span>
                    <p className="text-white font-semibold">{expediente.ciudad || "No especificada"}</p>
                  </div>
                  <div>
                    <span className="text-[#C0C0C0]">Fecha de generación:</span>
                    <p className="text-white font-semibold">{new Date().toLocaleDateString("es-CO")}</p>
                  </div>
                </div>
              </div>

              {/* Documentos incluidos */}
              <div
                className="rounded-xl border-2 border-[#C0C0C0] p-6"
                style={{
                  background: "linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 50%, #1a1a1a 100%)",
                  boxShadow: "0 8px 24px rgba(0,0,0,0.5), inset 0 1px 0 rgba(192,192,192,0.3)",
                }}
              >
                <h3 className="text-lg font-bold text-[#E4D2A4] mb-4">📎 Documentos incluidos</h3>
                <ul className="space-y-2 text-sm text-white/80">
                  <li className="flex items-center gap-2">
                    <span className="text-green-400">✓</span>
                    Documento principal (acción de tutela / demanda / petición)
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-400">✓</span>
                    Anexo de pruebas documentales
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-400">✓</span>
                    Índice de normas y jurisprudencia citada
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-400">✓</span>
                    Poder de representación (si aplica)
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-400">✓</span>
                    Formato de notificaciones
                  </li>
                </ul>
              </div>

              {/* Botones de acción */}
              <div className="flex gap-3">
                <button
                  className="px-6 py-3 rounded-xl font-semibold text-[#07182B] transition-all"
                  style={{
                    background: "linear-gradient(180deg, #F0E68C 0%, #DAA520 40%, #B8860B 100%)",
                    border: "2px solid #E4D2A4",
                    boxShadow: "0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.4), inset 0 1px 0 rgba(255,255,255,0.5)",
                  }}
                >
                  💾 Descargar paquete completo
                </button>
                {/* 🆕 BOTÓN DORADO 3D PARA VOLVER AL DASHBOARD */}
                <Link
                  href="/dashboard"
                  className="px-6 py-3 rounded-xl font-semibold text-[#07182B] transition-all hover:scale-105 active:scale-95"
                  style={{
                    background: "linear-gradient(180deg, #E4D2A4 0%, #DAA520 40%, #B8860B 100%)",
                    boxShadow: "0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.4)",
                  }}
                >
                  🏛️ Volver al dashboard
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}