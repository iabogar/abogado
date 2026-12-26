"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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
import type { ChartOptions } from "chart.js";
import { Bar, Doughnut, Line } from "react-chartjs-2";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  Calculator,
  ChartColumn,
  ChartPie,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Download,
  FileCheck,
  FileText,
  Flag,
  FolderOpen,
  Globe,
  Layers,
  Lightbulb,
  Megaphone,
  PenLine,
  Printer,
  RefreshCw,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wallet,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { fetchWithRetry } from "@/lib/fetch-retry";
import styles from "./estadisticas.module.css";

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

interface FilaEstado {
  estado: string;
  total: number;
}

interface FilaTipo {
  tipo: string | null;
  total: number;
}

interface FilaFase {
  fase: string;
  dias_promedio: number;
}

interface FilaMes {
  mes: string;
  total: number;
}

interface Estadisticas {
  totalExpedientes: number;
  activos: number;
  cerrados: number;
  fasesCompletadas: number;
  ingresosEstimados: number;
  porEstado: FilaEstado[];
  porTipo: FilaTipo[];
  tiempoFases: FilaFase[];
  porMes: FilaMes[];
}

interface AccionNav {
  nombre: string;
  desc: string;
  href: string;
  icono: LucideIcon;
  de: string;
  a: string;
}

const PALETA_NEON = ["#a855f7", "#ec4899", "#fb923c", "#22d3ee", "#34d399", "#facc15"];

const NOMBRES_FASE: Record<string, string> = {
  investigacion: "Investigación",
  analisis: "Análisis",
  redaccion: "Redacción",
  revision: "Revisión",
  presentacion: "Presentación",
};

const ACCIONES_NAV: AccionNav[] = [
  {
    nombre: "Atención inicial",
    desc: "Consulta y aceptación del caso",
    href: "/dashboard/atencion-inicial",
    icono: ClipboardList,
    de: "#22d3ee",
    a: "#3b82f6",
  },
  {
    nombre: "Investigación",
    desc: "Fase 1 · normas y pruebas",
    href: "/dashboard/investigacion",
    icono: Search,
    de: "#8b5cf6",
    a: "#6366f1",
  },
  {
    nombre: "Análisis",
    desc: "Fase 2 · estrategia jurídica",
    href: "/dashboard/analisis",
    icono: Lightbulb,
    de: "#f472b6",
    a: "#ec4899",
  },
  {
    nombre: "Redacción",
    desc: "Fase 3 · escritos y demandas",
    href: "/dashboard/redaccion",
    icono: PenLine,
    de: "#fb923c",
    a: "#f43f5e",
  },
  {
    nombre: "Revisión",
    desc: "Fase 4 · control de calidad",
    href: "/dashboard/revision",
    icono: ShieldCheck,
    de: "#38bdf8",
    a: "#6366f1",
  },
  {
    nombre: "Presentación",
    desc: "Fase 5 · radicación",
    href: "/dashboard/presentacion",
    icono: FileCheck,
    de: "#34d399",
    a: "#22d3ee",
  },
  {
    nombre: "Seguimiento y cierre",
    desc: "Monitoreo judicial y cierre",
    href: "/dashboard/seguimiento-cierre",
    icono: Flag,
    de: "#f59e0b",
    a: "#ec4899",
  },
  {
    nombre: "Consulta con IAbogados",
    desc: "651 servicios públicos",
    href: "/dashboard/croma",
    icono: Globe,
    de: "#22d3ee",
    a: "#0ea5e9",
  },
  {
    nombre: "Firma Jurídica",
    desc: "14 especialistas con IA",
    href: "/dashboard/firma-juridica",
    icono: Scale,
    de: "#a855f7",
    a: "#ec4899",
  },
  {
    nombre: "Calculadoras",
    desc: "Liquidaciones y plazos",
    href: "/dashboard/calculadoras",
    icono: Calculator,
    de: "#f59e0b",
    a: "#fb923c",
  },
  {
    nombre: "Plantillas",
    desc: "61 modelos listos",
    href: "/dashboard/plantillas",
    icono: FileText,
    de: "#3b82f6",
    a: "#8b5cf6",
  },
  {
    nombre: "Prompts",
    desc: "1.500+ prompts legales",
    href: "/dashboard/prompts",
    icono: Sparkles,
    de: "#8b5cf6",
    a: "#d946ef",
  },
  {
    nombre: "Marketing",
    desc: "100 posts con IA",
    href: "/dashboard/marketing",
    icono: Megaphone,
    de: "#ec4899",
    a: "#f97316",
  },
  {
    nombre: "Glosario",
    desc: "Términos jurídicos",
    href: "/dashboard/glosario",
    icono: BookOpen,
    de: "#10b981",
    a: "#14b8a6",
  },
];

