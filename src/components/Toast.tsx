"use client";

import { useEffect, useState } from "react";

export interface Toast {
  id: string;
  mensaje: string;
  tipo: "success" | "error" | "warning" | "info";
  duracion?: number;
}

interface ToastContainerProps {
  toasts: Toast[];
  onRemove: (id: string) => void;
}

export default function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
  return (
    <div className="fixed top-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onRemove={onRemove} />
      ))}
    </div>
  );
}

function ToastItem({ toast, onRemove }: { toast: Toast; onRemove: (id: string) => void }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setTimeout(() => setVisible(true), 10);
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(() => onRemove(toast.id), 300);
    }, toast.duracion || 4000);
    return () => clearTimeout(timer);
  }, [toast.id, onRemove, toast.duracion]);

  const colores = {
    success: { bg: "rgba(16,185,129,0.15)", border: "rgba(16,185,129,0.5)", icon: "✅", text: "#A7F3D0" },
    error: { bg: "rgba(239,68,68,0.15)", border: "rgba(239,68,68,0.5)", icon: "❌", text: "#FCA5A5" },
    warning: { bg: "rgba(245,158,11,0.15)", border: "rgba(245,158,11,0.5)", icon: "⚠️", text: "#FDE68A" },
    info: { bg: "rgba(59,130,246,0.15)", border: "rgba(59,130,246,0.5)", icon: "ℹ️", text: "#93C5FD" },
  };

  const color = colores[toast.tipo];

  return (
    <div
      className={`pointer-events-auto flex items-center gap-3 px-5 py-3 rounded-xl backdrop-blur-md transition-all duration-300 ${
        visible ? "opacity-100 translate-x-0" : "opacity-0 translate-x-8"
      }`}
      style={{
        background: color.bg,
        border: `1px solid ${color.border}`,
        boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
        minWidth: "300px",
        maxWidth: "450px",
      }}
    >
      <span className="text-xl">{color.icon}</span>
      <p className="flex-1 text-sm font-medium" style={{ color: color.text }}>
        {toast.mensaje}
      </p>
      <button
        onClick={() => {
          setVisible(false);
          setTimeout(() => onRemove(toast.id), 300);
        }}
        className="text-white/40 hover:text-white/80 transition-colors ml-2"
      >
        ×
      </button>
    </div>
  );
}