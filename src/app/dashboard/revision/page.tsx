"use client";

import { useState } from "react";
import Link from "next/link";

const checklistItems = [
  { id: 1, categoria: "Formal", texto: "El documento incluye fecha y lugar de firma", peso: "alto" },
  { id: 2, categoria: "Formal", texto: "Se identifican correctamente todas las partes", peso: "alto" },
  { id: 3, categoria: "Formal", texto: "Los datos de notificación están completos", peso: "medio" },
  { id: 4, categoria: "Sustancial", texto: "Los hechos están descritos de manera cronológica y clara", peso: "alto" },
  { id: 5, categoria: "Sustancial", texto: "Las pretensiones son claras y concretas", peso: "alto" },
  { id: 6, categoria: "Sustancial", texto: "Los derechos invocados corresponden a los hechos", peso: "alto" },
  { id: 7, categoria: "Normativa", texto: "Se citan las normas constitucionales aplicables", peso: "alto" },
  { id: 8, categoria: "Normativa", texto: "Se citan normas legales relevantes", peso: "medio" },
  { id: 9, categoria: "Normativa", texto: "Se cita jurisprudencia de la Corte Constitucional", peso: "medio" },
  { id: 10, categoria: "Probatoria", texto: "Se relacionan las pruebas disponibles", peso: "alto" },
  { id: 11, categoria: "Probatoria", texto: "Las pruebas están debidamente identificadas", peso: "medio" },
  { id: 12, categoria: "Probatoria", texto: "Se anexan los documentos soporte", peso: "alto" },
  { id: 13, categoria: "Procedimental", texto: "Se respeta el término de presentación", peso: "alto" },
  { id: 14, categoria: "Procedimental", texto: "Se identifica la autoridad competente", peso: "alto" },
  { id: 15, categoria: "Procedimental", texto: "Se cumple con los requisitos de forma", peso: "medio" },
  { id: 16, categoria: "Redacción", texto: "El lenguaje es claro y preciso", peso: "medio" },
  { id: 17, categoria: "Redacción", texto: "No hay errores ortográficos ni gramaticales", peso: "bajo" },
  { id: 18, categoria: "Redacción", texto: "La estructura del documento es lógica", peso: "medio" },
];

