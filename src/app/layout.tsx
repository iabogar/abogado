import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "IAbogados · Experiencia Inteligente en el Derecho",
  description: "Plataforma de Inteligencia Artificial Jurídica para Colombia. Investigación jurídica, análisis asistido y gestión de expedientes.",
  icons: { icon: "/logo-iabogados.png", apple: "/logo-iabogados.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-marfil text-azul-profundo antialiased">{children}</body>
    </html>
  );
}