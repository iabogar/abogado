"use client";

import { useState, useMemo, useEffect } from "react";
import { Copy, Check, Search, MessageCircle, Sparkles, X, RefreshCw, Tag, FolderOpen } from "lucide-react";

interface Post {
  id: string;
  numero: number;
  categoria: string;
  titulo: string;
  contenido: string;
  cta: string;
  disclaimer: string;
}

interface MarketingBoardProps {
  initialPosts: Post[];
}

// ===== ICONOS SVG OFICIALES DE REDES =====
const IconInstagram = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
    <rect x="2" y="2" width="20" height="20" rx="5" fill="url(#igGrad)" />
    <circle cx="12" cy="12" r="4.5" stroke="white" strokeWidth="1.8" fill="none" />
    <circle cx="17.5" cy="6.5" r="1.3" fill="white" />
    <defs>
      <linearGradient id="igGrad" x1="2" y1="22" x2="22" y2="2">
        <stop offset="0%" stopColor="#FEDA75" />
        <stop offset="25%" stopColor="#FA7E1E" />
        <stop offset="50%" stopColor="#D62976" />
        <stop offset="75%" stopColor="#962FBF" />
        <stop offset="100%" stopColor="#4F5BD5" />
      </linearGradient>
    </defs>
  </svg>
);

const IconFacebook = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="11" fill="#1877F2" />
    <path d="M13.5 21v-7.2h2.4l.36-2.8H13.5V9.2c0-.8.22-1.35 1.38-1.35h1.48V5.36c-.26-.03-1.15-.11-2.19-.11-2.17 0-3.66 1.32-3.66 3.76v2.19H8.2v2.8h2.31V21h2.99z" fill="white" />
  </svg>
);

const IconLinkedin = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
    <rect x="2" y="2" width="20" height="20" rx="3" fill="#0A66C2" />
    <path d="M7.2 17.2V9.6H4.6v7.6h2.6zM5.9 8.4c.85 0 1.4-.55 1.4-1.25-.03-.7-.55-1.25-1.38-1.25-.83 0-1.4.55-1.4 1.25 0 .7.55 1.25 1.35 1.25h.03zM19.4 17.2v-4.2c0-2.15-.46-3.8-2.95-3.8-1.2 0-2 .65-2.33 1.27h-.035V9.6h-2.5v7.6h2.6v-3.75c0-1 .19-1.97 1.43-1.97 1.22 0 1.24 1.14 1.24 2.04v3.68h2.55z" fill="white" />
  </svg>
);

const IconTiktok = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
    <path d="M16.6 5.82A4.27 4.27 0 0115.54 3h-3.09v12.4a2.59 2.59 0 01-2.59 2.5 2.59 2.59 0 01-2.59-2.5 2.59 2.59 0 012.59-2.5c.27 0 .53.04.77.12V9.9a5.76 5.76 0 00-.77-.05A5.68 5.68 0 004 15.5a5.68 5.68 0 005.68 5.68 5.68 5.68 0 005.68-5.68V9.01a7.35 7.35 0 004.3 1.38V7.3a4.27 4.27 0 01-3.06-1.48z" fill="#000000" />
    <path d="M16.6 5.82A4.27 4.27 0 0115.54 3h-1.5v12.4a2.59 2.59 0 01-2.59 2.5 2.59 2.59 0 01-1.09-.24 2.59 2.59 0 003.68-2.26V7.3a7.35 7.35 0 004.3 1.38V7.3a4.27 4.27 0 01-2.42-1.48z" fill="#25F4EE" opacity="0.9" />
    <path d="M14.04 3h1.5a4.27 4.27 0 001.06 2.82 4.27 4.27 0 003.06 1.48v1.38a7.35 7.35 0 01-2.78-.72v3.6a5.68 5.68 0 01-5.68 5.68 5.68 5.68 0 01-2.59-.62 5.68 5.68 0 008.27-5.06V9.01a7.35 7.35 0 002.78.72V8.35a4.27 4.27 0 01-3.06-1.48 4.27 4.27 0 01-1.06-2.82z" fill="#FE2C55" opacity="0.9" />
  </svg>
);

