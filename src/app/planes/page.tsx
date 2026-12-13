"use client";

import Link from "next/link";
import { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";

interface Plan {
  id: string;
  nombre: string;
  descripcion: string;
  precio_mensual: number;
  max_expedientes: number;
  max_llamadas_ia: number;
  max_fases_ia: number;
  features: string;
}

// 🆕 Componente interno que usa useSearchParams (evita error de prerendering)
function PlanesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [planes, setPlanes] = useState<Plan[]>([]);
  const [planActual, setPlanActual] = useState<string>("free");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cargandoPlan, setCargandoPlan] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState("");
  const cargado = useRef(false);

  useEffect(() => {
    if (cargado.current) return;
    cargado.current = true;

    const token = localStorage.getItem("iabogar_token");
    if (!token) {
      router.push("/login");
      return;
    }

    // 🆕 Verificar si viene de Wompi con pago exitoso
    const exito = searchParams.get("exito");
    if (exito === "1") {
      setMensaje("✅ ¡Pago recibido! Tu plan se activará en unos minutos.");
      setTimeout(() => {
        router.replace("/planes");
      }, 5000);
    }

    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const token = localStorage.getItem("iabogar_token");
      const headers = { Authorization: `Bearer ${token}` };

      const resPlanes = await fetch("/api/v1/planes", { headers });
      const textoPlanes = await resPlanes.text();
      try {
        const dataPlanes = JSON.parse(textoPlanes);
        if (resPlanes.ok && dataPlanes.planes) {
          setPlanes(dataPlanes.planes);
        }
      } catch {
        console.error("Error parseando planes:", textoPlanes.substring(0, 100));
      }

      const resMe = await fetch("/api/v1/auth/me", { headers });
      const textoMe = await resMe.text();
      try {
        const dataMe = JSON.parse(textoMe);
        if (resMe.ok && dataMe.abogado) {
          setPlanActual(dataMe.abogado.plan_id || "free");
        }
      } catch {
        console.error("Error parseando /me:", textoMe.substring(0, 100));
      }
    } catch (err: any) {
      setError(err.message || "Error al cargar datos");
    } finally {
      setLoading(false);
    }
  };

  const handleSuscribirse = async (planId: string) => {
    if (planId === planActual) {
      setMensaje("ℹ️ Ya tienes este plan activo");
      setTimeout(() => setMensaje(""), 3000);
      return;
    }

    setCargandoPlan(planId);
    setError("");
    setMensaje("");

    try {
      const token = localStorage.getItem("iabogar_token");

      const res = await fetch("/api/v1/suscripcion/crear", {
        method: "POST",
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ plan: planId }),
      });

      const texto = await res.text();
      let data;
      try {
        data = JSON.parse(texto);
      } catch {
        throw new Error("El servidor no respondió correctamente");
      }

      if (res.ok && data.checkout_url) {
        setMensaje("🔄 Redirigiendo a Wompi para completar el pago...");
        setTimeout(() => {
          window.location.href = data.checkout_url;
        }, 1500);
      } else {
        setError(data.message || "Error al crear la suscripción");
      }
    } catch (err: any) {
      setError(err.message || "Error de conexión");
    } finally {
      setCargandoPlan(null);
    }
  };

  const formatarMoneda = (valor: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0,
    }).format(valor);
  };

  const getIconoPlan = (planId: string) => {
    switch (planId) {
      case "free": return "🆓";
      case "pro": return "⚡";
      case "premium": return "👑";
      default: return "📦";
    }
  };

  const getColorPlan = (planId: string) => {
    switch (planId) {
      case "free": return "#6B7280";
      case "pro": return "#DAA520";
      case "premium": return "#8B5CF6";
      default: return "#6B7280";
    }
  };

  if (loading) {
    return (
      <main className="relative min-h-screen flex items-center justify-center">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('/Abogado.jpg')" }} />
        <div className="absolute inset-0 bg-gradient-to-br from-[#07182B]/80 via-[#102B4E]/70 to-[#07182B]/90" />
        <div className="relative z-10 text-white text-xl">⏳ Cargando planes...</div>
      </main>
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
                className="px-4 py-2 rounded-xl font-semibold text-[#07182B] flex items-center gap-2 transition-all hover:scale-105 active:scale-95"
                style={{
                  background: "linear-gradient(180deg, #E4D2A4 0%, #DAA520 40%, #B8860B 100%)",
                  boxShadow: "0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.4)",
                }}
              >
                ← Dashboard
              </Link>
              <div>
                <h1 className="text-xl font-serif font-bold text-white">💳 Planes y Suscripción</h1>
                <p className="text-sm text-[#E4D2A4]">Elige el plan que mejor se adapte a tu práctica</p>
              </div>
            </div>
            <button
              onClick={() => router.push("/dashboard")}
              className="px-4 py-2 rounded-xl font-semibold text-white bg-white/10 border border-white/30 hover:bg-white/20 transition-all"
            >
              ← Volver al Dashboard
            </button>
          </div>
        </header>

        <div className="flex-1 max-w-7xl mx-auto px-6 py-8 w-full">
          {mensaje && (
            <div
              className="mb-6 px-4 py-3 rounded-xl text-center text-sm font-medium"
              style={{
                background: mensaje.includes("✅") ? "rgba(16,185,129,0.15)" : "rgba(59,130,246,0.15)",
                border: `1px solid ${mensaje.includes("✅") ? "rgba(16,185,129,0.4)" : "rgba(59,130,246,0.4)"}`,
              }}
            >
              {mensaje}
            </div>
          )}

          {error && (
            <div
              className="mb-6 px-4 py-3 rounded-xl text-center text-sm font-medium text-red-200"
              style={{
                background: "rgba(239,68,68,0.15)",
                border: "1px solid rgba(239,68,68,0.4)",
              }}
            >
              ⚠️ {error}
            </div>
          )}

          <div
            className="mb-8 rounded-2xl p-5 text-center"
            style={{
              background: "rgba(218,165,32,0.05)",
              backdropFilter: "blur(20px)",
              border: "1px solid rgba(218,165,32,0.25)",
              boxShadow: "inset 0 2px 8px rgba(0,0,0,0.3)",
            }}
          >
            <p className="text-sm text-white/60 uppercase tracking-wider mb-1">Tu plan actual</p>
            <p className="text-2xl font-bold text-[#FFE066]">
              {getIconoPlan(planActual)} {planActual.charAt(0).toUpperCase() + planActual.slice(1)}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {planes.map((plan) => {
              const esActual = plan.id === planActual;
              const color = getColorPlan(plan.id);

              return (
                <div
                  key={plan.id}
                  className={`rounded-2xl p-6 transition-all hover:scale-[1.02] ${esActual ? "ring-2" : ""}`}
                  style={{
                    background: "rgba(255,255,255,0.02)",
                    backdropFilter: "blur(20px)",
                    WebkitBackdropFilter: "blur(20px)",
                    border: `1px solid ${color}40`,
                    boxShadow: `
                      inset 0 2px 8px rgba(0,0,0,0.4),
                      inset 0 -1px 3px rgba(255,255,255,0.05),
                      inset 2px 0 6px rgba(0,0,0,0.2),
                      inset -2px 0 6px rgba(0,0,0,0.2),
                      ${esActual ? `0 0 30px ${color}30` : "none"}
                    `,
                  }}
                >
                  <div className="text-center mb-4">
                    <div className="text-5xl mb-2">{getIconoPlan(plan.id)}</div>
                    <h3 className="text-2xl font-bold text-white mb-1">{plan.nombre}</h3>
                    <p className="text-sm text-white/60">{plan.descripcion}</p>
                  </div>

                  <div className="text-center mb-6 py-4 rounded-xl" style={{ background: "rgba(0,0,0,0.2)" }}>
                    <p className="text-3xl font-bold" style={{ color }}>
                      {plan.precio_mensual === 0 ? "Gratis" : formatarMoneda(plan.precio_mensual)}
                    </p>
                    <p className="text-xs text-white/50 mt-1">
                      {plan.precio_mensual === 0 ? "Para siempre" : "por mes"}
                    </p>
                  </div>

                  <div className="space-y-3 mb-6">
                    <div className="flex items-center gap-2 text-sm text-white/80">
                      <span className="text-green-400">✓</span>
                      <span>{plan.max_expedientes} expedientes</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-white/80">
                      <span className="text-green-400">✓</span>
                      <span>{plan.max_llamadas_ia} llamadas IA</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-white/80">
                      <span className="text-green-400">✓</span>
                      <span>{plan.max_fases_ia} fases IA</span>
                    </div>
                    {plan.features && (
                      <div className="flex items-start gap-2 text-sm text-white/80">
                        <span className="text-green-400">✓</span>
                        <span>{plan.features}</span>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => handleSuscribirse(plan.id)}
                    disabled={cargandoPlan !== null}
                    className={`w-full py-3 rounded-xl font-bold text-sm uppercase tracking-wider transition-all ${
                      esActual
                        ? "opacity-50 cursor-not-allowed"
                        : "hover:scale-[1.03] active:translate-y-0.5"
                    }`}
                    style={{
                      background: esActual
                        ? "rgba(255,255,255,0.1)"
                        : `linear-gradient(180deg, ${color} 0%, ${color}CC 100%)`,
                      color: plan.id === "pro" ? "#07182B" : "white",
                      boxShadow: esActual
                        ? "none"
                        : `0 4px 0 ${color}80, 0 8px 16px ${color}40`,
                      border: `1px solid ${color}60`,
                    }}
                  >
                    {cargandoPlan === plan.id
                      ? "⏳ Procesando..."
                      : esActual
                      ? "✓ Plan Actual"
                      : "Suscribirme con Wompi"}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="mt-8 text-center">
            <p className="text-xs text-white/50 mb-3">Métodos de pago aceptados:</p>
            <div className="flex items-center justify-center gap-4 flex-wrap">
              <span className="px-3 py-1 rounded-lg bg-white/10 text-xs text-white/70">💳 Tarjeta</span>
              <span className="px-3 py-1 rounded-lg bg-white/10 text-xs text-white/70">📱 Nequi</span>
              <span className="px-3 py-1 rounded-lg bg-white/10 text-xs text-white/70">📱 Daviplata</span>
              <span className="px-3 py-1 rounded-lg bg-white/10 text-xs text-white/70">🏦 PSE</span>
            </div>
          </div>

          <div className="mt-8 text-center text-xs text-white/40">
            <p>Al suscribirte aceptas los términos y condiciones de IAbogados.</p>
            <p className="mt-1">Los pagos se procesan de forma segura por Wompi (Bancolombia).</p>
            <p className="mt-1">Puedes cancelar en cualquier momento.</p>
          </div>
        </div>
      </div>
    </main>
  );
}

// 🆕 Wrapper con Suspense para evitar error de prerendering con useSearchParams
export default function PlanesPage() {
  return (
    <Suspense fallback={
      <main className="relative min-h-screen flex items-center justify-center">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('/Abogado.jpg')" }} />
        <div className="absolute inset-0 bg-gradient-to-br from-[#07182B]/80 via-[#102B4E]/70 to-[#07182B]/90" />
        <div className="relative z-10 text-white text-xl">⏳ Cargando planes...</div>
      </main>
    }>
      <PlanesContent />
    </Suspense>
  );
}