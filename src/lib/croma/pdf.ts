// Genera un reporte PDF profesional de una consulta a Croma.
// Se ejecuta en el navegador (solo cuando el usuario pulsa «Descargar PDF»)
// y usa la misma vista legible en español que se muestra en pantalla.
import { jsPDF } from "jspdf";
import type { ResultadoCroma } from "./tipos";
import {
  construirCamposParametros,
  construirResumenRadicado,
  construirVistaLegible,
  extraerDatosRespuesta,
  type CampoLegible,
  type ElementoLegible,
  type SeccionLegible,
} from "./legible";

export interface DatosPdfCroma {
  titulo: string;
  endpointNombre?: string;
  endpointId?: string;
  endpointPath?: string;
  pais?: string;
  servedFrom?: string;
  parametros: Record<string, unknown>;
  resultado: ResultadoCroma;
  fecha?: Date;
  requestId?: string;
}

type RGB = [number, number, number];

const ANCHO_PAGINA = 210;
const MARGEN = 15;
const ANCHO_CONTENIDO = ANCHO_PAGINA - MARGEN * 2;
const LIMITE = 275;
const Y_INICIO_SECUNDARIA = 23;

const NAVY: RGB = [7, 24, 43];
const ORO: RGB = [184, 134, 11];
const ORO_CLARO: RGB = [218, 165, 32];
const ORO_SUAVE: RGB = [228, 210, 164];
const ORO_FONDO: RGB = [252, 247, 233];
const TEXTO: RGB = [30, 36, 44];
const GRIS: RGB = [92, 100, 112];
const GRIS_CLARO: RGB = [244, 246, 249];
const BORDE: RGB = [220, 225, 232];
const AZUL_ENLACE: RGB = [29, 78, 137];
const BLANCO: RGB = [255, 255, 255];

function limpiar(texto: string): string {
  return String(texto ?? "")
    .replace(/\t/g, "  ")
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/[\u2013\u2014\u2212]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/[\u2022\u25CF\u25AA\u2023]/g, "-")
    .replace(/[\u2190-\u21FF]/g, "->")
    .replace(/\u00A0/g, " ")
    .replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF]/g, " ");
}

function dosDigitos(n: number): string {
  return String(n).padStart(2, "0");
}

function formatearFechaHora(fecha: Date): string {
  return `${dosDigitos(fecha.getDate())}/${dosDigitos(fecha.getMonth() + 1)}/${fecha.getFullYear()} ${dosDigitos(
    fecha.getHours()
  )}:${dosDigitos(fecha.getMinutes())}`;
}

const ETIQUETAS_MODALIDAD: Record<string, string> = {
  live: "Consulta en vivo",
  dataset: "Base de datos",
  lookup: "Consulta directa",
};

let logoCache: Promise<string | null> | null = null;

function cargarLogo(): Promise<string | null> {
  if (!logoCache) {
    logoCache = (async () => {
      try {
        const res = await fetch("/logo.jpeg");
        if (!res.ok) throw new Error("Logo no disponible");
        const blob = await res.blob();
        return await new Promise<string>((resolve, reject) => {
          const lector = new FileReader();
          lector.onload = () => resolve(String(lector.result));
          lector.onerror = () => reject(new Error("No se pudo leer el logo"));
          lector.readAsDataURL(blob);
        });
      } catch {
        logoCache = null;
        return null;
      }
    })();
  }
  return logoCache;
}

function nombreArchivoPdf(titulo: string, fecha: Date): string {
  const slug =
    titulo
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .toLowerCase()
      .slice(0, 60) || "consulta";
  const marca = `${fecha.getFullYear()}${dosDigitos(fecha.getMonth() + 1)}${dosDigitos(fecha.getDate())}-${dosDigitos(
    fecha.getHours()
  )}${dosDigitos(fecha.getMinutes())}`;
  return `IAbogados-Consulta-${slug}-${marca}.pdf`;
}

