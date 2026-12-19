// Redacción de datos personales en textos de actuaciones judiciales antes de guardarlos.
// Quita correos, teléfonos y números largos (cédulas, radicados, números de solicitud).
// Los nombres de partes y apoderados no se quitan aquí: son parte del proceso público.

const MAX_RESUMEN = 180;

export function redactarTexto(texto: string | null | undefined): string {
  if (!texto) return "";
  return texto
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, "[correo]")
    .replace(/(\+?57[\s.-]?)?\b3\d{2}[\s.-]?\d{3}[\s.-]?\d{4}\b/g, "[teléfono]")
    .replace(/\b\d{7,}\b/g, "[número]")
    .replace(/\s+/g, " ")
    .trim();
}

// Resumen corto y redactado de una actuación, listo para guardar en monitoreo_actuaciones.resumen.
export function resumirActuacion(tipo: string | null | undefined, nota: string | null | undefined): string {
  const tipoLimpio = redactarTexto(tipo) || "Actuación";
  const notaLimpia = redactarTexto(nota);
  const base = notaLimpia ? `${tipoLimpio}: ${notaLimpia}` : tipoLimpio;
  if (base.length <= MAX_RESUMEN) return base;
  return base.slice(0, MAX_RESUMEN - 1) + "…";
}