export default function RevisionPage() {
  const [checked, setChecked] = useState<Record<number, boolean>>({});

  const toggleCheck = (id: number) => {
    setChecked({ ...checked, [id]: !checked[id] });
  };

  const total = checklistItems.length;
  const completados = Object.values(checked).filter(Boolean).length;
  const porcentaje = Math.round((completados / total) * 100);

  const itemsAltoPeso = checklistItems.filter((i) => i.peso === "alto" && !checked[i.id]);

  const colorBarra =
    porcentaje < 50 ? "bg-red-500" : porcentaje < 80 ? "bg-yellow-500" : "bg-green-500";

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
                  Fase 4: Revisión
                </h1>
                <p className="text-xs text-[#C0C0C0] tracking-wider">
                  Checklist de validación jurídica
                </p>
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 max-w-7xl mx-auto px-6 py-8 w-full">
          <div className="mb-8">
            <h2 className="text-2xl font-serif font-bold bg-gradient-to-r from-[#E4D2A4] via-[#DAA520] to-[#E4D2A4] bg-clip-text text-transparent drop-shadow-lg mb-2">
              Checklist de revisión
            </h2>
            <p className="text-[#C0C0C0] mb-4">
              Verifica que tu documento cumpla con todos los requisitos legales
            </p>

            {/* Barra de progreso niquelada */}
            <div
              className="rounded-xl border-2 border-[#C0C0C0] p-4"
              style={{
                background: "linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 50%, #1a1a1a 100%)",
                boxShadow: "0 4px 12px rgba(0,0,0,0.4), inset 0 1px 0 rgba(192,192,192,0.3)",
              }}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-[#E4D2A4]">Progreso de revisión</span>
                <span className="text-sm font-bold text-white">{porcentaje}%</span>
              </div>
              <div className="w-full h-3 rounded-full bg-[#2a2a2a] border border-[#C0C0C0]/30 overflow-hidden">
                <div
                  className={`h-full ${colorBarra} transition-all duration-500`}
                  style={{ width: `${porcentaje}%` }}
                />
              </div>
              <p className="text-xs text-[#C0C0C0] mt-2">
                {completados} de {total} ítems completados
              </p>
            </div>
          </div>

          {/* Items pendientes de alto peso */}
          {itemsAltoPeso.length > 0 && porcentaje < 100 && (
            <div
              className="mb-6 rounded-xl border-2 border-yellow-500/50 p-4"
              style={{
                background: "linear-gradient(135deg, rgba(234,179,8,0.1) 0%, rgba(234,179,8,0.05) 100%)",
              }}
            >
              <h3 className="text-sm font-bold text-yellow-400 mb-2">
                ⚠️ Ítems críticos pendientes ({itemsAltoPeso.length})
              </h3>
              <ul className="text-xs text-yellow-200/80 space-y-1">
                {itemsAltoPeso.slice(0, 3).map((item) => (
                  <li key={item.id}>• {item.texto}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Checklist */}
          <div className="space-y-3">
            {checklistItems.map((item) => (
              <button
                key={item.id}
                onClick={() => toggleCheck(item.id)}
                className={`w-full text-left rounded-xl border-2 p-4 transition-all ${
                  checked[item.id]
                    ? "border-green-500/50 bg-green-500/10"
                    : "border-[#C0C0C0] hover:border-[#DAA520]"
                }`}
                style={{
                  background: checked[item.id]
                    ? "linear-gradient(135deg, rgba(34,197,94,0.1) 0%, rgba(34,197,94,0.05) 100%)"
                    : "linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 50%, #1a1a1a 100%)",
                  boxShadow: checked[item.id]
                    ? "0 4px 12px rgba(34,197,94,0.2), inset 0 1px 0 rgba(34,197,94,0.3)"
                    : "0 4px 12px rgba(0,0,0,0.4), inset 0 1px 0 rgba(192,192,192,0.3)",
                }}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center flex-shrink-0 mt-0.5 ${
                      checked[item.id]
                        ? "bg-green-500 border-green-400"
                        : "bg-[#2a2a2a] border-[#C0C0C0]"
                    }`}
                  >
                    {checked[item.id] && <span className="text-white text-sm">✓</span>}
                  </div>
                  <div className="flex-1">
                    <p className={`text-sm ${checked[item.id] ? "text-green-300" : "text-white"}`}>
                      {item.texto}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-[#C0C0C0]">{item.categoria}</span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${
                          item.peso === "alto"
                            ? "bg-red-500/20 text-red-300 border border-red-500/30"
                            : item.peso === "medio"
                            ? "bg-yellow-500/20 text-yellow-300 border border-yellow-500/30"
                            : "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                        }`}
                      >
                        {item.peso}
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Botones de acción */}
          {porcentaje === 100 && (
            <div className="mt-8 flex gap-3">
              {/* 🆕 BOTÓN DORADO 3D PARA IR A PRESENTACIÓN */}
              <Link
                href="/dashboard/presentacion"
                className="px-6 py-3 rounded-xl font-semibold text-[#07182B] transition-all hover:scale-105 active:scale-95"
                style={{
                  background: "linear-gradient(180deg, #F0E68C 0%, #DAA520 40%, #B8860B 100%)",
                  border: "2px solid #E4D2A4",
                  boxShadow: "0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.4), inset 0 1px 0 rgba(255,255,255,0.5)",
                }}
              >
                📊 Ir a Presentación
              </Link>
              {/* 🆕 BOTÓN DORADO 3D PARA VOLVER A REDACCIÓN */}
              <Link
                href="/dashboard/redaccion"
                className="px-6 py-3 rounded-xl font-semibold text-[#07182B] transition-all hover:scale-105 active:scale-95"
                style={{
                  background: "linear-gradient(180deg, #E4D2A4 0%, #DAA520 40%, #B8860B 100%)",
                  boxShadow: "0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.4)",
                }}
              >
                ✍️ Volver a Redacción
              </Link>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}