const opcionesTooltip = {
  backgroundColor: "rgba(15, 15, 22, 0.96)",
  borderColor: "rgba(255, 255, 255, 0.1)",
  borderWidth: 1,
  titleColor: "#ffffff",
  bodyColor: "rgba(255, 255, 255, 0.82)",
  padding: 12,
  cornerRadius: 12,
  displayColors: true,
  boxPadding: 4,
};

const escalasComunes = {
  x: {
    grid: { color: "rgba(255, 255, 255, 0.04)" },
    border: { display: false },
    ticks: { color: "rgba(255, 255, 255, 0.42)", font: { size: 11 } },
  },
  y: {
    beginAtZero: true,
    grid: { color: "rgba(255, 255, 255, 0.06)" },
    border: { display: false },
    ticks: { color: "rgba(255, 255, 255, 0.42)", font: { size: 11 }, precision: 0 },
  },
};

const opcionesBarra: ChartOptions<"bar"> = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: opcionesTooltip,
  },
  scales: escalasComunes,
};

const opcionesLinea: ChartOptions<"line"> = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: opcionesTooltip,
  },
  scales: escalasComunes,
};

const opcionesDoughnut: ChartOptions<"doughnut"> = {
  responsive: true,
  maintainAspectRatio: false,
  cutout: "68%",
  plugins: {
    legend: {
      position: "bottom",
      labels: {
        color: "rgba(255, 255, 255, 0.72)",
        usePointStyle: true,
        pointStyle: "circle",
        boxWidth: 8,
        boxHeight: 8,
        padding: 16,
        font: { size: 11 },
      },
    },
    tooltip: opcionesTooltip,
  },
};

const RADIO_ANILLO = 42;
const CIRCUNFERENCIA_ANILLO = 2 * Math.PI * RADIO_ANILLO;

