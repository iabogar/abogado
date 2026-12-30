import type { Metadata } from "next";
import Jurisprudencia from "@/components/jurisprudencia/Jurisprudencia";
import {
  DOCUMENTOS,
  FUENTES,
  PROVIDENCIAS,
  TOTAL_INVENTARIO,
} from "@/lib/jurisprudencia/datos";

export const metadata: Metadata = {
  title: "Jurisprudencia | IAbogados",
  description:
    "Jurisprudencia de la Corte Constitucional, catálogo de fuentes jurídicas oficiales e inventario legislativo de SUIN-Juriscol, con fichas y documentos descargables.",
};

export default async function JurisprudenciaPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const params = await searchParams;
  return (
    <Jurisprudencia
      providencias={PROVIDENCIAS}
      fuentes={FUENTES}
      documentos={DOCUMENTOS}
      totalInventario={TOTAL_INVENTARIO}
      tabInicial={params.tab}
    />
  );
}
