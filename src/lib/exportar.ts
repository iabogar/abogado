import { jsPDF } from "jspdf";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
} from "docx";
import { saveAs } from "file-saver";

interface Expediente {
  id: string;
  numero: string;
  cliente: string;
  asunto: string;
  juzgado: string;
  ciudad: string;
  estado: string;
  created_at: string;
}

interface Fases {
  investigacion?: any;
  analisis?: any;
  redaccion?: any;
  revision?: any;
  presentacion?: any;
}

// ========== UTILIDADES DE TEXTO ==========

type Bloque = { tipo: "titulo" | "vineta" | "parrafo" | "vacio"; texto: string };

// Quita el formato Markdown y convierte cada línea en un bloque legible
function convertirBloques(texto: string): Bloque[] {
  const bloques: Bloque[] = [];
  for (const crudo of String(texto).split(/\r?\n/)) {
    const linea = crudo
      .replace(/\*\*(.+?)\*\*/g, "$1")
      .replace(/__(.+?)__/g, "$1")
      .replace(/`([^`]+)`/g, "$1")
      .trim();

    if (!linea) {
      if (bloques[bloques.length - 1]?.tipo !== "vacio") bloques.push({ tipo: "vacio", texto: "" });
      continue;
    }
    if (/^-{3,}$/.test(linea)) continue;

    const titulo = linea.match(/^#{1,6}\s+(.*)$/);
    if (titulo) {
      bloques.push({ tipo: "titulo", texto: titulo[1] });
      continue;
    }

    const vineta = linea.match(/^[-*•]\s+(.*)$/);
    if (vineta) {
      bloques.push({ tipo: "vineta", texto: vineta[1] });
      continue;
    }

    bloques.push({ tipo: "parrafo", texto: linea });
  }
  return bloques;
}

// Secciones del expediente que tienen contenido escrito
function seccionesConContenido(fases: Fases): [string, string][] {
  const todas: [string, unknown][] = [
    ["1. INVESTIGACIÓN", fases.investigacion?.contenido],
    ["2. ANÁLISIS JURÍDICO", fases.analisis?.contenido],
    ["3. DOCUMENTO REDACTADO", fases.redaccion?.cuerpo],
    ["4. INFORME DE REVISIÓN", fases.revision?.contenido],
    ["5. RESUMEN EJECUTIVO", fases.presentacion?.resumenEjecutivo],
  ];
  return todas.filter(
    (s): s is [string, string] => typeof s[1] === "string" && s[1].trim().length > 0
  );
}

// ========== EXPORTAR A PDF ==========
export async function exportarAPDF(expediente: Expediente, fases: Fases) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const maxWidth = pageWidth - margin * 2;
  const limite = pageHeight - 25;
  let y = 20;

  const nuevaPaginaSiHaceFalta = (alto: number) => {
    if (y + alto > limite) {
      doc.addPage();
      y = 20;
    }
  };

  // Encabezado
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("IAbogados", pageWidth / 2, y, { align: "center" });
  y += 8;
  doc.setFontSize(12);
  doc.text("Experiencia Inteligente en el Derecho", pageWidth / 2, y, { align: "center" });
  y += 15;

  // Línea separadora
  doc.setDrawColor(218, 165, 32);
  doc.setLineWidth(0.5);
  doc.line(margin, y, pageWidth - margin, y);
  y += 10;

  // Datos del expediente
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("EXPEDIENTE JURÍDICO", margin, y);
  y += 10;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  const datos = [
    `Número: ${expediente.numero}`,
    `Cliente: ${expediente.cliente}`,
    `Asunto: ${expediente.asunto}`,
    `Juzgado: ${expediente.juzgado || "N/A"}`,
    `Ciudad: ${expediente.ciudad || "N/A"}`,
    `Estado: ${expediente.estado}`,
    `Creado: ${new Date(expediente.created_at).toLocaleDateString("es-CO")}`,
  ];
  for (const linea of datos) {
    doc.text(linea, margin, y);
    y += 7;
  }
  y += 8;

  // Secciones con contenido
  for (const [titulo, contenido] of seccionesConContenido(fases)) {
    nuevaPaginaSiHaceFalta(20);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text(titulo, margin, y);
    y += 9;

    for (const b of convertirBloques(contenido)) {
      if (b.tipo === "vacio") {
        y += 3;
        continue;
      }

      if (b.tipo === "titulo") {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        y += 2;
        for (const l of doc.splitTextToSize(b.texto, maxWidth)) {
          nuevaPaginaSiHaceFalta(6);
          doc.text(l, margin, y);
          y += 6;
        }
        y += 1;
        continue;
      }

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      const esVineta = b.tipo === "vineta";
      const sangria = esVineta ? 6 : 0;
      const texto = esVineta ? `•  ${b.texto}` : b.texto;
      for (const l of doc.splitTextToSize(texto, maxWidth - sangria)) {
        nuevaPaginaSiHaceFalta(5);
        doc.text(l, margin + sangria, y);
        y += 5;
      }
      y += 1;
    }
    y += 8;
  }

  // Pie de página
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text(`IAbogados - ${expediente.numero} - Página ${i} de ${pageCount}`, pageWidth / 2, 290, { align: "center" });
  }

  // Guardar
  doc.save(`${expediente.numero}_${expediente.cliente.replace(/\s+/g, "_")}.pdf`);
}

// ========== EXPORTAR A WORD ==========
export async function exportarAWord(expediente: Expediente, fases: Fases) {
  const children: Paragraph[] = [];

  // Título
  children.push(
    new Paragraph({
      text: "IABOGADOS",
      heading: HeadingLevel.HEADING_1,
      alignment: AlignmentType.CENTER,
    }),
    new Paragraph({
      text: "Experiencia Inteligente en el Derecho",
      alignment: AlignmentType.CENTER,
    }),
    new Paragraph({ text: "" }),
    new Paragraph({
      text: "EXPEDIENTE JURÍDICO",
      heading: HeadingLevel.HEADING_2,
    })
  );

  // Datos del expediente
  children.push(
    new Paragraph({ text: `Número: ${expediente.numero}` }),
    new Paragraph({ text: `Cliente: ${expediente.cliente}` }),
    new Paragraph({ text: `Asunto: ${expediente.asunto}` }),
    new Paragraph({ text: `Juzgado: ${expediente.juzgado || "N/A"}` }),
    new Paragraph({ text: `Ciudad: ${expediente.ciudad || "N/A"}` }),
    new Paragraph({ text: `Estado: ${expediente.estado}` }),
    new Paragraph({ text: `Creado: ${new Date(expediente.created_at).toLocaleDateString("es-CO")}` }),
    new Paragraph({ text: "" })
  );

  // Secciones con contenido
  for (const [titulo, contenido] of seccionesConContenido(fases)) {
    children.push(new Paragraph({ text: titulo, heading: HeadingLevel.HEADING_2 }));

    for (const b of convertirBloques(contenido)) {
      if (b.tipo === "vacio") {
        children.push(new Paragraph({ text: "" }));
      } else if (b.tipo === "titulo") {
        children.push(
          new Paragraph({
            children: [new TextRun({ text: b.texto, bold: true })],
            heading: HeadingLevel.HEADING_3,
            spacing: { before: 200, after: 80 },
          })
        );
      } else if (b.tipo === "vineta") {
        children.push(
          new Paragraph({
            children: [new TextRun(b.texto)],
            bullet: { level: 0 },
            spacing: { after: 60 },
          })
        );
      } else {
        children.push(
          new Paragraph({
            children: [new TextRun(b.texto)],
            spacing: { after: 120 },
          })
        );
      }
    }
    children.push(new Paragraph({ text: "" }));
  }

  // Crear documento
  const doc = new Document({
    sections: [
      {
        properties: {},
        children,
      },
    ],
  });

  // Generar y descargar
  const blob = await Packer.toBlob(doc);
  saveAs(blob, `${expediente.numero}_${expediente.cliente.replace(/\s+/g, "_")}.docx`);
}