export default function DashboardEstadisticas() {
  const router = useRouter();
  const [estadisticas, setEstadisticas] = useState<Estadisticas | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const cargado = useRef(false);

  const cargarEstadisticas = useCallback(async () => {
    try {
      const token = localStorage.getItem("iabogar_token");
      const headers = { Authorization: `Bearer ${token}` };

      const res = await fetchWithRetry("/api/v1/estadisticas", { headers });
      const data = await res.json();

      if (res.ok) {
        setEstadisticas(data.estadisticas);
        setError("");
      } else {
        setError(data.message || "Error al cargar estadísticas");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error de conexión");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (cargado.current) return;
    cargado.current = true;

    const token = localStorage.getItem("iabogar_token");
    if (!token) {
      router.push("/login");
      return;
    }

    // Carga inicial al montar la página; el guardia `cargado` evita duplicados.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void cargarEstadisticas();
  }, [cargarEstadisticas, router]);

  const reintentar = () => {
    setError("");
    setLoading(true);
    void cargarEstadisticas();
  };

  const formatarMoneda = (valor: number) =>
    new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0,
    }).format(valor);

  const total = estadisticas?.totalExpedientes || 0;
  const activos = estadisticas?.activos || 0;
  const cerrados = estadisticas?.cerrados || 0;
  const fases = estadisticas?.fasesCompletadas || 0;
  const ingresos = estadisticas?.ingresosEstimados || 0;
  const tasaCierre = total > 0 ? Math.round((cerrados / total) * 100) : 0;
  const porcentajeActivos = total > 0 ? Math.round((activos / total) * 100) : 0;
  const avanceFases = total > 0 ? Math.min(100, Math.round((fases / (total * 5)) * 100)) : 0;
  const alturaLiquido = Math.max(26, Math.min(78, tasaCierre));
  const alturaRelleno = Math.max(8, Math.min(88, avanceFases));

  const mesesRecientes = (() => {
    const datos = new Map((estadisticas?.porMes || []).map((m) => [m.mes, Number(m.total) || 0]));
    const hoy = new Date();
    const salida: { mes: string; etiqueta: string; total: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const fecha = new Date(hoy.getFullYear(), hoy.getMonth() - i, 1);
      const clave = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}`;
      salida.push({
        mes: clave,
        etiqueta: fecha.toLocaleDateString("es-CO", { month: "short" }).replace(".", ""),
        total: datos.get(clave) || 0,
      });
    }
    return salida;
  })();
  const totalReciente = mesesRecientes.reduce((suma, m) => suma + m.total, 0);
  const maxReciente = Math.max(1, ...mesesRecientes.map((m) => m.total));

  const exportarCsv = () => {
    if (!estadisticas) return;
    const filas: (string | number)[][] = [
      ["Métrica", "Valor"],
      ["Total expedientes", total],
      ["Activos", activos],
      ["Cerrados", cerrados],
      ["Fases completadas", fases],
      ["Ingresos estimados (COP)", ingresos],
      ["Tasa de cierre (%)", tasaCierre],
      [],
      ["Estado", "Total"],
      ...(estadisticas.porEstado || []).map((e) => [String(e.estado ?? ""), Number(e.total) || 0]),
      [],
      ["Tipo de documento", "Total"],
      ...(estadisticas.porTipo || []).map((t) => [String(t.tipo ?? "Sin tipo"), Number(t.total) || 0]),
      [],
      ["Mes", "Expedientes"],
      ...(estadisticas.porMes || []).map((m) => [String(m.mes ?? ""), Number(m.total) || 0]),
      [],
      ["Fase", "Días promedio"],
      ...(estadisticas.tiempoFases || []).map((f) => [
        String(f.fase ?? ""),
        Math.round((Number(f.dias_promedio) || 0) * 10) / 10,
      ]),
    ];

    const csv =
      "\uFEFF" +
      filas
        .map((fila) => fila.map((celda) => `"${String(celda).replace(/"/g, '""')}"`).join(";"))
        .join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = `estadisticas-iabogados-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <main className={styles.pagina}>
        <div className={styles.centro} role="status" aria-live="polite">
          <div>
            <div className={styles.cargador} />
            <p className={styles.cargaTexto}>Cargando estadísticas…</p>
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className={styles.pagina}>
        <div className={styles.centro}>
          <div className={`${styles.tarjeta} ${styles.errorTarjeta}`} role="alert">
            <div className={styles.errorIcono}>
              <AlertTriangle size={24} />
            </div>
            <h1 className={styles.errorTitulo}>No se pudieron cargar las estadísticas</h1>
            <p className={styles.errorTexto}>{error}</p>
            <button type="button" onClick={reintentar} className={styles.botonReintentar}>
              Reintentar
            </button>
          </div>
        </div>
      </main>
    );
  }

  const datosPorEstado = {
    labels: (estadisticas?.porEstado || []).map((e) => e.estado || "Sin estado"),
    datasets: [
      {
        data: (estadisticas?.porEstado || []).map((e) => Number(e.total) || 0),
        backgroundColor: PALETA_NEON,
        borderColor: "#121218",
        borderWidth: 3,
        hoverOffset: 8,
      },
    ],
  };

  const datosPorTipo = {
    labels: (estadisticas?.porTipo || []).map((t) => t.tipo || "Sin tipo"),
    datasets: [
      {
        data: (estadisticas?.porTipo || []).map((t) => Number(t.total) || 0),
        backgroundColor: PALETA_NEON,
        borderColor: "#121218",
        borderWidth: 3,
        hoverOffset: 8,
      },
    ],
  };

  const tiempoFases = estadisticas?.tiempoFases || [];
  const datosTiempoFases = {
    labels: tiempoFases.map((f) => NOMBRES_FASE[f.fase] || f.fase),
    datasets: [
      {
        label: "Días promedio",
        data: tiempoFases.map((f) => Math.round((Number(f.dias_promedio) || 0) * 10) / 10),
        backgroundColor: tiempoFases.map((_, i) => PALETA_NEON[i % PALETA_NEON.length]),
        borderColor: "rgba(255, 255, 255, 0.12)",
        borderWidth: 1,
        borderRadius: 10,
        borderSkipped: false,
        maxBarThickness: 46,
      },
    ],
  };

  const datosPorMes = {
    labels: (estadisticas?.porMes || []).map((m) => m.mes),
    datasets: [
      {
        label: "Expedientes creados",
        data: (estadisticas?.porMes || []).map((m) => Number(m.total) || 0),
        fill: true,
        backgroundColor: "rgba(168, 85, 247, 0.16)",
        borderColor: "#c084fc",
        borderWidth: 3,
        pointBackgroundColor: "#ec4899",
        pointBorderColor: "#ffffff",
        pointBorderWidth: 1.5,
        pointRadius: 4,
        pointHoverRadius: 6,
        tension: 0.4,
      },
    ],
  };

  const desplazamientoAnillo = CIRCUNFERENCIA_ANILLO * (1 - tasaCierre / 100);

  return (
    <main className={styles.pagina}>
      <div className={styles.contenedor}>
        <header className={styles.encabezado}>
          <div>
            <p className={styles.saludo}>Tu actividad legal</p>
            <h1 className={styles.titulo}>Estadísticas</h1>
            <p className={styles.subtitulo}>
              Resumen de tus expedientes, fases e ingresos estimados
            </p>
          </div>
          <div className={styles.botones}>
            <Link
              href="/dashboard"
              className={styles.botonRedondo}
              aria-label="Volver al dashboard"
              title="Volver al dashboard"
            >
              <ArrowLeft size={17} />
            </Link>
            <button
              type="button"
              onClick={() => void cargarEstadisticas()}
              className={styles.botonRedondo}
              aria-label="Actualizar estadísticas"
              title="Actualizar estadísticas"
            >
              <RefreshCw size={16} />
            </button>
            <button
              type="button"
              onClick={exportarCsv}
              className={`${styles.botonRedondo} ${styles.botonAcento}`}
              aria-label="Exportar estadísticas en CSV"
              title="Exportar CSV"
            >
              <Download size={16} />
            </button>
          </div>
        </header>

        {/* Héroe: total de expedientes con líquido neón según tasa de cierre */}
        <section className={styles.heroe} aria-label="Resumen general">
          <div
            className={styles.heroeLiquido}
            style={{ height: `${alturaLiquido}%` }}
            aria-hidden="true"
          />
          <div className={styles.heroeContenido}>
            <div className={styles.heroeFila}>
              <span className={styles.heroeEtiqueta}>
                <FolderOpen size={15} />
                Expedientes totales
              </span>
              <span className={styles.heroeRayo} aria-hidden="true">
                <Zap size={15} />
              </span>
            </div>
            <div className={styles.heroeCentro}>
              <p className={styles.heroeNumero}>
                {total}
                <small>exp.</small>
              </p>
              <div className={styles.heroeLado}>
                <span>Tasa de cierre</span>
                <strong>{tasaCierre}%</strong>
              </div>
            </div>
            <div className={styles.heroePie}>
              <span>
                <strong>{activos}</strong> activos
              </span>
              <span>
                <strong>{cerrados}</strong> cerrados
              </span>
              <span>
                <strong>{fases}</strong> fases completadas
              </span>
            </div>
          </div>
        </section>

        <Link href="/dashboard#expedientes" className={styles.pildora}>
          <span className={styles.pildoraFlecha} aria-hidden="true">
            <ArrowRight size={16} />
          </span>
          <span className={styles.pildoraTexto}>Gestionar mis expedientes</span>
          <span className={styles.pildoraMeta}>Ir al dashboard</span>
        </Link>

        {/* Indicadores */}
        <section
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 mt-4"
          aria-label="Indicadores principales"
        >
          <article className={`${styles.tarjeta} sm:col-span-2 lg:col-span-5`}>
            <div className={styles.tarjetaTitulo}>
              <span>Actividad reciente</span>
              <ChartColumn size={15} />
            </div>
            <div className={styles.sparkCuerpo}>
              <div>
                <p className={styles.valorGrande}>
                  {totalReciente}
                  <small>exp.</small>
                </p>
                <p className={styles.subtexto}>creados en los últimos 6 meses</p>
              </div>
              <div className={styles.barras} aria-hidden="true">
                {mesesRecientes.map((m) => (
                  <span
                    key={m.mes}
                    title={`${m.etiqueta}: ${m.total}`}
                    className={`${styles.barra} ${m.total === 0 ? styles.barraApagada : ""}`}
                    style={{
                      height:
                        m.total > 0
                          ? `${Math.max(18, Math.round((m.total / maxReciente) * 100))}%`
                          : "10%",
                    }}
                  />
                ))}
              </div>
            </div>
          </article>

          <article className={`${styles.tarjeta} sm:col-span-2 lg:col-span-3`}>
            <div className={styles.tarjetaTitulo}>
              <span>Tasa de cierre</span>
              <CheckCircle2 size={15} />
            </div>
            <div className={styles.anilloCaja}>
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <defs>
                  <linearGradient id="anilloEstadisticas" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#a855f7" />
                    <stop offset="55%" stopColor="#ec4899" />
                    <stop offset="100%" stopColor="#fb923c" />
                  </linearGradient>
                </defs>
                <circle cx="50" cy="50" r={RADIO_ANILLO} className={styles.anilloFondo} />
                <circle
                  cx="50"
                  cy="50"
                  r={RADIO_ANILLO}
                  className={styles.anilloValor}
                  strokeDasharray={CIRCUNFERENCIA_ANILLO}
                  strokeDashoffset={desplazamientoAnillo}
                />
              </svg>
              <span className={styles.anilloCentro}>{tasaCierre}%</span>
            </div>
            <p className={styles.centroEtiqueta}>
              <strong>{cerrados}</strong> cerrados de {total}
            </p>
          </article>

          <article
            className={`${styles.tarjeta} ${styles.tarjetaGauge} sm:col-span-2 lg:col-span-4 lg:row-span-2`}
          >
            <div className={styles.tarjetaTitulo}>
              <span>Avance de fases</span>
              <Layers size={15} />
            </div>
            <p className={styles.gaugePct}>{avanceFases}%</p>
            <div className={styles.gaugeCuerpo}>
              <div className={styles.gaugePista}>
                <div
                  className={styles.gaugeRelleno}
                  style={{ height: `${alturaRelleno}%` }}
                  aria-hidden="true"
                />
              </div>
              <div className={styles.gaugePie}>
                <strong>{fases}</strong>
                <span>fases completadas</span>
              </div>
            </div>
          </article>

          <article className={`${styles.tarjeta} sm:col-span-1 lg:col-span-4`}>
            <div className={styles.tarjetaTitulo}>
              <span>Ingresos estimados</span>
              <Wallet size={15} />
            </div>
            <p className={styles.valorIngresos}>{formatarMoneda(ingresos)}</p>
            <p className={styles.subtexto}>Valor estimado por expedientes cerrados</p>
            <div className={styles.ingresosPie}>
              <span>
                <strong>{cerrados}</strong> cierres
              </span>
              <span>{formatarMoneda(500000)} / cierre</span>
            </div>
          </article>

          <article className={`${styles.tarjeta} sm:col-span-1 lg:col-span-4`}>
            <div className={styles.tarjetaTitulo}>
              <span>Cartera activa</span>
              <Briefcase size={15} />
            </div>
            <div className={styles.activosFila}>
              <p className={styles.valorGrande}>
                {activos}
                <small>activos</small>
              </p>
              <span className={styles.insignia}>{porcentajeActivos}%</span>
            </div>
            <div className={styles.medidor} aria-hidden="true">
              <div
                className={styles.medidorRelleno}
                style={{ width: `${porcentajeActivos}%` }}
              />
            </div>
            <p className={styles.subtexto}>
              {porcentajeActivos}% de tus expedientes siguen en curso
            </p>
          </article>
        </section>

        {/* Gráficas */}
        <div className={styles.seccionTitulo}>
          <h2>Análisis detallado</h2>
          <span>Distribución y evolución de tu actividad</span>
        </div>
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <article className={`${styles.tarjeta} ${styles.grafica}`}>
            <div className={styles.graficaCabecera}>
              <span className={styles.graficaIcono}>
                <ChartPie size={15} />
              </span>
              <div>
                <h3>Expedientes por estado</h3>
                <p>Distribución de tus casos</p>
              </div>
            </div>
            <div className="h-64">
              {estadisticas?.porEstado && estadisticas.porEstado.length > 0 ? (
                <Doughnut data={datosPorEstado} options={opcionesDoughnut} />
              ) : (
                <div className={styles.vacio}>Sin datos</div>
              )}
            </div>
          </article>

          <article className={`${styles.tarjeta} ${styles.grafica}`}>
            <div className={styles.graficaCabecera}>
              <span className={styles.graficaIcono}>
                <FileText size={15} />
              </span>
              <div>
                <h3>Documentos por tipo</h3>
                <p>Escritos generados en redacción</p>
              </div>
            </div>
            <div className="h-64">
              {estadisticas?.porTipo && estadisticas.porTipo.length > 0 ? (
                <Doughnut data={datosPorTipo} options={opcionesDoughnut} />
              ) : (
                <div className={styles.vacio}>Sin datos de documentos</div>
              )}
            </div>
          </article>

          <article className={`${styles.tarjeta} ${styles.grafica}`}>
            <div className={styles.graficaCabecera}>
              <span className={styles.graficaIcono}>
                <ChartColumn size={15} />
              </span>
              <div>
                <h3>Tiempo promedio por fase</h3>
                <p>Días transcurridos en cada etapa</p>
              </div>
            </div>
            <div className="h-64">
              {tiempoFases.length > 0 ? (
                <Bar data={datosTiempoFases} options={opcionesBarra} />
              ) : (
                <div className={styles.vacio}>Sin datos de tiempo</div>
              )}
            </div>
          </article>

          <article className={`${styles.tarjeta} ${styles.grafica}`}>
            <div className={styles.graficaCabecera}>
              <span className={styles.graficaIcono}>
                <TrendingUp size={15} />
              </span>
              <div>
                <h3>Expedientes por mes</h3>
                <p>Últimos 6 meses</p>
              </div>
            </div>
            <div className="h-64">
              {estadisticas?.porMes && estadisticas.porMes.length > 0 ? (
                <Line data={datosPorMes} options={opcionesLinea} />
              ) : (
                <div className={styles.vacio}>Sin datos históricos</div>
              )}
            </div>
          </article>
        </section>

        {/* Tarjetas de acciones */}
        <div className={styles.seccionTitulo}>
          <h2>Acciones rápidas</h2>
          <span>Herramientas de tu flujo jurídico</span>
        </div>
        <section
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3"
          aria-label="Acciones rápidas"
        >
          {ACCIONES_NAV.map((accion) => {
            const Icono = accion.icono;
            return (
              <Link key={accion.href} href={accion.href} className={styles.accion}>
                <span
                  className={styles.accionIcono}
                  style={{
                    background: `linear-gradient(135deg, ${accion.de}, ${accion.a})`,
                    boxShadow: `inset 0 1px 0 rgba(255,255,255,0.38), 0 8px 18px ${accion.de}55`,
                  }}
                >
                  <Icono size={19} />
                </span>
                <span>
                  <span className={styles.accionNombre}>{accion.nombre}</span>
                  <span className={styles.accionDesc}>{accion.desc}</span>
                </span>
                <ChevronRight size={15} className={styles.accionFlecha} aria-hidden="true" />
              </Link>
            );
          })}

          <button type="button" onClick={exportarCsv} className={styles.accion}>
            <span
              className={styles.accionIcono}
              style={{
                background: "linear-gradient(135deg, #10b981, #14b8a6)",
                boxShadow: "inset 0 1px 0 rgba(255,255,255,0.38), 0 8px 18px #10b98155",
              }}
            >
              <Download size={19} />
            </span>
            <span>
              <span className={styles.accionNombre}>Exportar CSV</span>
              <span className={styles.accionDesc}>Descarga tus métricas</span>
            </span>
            <ChevronRight size={15} className={styles.accionFlecha} aria-hidden="true" />
          </button>

          <button type="button" onClick={() => window.print()} className={styles.accion}>
            <span
              className={styles.accionIcono}
              style={{
                background: "linear-gradient(135deg, #64748b, #8b5cf6)",
                boxShadow: "inset 0 1px 0 rgba(255,255,255,0.38), 0 8px 18px #64748b55",
              }}
            >
              <Printer size={19} />
            </span>
            <span>
              <span className={styles.accionNombre}>Imprimir reporte</span>
              <span className={styles.accionDesc}>Guarda o envía en PDF</span>
            </span>
            <ChevronRight size={15} className={styles.accionFlecha} aria-hidden="true" />
          </button>
        </section>

        {/* Resumen textual */}
        <section className={`${styles.tarjeta} ${styles.resumen}`} aria-label="Resumen ejecutivo">
          <div className={styles.tarjetaTitulo}>
            <span>Resumen ejecutivo</span>
            <ChartColumn size={15} />
          </div>
          <ul className={styles.resumenLista}>
            <li className={styles.resumenItem}>
              <span className={styles.punto} aria-hidden="true" />
              <span>
                Tienes <strong>{total}</strong> expedientes en total.
              </span>
            </li>
            <li className={styles.resumenItem}>
              <span className={styles.punto} aria-hidden="true" />
              <span>
                <strong>{activos}</strong> activos y <strong>{cerrados}</strong> cerrados
                ({tasaCierre}% de cierre).
              </span>
            </li>
            <li className={styles.resumenItem}>
              <span className={styles.punto} aria-hidden="true" />
              <span>
                <strong>{fases}</strong> fases completadas en total.
              </span>
            </li>
            <li className={styles.resumenItem}>
              <span className={styles.punto} aria-hidden="true" />
              <span>
                Ingresos estimados: <strong>{formatarMoneda(ingresos)}</strong>.
              </span>
            </li>
            <li className={styles.resumenItem}>
              <span className={styles.punto} aria-hidden="true" />
              <span>
                Promedio de <strong>{estadisticas?.tiempoFases?.length || 0}</strong> fases con
                tiempo registrado.
              </span>
            </li>
            <li className={styles.resumenItem}>
              <span className={styles.punto} aria-hidden="true" />
              <span>
                Actividad en <strong>{estadisticas?.porMes?.length || 0}</strong> meses recientes.
              </span>
            </li>
          </ul>
        </section>
      </div>
    </main>
  );
}
