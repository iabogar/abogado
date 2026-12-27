import type { Metadata } from "next";
import CentroReportes from "@/components/reporte/CentroReportes";

export const metadata: Metadata = {
  title: "Reporte | IAbogados",
  description:
    "Centro de reportes de IAbogados: procesos quietos, términos que corren, lo que se movió, tu cartera completa, seguimientos y avisos.",
};

export default function ReportePage() {
  return <CentroReportes />;
}
