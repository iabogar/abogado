"use client";

import { useEffect, useRef, useState } from "react";

type Documento = {
  id: string;
  nombre: string;
  tipo: string;
  tamano_bytes: number;
  caracteres: number;
  created_at: string;
};

const ESTILO_ORO_3D = {
  background: "linear-gradient(180deg, #F3D46A 0%, #DDA632 55%, #B97F16 100%)",
  border: "1px solid #7A5210",
  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.55), 0 4px 0 #6B4509, 0 6px 12px rgba(0,0,0,0.35)",
  textShadow: "0 1px 2px rgba(0,0,0,0.45)",
};

const CLASES_BOTON_3D = "font-semibold text-white transition-all hover:scale-105 active:translate-y-0.5 disabled:opacity-50 disabled:hover:scale-100";

export default function SubirDocumentos({
  expedienteId,
  onUsar,
}: {
  expedienteId: string;
  onUsar?: (doc: { nombre: string; texto: string }) => void;
}) {
  const [documentos, setDocumentos] = useState<Documento[]>([]);
  const [subiendo, setSubiendo] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const token = () => (typeof window !== "undefined" ? localStorage.getItem("iabogar_token") : null);

  const cargar = async () => {
    const res = await fetch(`/api/v1/expedientes/${expedienteId}/documentos`, {
      headers: { Authorization: `Bearer ${token()}` },
    });
    const data = await res.json();
    if (res.ok) setDocumentos(data.documentos || []);
  };

  useEffect(() => {
    cargar().catch(() => setError("No se pudieron cargar los documentos."));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expedienteId]);

  const subir = async (archivo: File) => {
    setError("");
    setSubiendo(true);
    try {
      const form = new FormData();
      form.append("archivo", archivo);
      const res = await fetch(`/api/v1/expedientes/${expedienteId}/documentos`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token()}` },
        body: form,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "No se pudo subir el documento.");
      } else {
        await cargar();
      }
    } catch {
      setError("Error de conexión al subir el documento.");
    } finally {
      setSubiendo(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const usar = async (docId: string) => {
    if (!onUsar) return;
    setError("");
    try {
      const res = await fetch(`/api/v1/expedientes/${expedienteId}/documentos?docId=${docId}`, {
        headers: { Authorization: `Bearer ${token()}` },
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "No se pudo leer el documento.");
        return;
      }
      onUsar({ nombre: data.documento.nombre, texto: data.documento.texto });
    } catch {
      setError("Error de conexión al leer el documento.");
    }
  };

  const eliminar = async (docId: string) => {
    if (!confirm("¿Eliminar este documento del expediente?")) return;
    const res = await fetch(`/api/v1/expedientes/${expedienteId}/documentos?docId=${docId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token()}` },
    });
    if (res.ok) await cargar();
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4 mt-6">
      <div className="flex justify-between items-center mb-3">
        <div>
          <h3 className="text-amber-300 font-semibold">Documentos del expediente</h3>
          <p className="text-xs text-white/60">PDF, DOCX o TXT, máximo 4 MB. Se guarda solo el texto extraído.</p>
        </div>
        <label
          className={`px-4 py-2 rounded-xl text-sm cursor-pointer text-white ${CLASES_BOTON_3D} ${subiendo ? "opacity-50 pointer-events-none" : ""}`}
          style={ESTILO_ORO_3D}
        >
          {subiendo ? "Subiendo..." : "+ Subir documento"}
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.docx,.txt"
            className="hidden"
            onChange={(e) => {
              const archivo = e.target.files?.[0];
              if (archivo) subir(archivo);
            }}
          />
        </label>
      </div>

      {error && <p className="text-sm text-red-300 mb-2">{error}</p>}

      {documentos.length === 0 ? (
        <p className="text-sm text-white/50">Aún no hay documentos en este expediente.</p>
      ) : (
        <ul className="space-y-2">
          {documentos.map((d) => (
            <li key={d.id} className="flex justify-between items-center rounded-xl bg-white/5 px-3 py-2 text-sm">
              <span className="truncate">
                <span className="uppercase text-xs text-amber-300 mr-2">{d.tipo}</span>
                {d.nombre}
                <span className="text-white/50 text-xs ml-2">({d.caracteres.toLocaleString("es-CO")} caracteres)</span>
              </span>
              <span className="flex items-center gap-3 ml-3">
                {onUsar && (
                  <button onClick={() => usar(d.id)} className="text-xs text-amber-300 hover:text-amber-200">
                    Usar en investigación
                  </button>
                )}
                <button onClick={() => eliminar(d.id)} className="text-xs text-red-300 hover:text-red-200">
                  Eliminar
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