/** Genera y descarga el PDF de la consulta. */
export async function generarPdfCroma(datos: DatosPdfCroma): Promise<void> {
  const { resultado } = datos;
  if (!resultado.ok || resultado.response === undefined) {
    throw new Error("La consulta no tiene un resultado exitoso para exportar.");
  }

  const fecha = datos.fecha ?? new Date();
  const logo = await cargarLogo();
  const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
  let y = Y_INICIO_SECUNDARIA;

  const colorTexto = (c: RGB) => doc.setTextColor(c[0], c[1], c[2]);
  const colorRelleno = (c: RGB) => doc.setFillColor(c[0], c[1], c[2]);
  const colorTrazo = (c: RGB) => doc.setDrawColor(c[0], c[1], c[2]);

  const lineas = (texto: string, fuente: "normal" | "bold" | "italic", tamano: number, ancho: number): string[] => {
    doc.setFont("helvetica", fuente);
    doc.setFontSize(tamano);
    return doc.splitTextToSize(limpiar(texto), ancho) as string[];
  };

  const dibujarEncabezadoSecundario = () => {
    colorRelleno(NAVY);
    doc.rect(0, 0, ANCHO_PAGINA, 12, "F");
    colorRelleno(ORO_CLARO);
    doc.rect(0, 12, ANCHO_PAGINA, 0.8, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.6);
    colorTexto(BLANCO);
    doc.text("IAbogados", MARGEN, 7.8);
    doc.setFont("helvetica", "normal");
    colorTexto(ORO_SUAVE);
    doc.text("·  Consultas con IAbogados", MARGEN + 19, 7.8);
    doc.text("Reporte de consulta", ANCHO_PAGINA - MARGEN, 7.8, { align: "right" });
  };

  const nuevaPagina = () => {
    doc.addPage();
    dibujarEncabezadoSecundario();
    y = Y_INICIO_SECUNDARIA;
  };

  const asegurar = (alto: number) => {
    if (y + alto > LIMITE) nuevaPagina();
  };

  // ===== Portada / encabezado principal =====
  const dibujarPortada = () => {
    colorRelleno(NAVY);
    doc.rect(0, 0, ANCHO_PAGINA, 34, "F");
    colorRelleno(ORO_CLARO);
    doc.rect(0, 34, ANCHO_PAGINA, 1, "F");

    colorRelleno(BLANCO);
    doc.roundedRect(MARGEN, 5.5, 23, 23, 3, 3, "F");
    let logoPuesto = false;
    if (logo) {
      try {
        doc.addImage(logo, "JPEG", MARGEN + 1.5, 7, 20, 20);
        logoPuesto = true;
      } catch {
        logoPuesto = false;
      }
    }
    if (!logoPuesto) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(13);
      colorTexto(ORO);
      doc.text("IA", MARGEN + 11.5, 19.2, { align: "center" });
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    colorTexto(BLANCO);
    doc.text("IAbogados", MARGEN + 29, 16.5);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    colorTexto(ORO_SUAVE);
    doc.text("Experiencia Inteligente en el Derecho", MARGEN + 29.5, 22.5);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    colorTexto(ORO_SUAVE);
    doc.text("REPORTE DE CONSULTA", ANCHO_PAGINA - MARGEN, 15, { align: "right", charSpace: 0.3 });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.6);
    colorTexto(BLANCO);
    doc.text("Consultas con IAbogados", ANCHO_PAGINA - MARGEN, 21.4, { align: "right" });

    y = 44.5;
  };

  const tituloSeccion = (texto: string) => {
    asegurar(13);
    colorRelleno(ORO_CLARO);
    doc.roundedRect(MARGEN, y - 3.7, 1.7, 5.2, 0.6, 0.6, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    colorTexto(NAVY);
    doc.text(limpiar(texto), MARGEN + 4.2, y);
    y += 2.4;
    colorTrazo(BORDE);
    doc.setLineWidth(0.3);
    doc.line(MARGEN, y, ANCHO_PAGINA - MARGEN, y);
    y += 4.8;
  };

  // ===== Campos etiqueta / valor =====
  const medirAltoCampo = (campo: CampoLegible, ancho: number, anchoEtiqueta: number): number => {
    const padX = 1.5;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.8);
    const lineasEtiqueta = doc.splitTextToSize(limpiar(campo.etiqueta), anchoEtiqueta - padX * 2) as string[];
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.2);
    const lineasValor = doc.splitTextToSize(limpiar(campo.valor), ancho - anchoEtiqueta - padX) as string[];
    return Math.max(lineasEtiqueta.length * 4.1, lineasValor.length * 4.55) + 3.2;
  };

  const dibujarCampo = (
    campo: CampoLegible,
    x: number,
    ancho: number,
    anchoEtiqueta: number,
    conLinea = true
  ) => {
    const padX = 1.5;
    const anchoValor = Math.max(20, ancho - anchoEtiqueta - padX);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.8);
    const etiquetaLimpia = limpiar(campo.etiqueta);
    const lineasEtiqueta = doc.splitTextToSize(etiquetaLimpia, anchoEtiqueta - padX * 2) as string[];
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.2);
    const lineasValor = doc.splitTextToSize(limpiar(campo.valor), anchoValor) as string[];
    const alto = Math.max(lineasEtiqueta.length * 4.1, lineasValor.length * 4.55) + 3.2;
    const altoPagina = LIMITE - Y_INICIO_SECUNDARIA;

    const dibujarTramo = (etiquetaTramo: string[], valorTramo: string[]) => {
      const top = y;
      const altoTramo = Math.max(etiquetaTramo.length * 4.1, valorTramo.length * 4.55) + 3.2;

      let yy = top + 2.4;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.8);
      colorTexto(GRIS);
      etiquetaTramo.forEach((linea) => {
        doc.text(linea, x + padX, yy);
        yy += 4.1;
      });

      let yv = top + 2.4;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.2);
      colorTexto(campo.url ? AZUL_ENLACE : TEXTO);
      valorTramo.forEach((linea) => {
        doc.text(linea, x + anchoEtiqueta, yv);
        yv += 4.55;
      });

      if (conLinea) {
        colorTrazo(BORDE);
        doc.setLineWidth(0.2);
        doc.line(x, top + altoTramo - 1, x + ancho, top + altoTramo - 1);
      }
      y = top + altoTramo;
    };

    // Campo normal: si no cabe en lo que queda de página, pasa completo a la siguiente.
    if (alto <= altoPagina) {
      if (y + alto > LIMITE) nuevaPagina();
      dibujarTramo(lineasEtiqueta, lineasValor);
      return;
    }

    // Campo muy extenso: se reparte entre varias páginas sin desbordar el pie.
    if (y + Math.min(alto, altoPagina * 0.5) > LIMITE) nuevaPagina();
    const lineasPorPagina = Math.max(1, Math.floor((altoPagina - 3.4) / 4.55));
    let restantes = lineasValor;
    let primera = true;
    while (restantes.length > 0) {
      const disponible = LIMITE - y;
      const caben = Math.floor((disponible - 3.4) / 4.55);
      if (caben < 4) {
        if (y > Y_INICIO_SECUNDARIA + 0.5) {
          nuevaPagina();
          continue;
        }
      }
      const cantidad = Math.min(restantes.length, caben < 4 ? lineasPorPagina : Math.max(1, caben));
      const tramo = restantes.slice(0, cantidad);
      restantes = restantes.slice(cantidad);

      let etiquetaTramo: string[] = [];
      if (primera) {
        etiquetaTramo = lineasEtiqueta.slice(0, Math.max(1, cantidad));
      } else if (etiquetaLimpia) {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(7.8);
        etiquetaTramo = doc.splitTextToSize(`${etiquetaLimpia} (continuación)`, anchoEtiqueta - padX * 2) as string[];
      }
      dibujarTramo(etiquetaTramo, tramo);
      primera = false;
      if (restantes.length > 0) nuevaPagina();
    }
  };

  const dibujarCampos = (campos: CampoLegible[], x: number, ancho: number, anchoEtiqueta: number, conLinea = true) => {
    for (const campo of campos) dibujarCampo(campo, x, ancho, anchoEtiqueta, conLinea);
  };

  const dibujarNota = (texto: string) => {
    const ls = lineas(texto, "italic", 7.8, ANCHO_CONTENIDO - 4);
    if (ls.length === 0) return;
    asegurar(ls.length * 4 + 3);
    doc.setFont("helvetica", "italic");
    doc.setFontSize(7.8);
    colorTexto(ORO);
    ls.forEach((linea) => {
      if (y + 4 > LIMITE) nuevaPagina();
      doc.text(linea, MARGEN + 1, y + 2.5);
      y += 4;
    });
    y += 1.5;
  };

  // ===== Listas =====
  const dibujarElementoComoLista = (elemento: ElementoLegible, indice: number, total: number) => {
    const x = MARGEN;
    const ancho = ANCHO_CONTENIDO;
    const pad = 4;
    const xTexto = x + pad + 1.5;
    const anchoTexto = ancho - pad * 2 - 1.5;
    const anchoEtiqueta = 42;
    const titulo = `${indice + 1}. ${elemento.titulo}`;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    const lineasTitulo = doc.splitTextToSize(limpiar(titulo), ancho - pad * 2 - 2) as string[];
    const altoTitulo = lineasTitulo.length * 4.8 + 2.8;
    const altosCampos = elemento.campos.map((campo) => medirAltoCampo(campo, anchoTexto, anchoEtiqueta));
    const altoCampos = altosCampos.reduce((a, b) => a + b, 0);
    const altoTotal = 3.2 + altoTitulo + altoCampos + 2.6;
    const cabeEnUnaPagina = altoTotal <= LIMITE - Y_INICIO_SECUNDARIA - 2;

    if (cabeEnUnaPagina) {
      if (y + altoTotal > LIMITE) nuevaPagina();
      const inicio = y;
      colorRelleno(GRIS_CLARO);
      colorTrazo(BORDE);
      doc.setLineWidth(0.25);
      doc.roundedRect(x, inicio, ancho, altoTotal, 2, 2, "FD");
      colorRelleno(ORO_CLARO);
      doc.rect(x, inicio + 2.2, 1.1, altoTotal - 4.4, "F");

      let yy = inicio + 3.2 + 3.5;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.5);
      colorTexto(NAVY);
      lineasTitulo.forEach((linea) => {
        doc.text(linea, x + pad + 1.5, yy);
        yy += 4.8;
      });

      y = inicio + 3.2 + altoTitulo;
      for (const campo of elemento.campos) {
        dibujarCampo(campo, xTexto, anchoTexto, anchoEtiqueta, true);
      }
      y = inicio + altoTotal + 2.4;
    } else {
      // Elemento muy largo: se reparte entre páginas sin recuadro.
      asegurar(12);
      colorRelleno(ORO_CLARO);
      doc.rect(x, y + 0.6, 1.2, 4.2, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.8);
      colorTexto(NAVY);
      let yy = y + 4.4;
      lineasTitulo.forEach((linea) => {
        if (y + 6 > LIMITE) {
          nuevaPagina();
          yy = y + 4.4;
        }
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9.8);
        colorTexto(NAVY);
        doc.text(linea, x + 3.2, yy);
        yy += 4.8;
        y = yy - 3.4;
      });
      y += 1.6;
      for (const campo of elemento.campos) {
        dibujarCampo(campo, x + 3.2, ancho - 6.4, anchoEtiqueta, true);
      }
      y += 2.6;
    }

    if (indice + 1 < total) y += 0.2;
  };

  const prepararTitulo = (minimo: number) => {
    if (y + minimo > LIMITE) nuevaPagina();
  };

  const dibujarSeccion = (seccion: SeccionLegible) => {
    if (seccion.tipo === "campos" && seccion.campos && seccion.campos.length > 0) {
      prepararTitulo(34);
      tituloSeccion(seccion.titulo);
      dibujarCampos(seccion.campos, MARGEN, ANCHO_CONTENIDO, 50, true);
      y += 2.4;
    } else if (seccion.tipo === "lista" && seccion.elementos && seccion.elementos.length > 0) {
      prepararTitulo(42);
      tituloSeccion(seccion.titulo);
      seccion.elementos.forEach((elemento, i) => dibujarElementoComoLista(elemento, i, seccion.elementos!.length));
      y += 1.2;
    } else if (seccion.tipo === "listaSimple" && seccion.valores && seccion.valores.length > 0) {
      prepararTitulo(30);
      tituloSeccion(seccion.titulo);
      for (const valor of seccion.valores) {
        const ls = lineas(valor, "normal", 9.2, ANCHO_CONTENIDO - 6);
        if (y + ls.length * 4.5 > LIMITE) nuevaPagina();
        colorRelleno(ORO_CLARO);
        doc.circle(MARGEN + 2, y + 2.2, 0.7, "F");
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.2);
        colorTexto(TEXTO);
        let yy = y + 3.4;
        ls.forEach((linea) => {
          if (y + 5 > LIMITE) {
            nuevaPagina();
            yy = y + 3.4;
          }
          doc.text(linea, MARGEN + 5.2, yy);
          yy += 4.5;
          y = yy - 3.4;
        });
        y += 3.2;
      }
      y += 1;
    } else if (seccion.tipo === "texto" && seccion.texto) {
      prepararTitulo(30);
      tituloSeccion(seccion.titulo);
      const ls = lineas(seccion.texto, "normal", 9.3, ANCHO_CONTENIDO);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.3);
      colorTexto(TEXTO);
      for (const linea of ls) {
        if (y + 5 > LIMITE) {
          nuevaPagina();
          doc.setFont("helvetica", "normal");
          doc.setFontSize(9.3);
          colorTexto(TEXTO);
        }
        doc.text(linea, MARGEN, y + 3.6);
        y += 4.7;
      }
      y += 3;
    }

    if (seccion.nota) dibujarNota(seccion.nota);
  };

  // ===== Resumen especial de la consulta por radicado =====
  const dibujarResumenRadicado = (datosRadicado: unknown): boolean => {
    const resumen = construirResumenRadicado(datosRadicado);
    if (!resumen) return false;

    tituloSeccion("Resumen del proceso");

    if (!resumen.encontrado) {
      const mensaje =
        "La consulta respondió correctamente, pero no encontró un proceso registrado con ese radicado en la Rama Judicial.";
      const ls = lineas(mensaje, "normal", 9.3, ANCHO_CONTENIDO - 8);
      const alto = ls.length * 4.7 + 7;
      asegurar(alto + 3);
      const top = y;
      colorRelleno(ORO_FONDO);
      colorTrazo(ORO_SUAVE);
      doc.setLineWidth(0.3);
      doc.roundedRect(MARGEN, top, ANCHO_CONTENIDO, alto, 2, 2, "FD");
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.3);
      colorTexto(TEXTO);
      let yy = top + 6;
      ls.forEach((linea) => {
        doc.text(linea, MARGEN + 4, yy);
        yy += 4.7;
      });
      y = top + alto + 4;
      return true;
    }

    const campos: CampoLegible[] = [
      { etiqueta: "Despacho", valor: resumen.despacho || "No registra" },
      { etiqueta: "Departamento", valor: resumen.departamento || "No registra" },
      { etiqueta: "Fecha de inicio", valor: resumen.fechaInicio || "No registra" },
      { etiqueta: "Última actuación", valor: resumen.ultimaActuacion || "No registra" },
      { etiqueta: "Partes", valor: resumen.partes || "No registra" },
      { etiqueta: "Actuaciones", valor: `${resumen.totalMostradas} de ${resumen.totalActuaciones}` },
    ];

    const altoCampos = campos.reduce((total, campo) => total + medirAltoCampo(campo, ANCHO_CONTENIDO - 8, 44), 0);
    const altoCaja = altoCampos + 4;
    if (altoCaja <= LIMITE - Y_INICIO_SECUNDARIA - 2) {
      if (y + altoCaja > LIMITE) nuevaPagina();
      const top = y;
      colorRelleno(ORO_FONDO);
      colorTrazo(ORO_SUAVE);
      doc.setLineWidth(0.3);
      doc.roundedRect(MARGEN, top, ANCHO_CONTENIDO, altoCaja, 2, 2, "FD");
      y = top + 2;
      for (const campo of campos) {
        dibujarCampo(campo, MARGEN + 2.5, ANCHO_CONTENIDO - 5, 44, false);
      }
      y = top + altoCaja + 5;
    } else {
      // El resumen no cabe en una página: se dibujan los campos paginados, sin recuadro.
      dibujarCampos(campos, MARGEN, ANCHO_CONTENIDO, 44, true);
      y += 4;
    }

    if (resumen.actuaciones.length > 0) {
      asegurar(10);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.6);
      colorTexto(NAVY);
      doc.text("Actuaciones", MARGEN, y + 2);
      y += 6.5;

      resumen.actuaciones.forEach((actuacion, i) => {
        const encabezado = [`#${actuacion.numero}`, actuacion.fecha, actuacion.tipo].filter(Boolean).join("   ·   ");
        const lineasEncabezado = lineas(encabezado, "bold", 8.8, ANCHO_CONTENIDO - 4);
        const lineasNota = actuacion.nota ? lineas(actuacion.nota, "normal", 9, ANCHO_CONTENIDO - 4) : [];
        const alto = lineasEncabezado.length * 4.4 + lineasNota.length * 4.4 + 3.6;

        if (y + Math.min(alto, 20) > LIMITE && alto <= LIMITE - Y_INICIO_SECUNDARIA) nuevaPagina();

        doc.setFont("helvetica", "bold");
        doc.setFontSize(8.8);
        colorTexto(NAVY);
        for (const linea of lineasEncabezado) {
          if (y + 5 > LIMITE) nuevaPagina();
          doc.setFont("helvetica", "bold");
          doc.setFontSize(8.8);
          colorTexto(NAVY);
          doc.text(linea, MARGEN + 1, y + 3.2);
          y += 4.4;
        }
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        colorTexto(TEXTO);
        for (const linea of lineasNota) {
          if (y + 5 > LIMITE) {
            nuevaPagina();
            doc.setFont("helvetica", "normal");
            doc.setFontSize(9);
            colorTexto(TEXTO);
          }
          doc.text(linea, MARGEN + 1, y + 3.2);
          y += 4.4;
        }
        y += 2.2;
        if (i + 1 < resumen.actuaciones.length) {
          colorTrazo(BORDE);
          doc.setLineWidth(0.2);
          doc.line(MARGEN, y - 0.6, ANCHO_PAGINA - MARGEN, y - 0.6);
          y += 1.6;
        }
      });

      if (resumen.totalActuaciones > resumen.totalMostradas) {
        dibujarNota(
          `Se muestran ${resumen.totalMostradas} de ${resumen.totalActuaciones} actuaciones. El resto está disponible en el JSON original.`
        );
      }
    }
    y += 2;
    return true;
  };

  // ===== Construcción del documento =====
  dibujarPortada();

  // Título del reporte
  const titulo = datos.titulo || datos.endpointNombre || "Consulta con IAbogados";
  const lineasTitulo = lineas(titulo, "bold", 17, ANCHO_CONTENIDO);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  colorTexto(NAVY);
  for (const linea of lineasTitulo) {
    asegurar(8.5);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(17);
    colorTexto(NAVY);
    doc.text(linea, MARGEN, y + 2);
    y += 7.6;
  }
  y += 1.2;

  if (datos.endpointNombre && datos.endpointNombre !== titulo) {
    const ls = lineas(datos.endpointNombre, "normal", 10, ANCHO_CONTENIDO);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    colorTexto(GRIS);
    for (const linea of ls) {
      asegurar(6);
      doc.text(linea, MARGEN, y + 2);
      y += 5;
    }
    y += 0.8;
  }

  // Línea de metadatos
  const metaPartes: string[] = [`Generado: ${formatearFechaHora(fecha)}`];
  if (datos.pais) metaPartes.push(`País: ${datos.pais}`);
  if (datos.servedFrom) metaPartes.push(ETIQUETAS_MODALIDAD[datos.servedFrom] ?? datos.servedFrom);
  if (datos.endpointId) metaPartes.push(`Servicio: ${datos.endpointId}`);
  const lineaMeta = metaPartes.join("   ·   ");
  const lsMeta = lineas(lineaMeta, "normal", 8.2, ANCHO_CONTENIDO);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.2);
  colorTexto(GRIS);
  for (const linea of lsMeta) {
    asegurar(5);
    doc.text(linea, MARGEN, y + 2.2);
    y += 4.4;
  }
  if (datos.endpointPath) {
    const lsRuta = lineas(`POST ${datos.endpointPath}`, "normal", 7.8, ANCHO_CONTENIDO);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.8);
    colorTexto(GRIS);
    for (const linea of lsRuta) {
      asegurar(5);
      doc.text(linea, MARGEN, y + 2.2);
      y += 4.2;
    }
  }

  y += 1.6;
  colorTrazo(ORO_CLARO);
  doc.setLineWidth(0.6);
  doc.line(MARGEN, y, ANCHO_PAGINA - MARGEN, y);
  y += 8;

  // Parámetros de la consulta
  tituloSeccion("Parámetros de la consulta");
  const parametros = construirCamposParametros(datos.parametros ?? {});
  if (parametros.length === 0) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    colorTexto(GRIS);
    doc.text("Sin parámetros de entrada.", MARGEN, y + 2);
    y += 7;
  } else {
    dibujarCampos(parametros, MARGEN, ANCHO_CONTENIDO, 50, true);
    y += 4;
  }

  // Resultado de la consulta
  tituloSeccion("Resultado de la consulta");
  const datosRespuesta = extraerDatosRespuesta(resultado.response);
  const esRadicado =
    resultado.endpoint?.id === "rama-judicial-cases-by-radicado" || datos.endpointId === "rama-judicial-cases-by-radicado";

  if (esRadicado) {
    const dibujado = dibujarResumenRadicado(datosRespuesta);
    const secciones = construirVistaLegible(datosRespuesta, {
      maxElementos: 250,
      maxLongitudTexto: 12000,
      excluir: ["found", "primary_case", "actions"],
      sinMensajeVacio: true,
    });
    if (dibujado) y += 2;
    for (const seccion of secciones) dibujarSeccion(seccion);
  } else {
    const secciones = construirVistaLegible(datosRespuesta, {
      maxElementos: 250,
      maxLongitudTexto: 12000,
    });
    for (const seccion of secciones) dibujarSeccion(seccion);
  }

  // Nota legal y trazabilidad
  const nota =
    "Documento generado automáticamente por IAbogados con información de fuentes públicas. Verifique los datos en la fuente oficial antes de basar en ellos una decisión jurídica." +
    (datos.requestId ? ` Identificador de la solicitud: ${datos.requestId}.` : "");
  const lsNota = lineas(nota, "italic", 7.8, ANCHO_CONTENIDO - 8);
  const altoNota = lsNota.length * 3.9 + 7;
  if (y + altoNota + 4 > LIMITE) nuevaPagina();
  colorRelleno(GRIS_CLARO);
  colorTrazo(BORDE);
  doc.setLineWidth(0.25);
  doc.roundedRect(MARGEN, y + 1, ANCHO_CONTENIDO, altoNota, 2, 2, "FD");
  doc.setFont("helvetica", "italic");
  doc.setFontSize(7.8);
  colorTexto(GRIS);
  let yNota = y + 5.2;
  lsNota.forEach((linea) => {
    doc.text(linea, MARGEN + 4, yNota);
    yNota += 3.9;
  });
  y += altoNota + 2;

  // Pie de página en todas las hojas
  const totalPaginas = doc.getNumberOfPages();
  for (let i = 1; i <= totalPaginas; i++) {
    doc.setPage(i);
    colorTrazo(ORO_CLARO);
    doc.setLineWidth(0.35);
    doc.line(MARGEN, 282, ANCHO_PAGINA - MARGEN, 282);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    colorTexto(GRIS);
    doc.text("IAbogados  ·  Consultas con IAbogados", MARGEN, 287);
    doc.text(`Página ${i} de ${totalPaginas}`, ANCHO_PAGINA - MARGEN, 287, { align: "right" });
  }

  doc.save(nombreArchivoPdf(titulo, fecha));
}
