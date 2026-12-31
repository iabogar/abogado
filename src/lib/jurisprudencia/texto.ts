export function normalizarTexto(valor: unknown): string {
  return String(valor ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function resumirTexto(texto: string | undefined | null, maximo = 300): string {
  const limpio = String(texto ?? "")
    .replace(/\s+/g, " ")
    .trim();
  if (limpio.length <= maximo) return limpio;
  return `${limpio.slice(0, maximo).replace(/\s+\S*$/, "")}…`;
}

export function claveNorma(
  tipo: unknown,
  numero: unknown,
  anio: unknown
): string {
  const limpiar = (valor: unknown) =>
    String(valor ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toUpperCase()
      .trim();
  const tipoClave = limpiar(tipo)
    .replace(/[^A-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const numeroClave = limpiar(numero).replace(/\s+/g, "");
  const anioClave = limpiar(anio);
  return `${tipoClave}-${numeroClave}-${anioClave}`;
}

export function etiquetaNorma(fila: {
  tipo?: string | null;
  numero?: string | null;
  anio?: string | null;
  n?: number | null;
}): string {
  const partes = [fila.tipo, fila.numero, fila.anio ? `de ${fila.anio}` : ""]
    .map((parte) => String(parte ?? "").trim())
    .filter((parte) => parte && parte !== "NULL");
  return partes.length ? partes.join(" ") : `Registro ${fila.n ?? ""}`.trim();
}

export function formatearMateria(materia: string | undefined | null): string {
  const valor = String(materia ?? "").trim();
  if (!valor || valor === "NULL") return "—";
  return valor
    .split("|")
    .map((parte) => parte.trim())
    .filter(Boolean)
    .join(" · ");
}
