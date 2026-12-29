import { AgendaEvento, ahoraColombia, parseFechaColombia, TIPOS_EVENTO } from "@/lib/agenda";

function escaparICS(texto: string): string {
  return String(texto || "")
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

function desescaparICS(texto: string): string {
  return String(texto || "")
    .replace(/\\n/gi, "\n")
    .replace(/\\,/g, ",")
    .replace(/\\;/g, ";")
    .replace(/\\\\/g, "\\");
}

function compactoUTC(fechaLocal: string): string {
  const d = parseFechaColombia(fechaLocal);
  return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function compactoLocal(fechaLocal: string): string {
  return fechaLocal.replace(/[-:]/g, "").slice(0, 13) + "00";
}

/** Genera un archivo .ics compatible con Google Calendar, Outlook y Apple Calendar. */
export function generarICS(eventos: AgendaEvento[], nombreCalendario = "Agenda IAbogados"): string {
  const lineas: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//IAbogados//Agenda Juridica//ES",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escaparICS(nombreCalendario)}`,
    "X-WR-TIMEZONE:America/Bogota",
  ];
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  for (const ev of eventos) {
    if (ev.estado === "cancelado") continue;
    const tipo = TIPOS_EVENTO[ev.tipo]?.label || ev.tipo;
    const descripcion = [
      ev.descripcion,
      `Tipo: ${tipo}`,
      ev.expediente_id ? `Expediente: ${ev.expediente_id}` : "",
      ev.contraparte ? `Contraparte: ${ev.contraparte}` : "",
      ev.radicado ? `Radicado: ${ev.radicado}` : "",
      ev.enlace_virtual ? `Enlace virtual: ${ev.enlace_virtual}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    const ubicacion = [ev.ubicacion, ev.direccion].filter(Boolean).join(" - ");
    lineas.push("BEGIN:VEVENT");
    lineas.push(`UID:${ev.id}@iabogados`);
    lineas.push(`DTSTAMP:${stamp}`);
    if (Number(ev.todo_el_dia) === 1) {
      const inicio = ev.fecha_inicio.slice(0, 10).replace(/-/g, "");
      const finBase = ev.fecha_fin.slice(0, 10);
      const fin = new Date(new Date(`${finBase}T00:00:00Z`).getTime() + 86400000)
        .toISOString()
        .slice(0, 10)
        .replace(/-/g, "");
      lineas.push(`DTSTART;VALUE=DATE:${inicio}`);
      lineas.push(`DTEND;VALUE=DATE:${fin}`);
    } else {
      lineas.push(`DTSTART:${compactoUTC(ev.fecha_inicio)}`);
      lineas.push(`DTEND:${compactoUTC(ev.fecha_fin)}`);
    }
    lineas.push(`SUMMARY:${escaparICS(ev.titulo)}`);
    if (descripcion) lineas.push(`DESCRIPTION:${escaparICS(descripcion)}`);
    if (ubicacion) lineas.push(`LOCATION:${escaparICS(ubicacion)}`);
    if (ev.enlace_virtual) lineas.push(`URL:${escaparICS(ev.enlace_virtual)}`);
    lineas.push(`CATEGORIES:${escaparICS(tipo)}`);
    lineas.push(`STATUS:${ev.estado === "cumplido" ? "CONFIRMED" : "TENTATIVE"}`);
    lineas.push("END:VEVENT");
  }
  lineas.push("END:VCALENDAR");
  return lineas.join("\r\n") + "\r\n";
}

export interface EventoImportadoICS {
  titulo: string;
  descripcion: string;
  ubicacion: string;
  enlace_virtual: string;
  fecha_inicio: string;
  fecha_fin: string;
  todo_el_dia: boolean;
}

function desdoblar(texto: string): string[] {
  const crudo = texto.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const lineas: string[] = [];
  for (const linea of crudo.split("\n")) {
    if (/^[ \t]/.test(linea) && lineas.length > 0) {
      lineas[lineas.length - 1] += linea.slice(1);
    } else if (linea.trim() !== "") {
      lineas.push(linea);
    }
  }
  return lineas;
}

function parsearValorFecha(propiedad: string): { valor: string; soloFecha: boolean } | null {
  const idx = propiedad.indexOf(":");
  if (idx < 0) return null;
  const params = propiedad.slice(0, idx).toUpperCase();
  const valor = propiedad.slice(idx + 1).trim();
  if (!valor) return null;
  if (params.includes("VALUE=DATE") || /^\d{8}$/.test(valor)) {
    if (/^\d{8}$/.test(valor)) {
      return { valor: `${valor.slice(0, 4)}-${valor.slice(4, 6)}-${valor.slice(6, 8)}`, soloFecha: true };
    }
    return { valor: valor.slice(0, 10), soloFecha: true };
  }
  const m = valor.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})?(Z)?$/);
  if (!m) {
    const d = new Date(valor);
    if (Number.isNaN(d.getTime())) return null;
    return { valor: ahoraColombia(d), soloFecha: false };
  }
  const [, y, mo, d, h, mi, s, z] = m;
  if (z) {
    const fecha = new Date(Date.UTC(Number(y), Number(mo) - 1, Number(d), Number(h), Number(mi), Number(s || "0")));
    return { valor: ahoraColombia(fecha), soloFecha: false };
  }
  return { valor: `${y}-${mo}-${d}T${h}:${mi}`, soloFecha: false };
}

/** Extrae los VEVENT de un archivo .ics exportado de Google, Outlook o Apple. */
export function parsearICS(texto: string): EventoImportadoICS[] {
  const lineas = desdoblar(texto || "");
  const eventos: EventoImportadoICS[] = [];
  let actual: Record<string, string> | null = null;
  for (const linea of lineas) {
    const mayus = linea.toUpperCase();
    if (mayus === "BEGIN:VEVENT") {
      actual = {};
      continue;
    }
    if (mayus === "END:VEVENT") {
      if (actual) {
        const inicio = actual.DTSTART ? parsearValorFecha(actual.DTSTART) : null;
        const fin = actual.DTEND ? parsearValorFecha(actual.DTEND) : null;
        if (inicio && actual.SUMMARY) {
          const todoElDia = inicio.soloFecha;
          let fechaInicio: string;
          let fechaFin: string;
          if (todoElDia) {
            fechaInicio = `${inicio.valor}T00:00`;
            const finDia = fin?.soloFecha ? fin.valor : inicio.valor;
            fechaFin = `${finDia}T23:59`;
          } else {
            fechaInicio = inicio.valor;
            if (fin?.soloFecha) {
              fechaFin = `${fin.valor}T23:59`;
            } else if (fin) {
              fechaFin = fin.valor;
            } else {
              const d = parseFechaColombia(inicio.valor);
              d.setHours(d.getHours() + 1);
              fechaFin = ahoraColombia(d);
            }
          }
          if (fechaFin <= fechaInicio) fechaFin = todoElDia ? `${fechaInicio.slice(0, 10)}T23:59` : fechaInicio;
          eventos.push({
            titulo: desescaparICS(actual.SUMMARY).slice(0, 200) || "Evento importado",
            descripcion: desescaparICS(actual.DESCRIPTION || "").slice(0, 5000),
            ubicacion: desescaparICS(actual.LOCATION || "").slice(0, 500),
            enlace_virtual: (actual.URL || "").slice(0, 2000),
            fecha_inicio: fechaInicio,
            fecha_fin: fechaFin,
            todo_el_dia: todoElDia,
          });
        }
      }
      actual = null;
      continue;
    }
    if (actual) {
      const idx = linea.indexOf(":");
      if (idx > 0) {
        const clave = linea.slice(0, idx).toUpperCase();
        if (clave === "DTSTART" || clave === "DTEND" || clave === "SUMMARY" || clave === "DESCRIPTION" || clave === "LOCATION" || clave === "URL") {
          actual[clave] = linea;
        }
      }
    }
  }
  return eventos;
}
