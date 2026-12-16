import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Portal de facturación", template: "%s | Portal de facturación" },
  description: "Portal local de facturación electrónica para el laboratorio académico del Grupo 6 de la UPC.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es-PE">
      <body className="bg-canvas text-ink antialiased">{children}</body>
    </html>
  );
}
