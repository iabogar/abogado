// Regla de vigencia para certificar plantillas.
// Una cita de norma solo puede quedar verificada si su vigencia es vigente o
// modificada Y un abogado la confirmó contra la fuente oficial (vigencia_confirmada).
// Derogada, inexequible, desconocida, vacía o sin confirmar bloquean la
// certificación automática hasta que el abogado revise la cita.
// Las sentencias no traen vigencia (undefined) y no se ven afectadas.
// Los valores de vigencia que llegan del parser de Senado son sugerencias, no confirmaciones.

const VIGENCIAS_CERTIFICABLES = new Set(["vigente", "modificado"]);

export interface CitaConVigencia {
  estado: "verificada" | "no_encontrada" | "no_verificable";
  vigencia?: string;
  vigencia_confirmada?: boolean;
  detalle?: string;
}

export function aplicarVigencia(citas: CitaConVigencia[]): void {
  for (const c of citas) {
    if (c.estado !== "verificada" || typeof c.vigencia !== "string") continue;
    const confirmada = c.vigencia_confirmada === true;
    if (VIGENCIAS_CERTIFICABLES.has(c.vigencia) && confirmada) continue;

    c.estado = "no_verificable";
    if (c.vigencia === "derogado" || c.vigencia === "inexequible") {
      c.detalle = `La fuente figura como ${c.vigencia}; requiere revisión legal antes de certificar.`;
    } else if (VIGENCIAS_CERTIFICABLES.has(c.vigencia)) {
      c.detalle = "La vigencia no ha sido confirmada por un abogado; requiere revisión legal antes de certificar.";
    } else {
      c.detalle = "La vigencia de la fuente no está confirmada; requiere revisión legal antes de certificar.";
    }
  }
}