const IconWhatsapp = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
    <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.75-1.64-2.05-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.05 1.02-1.05 2.5 0 1.47 1.07 2.9 1.22 3.1.15.2 2.1 3.2 5.1 4.5.71.3 1.27.49 1.7.63.72.23 1.37.2 1.88.12.58-.09 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35zM12.05 21.79h-.01a9.87 9.87 0 01-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 01-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88a9.83 9.83 0 019.88 9.89c0 5.45-4.44 9.88-9.9 9.88zM20.46 3.65A11.82 11.82 0 0012.05 0C5.5 0 .1 5.4.1 12.05c0 2.13.56 4.2 1.62 6.03L0 24l6.03-1.58a11.87 11.87 0 005.68 1.44h.01c6.59 0 11.99-5.36 12.03-11.95a11.87 11.87 0 00-3.3-8.26z" fill="#25D366" />
  </svg>
);

const DISCLAIMER = "⚖ Información general, no constituye asesoría legal.";

export default function MarketingBoard({ initialPosts }: MarketingBoardProps) {
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [redesSociales, setRedesSociales] = useState({
    instagram: "",
    facebook: "",
    linkedin: "",
    tiktok: "",
  });
  const [selectedCategory, setSelectedCategory] = useState("Todas");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);

  const [mostrarCrear, setMostrarCrear] = useState(false);
  const [formCrear, setFormCrear] = useState({
    tema: "",
    categoria: "Despidos y derechos laborales",
    tono: "Cercano y humano",
    publico: "",
  });
  const [postGenerado, setPostGenerado] = useState<Post | null>(null);
  const [generando, setGenerando] = useState(false);
  const [errorGenerar, setErrorGenerar] = useState<string | null>(null);
  const [postsIA, setPostsIA] = useState<Post[]>([]);

  // 🆕 Estados para guardar configuración
  const [guardandoConfig, setGuardandoConfig] = useState(false);
  const [configGuardada, setConfigGuardada] = useState(false);
  const [cargandoConfig, setCargandoConfig] = useState(true);

  // ✅ 1. PRIMERO: combinar posts BD + IA
  const todosLosPosts = useMemo(() => {
    const idsExistentes = new Set(initialPosts.map((p) => p.id));
    const nuevos = postsIA.filter((p) => !idsExistentes.has(p.id));
    return [...nuevos, ...initialPosts];
  }, [initialPosts, postsIA]);

  // ✅ 2. DESPUÉS: categorías (UNA SOLA VEZ)
  const categories = useMemo(() => {
    const cats = new Set(todosLosPosts.map((p) => p.categoria));
    const tieneIA = todosLosPosts.some((p) => p.id.startsWith("ia-"));
    return ["Todas", ...(tieneIA ? ["✨ Con IA"] : []), ...Array.from(cats)];
  }, [todosLosPosts]);

  // ✅ 3. LUEGO: categorías para el formulario
  const categoriasParaCrear = useMemo(() => {
    return Array.from(new Set(initialPosts.map((p) => p.categoria)));
  }, [initialPosts]);

  // ✅ 4. AL FINAL: filtro de posts
  const filteredPosts = useMemo(() => {
    return todosLosPosts.filter((post) => {
      const matchesCategory =
        selectedCategory === "Todas"
          ? true
          : selectedCategory === "✨ Con IA"
          ? post.id.startsWith("ia-")
          : post.categoria === selectedCategory;
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        !query ||
        post.titulo.toLowerCase().includes(query) ||
        post.contenido.toLowerCase().includes(query) ||
        post.categoria.toLowerCase().includes(query) ||
        post.cta.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [todosLosPosts, selectedCategory, searchQuery]);

  const totalPostsIA = useMemo(() => {
    return todosLosPosts.filter((p) => p.id.startsWith("ia-")).length;
  }, [todosLosPosts]);

  // 🆕 Cargar configuración del abogado al montar
  useEffect(() => {
    const cargarConfig = async () => {
      try {
        const token = localStorage.getItem("iabogar_token");
        if (!token) return;
        const res = await fetch("/api/v1/abogado/configuracion", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (res.ok && data.configuracion) {
          setWhatsappNumber(data.configuracion.whatsapp || "");
          setRedesSociales({
            instagram: data.configuracion.instagram || "",
            facebook: data.configuracion.facebook || "",
            linkedin: data.configuracion.linkedin || "",
            tiktok: data.configuracion.tiktok || "",
          });
        }
      } catch (err) {
        console.error("Error cargando configuración:", err);
      } finally {
        setCargandoConfig(false);
      }
    };
    cargarConfig();
  }, []);

  const construirTextoCompleto = (post: Post): string => {
    let fullText = `${post.titulo}\n\n${post.contenido}\n\n${post.cta}`;

    if (whatsappNumber) {
      fullText = fullText.replace(/\[TU NÚMERO\]/g, whatsappNumber);
    }

    const tieneRedes =
      redesSociales.instagram || redesSociales.facebook || redesSociales.linkedin || redesSociales.tiktok;

    if (tieneRedes) {
      fullText += "\n\n📱 Sígueme en mis redes:";
      if (redesSociales.instagram) fullText += `\n📸 Instagram: @${redesSociales.instagram.replace("@", "")}`;
      if (redesSociales.facebook) fullText += `\n👥 Facebook: ${redesSociales.facebook}`;
      if (redesSociales.linkedin) fullText += `\n💼 LinkedIn: ${redesSociales.linkedin}`;
      if (redesSociales.tiktok) fullText += `\n🎵 TikTok: @${redesSociales.tiktok.replace("@", "")}`;
    }

    fullText += `\n\n${post.disclaimer}`;
    return fullText;
  };

  const handleCopy = async (post: Post) => {
    const fullText = construirTextoCompleto(post);
    try {
      await navigator.clipboard.writeText(fullText);
      setCopiedId(post.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error("Error al copiar:", err);
    }
  };

  const handleGenerar = async () => {
    if (!formCrear.tema.trim()) {
      setErrorGenerar("Escribe el tema o la pregunta del post.");
      return;
    }

    setGenerando(true);
    setErrorGenerar(null);
    setPostGenerado(null);

    try {
      const token = localStorage.getItem("iabogar_token");
      const res = await fetch("/api/v1/marketing/generar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formCrear),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Error al generar el post");
      }

      const postGuardado: Post = data.post;
      setPostGenerado(postGuardado);
      setPostsIA((prev) => [postGuardado, ...prev]);
    } catch (err: any) {
      setErrorGenerar(err.message || "No se pudo generar el post.");
    } finally {
      setGenerando(false);
    }
  };

  const cerrarCrear = () => {
    setMostrarCrear(false);
    setPostGenerado(null);
    setErrorGenerar(null);
  };

  const verEnCategoria = (categoria: string) => {
    setSelectedCategory(categoria);
    setMostrarCrear(false);
    setPostGenerado(null);
    setErrorGenerar(null);
    setSearchQuery("");
  };

  // 🆕 Guardar configuración de redes sociales
  const handleGuardarConfig = async () => {
    setGuardandoConfig(true);
    setConfigGuardada(false);
    try {
      const token = localStorage.getItem("iabogar_token");
      const res = await fetch("/api/v1/abogado/configuracion", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          whatsapp: whatsappNumber,
          instagram: redesSociales.instagram,
          facebook: redesSociales.facebook,
          linkedin: redesSociales.linkedin,
          tiktok: redesSociales.tiktok,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setConfigGuardada(true);
        setTimeout(() => setConfigGuardada(false), 3000);
      } else {
        console.error("Error guardando:", data.message);
      }
    } catch (err) {
      console.error("Error guardando configuración:", err);
    } finally {
      setGuardandoConfig(false);
    }
  };

  const previewTexto = selectedPost ? construirTextoCompleto(selectedPost) : "";

  const inputStyle = {
    background: "rgba(255, 255, 255, 0.08)",
    border: "1px solid rgba(255, 255, 255, 0.25)",
  };

  // 🆕 Componente reutilizable de chips de redes
  const ChipsRedes = () => {
    const tieneAlguna =
      whatsappNumber || redesSociales.instagram || redesSociales.facebook || redesSociales.linkedin || redesSociales.tiktok;

    if (!tieneAlguna) return null;

    return (
      <div className="mb-4">
        <p className="text-xs font-bold uppercase tracking-wider text-white/50 mb-2">
          Se incluirá en el post:
        </p>
        <div className="flex flex-wrap gap-2">
          {whatsappNumber && (
            <span
              className="px-3 py-1.5 rounded-full text-[10px] font-semibold flex items-center gap-1.5"
              style={{
                background: "rgba(37, 211, 102, 0.15)",
                color: "#86EFAC",
                border: "1px solid rgba(37, 211, 102, 0.4)",
                backdropFilter: "blur(8px)",
              }}
            >
              <IconWhatsapp /> WhatsApp
            </span>
          )}
          {redesSociales.instagram && (
            <span
              className="px-3 py-1.5 rounded-full text-[10px] font-semibold flex items-center gap-1.5"
              style={{
                background: "rgba(225, 48, 108, 0.15)",
                color: "#F9A8D4",
                border: "1px solid rgba(225, 48, 108, 0.4)",
                backdropFilter: "blur(8px)",
              }}
            >
              <IconInstagram /> Instagram
            </span>
          )}
          {redesSociales.facebook && (
            <span
              className="px-3 py-1.5 rounded-full text-[10px] font-semibold flex items-center gap-1.5"
              style={{
                background: "rgba(24, 119, 242, 0.15)",
                color: "#93C5FD",
                border: "1px solid rgba(24, 119, 242, 0.4)",
                backdropFilter: "blur(8px)",
              }}
            >
              <IconFacebook /> Facebook
            </span>
          )}
          {redesSociales.linkedin && (
            <span
              className="px-3 py-1.5 rounded-full text-[10px] font-semibold flex items-center gap-1.5"
              style={{
                background: "rgba(10, 102, 194, 0.15)",
                color: "#7DD3FC",
                border: "1px solid rgba(10, 102, 194, 0.4)",
                backdropFilter: "blur(8px)",
              }}
            >
              <IconLinkedin /> LinkedIn
            </span>
          )}
          {redesSociales.tiktok && (
            <span
              className="px-3 py-1.5 rounded-full text-[10px] font-semibold flex items-center gap-1.5"
              style={{
                background: "rgba(255, 255, 255, 0.1)",
                color: "#E5E7EB",
                border: "1px solid rgba(255, 255, 255, 0.3)",
                backdropFilter: "blur(8px)",
              }}
            >
              <IconTiktok /> TikTok
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div
        className="rounded-2xl border border-white/20 backdrop-blur-md p-6"
        style={{
          background: "rgba(7, 24, 43, 0.6)",
          boxShadow: "0 15px 30px -8px rgba(0, 0, 0, 0.25)",
        }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-serif font-bold text-white flex items-center gap-2 drop-shadow-md">
              <MessageCircle className="w-6 h-6 text-[#E4D2A4]" />
              Marketing Jurídico
            </h1>
            <p className="text-[#E4D2A4]/70 text-sm mt-1">
              {todosLosPosts.length} posts listos para publicar
              {totalPostsIA > 0 && (
                <span className="ml-2 text-purple-300">· {totalPostsIA} generados con IA</span>
              )}
            </p>
          </div>

          <div className="flex gap-2">
            {/* 🆕 BOTÓN GUARDAR CONFIGURACIÓN */}
            <button
              onClick={handleGuardarConfig}
              disabled={guardandoConfig}
              className="px-4 py-3 rounded-xl font-semibold text-white flex items-center gap-2 transition-all hover:scale-105 active:scale-95 disabled:opacity-60"
              style={{
                background: configGuardada
                  ? "linear-gradient(180deg, #86EFAC 0%, #22C55E 100%)"
                  : "rgba(255, 255, 255, 0.1)",
                border: "1px solid rgba(255, 255, 255, 0.3)",
                boxShadow: configGuardada ? "0 4px 0 #15803D" : "none",
              }}
            >
              {guardandoConfig ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Guardando...
                </>
              ) : configGuardada ? (
                <>
                  <Check className="w-4 h-4" />
                  ¡Guardado!
                </>
              ) : (
                <>
                  <span>⚙️</span>
                  Guardar configuración
                </>
              )}
            </button>

            {/* BOTÓN CREAR CON IA */}
            <button
              onClick={() => setMostrarCrear(true)}
              className="px-5 py-3 rounded-xl font-bold text-[#07182B] flex items-center gap-2 transition-all hover:scale-105 active:scale-95 whitespace-nowrap"
              style={{
                background: "linear-gradient(180deg, #E4D2A4 0%, #DAA520 40%, #B8860B 100%)",
                boxShadow: "0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.4)",
              }}
            >
              <Sparkles className="w-4 h-4" />
              Crear con IA
            </button>
          </div>
        </div>

        {/* WhatsApp + Redes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center gap-2 rounded-xl px-4 py-2.5" style={inputStyle}>
            <IconWhatsapp />
            <input
              type="text"
              placeholder="Tu WhatsApp (Ej: 3001234567)"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              className="bg-transparent border-none outline-none text-white text-sm w-full placeholder-white/40"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="flex items-center gap-2 rounded-xl px-3 py-2" style={inputStyle}>
              <IconInstagram />
              <input
                type="text"
                placeholder="Instagram"
                value={redesSociales.instagram}
                onChange={(e) => setRedesSociales({ ...redesSociales, instagram: e.target.value })}
                className="bg-transparent border-none outline-none text-white text-xs w-full placeholder-white/40"
              />
            </div>
            <div className="flex items-center gap-2 rounded-xl px-3 py-2" style={inputStyle}>
              <IconFacebook />
              <input
                type="text"
                placeholder="Facebook"
                value={redesSociales.facebook}
                onChange={(e) => setRedesSociales({ ...redesSociales, facebook: e.target.value })}
                className="bg-transparent border-none outline-none text-white text-xs w-full placeholder-white/40"
              />
            </div>
            <div className="flex items-center gap-2 rounded-xl px-3 py-2" style={inputStyle}>
              <IconLinkedin />
              <input
                type="text"
                placeholder="LinkedIn"
                value={redesSociales.linkedin}
                onChange={(e) => setRedesSociales({ ...redesSociales, linkedin: e.target.value })}
                className="bg-transparent border-none outline-none text-white text-xs w-full placeholder-white/40"
              />
            </div>
            <div className="flex items-center gap-2 rounded-xl px-3 py-2" style={inputStyle}>
              <IconTiktok />
              <input
                type="text"
                placeholder="TikTok"
                value={redesSociales.tiktok}
                onChange={(e) => setRedesSociales({ ...redesSociales, tiktok: e.target.value })}
                className="bg-transparent border-none outline-none text-white text-xs w-full placeholder-white/40"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Búsqueda */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
        <input
          type="text"
          placeholder="Buscar posts..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-11 pr-4 py-3 rounded-xl text-white placeholder-white/40 outline-none focus:ring-2 focus:ring-[#DAA520]/50"
          style={inputStyle}
        />
      </div>

      {/* Categorías */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              selectedCategory === cat ? "text-[#07182B]" : "text-white/70 hover:text-white"
            }`}
            style={
              selectedCategory === cat
                ? {
                    background: "linear-gradient(180deg, #E4D2A4 0%, #DAA520 40%, #B8860B 100%)",
                    boxShadow: "0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.4)",
                  }
                : inputStyle
            }
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPosts.map((post) => (
          <div
            key={post.id}
            className="relative rounded-2xl border border-white/20 backdrop-blur-md p-6 cursor-pointer hover:border-[#DAA520]/50 transition-all group"
            style={{
              background: "rgba(255, 255, 255, 0.04)",
              boxShadow: "0 15px 30px -8px rgba(0, 0, 0, 0.25)",
            }}
          >
            <div className="flex items-start justify-between mb-4">
              <span
                className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider"
                style={{
                  background: "rgba(218, 165, 32, 0.2)",
                  color: "#E4D2A4",
                  border: "1px solid rgba(218, 165, 32, 0.4)",
                }}
              >
                {post.categoria}
              </span>
              {post.id.startsWith("ia-") ? (
                <span
                  className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider flex items-center gap-1"
                  style={{
                    background: "rgba(139, 92, 246, 0.2)",
                    color: "#C4B5FD",
                    border: "1px solid rgba(139, 92, 246, 0.4)",
                  }}
                >
                  ✨ IA
                </span>
              ) : (
                <span className="text-xs text-white/40 font-mono">#{post.numero}</span>
              )}
            </div>

            <h3 className="text-lg font-bold text-white mb-2 leading-snug drop-shadow-md group-hover:text-[#E4D2A4] transition-colors">
              {post.titulo}
            </h3>

            <p className="text-white/80 text-sm mb-4 line-clamp-3 leading-relaxed">
              {post.contenido}
            </p>

            <div className="flex gap-2 mt-auto">
              <button
                onClick={() => setSelectedPost(post)}
                className="flex-1 px-4 py-2.5 rounded-xl text-xs font-semibold text-white transition-all"
                style={{
                  background: "rgba(255, 255, 255, 0.1)",
                  border: "1px solid rgba(255, 255, 255, 0.3)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "rgba(255, 255, 255, 0.2)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)";
                }}
              >
                Ver completo
              </button>
              <button
                onClick={() => handleCopy(post)}
                className="flex-1 px-4 py-2.5 rounded-xl text-xs font-bold text-[#07182B] flex items-center justify-center gap-1.5 transition-all hover:scale-105"
                style={{
                  background:
                    copiedId === post.id
                      ? "linear-gradient(180deg, #86EFAC 0%, #22C55E 100%)"
                      : "linear-gradient(180deg, #E4D2A4 0%, #DAA520 40%, #B8860B 100%)",
                  boxShadow:
                    copiedId === post.id
                      ? "0 4px 0 #15803D, 0 8px 16px rgba(34, 197, 94, 0.4)"
                      : "0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.4)",
                }}
              >
                {copiedId === post.id ? (
                  <>
                    <Check className="w-3.5 h-3.5" /> ¡Copiado!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Copiar
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredPosts.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-xl font-serif font-bold text-white mb-2">No se encontraron posts</h3>
          <p className="text-white/60">Intenta con otra categoría o término de búsqueda</p>
        </div>
      )}

      {/* Modal Vista Previa */}
      {selectedPost && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0, 0, 0, 0.7)", backdropFilter: "blur(8px)" }}
          onClick={() => setSelectedPost(null)}
        >
          <div
            className="rounded-2xl border border-white/30 backdrop-blur-md p-8 max-w-2xl w-full max-h-[80vh] overflow-y-auto"
            style={{
              background: "rgba(7, 24, 43, 0.95)",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <span
                className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider"
                style={{
                  background: "rgba(218, 165, 32, 0.2)",
                  color: "#E4D2A4",
                  border: "1px solid rgba(218, 165, 32, 0.4)",
                }}
              >
                {selectedPost.categoria}
              </span>
              <button onClick={() => setSelectedPost(null)} className="text-white/60 hover:text-white text-2xl">
                ×
              </button>
            </div>

            <h2 className="text-2xl font-serif font-bold text-white mb-4 drop-shadow-md">
              {selectedPost.titulo}
            </h2>

            <div className="rounded-xl p-6 mb-4 border border-white/20" style={{ background: "rgba(255, 255, 255, 0.05)" }}>
              <p className="text-white/90 text-sm whitespace-pre-wrap leading-relaxed">{previewTexto}</p>
            </div>

            {/* Chips de redes */}
            <ChipsRedes />

            <button
              onClick={() => {
                handleCopy(selectedPost);
                setSelectedPost(null);
              }}
              className="w-full py-3 rounded-xl font-bold text-[#07182B] transition-all hover:scale-[1.02]"
              style={{
                background: "linear-gradient(180deg, #E4D2A4 0%, #DAA520 40%, #B8860B 100%)",
                boxShadow: "0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.4)",
              }}
            >
              {copiedId === selectedPost.id ? "¡Copiado!" : "📋 Copiar post completo"}
            </button>
          </div>
        </div>
      )}

      {/* Modal Crear con IA */}
      {mostrarCrear && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0, 0, 0, 0.75)", backdropFilter: "blur(8px)" }}
          onClick={cerrarCrear}
        >
          <div
            className="rounded-2xl border border-white/30 backdrop-blur-md p-8 max-w-2xl w-full max-h-[85vh] overflow-y-auto"
            style={{
              background: "rgba(7, 24, 43, 0.97)",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.6)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-serif font-bold text-white flex items-center gap-2 drop-shadow-md">
                <Sparkles className="w-6 h-6 text-[#E4D2A4]" />
                Crear Post con IA
              </h2>
              <button onClick={cerrarCrear} className="text-white/60 hover:text-white">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[#E4D2A4] mb-2">Tema o pregunta del post *</label>
                <input
                  type="text"
                  placeholder="Ej: ¿Qué hacer si tu casero no devuelve el depósito?"
                  value={formCrear.tema}
                  onChange={(e) => setFormCrear({ ...formCrear, tema: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl text-white placeholder-white/40 outline-none focus:ring-2 focus:ring-[#DAA520]/50"
                  style={inputStyle}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-[#E4D2A4] mb-2">Área del derecho (etiqueta)</label>
                  <select
                    value={formCrear.categoria}
                    onChange={(e) => setFormCrear({ ...formCrear, categoria: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl text-white outline-none focus:ring-2 focus:ring-[#DAA520]/50"
                    style={{ ...inputStyle, background: "rgba(7, 24, 43, 0.9)" }}
                  >
                    {categoriasParaCrear.map((cat) => (
                      <option key={cat} value={cat} className="bg-[#07182B]">
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#E4D2A4] mb-2">Tono</label>
                  <select
                    value={formCrear.tono}
                    onChange={(e) => setFormCrear({ ...formCrear, tono: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl text-white outline-none focus:ring-2 focus:ring-[#DAA520]/50"
                    style={{ ...inputStyle, background: "rgba(7, 24, 43, 0.9)" }}
                  >
                    {["Cercano y humano", "Profesional", "Urgente", "Educativo"].map((t) => (
                      <option key={t} value={t} className="bg-[#07182B]">
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#E4D2A4] mb-2">Público objetivo (opcional)</label>
                <input
                  type="text"
                  placeholder="Ej: jóvenes trabajadores, padres separados, arrendatarios..."
                  value={formCrear.publico}
                  onChange={(e) => setFormCrear({ ...formCrear, publico: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl text-white placeholder-white/40 outline-none focus:ring-2 focus:ring-[#DAA520]/50"
                  style={inputStyle}
                />
              </div>

              {errorGenerar && (
                <div
                  className="rounded-xl px-4 py-3 text-sm text-red-300"
                  style={{
                    background: "rgba(239, 68, 68, 0.1)",
                    border: "1px solid rgba(239, 68, 68, 0.4)",
                  }}
                >
                  ❌ {errorGenerar}
                </div>
              )}

              {!postGenerado && (
                <button
                  onClick={handleGenerar}
                  disabled={generando}
                  className="w-full py-3.5 rounded-xl font-bold text-[#07182B] flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 disabled:hover:scale-100"
                  style={{
                    background: "linear-gradient(180deg, #E4D2A4 0%, #DAA520 40%, #B8860B 100%)",
                    boxShadow: "0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.4)",
                  }}
                >
                  {generando ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Generando post...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Generar post con IA
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Vista previa del post generado */}
            {postGenerado && (
              <div className="mt-6">
                {/* Confirmación de etiqueta */}
                <div
                  className="rounded-xl p-4 mb-4 flex items-start gap-3"
                  style={{
                    background: "rgba(34, 197, 94, 0.12)",
                    border: "1px solid rgba(34, 197, 94, 0.4)",
                  }}
                >
                  <Tag className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-green-300 text-sm font-bold">✅ Post guardado como etiqueta en:</p>
                    <p className="text-white text-sm mt-1">
                      <span
                        className="px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider"
                        style={{
                          background: "rgba(139, 92, 246, 0.25)",
                          color: "#C4B5FD",
                          border: "1px solid rgba(139, 92, 246, 0.5)",
                        }}
                      >
                        ✨ {postGenerado.categoria}
                      </span>
                    </p>
                    <p className="text-white/60 text-xs mt-2">
                      Ya aparece en el grid, filtrable y buscable junto a los posts originales.
                    </p>
                  </div>
                </div>

                {/* Contenido del post */}
                <div
                  className="rounded-xl p-6 border border-[#DAA520]/30"
                  style={{ background: "rgba(218, 165, 32, 0.06)" }}
                >
                  <h3 className="text-lg font-bold text-white mb-3 leading-snug">{postGenerado.titulo}</h3>
                  <p className="text-white/90 text-sm whitespace-pre-wrap leading-relaxed mb-4">
                    {postGenerado.contenido}
                  </p>
                  <p className="text-[#E4D2A4] text-sm font-semibold mb-2">
                    {postGenerado.cta.replace(/\[TU NÚMERO\]/g, whatsappNumber || "3001234567")}
                  </p>
                  <p className="text-white/40 text-xs italic">{postGenerado.disclaimer}</p>
                </div>

                {/* Chips de redes */}
                <ChipsRedes />

                {/* Botones de acción */}
                <div className="flex gap-3 mt-4">
                  <button
                    onClick={() => verEnCategoria(postGenerado.categoria)}
                    className="flex-1 px-4 py-3 rounded-xl text-sm font-bold text-[#07182B] flex items-center justify-center gap-2 transition-all hover:scale-105"
                    style={{
                      background: "linear-gradient(180deg, #C4B5FD 0%, #8B5CF6 100%)",
                      boxShadow: "0 4px 0 #5B21B6",
                    }}
                  >
                    <FolderOpen className="w-4 h-4" />
                    Ver en {postGenerado.categoria.split(" ").slice(0, 2).join(" ")}
                  </button>
                  <button
                    onClick={() => handleCopy(postGenerado)}
                    className="flex-1 px-4 py-3 rounded-xl text-sm font-bold text-[#07182B] flex items-center justify-center gap-2 transition-all hover:scale-105"
                    style={{
                      background:
                        copiedId === postGenerado.id
                          ? "linear-gradient(180deg, #86EFAC 0%, #22C55E 100%)"
                          : "linear-gradient(180deg, #E4D2A4 0%, #DAA520 40%, #B8860B 100%)",
                      boxShadow: copiedId === postGenerado.id ? "0 4px 0 #15803D" : "0 4px 0 #8B6914",
                    }}
                  >
                    {copiedId === postGenerado.id ? (
                      <>
                        <Check className="w-4 h-4" /> ¡Copiado!
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" /> Copiar
                      </>
                    )}
                  </button>
                </div>

                <button
                  onClick={handleGenerar}
                  disabled={generando}
                  className="w-full mt-3 px-4 py-2.5 rounded-xl text-xs font-semibold text-white/70 flex items-center justify-center gap-2 transition-all hover:text-white hover:bg-white/5"
                  style={{
                    background: "rgba(255, 255, 255, 0.05)",
                    border: "1px solid rgba(255, 255, 255, 0.2)",
                  }}
                >
                  {generando ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="w-3.5 h-3.5" />
                  )}
                  Regenerar otro post con IA
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}