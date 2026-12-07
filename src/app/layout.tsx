import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SonkeiProvider } from "@/lib/repositories/sonkei-store";
import { AppShell } from "@/components/layout/app-shell";
import { AuthGate } from "@/components/layout/auth-gate";
import { PwaRegister } from "@/components/layout/pwa-register";

export const metadata: Metadata = {
  title: "SONKEI | Início",
  description:
    "Mini ERP web (PWA) para gestão de estoque, ficha técnica, orçamentos e produção (PCP) da SONKEI Brazilian Jiu-Jitsu.",
  manifest: "/manifest.json",
  icons: {
    icon: "/favicon.jpg",
    apple: "/favicon.jpg",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "SONKEI Gestão",
  },
};

export const viewport: Viewport = {
  themeColor: "#111315",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="font-sans antialiased bg-[#FAFAFA] text-[#111315]">
        <PwaRegister />
        <SonkeiProvider>
          <AuthGate>
            <AppShell>{children}</AppShell>
          </AuthGate>
        </SonkeiProvider>
      </body>
    </html>
  );
}
