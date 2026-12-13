"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Gift } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    nombre: "",
    email: "",
    password: "",
    especialidad: "",
    tarjeta_profesional: "",
    codigo_beta: "",
  });
  const [aceptaTerminos, setAceptaTerminos] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [mostrarCodigo, setMostrarCodigo] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const body = {
        nombre: form.nombre,
        email: form.email,
        password: form.password,
        especialidad: form.especialidad,
        tarjeta_profesional: form.tarjeta_profesional,
        codigo_beta: form.codigo_beta.trim() || undefined,
        acepta_terminos: aceptaTerminos,
      };

      const res = await fetch("/api/v1/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem("iabogar_token", data.token);
        localStorage.setItem("iabogar_abogado", JSON.stringify(data.abogado));
        
        // Mostrar mensaje de éxito si hay (trial o código canjeado)
        if (data.mensaje) {
          setSuccess(data.mensaje);
          setTimeout(() => router.push("/dashboard"), 2500);
        } else {
          router.push("/dashboard");
        }
      } else {
        setError(data.message || "Error al registrarse");
      }
    } catch (err) {
      setError("Error de conexión");
    } finally {
      setLoading(false);
    }
  };

  const updateField = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <main className="relative min-h-screen flex items-center justify-center overflow-hidden py-8">
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: "url('/Abogado.jpg')" }} />
      <div className="absolute inset-0 bg-[#07182B]/20" />

      <div className="relative z-10 w-full max-w-md px-6">
        <div className="rounded-3xl p-10" style={{ background: "rgba(255, 255, 255, 0.02)", backdropFilter: "blur(30px)", WebkitBackdropFilter: "blur(30px)", border: "1px solid rgba(255, 255, 255, 0.12)", boxShadow: "inset 0 2px 8px rgba(0, 0, 0, 0.4), inset 0 -1px 3px rgba(255, 255, 255, 0.08), inset 2px 0 6px rgba(0, 0, 0, 0.2), inset -2px 0 6px rgba(0, 0, 0, 0.2), 0 0 0 1px rgba(255, 255, 255, 0.05)" }}>
          <div className="text-center mb-6">
            <Image src="/logo-iabogados.png" alt="IAbogados" width={140} height={140} className="mx-auto drop-shadow-2xl mb-3" style={{ objectFit: "contain" }} priority />
            <p className="text-white/60 text-sm">Experiencia Inteligente en el Derecho</p>
          </div>

          <h2 className="text-2xl font-bold text-white mb-2 text-center">Crear Cuenta</h2>
          <p className="text-white/50 text-xs text-center mb-6">
 	   💡 5 consultas IA/mes gratis · Código beta para más beneficios
	  </p>

          {error && (
            <div className="px-4 py-3 rounded-xl mb-4 text-red-200 text-sm text-center" style={{ background: "rgba(239, 68, 68, 0.1)", border: "1px solid rgba(239, 68, 68, 0.25)" }}>⚠️ {error}</div>
          )}

          {success && (
            <div className="px-4 py-3 rounded-xl mb-4 text-emerald-200 text-sm text-center" style={{ background: "rgba(16, 185, 129, 0.15)", border: "1px solid rgba(16, 185, 129, 0.35)" }}>
              ✅ {success}
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-white/60 mb-2 uppercase tracking-wider">Nombre completo *</label>
              <input type="text" value={form.nombre} onChange={(e) => updateField("nombre", e.target.value)} placeholder="Dr. Juan Pérez" required className="w-full px-4 py-3 rounded-xl text-white placeholder-white/30 outline-none transition-all" style={{ background: "rgba(0, 0, 0, 0.15)", border: "1px solid rgba(255, 255, 255, 0.08)", boxShadow: "inset 0 2px 6px rgba(0, 0, 0, 0.5), inset 0 -1px 2px rgba(255, 255, 255, 0.05)" }} />
            </div>
            <div>
              <label className="block text-xs font-medium text-white/60 mb-2 uppercase tracking-wider">Email *</label>
              <input type="email" value={form.email} onChange={(e) => updateField("email", e.target.value)} placeholder="abogado@ejemplo.com" required className="w-full px-4 py-3 rounded-xl text-white placeholder-white/30 outline-none transition-all" style={{ background: "rgba(0, 0, 0, 0.15)", border: "1px solid rgba(255, 255, 255, 0.08)", boxShadow: "inset 0 2px 6px rgba(0, 0, 0, 0.5), inset 0 -1px 2px rgba(255, 255, 255, 0.05)" }} />
            </div>
            <div>
              <label className="block text-xs font-medium text-white/60 mb-2 uppercase tracking-wider">Contraseña *</label>
              <input type="password" value={form.password} onChange={(e) => updateField("password", e.target.value)} placeholder="Mínimo 8 caracteres, con letras y números" required minLength={8} className="w-full px-4 py-3 rounded-xl text-white placeholder-white/30 outline-none transition-all" style={{ background: "rgba(0, 0, 0, 0.15)", border: "1px solid rgba(255, 255, 255, 0.08)", boxShadow: "inset 0 2px 6px rgba(0, 0, 0, 0.5), inset 0 -1px 2px rgba(255, 255, 255, 0.05)" }} />
            </div>
            <div>
              <label className="block text-xs font-medium text-white/60 mb-2 uppercase tracking-wider">Especialidad</label>
              <input type="text" value={form.especialidad} onChange={(e) => updateField("especialidad", e.target.value)} placeholder="Ej: Derecho Penal" className="w-full px-4 py-3 rounded-xl text-white placeholder-white/30 outline-none transition-all" style={{ background: "rgba(0, 0, 0, 0.15)", border: "1px solid rgba(255, 255, 255, 0.08)", boxShadow: "inset 0 2px 6px rgba(0, 0, 0, 0.5), inset 0 -1px 2px rgba(255, 255, 255, 0.05)" }} />
            </div>
            <div>
              <label className="block text-xs font-medium text-white/60 mb-2 uppercase tracking-wider">Tarjeta Profesional</label>
              <input type="text" value={form.tarjeta_profesional} onChange={(e) => updateField("tarjeta_profesional", e.target.value)} placeholder="Ej: 12345 del C.S. de la Judicatura" className="w-full px-4 py-3 rounded-xl text-white placeholder-white/30 outline-none transition-all" style={{ background: "rgba(0, 0, 0, 0.15)", border: "1px solid rgba(255, 255, 255, 0.08)", boxShadow: "inset 0 2px 6px rgba(0, 0, 0, 0.5), inset 0 -1px 2px rgba(255, 255, 255, 0.05)" }} />
            </div>

            {/* 🆕 Sección Código Beta */}
            <div>
              <button
                type="button"
                onClick={() => setMostrarCodigo(!mostrarCodigo)}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all hover:scale-[1.01]"
                style={{
                  background: mostrarCodigo ? "rgba(16, 185, 129, 0.1)" : "rgba(255, 255, 255, 0.03)",
                  border: `1px solid ${mostrarCodigo ? "rgba(16, 185, 129, 0.4)" : "rgba(255, 255, 255, 0.12)"}`,
                  color: mostrarCodigo ? "#6EE7B7" : "rgba(255, 255, 255, 0.6)",
                }}
              >
                <span className="flex items-center gap-2">
                  <Gift className="w-4 h-4" />
                  {mostrarCodigo ? "Tengo un código beta" : "¿Tienes un código beta?"}
                </span>
                <span className="text-xs">{mostrarCodigo ? "▲" : "▼"}</span>
              </button>

              {mostrarCodigo && (
                <div className="mt-3">
                  <label className="block text-xs font-medium text-emerald-300/80 mb-2 uppercase tracking-wider">
                    Código Beta (opcional)
                  </label>
                  <input
                    type="text"
                    value={form.codigo_beta}
                    onChange={(e) => updateField("codigo_beta", e.target.value.toUpperCase())}
                    placeholder="IAB-XXXXX-XXXXX"
                    className="w-full px-4 py-3 rounded-xl text-white placeholder-white/30 outline-none transition-all font-mono text-sm tracking-wider"
                    style={{
                      background: "rgba(16, 185, 129, 0.08)",
                      border: "1px solid rgba(16, 185, 129, 0.3)",
                      boxShadow: "inset 0 2px 6px rgba(0, 0, 0, 0.3)",
                    }}
                  />
                  <p className="text-[10px] text-white/40 mt-1.5">
  		  💡 Sin código: 5 consultas/mes · Con código: hasta 180 días PRO
		  </p>
                </div>
              )}
            </div>

            <label className="flex items-start gap-3 text-xs text-white/70 leading-relaxed cursor-pointer">
              <input
                type="checkbox"
                checked={aceptaTerminos}
                onChange={(e) => setAceptaTerminos(e.target.checked)}
                required
                className="mt-0.5 w-4 h-4 accent-[#DAA520] shrink-0"
              />
              <span>
                Acepto los{" "}
                <a href="/terminos" target="_blank" className="text-[#DAA520] hover:text-[#FFE066] underline">Términos de uso</a>{" "}
                y autorizo el tratamiento de mis datos según la{" "}
                <a href="/privacidad" target="_blank" className="text-[#DAA520] hover:text-[#FFE066] underline">Política de tratamiento de datos</a>{" "}
                (Ley 1581 de 2012). Entiendo que IAbogados es una herramienta de apoyo y que soy responsable de verificar todo contenido antes de usarlo.
              </span>
            </label>

            <button type="submit" disabled={loading || !aceptaTerminos} className="w-full py-4 rounded-xl font-bold text-[#07182B] text-sm uppercase tracking-wider transition-all hover:scale-[1.03] active:translate-y-1 disabled:opacity-50 disabled:hover:scale-100" style={{ background: "linear-gradient(180deg, #FFE066 0%, #DAA520 40%, #B8860B 100%)", boxShadow: "0 1px 0 rgba(255, 255, 255, 0.7) inset, 0 -2px 4px rgba(0, 0, 0, 0.3) inset, 0 6px 0 #8B6914, 0 10px 20px rgba(218, 165, 32, 0.5), 0 0 30px rgba(218, 165, 32, 0.4)", border: "1px solid rgba(255, 255, 255, 0.5)", textShadow: "0 1px 0 rgba(255, 255, 255, 0.4)" }}>
              {loading ? "Creando cuenta..." : "Crear Cuenta"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-white/50 text-sm">¿Ya tienes cuenta? <a href="/login" className="text-[#DAA520] hover:text-[#FFE066] font-semibold transition-colors">Inicia sesión aquí</a></p>
          </div>
        </div>
      </div>
    </main>
  );
}