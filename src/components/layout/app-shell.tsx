"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Package,
  Factory,
  FileText,
  Menu,
  User,
  Bell,
  Users,
  Calculator,
  Settings,
  X,
  Truck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { estaUsandoSupabase } from "@/lib/repositories/supabase-client";
import { useSonkei } from "@/lib/repositories/sonkei-store";

const ITENS_SIDEBAR = [
  { href: "/", label: "Início", icone: Home },
  { href: "/producao", label: "Produção", icone: Factory },
  { href: "/estoque", label: "Estoque", icone: Package },
  { href: "/orcamentos", label: "Orçamentos", icone: FileText },
  { href: "/clientes", label: "Clientes", icone: Users },
  { href: "/fornecedores", label: "Fornecedores", icone: Truck },
  { href: "/simulador", label: "Simulador", icone: Calculator },
  { href: "/configuracoes", label: "Ficha Técnica", icone: Settings },
  { href: "/mais", label: "Perfil", icone: User },
];

const ITENS_BOTTOM = [
  { href: "/", label: "Início", icone: Home },
  { href: "/estoque", label: "Estoque", icone: Package },
  { href: "/producao", label: "Produção", icone: Factory },
  { href: "/orcamentos", label: "Orçamentos", icone: FileText },
  { href: "/mais", label: "Perfil", icone: User },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { estado } = useSonkei();
  const [drawerAberto, setDrawerAberto] = useState(false);
  const modoSupabase = estaUsandoSupabase();

  const alertasEstoque = estado.materiasPrimas.filter(
    (m) => m.quantidadeDisponivel - m.quantidadeReservada <= m.estoqueMinimo
  ).length;

  useEffect(() => {
    const atual = ITENS_SIDEBAR.find((item) =>
      item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
    );
    document.title = atual ? `SONKEI | ${atual.label}` : "SONKEI Gestão";
  }, [pathname]);

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#FAFAFA] text-[#111315]">
      {/* Sidebar Desktop Minimalista */}
      <aside className="hidden md:flex md:w-60 md:flex-col md:fixed md:inset-y-0 bg-white border-r border-[#E5E7EB] z-30">
        <div className="px-3 py-3 border-b border-[#F4F4F5]">
          <Link href="/" className="block transition-opacity hover:opacity-85">
            <img
              src="/images/logo-sonkei.png"
              alt="SONKEI Brazilian Jiu-Jitsu"
              className="w-full h-auto max-h-16 object-contain block dark:hidden"
            />
            <img
              src="/images/logo-sonkei-dark.png"
              alt="SONKEI Brazilian Jiu-Jitsu"
              className="w-full h-auto max-h-16 object-contain hidden dark:block"
            />
          </Link>
        </div>

        <nav className="flex-1 px-3 py-1 space-y-0.5 overflow-y-auto">
          {ITENS_SIDEBAR.map((item) => {
            const Icone = item.icone;
            const ativo =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors",
                  ativo
                    ? "bg-[#F4F4F5] text-[#111315] font-semibold"
                    : "text-[#71717A] hover:bg-[#F9FAFB] hover:text-[#111315]"
                )}
              >
                <Icone
                  strokeWidth={ativo ? 2 : 1.75}
                  className={cn(
                    "h-4 w-4 shrink-0",
                    ativo ? "text-[#A88332]" : "text-[#A1A1AA]"
                  )}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#F4F4F5]">
          <div className="flex items-center gap-2 text-[11px] text-[#71717A]">
            <span
              className={cn(
                "h-2 w-2 rounded-full",
                modoSupabase ? "bg-emerald-500" : "bg-[#A88332]"
              )}
            />
            <span>{modoSupabase ? "Supabase ativo" : "Modo local"}</span>
          </div>
        </div>
      </aside>

      {/* Header Mobile Limpo */}
      <header className="md:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-md text-[#111315] border-b border-[#E5E7EB] h-16 px-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setDrawerAberto(true)}
          className="p-2 -ml-2 rounded-lg text-[#52525B] hover:text-[#111315] cursor-pointer"
          aria-label="Abrir menu"
        >
          <Menu strokeWidth={1.75} className="h-5 w-5" />
        </button>

        <Link href="/" className="flex items-center">
          <img
            src="/images/logo-sonkei.png"
            alt="SONKEI"
            className="h-12 w-auto object-contain block dark:hidden"
          />
          <img
            src="/images/logo-sonkei-dark.png"
            alt="SONKEI"
            className="h-12 w-auto object-contain hidden dark:block"
          />
        </Link>

        <Link
          href="/estoque"
          className="relative p-2 -mr-2 rounded-lg text-[#52525B] hover:text-[#111315]"
          aria-label="Alertas de estoque"
        >
          <Bell strokeWidth={1.75} className="h-5 w-5" />
          {alertasEstoque > 0 && (
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#A88332]" />
          )}
        </Link>
      </header>

      {/* Drawer Mobile Minimalista */}
      {drawerAberto && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setDrawerAberto(false)}
          />
          <div className="relative w-72 max-w-[82vw] bg-white h-full flex flex-col z-10 shadow-2xl animate-slide-in-left">
            <div className="px-3 py-3 border-b border-[#F4F4F5] flex items-center justify-between">
              <img
                src="/images/logo-sonkei.png"
                alt="SONKEI"
                className="h-11 w-auto object-contain block dark:hidden"
              />
              <img
                src="/images/logo-sonkei-dark.png"
                alt="SONKEI"
                className="h-11 w-auto object-contain hidden dark:block"
              />
              <button
                type="button"
                onClick={() => setDrawerAberto(false)}
                className="p-1.5 rounded-lg text-[#71717A] hover:text-[#111315] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
              {ITENS_SIDEBAR.map((item) => {
                const Icone = item.icone;
                const ativo =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setDrawerAberto(false)}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors",
                      ativo
                        ? "bg-[#F4F4F5] text-[#111315] font-semibold"
                        : "text-[#71717A]"
                    )}
                  >
                    <Icone
                      strokeWidth={1.75}
                      className={cn(
                        "h-4 w-4",
                        ativo ? "text-[#A88332]" : "text-[#A1A1AA]"
                      )}
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Conteúdo Principal */}
      <main className="flex-1 md:pl-60 pb-24 md:pb-10">
        <div
          key={pathname}
          className="max-w-6xl mx-auto px-4 py-5 md:px-8 md:py-8 animate-page-in"
        >
          {children}
        </div>
      </main>

      {/* Bottom Nav Mobile Translúcida Clara */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#E5E7EB] px-2 py-1.5 grid grid-cols-5">
        {ITENS_BOTTOM.map((item) => {
          const Icone = item.icone;
          const ativo =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] transition-all duration-200 active:scale-95",
                ativo ? "text-[#111315] font-semibold" : "text-[#A1A1AA]"
              )}
            >
              <Icone
                strokeWidth={ativo ? 2 : 1.75}
                className={cn("h-5 w-5 mb-0.5", ativo && "text-[#A88332]")}
              />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
