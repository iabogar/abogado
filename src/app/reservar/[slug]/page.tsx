import type { Metadata } from "next";
import ReservaPublicaClient from "@/components/agenda/ReservaPublicaClient";

export const metadata: Metadata = {
  title: "Agendar consulta | IAbogados",
  description: "Agenda una consulta jurídica en línea según la disponibilidad del abogado.",
};

export default async function ReservaPublicaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ReservaPublicaClient slug={slug} />;
}
