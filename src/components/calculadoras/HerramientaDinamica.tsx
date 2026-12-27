"use client";

import {
  Baby,
  Banknote,
  Briefcase,
  Calculator,
  Calendar,
  Clock,
  Coins,
  FileText,
  Gavel,
  GraduationCap,
  HeartPulse,
  House,
  Landmark,
  Scale,
  Shield,
  Users,
  type LucideIcon,
} from "lucide-react";
import { obtenerHerramienta } from "@/lib/calculos/herramientas/registro";
import CalculadoraGenerica from "./CalculadoraGenerica";
import GeneradorDocumento from "./GeneradorDocumento";
import CalculadoraTerminos from "./CalculadoraTerminos";
import CalendarioJudicial from "./CalendarioJudicial";

const ICONOS: Record<string, LucideIcon> = {
  Baby,
  Banknote,
  Briefcase,
  Calculator,
  Calendar,
  Clock,
  Coins,
  FileText,
  Gavel,
  GraduationCap,
  HeartPulse,
  House,
  Landmark,
  Scale,
  Shield,
  Users,
};

export default function HerramientaDinamica({ id }: { id: string }) {
  const meta = obtenerHerramienta(id);
  if (!meta) return null;
  const Icono = ICONOS[meta.icono] ?? Calculator;
  const implementacion = meta.implementacion;

  if (implementacion.tipo === "calculo") {
    return <CalculadoraGenerica meta={meta} implementacion={implementacion} Icono={Icono} />;
  }
  if (implementacion.tipo === "generador") {
    return <GeneradorDocumento meta={meta} implementacion={implementacion} Icono={Icono} />;
  }
  if (implementacion.tipo === "terminos") {
    return <CalculadoraTerminos meta={meta} Icono={Icono} />;
  }
  if (implementacion.tipo === "calendario") {
    return <CalendarioJudicial meta={meta} Icono={Icono} />;
  }
  return null;
}
