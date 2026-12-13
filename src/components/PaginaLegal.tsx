import Link from "next/link";
import Image from "next/image";

// Plantilla visual para páginas legales con el mismo estilo de la app
// (fondo con imagen, overlay azul marino, tarjeta de vidrio y botón dorado).
export default function PaginaLegal({
  titulo,
  actualizado,
  children,
}: {
  titulo: string;
  actualizado: string;
  children: React.ReactNode;
}) {
  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: "url('/Abogado.jpg')" }} />
      <div className="absolute inset-0 bg-gradient-to-br from-[#07182B]/85 via-[#102B4E]/80 to-[#07182B]/90" />

      <div className="relative z-10 max-w-4xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <Link href="/" className="flex items-center gap-3">
            <Image src="/logo-iabogados.png" alt="IAbogados" width={44} height={44} className="rounded-lg" />
            <span className="font-serif text-xl font-bold text-white">IAbogados</span>
          </Link>
          <Link
            href="/"
            className="px-4 py-2 rounded-xl font-semibold text-[#07182B] transition-all hover:scale-105 active:scale-95"
            style={{
              background: "linear-gradient(180deg, #E4D2A4 0%, #DAA520 40%, #B8860B 100%)",
              boxShadow: "0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.4)",
            }}
          >
            ← Inicio
          </Link>
        </div>

        <article
          className="rounded-3xl border border-white/20 backdrop-blur-md p-8 md:p-10 text-white/85 leading-relaxed"
          style={{
            background: "rgba(255, 255, 255, 0.06)",
            boxShadow: "0 25px 50px -12px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.15)",
          }}
        >
          <h1 className="font-serif text-3xl md:text-4xl font-bold text-white mb-2">{titulo}</h1>
          <p className="text-sm text-[#E4D2A4] mb-8">Última actualización: {actualizado}</p>
          <div className="space-y-6 [&_h2]:font-serif [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-[#DAA520] [&_h2]:mt-8 [&_h2]:mb-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1 [&_strong]:text-white">
            {children}
          </div>
        </article>
      </div>
    </main>
  );
}
