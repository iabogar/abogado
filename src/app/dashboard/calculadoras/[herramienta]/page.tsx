import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  HERRAMIENTAS,
  obtenerHerramienta,
} from "@/lib/calculos/herramientas/registro";
import HerramientaDinamica from "@/components/calculadoras/HerramientaDinamica";

interface Props {
  params: Promise<{ herramienta: string }>;
}

export function generateStaticParams() {
  return HERRAMIENTAS.map((herramienta) => ({ herramienta: herramienta.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { herramienta } = await params;
  const meta = obtenerHerramienta(herramienta);
  if (!meta) return { title: "Calculadora jurídica | IAbogados" };
  return {
    title: `${meta.titulo} | IAbogados`,
    description: meta.descripcion,
  };
}

export default async function HerramientaPage({ params }: Props) {
  const { herramienta } = await params;
  const meta = obtenerHerramienta(herramienta);
  if (!meta) notFound();
  return <HerramientaDinamica id={meta.id} />;
}
