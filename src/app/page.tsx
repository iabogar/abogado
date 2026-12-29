"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import Navbar from "@/components/Navbar";
import VideoDemoModal from "@/components/VideoDemoModal";

export default function Home() {
  const router = useRouter();
  const tituloRef = useRef<HTMLHeadingElement>(null);
  const [demoAbierto, setDemoAbierto] = useState(false);
  const cerrarDemo = useCallback(() => setDemoAbierto(false), []);

  useEffect(() => {
    if (tituloRef.current) {
      const colores = ["#DAA520", "#FFE066", "#1A3A5C", "#3A7CA5"];
      let indice = 0;
      
      const animar = () => {
        if (tituloRef.current) {
          tituloRef.current.style.color = colores[indice];
          tituloRef.current.style.textShadow = `0 2px 8px ${colores[indice]}88, 0 0 20px ${colores[indice]}66`;
          indice = (indice + 1) % colores.length;
        }
      };
      
      animar();
      const intervalo = setInterval(animar, 1250);
      return () => clearInterval(intervalo);
    }
  }, []);

  return (
    <main className="relative min-h-screen overflow-hidden">
      {/* Fondo logo1.png al 97% */}
      <div
        className="fixed inset-0 -z-20"
        style={{
          backgroundImage: "url('/logo1.png')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          opacity: 0.97,
        }}
      />

      {/* Overlay blanco suave */}
      <div className="fixed inset-0 -z-10 bg-white/40" />

      <Navbar />

      {/* Hero */}
      <section className="pt-36 md:pt-40 pb-20 px-6 relative z-10">
        <div className="max-w-5xl mx-auto text-center">
          {/* Logo IAbogados */}
          <div className="mb-8 mt-4 md:mt-8 relative z-10">
            <Image
              src="/logo-iabogados.png"
              alt="IAbogados"
              width={140}
              height={140}
              className="mx-auto drop-shadow-2xl"
              style={{ objectFit: "contain" }}
              priority
            />
          </div>

          {/* Título dinámico con JavaScript */}
          <h2
            ref={tituloRef}
            className="mx-auto mb-6 relative z-10"
            style={{
              maxWidth: "900px",
              fontFamily: "'Playfair Display', Georgia, serif",
              fontWeight: 900,
              fontSize: "clamp(1.5rem, 4vw, 2.5rem)",
              letterSpacing: "-0.01em",
              lineHeight: 1.2,
              color: "#DAA520",
              textShadow: "0 2px 8px rgba(218,165,32,0.8), 0 0 20px rgba(255,224,102,0.6)",
              transition: "color 1s ease, text-shadow 1s ease",
            }}
          >
            Experiencia Inteligente en el Derecho
          </h2>

          {/* Descripción */}
          <p
            className="text-lg md:text-xl mb-10 max-w-3xl mx-auto font-semibold leading-relaxed relative z-10"
            style={{
              color: "#07182B",
              textShadow: "0 2px 4px rgba(255,255,255,0.95), 0 0 15px rgba(255,255,255,0.7)",
              backgroundColor: "rgba(255,255,255,0.3)",
              padding: "1rem 1.5rem",
              borderRadius: "16px",
              backdropFilter: "blur(4px)",
            }}
          >
            IAbogados es un entorno de trabajo jurídico que combina una base de
            normas y jurisprudencia tomada de fuentes oficiales de Colombia con
            análisis asistido por IA. Cada cita se verifica automáticamente contra
            la base y te muestra su fuente oficial; lo que no se pueda verificar
            queda marcado para que lo revises. Tus expedientes son privados: solo
            tu cuenta puede acceder a ellos.
          </p>

          {/* Botones 3D */}
          <div className="flex items-center justify-center gap-5 flex-wrap relative z-10">
            <button
              onClick={() => router.push("/register")}
              className="px-8 py-3.5 font-bold text-sm uppercase tracking-wider transition-all hover:scale-105 active:translate-y-1 cursor-pointer"
              style={{
                color: "#07182B",
                background: "linear-gradient(180deg, #FFE066 0%, #DAA520 40%, #B8860B 100%)",
                boxShadow: "0 1px 0 rgba(255,255,255,0.7) inset, 0 -2px 4px rgba(0,0,0,0.3) inset, 0 6px 0 #8B6914, 0 10px 20px rgba(218,165,32,0.5), 0 0 30px rgba(218,165,32,0.4)",
                border: "1px solid rgba(255,255,255,0.5)",
                textShadow: "0 1px 0 rgba(255,255,255,0.4)",
                borderRadius: "12px",
              }}
            >
              Comenzar ahora
            </button>
            <button
              type="button"
              onClick={() => setDemoAbierto(true)}
              aria-haspopup="dialog"
              className="px-8 py-3.5 font-bold text-sm uppercase tracking-wider transition-all hover:scale-105 active:translate-y-1 cursor-pointer"
              style={{
                color: "#ffffff",
                background: "linear-gradient(180deg, #3A7CA5 0%, #1A3A5C 40%, #07182B 100%)",
                boxShadow: "0 1px 0 rgba(255,255,255,0.4) inset, 0 -2px 4px rgba(0,0,0,0.4) inset, 0 6px 0 #040f1c, 0 10px 20px rgba(7,24,43,0.5), 0 0 30px rgba(58,124,165,0.4)",
                border: "1px solid rgba(255,255,255,0.3)",
                textShadow: "0 1px 2px rgba(0,0,0,0.5)",
                borderRadius: "12px",
              }}
            >
              Ver demo
            </button>
          </div>
        </div>
      </section>

      {/* Piloto funcional */}
      <section className="py-20 px-6 bg-azul-profundo/90 backdrop-blur-sm relative z-10">
        <div className="max-w-5xl mx-auto">
          <h3 className="text-3xl font-serif font-bold text-oro-brillante text-center mb-12">
            Piloto funcional
          </h3>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { titulo: "Derecho Administrativo", desc: "Actos administrativos, tutela, acciones populares." },
              { titulo: "Derecho Laboral", desc: "Contratos, liquidaciones, procesos ante jueces laborales." },
              { titulo: "Derecho Civil", desc: "Contratos civiles, responsabilidad, sucesiones." },
            ].map((rama) => (
              <div key={rama.titulo} className="p-6 bg-azul-marino/80 backdrop-blur rounded border border-oro-brillante/30 hover:border-oro-brillante transition-colors">
                <h4 className="text-xl font-serif font-bold text-oro-brillante mb-2">{rama.titulo}</h4>
                <p className="text-oro-suave text-sm">{rama.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <VideoDemoModal abierto={demoAbierto} onClose={cerrarDemo} />

      {/* Footer */}
      <footer className="py-8 px-6 text-center text-sm text-azul-profundo/70 border-t border-oro-suave/20 bg-white/40 backdrop-blur-sm relative z-10">
        <p>© 2026 IAbogados · Colombia · <span className="text-oro-intenso font-semibold">Experiencia Inteligente en el Derecho</span></p>
        <p className="mt-2">
          <a href="/terminos" className="hover:text-oro-intenso underline-offset-2 hover:underline">Términos de uso</a>
          {" · "}
          <a href="/privacidad" className="hover:text-oro-intenso underline-offset-2 hover:underline">Política de tratamiento de datos</a>
        </p>
        <p className="mt-2 text-xs opacity-80">Herramienta de apoyo profesional. No reemplaza el criterio del abogado ni constituye asesoría legal.</p>
      </footer>
    </main>
  );
}