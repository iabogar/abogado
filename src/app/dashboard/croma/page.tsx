import type { Metadata } from "next";
import ConsultasCroma from "@/components/croma/ConsultasCroma";

export const metadata: Metadata = {
  title: "Consultas con Croma | IAbogados",
  description:
    "Consulta procesos judiciales, jurisprudencia, antecedentes, empresas y más servicios de datos públicos de Croma desde IAbogados.",
};

export default function CromaPage() {
  return <ConsultasCroma />;
}
