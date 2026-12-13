"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
} from "chart.js";
import { Bar, Doughnut, Line } from "react-chartjs-2";
import { fetchWithRetry } from "@/lib/fetch-retry";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

interface Estadisticas {
  totalExpedientes: number;
  activos: number;
  cerrados: number;
  fasesCompletadas: number;
  ingresosEstimados: number;
  porEstado: any[];
  porTipo: any[];
  tiempoFases: any[];
  porMes: any[];
}

export default function EstadisticasPage() {
  const router = useRouter();
  const [estadisticas, setEstadisticas] = useState<Estadisticas | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const cargado = useRef(false);

  useEffect(() => {
    if (cargado.current) return;
    cargado.current = true;

    const token = localStorage.getItem("iabogar_token");
    if (!token) {
      router.push("/login");
      return;
    }

    cargarEstadisticas();
  }, []);

  const cargarEstadisticas = async () => {
    try {
      const token = localStorage.getItem("iabogar_token");
      const headers = { Authorization: `Bearer ${token}` };

      const res = await fetchWithRetry("/api/v1/estadisticas", { headers });
      const data = await res.json();

      if (res.ok) {
        setEstadisticas(data.estadisticas);
      } else {
        setError(data.message || "Error al cargar estadísticas");
      }
    } catch (err: any) {
      setError(err.message || "Error de conexión");
    } finally {
      setLoading(false);
    }
  };

  const formatarMoneda = (valor: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0,
    }).format(valor);
  };

  const datosPorEstado = {
    labels: estadisticas?.porEstado?.map((e) => e.estado) || ["Activo", "Cerrado"],
    datasets: [
      {
        data: estadisticas?.porEstado?.map((e) => e.total) || [
          estadisticas?.activos || 0,
          estadisticas?.cerrados || 0,
        ],
        backgroundColor: ["#10B981", "#6B7280", "#EF4444", "#F59E0B"],
        borderColor: ["#059669", "#4B5563", "#DC2626", "#D97706"],
        borderWidth: 2,
      },
    ],
  };

  const datosPorTipo = {
    labels: estadisticas?.porTipo?.map((t) => t.tipo || "Sin tipo") || [],
    datasets: [
      {
        data: estadisticas?.porTipo?.map((t) => t.total) || [],
        backgroundColor: [
          "#3B82F6",
          "#8B5CF6",
          "#10B981",
          "#F59E0B",
          "#EF4444",
          "#EC4899",
        ],
        borderColor: "#07182B",
        borderWidth: 2,
      },
    ],
  };

  const datosTiempoFases = {
    labels:
      estadisticas?.tiempoFases?.map((f) => {
        const nombres: Record<string, string> = {
          investigacion: "🔍 Investigación",
          analisis: "🧠 Análisis",
          redaccion: "✍️ Redacción",
          revision: "⚖️ Revisión",
          presentacion: "📊 Presentación",
        };
        return nombres[f.fase] || f.fase;
      }) || [],
    datasets: [
      {
        label: "Días promedio",
        data: estadisticas?.tiempoFases?.map((f) =>
          Math.round((f.dias_promedio || 0) * 10) / 10
        ) || [],
        backgroundColor: "rgba(218, 165, 32, 0.2)",
        borderColor: "#DAA520",
        borderWidth: 2,
        borderRadius: 8,
      },
    ],
  };

  const datosPorMes = {
    labels: estadisticas?.porMes?.map((m) => m.mes) || [],
    datasets: [
      {
        label: "Expedientes creados",
        data: estadisticas?.porMes?.map((m) => m.total) || [],
        fill: true,
        backgroundColor: "rgba(218, 165, 32, 0.2)",
        borderColor: "#DAA520",
        borderWidth: 3,
        pointBackgroundColor: "#DAA520",
        pointBorderColor: "#FFE066",
        pointBorderWidth: 2,
        pointRadius: 6,
        tension: 0.4,
      },
    ],
  };

  const opcionesGrafica = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: "rgba(255, 255, 255, 0.8)", font: { size: 12 } },
      },
    },
    scales: {
      x: {
        ticks: { color: "rgba(255, 255, 255, 0.2)" },
        grid: { color: "rgba(255, 255, 255, 0.02)" },
      },
      y: {
        ticks: { color: "rgba(255, 255, 255, 0.2)" },
        grid: { color: "rgba(255, 255, 255, 0.02)" },
      },
    },
  };

  const opcionesDoughnut = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom" as const,
        labels: { color: "rgba(255, 255, 255, 0.8)", padding: 15 },
      },
    },
  };

  if (loading) {
    return (
      <main className="relative min-h-screen flex items-center justify-center">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('/Abogado.jpg')" }} />
        <div className="absolute inset-0 bg-gradient-to-br from-[#07182B]/80 via-[#102B4E]/70 to-[#07182B]/90" />
        <div className="relative z-10 text-white text-xl">⏳ Cargando estadísticas...</div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="relative min-h-screen flex items-center justify-center">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('/Abogado.jpg')" }} />
        <div className="absolute inset-0 bg-gradient-to-br from-[#07182B]/80 via-[#102B4E]/70 to-[#07182B]/90" />
        <div className="relative z-10 text-center">
          <div className="text-6xl mb-4">❌</div>
          <h2 className="text-xl font-bold text-white mb-4">{error}</h2>
          <button
            onClick={() => { setError(""); setLoading(true); cargarEstadisticas(); }}
            className="px-6 py-3 rounded-xl font-semibold text-[#07182B]"
            style={{ background: "linear-gradient(180deg, #E4D2A4 0%, #DAA520 40%, #B8860B 100%)" }}
          >
            🔄 Reintentar
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: "url('/Abogado.jpg')" }} />
      <div className="absolute inset-0 bg-gradient-to-br from-[#07182B]/80 via-[#102B4E]/70 to-[#07182B]/90" />

      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Header */}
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
                <h1 className="text-xl font-serif font-bold text-white">📊 Dashboard de Estadísticas</h1>
                <p className="text-sm text-[#E4D2A4]">Resumen de tu actividad legal</p>
              </div>
            </div>
            <button
              onClick={cargarEstadisticas}
              className="px-4 py-2 rounded-xl font-semibold text-white bg-white/10 border border-white/30 hover:bg-white/20 transition-all"
            >
              🔄 Actualizar
            </button>
          </div>
        </header>

        <div className="flex-1 max-w-7xl mx-auto px-6 py-6 w-full">
          {/* KPIs principales */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div
              className="rounded-2xl p-5 transition-all hover:scale-[1.02]"
              style={{
                background: "rgba(255, 255, 255, 0.02)",
                backdropFilter: "blur(20px)",
                WebkitBackdropFilter: "blur(20px)",
                border: "1px solid rgba(255,255,255,0.12)",
                boxShadow: `
                  inset 0 2px 8px rgba(0,0,0,0.4),
                  inset 0 -1px 3px rgba(255,255,255,0.05),
                  inset 2px 0 6px rgba(0,0,0,0.2),
                  inset -2px 0 6px rgba(0,0,0,0.2)
                `,
              }}
            >
              <div className="text-3xl mb-2">📁</div>
              <p className="text-xs text-white/60 uppercase tracking-wider mb-1">Total Expedientes</p>
              <p className="text-3xl font-bold text-white">{estadisticas?.totalExpedientes || 0}</p>
            </div>

            <div
              className="rounded-2xl p-5 transition-all hover:scale-[1.02]"
              style={{
                background: "rgba(16, 185, 129, 0.03)",
                backdropFilter: "blur(20px)",
                WebkitBackdropFilter: "blur(20px)",
                border: "1px solid rgba(16,185,129,0.2)",
                boxShadow: `
                  inset 0 2px 8px rgba(0,0,0,0.4),
                  inset 0 -1px 3px rgba(16,185,129,0.08),
                  inset 2px 0 6px rgba(0,0,0,0.2),
                  inset -2px 0 6px rgba(0,0,0,0.2)
                `,
              }}
            >
              <div className="text-3xl mb-2">✅</div>
              <p className="text-xs text-green-300/70 uppercase tracking-wider mb-1">Activos</p>
              <p className="text-3xl font-bold text-green-300">{estadisticas?.activos || 0}</p>
            </div>

            <div
              className="rounded-2xl p-5 transition-all hover:scale-[1.02]"
              style={{
                background: "rgba(139, 92, 246, 0.03)",
                backdropFilter: "blur(20px)",
                WebkitBackdropFilter: "blur(20px)",
                border: "1px solid rgba(139,92,246,0.2)",
                boxShadow: `
                  inset 0 2px 8px rgba(0,0,0,0.4),
                  inset 0 -1px 3px rgba(139,92,246,0.08),
                  inset 2px 0 6px rgba(0,0,0,0.2),
                  inset -2px 0 6px rgba(0,0,0,0.2)
                `,
              }}
            >
              <div className="text-3xl mb-2">⚙️</div>
              <p className="text-xs text-purple-300/70 uppercase tracking-wider mb-1">Fases Completadas</p>
              <p className="text-3xl font-bold text-purple-300">{estadisticas?.fasesCompletadas || 0}</p>
            </div>

            <div
              className="rounded-2xl p-5 transition-all hover:scale-[1.02]"
              style={{
                background: "rgba(218, 165, 32, 0.05)",
                backdropFilter: "blur(20px)",
                WebkitBackdropFilter: "blur(20px)",
                border: "1px solid rgba(218,165,32,0.25)",
                boxShadow: `
                  inset 0 2px 8px rgba(0,0,0,0.4),
                  inset 0 -1px 3px rgba(218,165,32,0.1),
                  inset 2px 0 6px rgba(0,0,0,0.2),
                  inset -2px 0 6px rgba(0,0,0,0.2),
                  0 0 20px rgba(218,165,32,0.08)
                `,
              }}
            >
              <div className="text-3xl mb-2">💰</div>
              <p className="text-xs text-[#E4D2A4]/70 uppercase tracking-wider mb-1">Ingresos Estimados</p>
              <p className="text-2xl font-bold text-[#FFE066]">{formatarMoneda(estadisticas?.ingresosEstimados || 0)}</p>
            </div>
          </div>

          {/* Gráficas */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div
              className="rounded-2xl p-6"
              style={{
                background: "rgba(255,255,255,0.04)",
                backdropFilter: "blur(20px)",
                border: "1px solid rgba(255,255,255,0.12)",
                boxShadow: "inset 0 2px 8px rgba(0,0,0,0.3)",
              }}
            >
              <h3 className="text-lg font-bold text-white mb-4">📊 Expedientes por Estado</h3>
              <div className="h-64">
                {estadisticas?.porEstado && estadisticas.porEstado.length > 0 ? (
                  <Doughnut data={datosPorEstado} options={opcionesDoughnut} />
                ) : (
                  <div className="h-full flex items-center justify-center text-white/40">Sin datos</div>
                )}
              </div>
            </div>

            <div
              className="rounded-2xl p-6"
              style={{
                background: "rgba(255,255,255,0.04)",
                backdropFilter: "blur(20px)",
                border: "1px solid rgba(255,255,255,0.12)",
                boxShadow: "inset 0 2px 8px rgba(0,0,0,0.3)",
              }}
            >
              <h3 className="text-lg font-bold text-white mb-4">📝 Documentos por Tipo</h3>
              <div className="h-64">
                {estadisticas?.porTipo && estadisticas.porTipo.length > 0 ? (
                  <Doughnut data={datosPorTipo} options={opcionesDoughnut} />
                ) : (
                  <div className="h-full flex items-center justify-center text-white/40">Sin datos de documentos</div>
                )}
              </div>
            </div>

            <div
              className="rounded-2xl p-6"
              style={{
                background: "rgba(255,255,255,0.04)",
                backdropFilter: "blur(20px)",
                border: "1px solid rgba(255,255,255,0.12)",
                boxShadow: "inset 0 2px 8px rgba(0,0,0,0.3)",
              }}
            >
              <h3 className="text-lg font-bold text-white mb-4">⏱️ Tiempo Promedio por Fase (días)</h3>
              <div className="h-64">
                {estadisticas?.tiempoFases && estadisticas.tiempoFases.length > 0 ? (
                  <Bar data={datosTiempoFases} options={opcionesGrafica} />
                ) : (
                  <div className="h-full flex items-center justify-center text-white/40">Sin datos de tiempo</div>
                )}
              </div>
            </div>

            <div
              className="rounded-2xl p-6"
              style={{
                background: "rgba(255,255,255,0.04)",
                backdropFilter: "blur(20px)",
                border: "1px solid rgba(255,255,255,0.12)",
                boxShadow: "inset 0 2px 8px rgba(0,0,0,0.3)",
              }}
            >
              <h3 className="text-lg font-bold text-white mb-4">📈 Expedientes por Mes (últimos 6)</h3>
              <div className="h-64">
                {estadisticas?.porMes && estadisticas.porMes.length > 0 ? (
                  <Line data={datosPorMes} options={opcionesGrafica} />
                ) : (
                  <div className="h-full flex items-center justify-center text-white/40">Sin datos históricos</div>
                )}
              </div>
            </div>
          </div>

          {/* Resumen textual */}
          <div
            className="mt-6 rounded-2xl p-6"
            style={{
              background: "rgba(218,165,32,0.05)",
              backdropFilter: "blur(20px)",
              border: "1px solid rgba(218,165,32,0.2)",
              boxShadow: "inset 0 2px 8px rgba(0,0,0,0.3)",
            }}
          >
            <h3 className="text-lg font-bold text-[#FFE066] mb-3">📋 Resumen Ejecutivo</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="text-white/80">
                <p className="mb-2">• Tienes <strong className="text-white">{estadisticas?.totalExpedientes}</strong> expedientes en total</p>
                <p className="mb-2">• <strong className="text-green-300">{estadisticas?.activos}</strong> activos y <strong className="text-gray-300">{estadisticas?.cerrados}</strong> cerrados</p>
                <p className="mb-2">• <strong className="text-purple-300">{estadisticas?.fasesCompletadas}</strong> fases completadas en total</p>
              </div>
              <div className="text-white/80">
                <p className="mb-2">• Ingresos estimados: <strong className="text-[#FFE066]">{formatarMoneda(estadisticas?.ingresosEstimados || 0)}</strong></p>
                <p className="mb-2">• Promedio de {estadisticas?.tiempoFases?.length || 0} fases con tiempo registrado</p>
                <p className="mb-2">• Actividad en {estadisticas?.porMes?.length || 0} meses recientes</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}