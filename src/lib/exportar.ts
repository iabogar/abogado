import { jsPDF } from "jspdf";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  PageBreak,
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

// ========== EXPORTAR A PDF ==========
export async function exportarAPDF(expediente: Expediente, fases: Fases) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  const maxWidth = pageWidth - margin * 2;
  let y = 20;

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
  doc.text(`Número: ${expediente.numero}`, margin, y);
  y += 7;
  doc.text(`Cliente: ${expediente.cliente}`, margin, y);
  y += 7;
  doc.text(`Asunto: ${expediente.asunto}`, margin, y);
  y += 7;
  doc.text(`Juzgado: ${expediente.juzgado || "N/A"}`, margin, y);
  y += 7;
  doc.text(`Ciudad: ${expediente.ciudad || "N/A"}`, margin, y);
  y += 7;
  doc.text(`Estado: ${expediente.estado}`, margin, y);
  y += 7;
  doc.text(`Creado: ${new Date(expediente.created_at).toLocaleDateString("es-CO")}`, margin, y);
  y += 15;

  // Fase 1: Investigación
  if (fases.investigacion?.contenido) {
    if (y > 250) { doc.addPage(); y = 20; }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text("1. INVESTIGACIÓN", margin, y);
    y += 8;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    const lines = doc.splitTextToSize(fases.investigacion.contenido, maxWidth);
    doc.text(lines, margin, y);
    y += lines.length * 5 + 10;
  }

  // Fase 2: Análisis
  if (fases.analisis?.contenido) {
    if (y > 250) { doc.addPage(); y = 20; }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text("2. ANÁLISIS JURÍDICO", margin, y);
    y += 8;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    const lines = doc.splitTextToSize(fases.analisis.contenido, maxWidth);
    doc.text(lines, margin, y);
    y += lines.length * 5 + 10;
  }

  // Fase 3: Redacción
  if (fases.redaccion?.cuerpo) {
    if (y > 250) { doc.addPage(); y = 20; }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text("3. DOCUMENTO REDACTADO", margin, y);
    y += 8;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    const lines = doc.splitTextToSize(fases.redaccion.cuerpo, maxWidth);
    doc.text(lines, margin, y);
    y += lines.length * 5 + 10;
  }

  // Fase 4: Revisión
  if (fases.revision?.contenido) {
    if (y > 250) { doc.addPage(); y = 20; }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text("4. INFORME DE REVISIÓN", margin, y);
    y += 8;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    const lines = doc.splitTextToSize(fases.revision.contenido, maxWidth);
    doc.text(lines, margin, y);
    y += lines.length * 5 + 10;
  }

  // Fase 5: Presentación
  if (fases.presentacion?.resumenEjecutivo) {
    if (y > 250) { doc.addPage(); y = 20; }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text("5. RESUMEN EJECUTIVO", margin, y);
    y += 8;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    const lines = doc.splitTextToSize(fases.presentacion.resumenEjecutivo, maxWidth);
    doc.text(lines, margin, y);
    y += lines.length * 5 + 10;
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

  // Fase 1: Investigación
  if (fases.investigacion?.contenido) {
    children.push(
      new Paragraph({
        text: "1. INVESTIGACIÓN",
        heading: HeadingLevel.HEADING_2,
      }),
      new Paragraph({ text: fases.investigacion.contenido }),
      new Paragraph({ text: "" })
    );
  }

  // Fase 2: Análisis
  if (fases.analisis?.contenido) {
    children.push(
      new Paragraph({
        text: "2. ANÁLISIS JURÍDICO",
        heading: HeadingLevel.HEADING_2,
      }),
      new Paragraph({ text: fases.analisis.contenido }),
      new Paragraph({ text: "" })
    );
  }

  // Fase 3: Redacción
  if (fases.redaccion?.cuerpo) {
    children.push(
      new Paragraph({
        text: "3. DOCUMENTO REDACTADO",
        heading: HeadingLevel.HEADING_2,
      }),
      new Paragraph({ text: fases.redaccion.cuerpo }),
      new Paragraph({ text: "" })
    );
  }

  // Fase 4: Revisión
  if (fases.revision?.contenido) {
    children.push(
      new Paragraph({
        text: "4. INFORME DE REVISIÓN",
        heading: HeadingLevel.HEADING_2,
      }),
      new Paragraph({ text: fases.revision.contenido }),
      new Paragraph({ text: "" })
    );
  }

  // Fase 5: Presentación
  if (fases.presentacion?.resumenEjecutivo) {
    children.push(
      new Paragraph({
        text: "5. RESUMEN EJECUTIVO",
        heading: HeadingLevel.HEADING_2,
      }),
      new Paragraph({ text: fases.presentacion.resumenEjecutivo }),
      new Paragraph({ text: "" })
    );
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