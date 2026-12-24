import {
  Scale,
  HeartHandshake,
  HardHat,
  Building2,
  Gavel,
  PenLine,
  Mic,
  BookOpenCheck,
  Target,
  ScrollText,
  ReceiptText,
  Plane,
  ShoppingBag,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

const ICONOS: Record<string, LucideIcon> = {
  scale: Scale,
  heart: HeartHandshake,
  hardhat: HardHat,
  building: Building2,
  gavel: Gavel,
  pen: PenLine,
  mic: Mic,
  book: BookOpenCheck,
  target: Target,
  scroll: ScrollText,
  receipt: ReceiptText,
  plane: Plane,
  shopping: ShoppingBag,
  shield: ShieldCheck,
};

export default function IconoEspecialista({
  icono,
  className = "h-5 w-5",
}: {
  icono: string;
  className?: string;
}) {
  const Icono = ICONOS[icono] || Scale;
  return <Icono className={className} strokeWidth={2} aria-hidden="true" />;
}
