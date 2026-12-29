import type { Metadata } from "next";
import AgendaClient from "@/components/agenda/AgendaClient";

export const metadata: Metadata = {
  title: "Agenda Jurídica | IAbogados",
  description:
    "Agenda calendario jurídica: términos procesales, audiencias, citas, equipo, alertas, registro de tiempo y reservas de clientes.",
};

export default function AgendaPage() {
  return <AgendaClient />;
}
