"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Categoria {
  id: string;
  nombre: string;
  icono: string;
  descripcion: string;
  cantidad: number;
  disponible: boolean;
}

const CATEGORIAS: Categoria[] = [
  { id: "documento_medida", nombre: "✍️ Documento a la medida", icono: "✍️", descripcion: "¿No encuentras tu documento? Pídelo con tus palabras y la IA lo redacta para cualquier rama del derecho", cantidad: 7, disponible: false },
  { id: "contratos", nombre: "Contratos y negocios", icono: "📝", descripcion: "Arriendo, compraventa, prestación de servicios, títulos valores, seguros y estatales", cantidad: 161, disponible: false },
  { id: "demandas", nombre: "Demandas y procesos judiciales", icono: "⚖️", descripcion: "Ejecutivos, memoriales, recursos, prueba digital, conciliación e insolvencia", cantidad: 223, disponible: false },
  { id: "laboral", nombre: "Laboral y pensiones", icono: "👷", descripcion: "Despidos, contratos de trabajo, demandas, pensiones, salud ocupacional y régimen docente", cantidad: 112, disponible: false },
  { id: "penal", nombre: "Penal y víctimas", icono: "🔒", descripcion: "Denuncias, audiencias, defensa pública, ejecución de penas y justicia penal militar", cantidad: 107, disponible: false },
  { id: "policia", nombre: "Policía y convivencia", icono: "👮", descripcion: "Comparendos, querellas, inspección de policía, convivencia entre vecinos, espacio público y medidas correctivas", cantidad: 29, disponible: false },
  { id: "familia", nombre: "Familia y sucesiones", icono: "👨‍👩‍👧", descripcion: "Divorcio, alimentos, custodia, herencias, testamentos y menores en internet", cantidad: 75, disponible: false },
  { id: "tutela", nombre: "Tutela y derechos", icono: "🛡️", descripcion: "Tutela, derechos de petición, salud, consumidor, datos personales y redes sociales", cantidad: 105, disponible: false },
  { id: "disciplinario", nombre: "Derecho disciplinario", icono: "⚖️", descripcion: "Ley 1952 de 2019: queja, indagación, investigación, pliego de cargos, juzgamiento, recursos y control judicial", cantidad: 42, disponible: false },
  { id: "estado", nombre: "Estado, impuestos y sanciones", icono: "💰", descripcion: "Contencioso administrativo, DIAN, multas, disciplinarios, empleo público y municipios", cantidad: 138, disponible: false },
  { id: "empresas", nombre: "Empresas, inmuebles y marcas", icono: "🏢", descripcion: "Sociedades, compliance, cooperativas, registros, propiedad horizontal, propiedad intelectual", cantidad: 168, disponible: false },
  { id: "analizar", nombre: "Analizar y decidir", icono: "🧠", descripcion: "Revisar contratos, resumir sentencias, estrategia y riesgos del caso", cantidad: 40, disponible: false },
  { id: "calculadoras", nombre: "Calculadoras", icono: "🧮", descripcion: "Liquidaciones, intereses, cuotas, indemnizaciones", cantidad: 14, disponible: true },
  { id: "despacho", nombre: "Mi despacho", icono: "🏛️", descripcion: "Honorarios, poderes, ética del abogado, correos, redacción, gestión y tecnología", cantidad: 176, disponible: false },
  { id: "otras", nombre: "Otras áreas", icono: "🌐", descripcion: "Migración, ambiental, sanitario, turismo, transporte, electoral, pueblos indígenas y más", cantidad: 106, disponible: false },
];

export default function PromptsIndexPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [conteoReal, setConteoReal] = useState<Record<string, number>>({});

  useEffect(() => {
    cargarConteos();
  }, []);

  const cargarConteos = async () => {
    try {
      const res = await fetch("/api/v1/prompts");
      const data = await res.json();
      if (res.ok) {
        const conteo: Record<string, number> = {};
        (data.prompts || []).forEach((p: any) => {
          conteo[p.categoria] = (conteo[p.categoria] || 0) + 1;
        });
        setConteoReal(conteo);
      }
    } catch (err) {
      console.error("Error cargando conteos:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleClic = (cat: Categoria) => {
    if (!cat.disponible) {
      alert(`🚧 "${cat.nombre}" estará disponible próximamente.\n\nPor ahora solo la categoría "Calculadoras" tiene contenido cargado.`);
      return;
    }
    router.push(`/dashboard/prompts/${cat.id}`);
  };

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: "url('/Abogado.jpg')" }} />
      <div className="absolute inset-0 bg-gradient-to-br from-[#07182B]/70 via-[#102B4E]/60 to-[#07182B]/80" />

      <div className="relative z-10 min-h-screen flex flex-col">
        <header className="border-b border-white/20 backdrop-blur-md bg-white/5">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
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
                <h1 className="text-2xl font-serif font-bold text-white">🧾 Prompts para Abogados</h1>
                <p className="text-sm text-[#E4D2A4]">1.503 prompts listos para abogados en Colombia</p>
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-6 py-8 w-full flex-1">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-serif font-bold text-white mb-3">¿Qué documento necesitas hacer hoy?</h2>
            <p className="text-white/60 mb-6">Escribe tu caso o elige un área.</p>

            <div className="flex flex-wrap justify-center gap-3 mb-6">
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl text-white/80 text-sm" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.1)" }}>
                <span className="w-6 h-6 rounded-full bg-[#DAA520] text-[#07182B] flex items-center justify-center text-xs font-bold">1</span>
                Busca tu caso
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl text-white/80 text-sm" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.1)" }}>
                <span className="w-6 h-6 rounded-full bg-[#DAA520] text-[#07182B] flex items-center justify-center text-xs font-bold">2</span>
                Llena los datos
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl text-white/80 text-sm" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.1)" }}>
                <span className="w-6 h-6 rounded-full bg-[#DAA520] text-[#07182B] flex items-center justify-center text-xs font-bold">3</span>
                Copia y pega en tu IA
              </div>
            </div>

            <p className="text-xs text-[#E4D2A4] mb-8">O elige un área:</p>
          </div>

          {loading ? (
            <div className="text-center py-12 text-white">⏳ Cargando categorías...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {CATEGORIAS.map((cat) => {
                const real = conteoReal[cat.id] || 0;
                return (
                  <button
                    key={cat.id}
                    onClick={() => handleClic(cat)}
                    className={`text-left rounded-2xl backdrop-blur-xl p-5 transition-all ${
                      cat.disponible ? "hover:scale-[1.02] cursor-pointer" : "opacity-60 cursor-not-allowed"
                    }`}
                    style={{
                      background: cat.disponible ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.02)",
                      border: `1px solid ${cat.disponible ? "rgba(218,165,32,0.4)" : "rgba(255,255,255,0.1)"}`,
                      boxShadow: cat.disponible ? "0 8px 24px rgba(0,0,0,0.2)" : "none",
                    }}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{cat.icono}</span>
                        <h3 className="text-base font-bold text-white">{cat.nombre}</h3>
                      </div>
                      {cat.disponible && (
                        <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-[#10B981]/20 text-[#A7F3D0] border border-[#10B981]/40">
                          ● Activo
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-white/60 mb-3 line-clamp-2">{cat.descripcion}</p>
                    <p className="text-xs text-[#E4D2A4]">
                      {cat.disponible ? `${real} prompts` : `${cat.cantidad} prompts · Próximamente`}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}