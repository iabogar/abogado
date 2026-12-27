"use client";

import { useMemo, useState } from "react";
import type { LucideIcon } from "lucide-react";
import type { ImplementacionGenerador } from "@/lib/calculos/herramientas/tipos";
import type { Valores } from "@/lib/calculos/herramientas/util";
import type { HerramientaRegistrada } from "@/lib/calculos/herramientas/registro";
import { ETIQUETAS_AREA } from "@/lib/calculos/herramientas/registro";
import MarcoCalculadora, { ValorDestacado } from "./MarcoCalculadora";
import CamposHerramienta, { valoresIniciales } from "./CamposHerramienta";
import calc from "./Calculadora.module.css";
import herramientas from "./Herramientas.module.css";

interface Props {
  meta: HerramientaRegistrada;
  implementacion: ImplementacionGenerador;
  Icono: LucideIcon;
}

function escaparHtml(texto: string): string {
  return texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function documentoHtml(titulo: string, texto: string): string {
  const contenido = escaparHtml(texto).replace(/\r?\n/g, "<br />");
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8" />
<title>${escaparHtml(titulo)}</title>
<style>
  @page { margin: 2.5cm; }
  body { font-family: Georgia, "Times New Roman", serif; font-size: 12pt; line-height: 1.55; color: #111; }
  .contenido { white-space: normal; }
</style>
</head>
<body>
<div class="contenido">${contenido}</div>
</body>
</html>`;
}

async function copiarAlPortapapeles(texto: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(texto);
      return true;
    }
  } catch {
    /* continúa con el método alternativo */
  }
  try {
    const area = document.createElement("textarea");
    area.value = texto;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.focus();
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

export default function GeneradorDocumento({ meta, implementacion, Icono }: Props) {
  const [valores, setValores] = useState<Valores>(() => valoresIniciales(implementacion.campos));
  const [documentoEditado, setDocumentoEditado] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);

  const documentoGenerado = useMemo(
    () => implementacion.generar(valores),
    [implementacion, valores]
  );
  const documento = documentoEditado ?? documentoGenerado;

  const actualizar = (key: string, valor: string | boolean | string[]) => {
    setValores((previo) => ({ ...previo, [key]: valor }));
    setDocumentoEditado(null);
    setCopiado(false);
  };

  const copiar = async () => {
    const ok = await copiarAlPortapapeles(documento);
    if (ok) {
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 1800);
    }
  };

  const descargar = () => {
    const html = documentoHtml(meta.titulo, documento);
    const blob = new Blob([html], { type: "application/msword;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = `${implementacion.nombreArchivo ?? meta.id}.doc`;
    document.body.appendChild(enlace);
    enlace.click();
    document.body.removeChild(enlace);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const imprimir = () => {
    const html = documentoHtml(meta.titulo, documento);
    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    iframe.setAttribute("title", "Imprimir documento");
    iframe.srcdoc = html;
    iframe.onload = () => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } finally {
        window.setTimeout(() => iframe.remove(), 1200);
      }
    };
    document.body.appendChild(iframe);
  };

  return (
    <MarcoCalculadora
      titulo={meta.titulo}
      area={ETIQUETAS_AREA[meta.area]}
      Icono={Icono}
      subtitulo={meta.descripcion}
      amplio
      pantalla={
        <>
          <ValorDestacado
            etiqueta="Documento generado"
            valor={documentoEditado !== null ? "Vista previa editada" : "Vista previa editable"}
          />
          <p className={calc.descripcionResultado}>
            Completa los campos, edita el texto si lo necesitas y luego cópialo, descárgalo en
            formato .doc o imprímelo.
          </p>
        </>
      }
    >
      <CamposHerramienta
        campos={implementacion.campos}
        valores={valores}
        onChange={actualizar}
        idPrefijo={meta.id}
      />

      <div>
        <label className={calc.etiqueta} htmlFor={`${meta.id}-documento`}>
          Vista previa editable del documento
        </label>
        <textarea
          id={`${meta.id}-documento`}
          className={herramientas.documentoArea}
          value={documento}
          onChange={(e) => {
            setDocumentoEditado(e.target.value);
            setCopiado(false);
          }}
          spellCheck
          aria-describedby={`${meta.id}-documento-ayuda`}
        />
        <p id={`${meta.id}-documento-ayuda`} className={herramientas.contadorDocumento}>
          {documento.length} caracteres ·{" "}
          {documentoEditado !== null ? "editado manualmente" : "generado automáticamente"}
        </p>
      </div>

      <div className={herramientas.accionesDoc}>
        <button type="button" className={calc.botonCalcular} onClick={() => void copiar()}>
          {copiado ? "Texto copiado" : "Copiar texto"}
        </button>
        <button type="button" className={calc.botonSecundario} onClick={descargar}>
          Descargar .doc
        </button>
        <button type="button" className={calc.botonSecundario} onClick={imprimir}>
          Imprimir / PDF
        </button>
        {documentoEditado !== null && (
          <button
            type="button"
            className={calc.botonSecundario}
            onClick={() => setDocumentoEditado(null)}
          >
            Restablecer vista previa
          </button>
        )}
      </div>

      {implementacion.notas && implementacion.notas.length > 0 && (
        <div className={herramientas.notasHerramienta}>
          {implementacion.notas.map((nota, i) => (
            <p key={i}>{nota}</p>
          ))}
        </div>
      )}
    </MarcoCalculadora>
  );
}
