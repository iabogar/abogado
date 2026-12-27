import type { Metadata } from "next";
import DirectorioJudicial from "@/components/directorio/DirectorioJudicial";

export const metadata: Metadata = {
  title: "Directorio judicial | IAbogados",
  description:
    "Directorio de juzgados de Colombia: busca y copia el correo oficial de cualquier despacho de la Rama Judicial, y consulta enlaces a entidades de justicia.",
};

export default function DirectorioJudicialPage() {
  return <DirectorioJudicial />;
}
