"use client";

import { useState } from "react";

interface MarkdownViewerProps {
  content: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  accentColor?: string;
  editable?: boolean;
}

export default function MarkdownViewer({
  content,
  onChange,
  placeholder = "El contenido generado por la IA aparecerá aquí...",
  accentColor = "#E4D2A4",
  editable = true,
}: MarkdownViewerProps) {
  const [modoEdicion, setModoEdicion] = useState(false);

  const renderMarkdown = (texto: string) => {
    const lineas = texto.split("\n");

    return lineas.map((linea, idx) => {
      // Títulos principales (#)
      if (linea.startsWith("# ")) {
        return (
          <h1
            key={idx}
            className="text-xl font-bold mt-5 mb-3"
            style={{ color: accentColor }}
          >
            {linea.replace("# ", "")}
          </h1>
        );
      }
      // Subtítulos (##)
      if (linea.startsWith("## ")) {
        return (
          <h2
            key={idx}
            className="text-lg font-bold text-white mt-4 mb-2"
          >
            {linea.replace("## ", "")}
          </h2>
        );
      }
      // Sub-subtítulos (###)
      if (linea.startsWith("### ")) {
        return (
          <h3
            key={idx}
            className="text-base font-semibold mt-3 mb-1"
            style={{ color: accentColor }}
          >
            {linea.replace("### ", "")}
          </h3>
        );
      }
      // Separadores
      if (linea.trim() === "---" || linea.trim() === "***") {
        return <hr key={idx} className="my-4 border-white/20" />;
      }
      // Listas con guión
      if (linea.startsWith("- ")) {
        return (
          <div key={idx} className="flex gap-2 mb-1 ml-3">
            <span style={{ color: accentColor }}>•</span>
            <span className="text-white/80">{renderInline(linea.replace("- ", ""))}</span>
          </div>
        );
      }
      // Listas numeradas
      if (/^\d+\.\s/.test(linea)) {
        const num = linea.match(/^\d+/)?.[0];
        const texto = linea.replace(/^\d+\.\s/, "");
        return (
          <div key={idx} className="flex gap-2 mb-1 ml-3">
            <span className="font-semibold" style={{ color: accentColor }}>
              {num}.
            </span>
            <span className="text-white/80">{renderInline(texto)}</span>
          </div>
        );
      }
      // Líneas vacías
      if (linea.trim() === "") {
        return <div key={idx} className="h-2"></div>;
      }
      // Texto normal con formato inline
      return (
        <p key={idx} className="mb-2 text-white/80 leading-relaxed">
          {renderInline(linea)}
        </p>
      );
    });
  };

  // Renderizar negritas, cursivas y código inline
  const renderInline = (texto: string) => {
    const partes = texto.split(/(\*\*.*?\*\*|\*.*?\*|`.*?`)/g);
    return partes.map((parte, i) => {
      if (parte.startsWith("**") && parte.endsWith("**")) {
        return (
          <strong key={i} className="font-semibold text-white">
            {parte.slice(2, -2)}
          </strong>
        );
      }
      if (parte.startsWith("*") && parte.endsWith("*") && parte.length > 2) {
        return (
          <em key={i} className="italic text-white/90">
            {parte.slice(1, -1)}
          </em>
        );
      }
      if (parte.startsWith("`") && parte.endsWith("`")) {
        return (
          <code
            key={i}
            className="px-1.5 py-0.5 rounded bg-white/10 text-[#E4D2A4] font-mono text-xs"
          >
            {parte.slice(1, -1)}
          </code>
        );
      }
      return <span key={i}>{parte}</span>;
    });
  };

  return (
    <div className="w-full">
      {/* Botones de alternancia */}
      {editable && content && (
        <div className="flex gap-2 mb-2">
          <button
            type="button"
            onClick={() => setModoEdicion(false)}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              !modoEdicion
                ? "text-[#07182B]"
                : "bg-white/5 text-white/60 hover:bg-white/10"
            }`}
            style={!modoEdicion ? { background: accentColor } : {}}
          >
            👁️ Ver formateado
          </button>
          <button
            type="button"
            onClick={() => setModoEdicion(true)}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              modoEdicion
                ? "text-[#07182B]"
                : "bg-white/5 text-white/60 hover:bg-white/10"
            }`}
            style={modoEdicion ? { background: accentColor } : {}}
          >
            ✏️ Editar texto
          </button>
        </div>
      )}

      {/* Contenido */}
      {modoEdicion || !content ? (
        <textarea
          value={content || ""}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder}
          rows={15}
          className="w-full px-4 py-3 rounded-xl text-white placeholder-white/40 outline-none resize-none font-mono text-sm"
          style={{
            background: "rgba(255, 255, 255, 0.08)",
            border: "1px solid rgba(255, 255, 255, 0.25)",
          }}
        />
      ) : (
        <div
          className="w-full px-5 py-4 rounded-xl overflow-y-auto"
          style={{
            background: "rgba(255, 255, 255, 0.06)",
            border: "1px solid rgba(255, 255, 255, 0.2)",
            minHeight: "400px",
            maxHeight: "700px",
          }}
        >
          {renderMarkdown(content)}
        </div>
      )}
    </div>
  );
}