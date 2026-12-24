import Link from "next/link";
import type { ReactNode } from "react";
import { ESTILO_DORADO_ACRILICO } from "./estilos";

interface Props {
  titulo: string;
  subtitulo: string;
  acciones?: ReactNode;
  children: ReactNode;
}

// Marco visual de las pantallas nuevas de «Gestión de Casos»: mismo fondo,
// cabecera de vidrio y botón dorado de regreso que las páginas de fase.
export default function MarcoGestion({ titulo, subtitulo, acciones, children }: Props) {
  return (
    <main className="relative min-h-screen overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/abogado1.jpeg')", opacity: 0.96 }}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-[#07182B]/60 via-[#102B4E]/50 to-[#07182B]/70" />

      <div className="relative z-10 min-h-screen flex flex-col">
        <header className="border-b border-white/20 backdrop-blur-md bg-white/5">
          <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Link
                href="/dashboard"
                className="px-4 py-2 rounded-xl font-semibold text-white flex items-center gap-2 transition-all hover:scale-105 active:scale-95"
                style={ESTILO_DORADO_ACRILICO}
              >
                ← Dashboard
              </Link>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#E4D2A4]/85">
                  Gestión de Casos
                </p>
                <h1 className="text-xl font-serif font-bold text-white drop-shadow-md">{titulo}</h1>
                <p className="text-xs text-[#E4D2A4]">{subtitulo}</p>
              </div>
            </div>
            {acciones ? (
              <div className="flex flex-wrap items-center gap-2">{acciones}</div>
            ) : null}
          </div>
        </header>

        <div className="flex-1 max-w-7xl mx-auto px-6 py-8 w-full">{children}</div>
      </div>
    </main>
  );
}
