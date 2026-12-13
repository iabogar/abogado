"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Gift, Crown, AlertCircle } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // 🆕 Estados para el modal de trial vencido
  const [mostrarModal, setMostrarModal] = useState(false);
  const [datosAbogado, setDatosAbogado] = useState<any>(null);
  const [tokenGuardado, setTokenGuardado] = useState("");

  // 🆕 Estado para canjear código desde el modal
  const [codigoBeta, setCodigoBeta] = useState("");
  const [canjeando, setCanjeando] = useState(false);
  const [mensajeCanje, setMensajeCanje] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem("iabogar_token", data.token);
        localStorage.setItem("iabogar_abogado", JSON.stringify(data.abogado));

        // 🆕 Si el trial venció, mostrar modal en lugar de entrar directo
        if (data.requiere_upgrade) {
          setDatosAbogado(data.abogado);
          setTokenGuardado(data.token);
          setMostrarModal(true);
        } else {
          router.push("/dashboard");
        }
      } else {
        setError(data.message || "Error al iniciar sesión");
      }
    } catch (err) {
      setError("Error de conexión");
    } finally {
      setLoading(false);
    }
  };

  // 🆕 Canjear código beta desde el modal
  const handleCanjearCodigo = async (e: React.FormEvent) => {
    e.preventDefault();
    setCanjeando(true);
    setMensajeCanje(null);

    try {
      const res = await fetch("/api/v1/beta/canjear", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tokenGuardado}`,
        },
        body: JSON.stringify({ codigo: codigoBeta.trim() }),
      });

      const data = await res.json();

      if (res.ok) {
        setMensajeCanje({ tipo: "ok", texto: data.message || "¡Código canjeado!" });
        // Actualizar datos en localStorage
        if (data.abogado) localStorage.setItem("iabogar_abogado", JSON.stringify(data.abogado));
        // Redirigir después de 2 segundos
        setTimeout(() => router.push("/dashboard"), 2000);
      } else {
        setMensajeCanje({ tipo: "error", texto: data.message || "Código no válido" });
      }
    } catch (err) {
      setMensajeCanje({ tipo: "error", texto: "Error de conexión" });
    } finally {
      setCanjeando(false);
    }
  };

  // 🆕 Entrar en modo FREE (sin código, sin compra)
  const handleEntrarFree = () => {
    router.push("/dashboard");
  };

  return (
    <main className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: "url('/Abogado.jpg')" }} />
      <div className="absolute inset-0 bg-[#07182B]/20" />

      <div className="relative z-10 w-full max-w-md px-6">
        <div className="rounded-3xl p-10" style={{ background: "rgba(255, 255, 255, 0.02)", backdropFilter: "blur(30px)", WebkitBackdropFilter: "blur(30px)", border: "1px solid rgba(255, 255, 255, 0.12)", boxShadow: "inset 0 2px 8px rgba(0, 0, 0, 0.4), inset 0 -1px 3px rgba(255, 255, 255, 0.08), inset 2px 0 6px rgba(0, 0, 0, 0.2), inset -2px 0 6px rgba(0, 0, 0, 0.2), 0 0 0 1px rgba(255, 255, 255, 0.05)" }}>
          <div className="text-center mb-6">
            <Image src="/logo-iabogados.png" alt="IAbogados" width={140} height={140} className="mx-auto drop-shadow-2xl mb-3" style={{ objectFit: "contain" }} priority />
            <p className="text-white/60 text-sm">Experiencia Inteligente en el Derecho</p>
          </div>

          <h2 className="text-2xl font-bold text-white mb-6 text-center">Iniciar Sesión</h2>

          {error && (
            <div className="px-4 py-3 rounded-xl mb-4 text-red-200 text-sm text-center" style={{ background: "rgba(239, 68, 68, 0.1)", border: "1px solid rgba(239, 68, 68, 0.25)" }}>⚠️ {error}</div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs font-medium text-white/60 mb-2 uppercase tracking-wider">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="abogado@ejemplo.com" required className="w-full px-4 py-3 rounded-xl text-white placeholder-white/30 outline-none transition-all" style={{ background: "rgba(0, 0, 0, 0.15)", border: "1px solid rgba(255, 255, 255, 0.08)", boxShadow: "inset 0 2px 6px rgba(0, 0, 0, 0.5), inset 0 -1px 2px rgba(255, 255, 255, 0.05)" }} onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(218, 165, 32, 0.5)"; e.currentTarget.style.background = "rgba(0, 0, 0, 0.25)"; }} onBlur={(e) => { e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)"; e.currentTarget.style.background = "rgba(0, 0, 0, 0.15)"; }} />
            </div>
            <div>
              <label className="block text-xs font-medium text-white/60 mb-2 uppercase tracking-wider">Contraseña</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required className="w-full px-4 py-3 rounded-xl text-white placeholder-white/30 outline-none transition-all" style={{ background: "rgba(0, 0, 0, 0.15)", border: "1px solid rgba(255, 255, 255, 0.08)", boxShadow: "inset 0 2px 6px rgba(0, 0, 0, 0.5), inset 0 -1px 2px rgba(255, 255, 255, 0.05)" }} onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(218, 165, 32, 0.5)"; e.currentTarget.style.background = "rgba(0, 0, 0, 0.25)"; }} onBlur={(e) => { e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)"; e.currentTarget.style.background = "rgba(0, 0, 0, 0.15)"; }} />
            </div>
            <button type="submit" disabled={loading} className="w-full py-4 rounded-xl font-bold text-[#07182B] text-sm uppercase tracking-wider transition-all hover:scale-[1.03] active:translate-y-1 disabled:opacity-50 disabled:hover:scale-100" style={{ background: "linear-gradient(180deg, #FFE066 0%, #DAA520 40%, #B8860B 100%)", boxShadow: "0 1px 0 rgba(255, 255, 255, 0.7) inset, 0 -2px 4px rgba(0, 0, 0, 0.3) inset, 0 6px 0 #8B6914, 0 10px 20px rgba(218, 165, 32, 0.5), 0 0 30px rgba(218, 165, 32, 0.4)", border: "1px solid rgba(255, 255, 255, 0.5)", textShadow: "0 1px 0 rgba(255, 255, 255, 0.4)" }}>
              {loading ? "Iniciando..." : "Iniciar Sesión"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-white/50 text-sm">¿No tienes cuenta? <a href="/register" className="text-[#DAA520] hover:text-[#FFE066] font-semibold transition-colors">Regístrate aquí</a></p>
          </div>
        </div>
      </div>

      {/* 🆕 MODAL: Trial vencido - Opciones de upgrade */}
      {mostrarModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.8)", backdropFilter: "blur(8px)" }}
        >
          <div
            className="rounded-2xl border border-white/20 p-8 max-w-md w-full"
            style={{
              background: "linear-gradient(135deg, rgba(7, 24, 43, 0.98) 0%, rgba(16, 43, 78, 0.98) 100%)",
              boxShadow: "0 25px 50px rgba(0,0,0,0.6)",
            }}
          >
            {/* Header del modal */}
            <div className="text-center mb-6">
              <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center" style={{ background: "rgba(239, 68, 68, 0.15)", border: "2px solid rgba(239, 68, 68, 0.4)" }}>
                <AlertCircle className="w-8 h-8 text-red-400" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Tu trial ha expirado</h2>
              <p className="text-white/60 text-sm">
                Hola {datosAbogado?.nombre?.split(" ")[0]}, tu periodo de prueba terminó. Elige una opción para continuar:
              </p>
            </div>

            {/* Mensaje de canje */}
            {mensajeCanje && (
              <div
                className={`rounded-xl p-3 mb-4 text-sm ${
                  mensajeCanje.tipo === "ok"
                    ? "bg-emerald-500/20 border border-emerald-500/40 text-emerald-300"
                    : "bg-red-500/20 border border-red-500/40 text-red-300"
                }`}
              >
                {mensajeCanje.texto}
              </div>
            )}

            {/* Opción 1: Canjear código beta */}
            <div className="mb-4">
              <label className="block text-xs font-semibold text-[#E4D2A4] mb-2 uppercase tracking-wider">
                🎟️ Opción 1: Canjear código beta
              </label>
              <form onSubmit={handleCanjearCodigo} className="flex gap-2">
                <input
                  type="text"
                  value={codigoBeta}
                  onChange={(e) => setCodigoBeta(e.target.value.toUpperCase())}
                  placeholder="IAB-XXXXX-XXXXX"
                  className="flex-1 px-3 py-2.5 rounded-xl text-white placeholder-white/30 outline-none text-sm font-mono tracking-wider"
                  style={{
                    background: "rgba(255,255,255,0.08)",
                    border: "1px solid rgba(255,255,255,0.2)",
                  }}
                />
                <button
                  type="submit"
                  disabled={canjeando || !codigoBeta.trim()}
                  className="px-4 py-2.5 rounded-xl font-bold text-xs text-[#07182B] transition-all hover:scale-[1.02] disabled:opacity-50"
                  style={{
                    background: "linear-gradient(180deg, #E4D2A4 0%, #DAA520 100%)",
                    boxShadow: "0 3px 0 #8B6914",
                  }}
                >
                  {canjeando ? "⏳" : "Canjear"}
                </button>
              </form>
              <p className="text-[10px] text-white/40 mt-1">
                ¿No tienes código? Escríbenos por WhatsApp
              </p>
            </div>

            {/* Separador */}
            <div className="flex items-center gap-3 my-4">
              <div className="flex-1 h-px bg-white/10" />
              <span className="text-xs text-white/40">o</span>
              <div className="flex-1 h-px bg-white/10" />
            </div>

            {/* Opción 2: Comprar plan */}
            <button
              onClick={() => router.push("/planes")}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold text-sm transition-all hover:scale-[1.02] mb-3"
              style={{
                background: "linear-gradient(180deg, #10B981 0%, #059669 100%)",
                boxShadow: "0 3px 0 #047857",
                color: "white",
              }}
            >
              <Crown className="w-4 h-4" />
              Opción 2: Comprar plan PRO
            </button>

            {/* Opción 3: Entrar en modo FREE */}
            <button
              onClick={handleEntrarFree}
              className="w-full px-4 py-2.5 rounded-xl text-sm text-white/70 hover:text-white border border-white/20 hover:border-white/40 transition-all"
            >
              Opción 3: Entrar en modo FREE (5 consultas/mes)
            </button>
          </div>
        </div>
      )}
    </main>
  );
}