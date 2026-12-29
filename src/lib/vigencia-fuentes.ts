// Regla de vigencia para certificar plantillas.
// Una cita de norma solo puede quedar verificada si su vigencia está confirmada
// como vigente o modificada. Derogada, inexequible, desconocida o vacía bloquean
// la certificación automática hasta que el abogado revise la cita.
// Las sentencias no traen vigencia (undefined) y no se ven afectadas.

const VIGENCIAS_CERTIFICABLES = new Set(["vigente", "modificado"]);

export interface CitaConVigencia {
  estado: "verificada" | "no_encontrada" | "no_verificable";
  vigencia?: string;
  detalle?: string;
}

export function aplicarVigencia(citas: CitaConVigencia[]): void {
  for (const c of citas) {
    if (c.estado !== "verificada" || typeof c.vigencia !== "string") continue;
    if (VIGENCIAS_CERTIFICABLES.has(c.vigencia)) continue;

    c.estado = "no_verificable";
    c.detalle =
      c.vigencia === "derogado" || c.vigencia === "inexequible"
        ? `La fuente figura como ${c.vigencia}; requiere revisión legal antes de certificar.`
        : "La vigencia de la fuente no está confirmada; requiere revisión legal antes de certificar.";
  }
}
