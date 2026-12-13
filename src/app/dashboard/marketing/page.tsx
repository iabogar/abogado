import { unstable_cache } from "next/cache";
import Link from "next/link";
import MarketingBoard from "./MarketingBoard";
import { getDb } from "@/lib/turso";

const obtenerKitsMarketing = unstable_cache(
  async () => {
    const db = getDb();
    const result = await db.execute(
      "SELECT * FROM kits_marketing WHERE activo = 1 ORDER BY numero ASC"
    );
    return JSON.parse(JSON.stringify(result.rows));
  },
  ["kits-marketing"],
  {
    revalidate: 3600,
    tags: ["kits-marketing"],
  }
);

export default async function MarketingPage() {
  let posts = [];

  try {
    posts = await obtenerKitsMarketing();
  } catch (error) {
    console.error("Error al cargar los posts de marketing:", error);
  }

  return (
    <main className="relative min-h-screen overflow-hidden">
      {/* 🆕 BOTÓN REGRESAR AL DASHBOARD */}
      <div className="absolute top-4 left-4 z-20">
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
      </div>

      {/* Fondo con imagen */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/abogado2.png')" }}
      />
      {/* Overlay gradiente azul marino */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#07182B]/30 via-[#102B4E]/20 to-[#07182B]/40" />

      <div className="relative z-10 min-h-screen flex flex-col">
        <div className="flex-1 max-w-7xl mx-auto px-6 py-8 w-full">
          <MarketingBoard initialPosts={posts} />
        </div>
      </div>
    </main>
  );
}