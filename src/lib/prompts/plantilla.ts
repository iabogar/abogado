export interface CampoPrompt {
  key: string;
  label: string;
  placeholder?: string;
  obligatorio?: boolean;
}

export const TEXTO_CAMPO_OPCIONAL_VACIO = "(no indicado; si lo necesitas, pregúntamelo)";

/**
 * Reemplaza los marcadores {{key}} de la plantilla con lo que escribió el abogado.
 * Los campos obligatorios vacíos quedan como ___ y los opcionales vacíos usan
 * la nota que muestra la página de origen de los prompts.
 */
export function generarPromptConValores(
  promptBase: string,
  campos: CampoPrompt[],
  valores: Record<string, string>
): string {
  const porKey = new Map(campos.map((c) => [c.key, c]));
  return promptBase.replace(/{{(\w+)}}/g, (_, key: string) => {
    const valor = (valores[key] || "").trim();
    if (valor) return valor;
    const campo = porKey.get(key);
    return campo && !campo.obligatorio ? TEXTO_CAMPO_OPCIONAL_VACIO : "___";
  });
}
