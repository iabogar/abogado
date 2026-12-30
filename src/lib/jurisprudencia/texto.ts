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

export function formatearMateria(materia: string | undefined | null): string {
  const valor = String(materia ?? "").trim();
  if (!valor || valor === "NULL") return "—";
  return valor
    .split("|")
    .map((parte) => parte.trim())
    .filter(Boolean)
    .join(" · ");
}
