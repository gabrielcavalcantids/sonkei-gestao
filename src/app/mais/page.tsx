"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  Calculator,
  Settings,
  Package,
  Factory,
  FileText,
  ChevronRight,
  Bell,
  Sun,
  Moon,
  Monitor,
  Store,
  LogOut,
  RotateCcw,
} from "lucide-react";
import { useSonkei } from "@/lib/repositories/sonkei-store";
import { ConfirmModal } from "@/components/ui/modal";

const LINKS_MAIS = [
  {
    href: "/clientes",
    titulo: "Clientes",
    subtitulo: "Academias, revendedores e histórico",
    icone: Users,
  },
  {
    href: "/simulador",
    titulo: "Precificação e Simulador",
    subtitulo: "Aproveitamento de rolo, custos e margens",
    icone: Calculator,
  },
  {
    href: "/estoque",
    titulo: "Estoque e Movimentações",
    subtitulo: "Rolos de tecido, EVA, insumos e histórico",
    icone: Package,
  },
  {
    href: "/producao",
    titulo: "Produção (PCP)",
    subtitulo: "Ordens de produção, sub-lotes e fichas de corte",
    icone: Factory,
  },
  {
    href: "/orcamentos",
    titulo: "Orçamentos",
    subtitulo: "Propostas em PDF, WhatsApp e conversão em OP",
    icone: FileText,
  },
  {
    href: "/configuracoes",
    titulo: "Ficha Técnica",
    subtitulo: "Regras de corte, medidas e custos unitários",
    icone: Settings,
  },
];

export default function MaisPage() {
  const { resetarDadosDemo } = useSonkei();
  const [notificacoes, setNotificacoes] = useState(true);
  const [tema, setTema] = useState<"claro" | "escuro" | "auto">("claro");
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    const salvo = localStorage.getItem("sonkei_tema") as
      | "claro"
      | "escuro"
      | "auto"
      | null;
    if (salvo) {
      setTema(salvo);
      aplicarTema(salvo);
    }
  }, []);

  function aplicarTema(novo: "claro" | "escuro" | "auto") {
    const root = document.documentElement;
    if (novo === "escuro") {
      root.classList.add("dark");
    } else if (novo === "claro") {
      root.classList.remove("dark");
    } else {
      const prefereEscuro = window.matchMedia(
        "(prefers-color-scheme: dark)"
      ).matches;
      root.classList.toggle("dark", prefereEscuro);
    }
  }

  function trocarTema(novo: "claro" | "escuro" | "auto") {
    setTema(novo);
    localStorage.setItem("sonkei_tema", novo);
    aplicarTema(novo);
  }

  return (
    <div className="space-y-5">
      {/* Perfil */}
      <div className="flex items-center gap-3.5 bg-white rounded-2xl p-4 border border-[#DCE3EA]">
        <div className="h-12 w-12 rounded-full bg-[#0E1114] text-[#D4A537] font-bold flex items-center justify-center border-2 border-[#D4A537]">
          SG
        </div>
        <div className="flex-1">
          <p className="font-bold text-[#17212B]">Administrador</p>
          <p className="text-xs text-[#5B6B7C]">SONKEI Gestão • Confecção</p>
        </div>
      </div>

      {/* Card Empresa */}
      <div className="flex items-center gap-3 rounded-2xl bg-[#D4A537]/20 border border-[#D4A537]/40 p-4">
        <div className="h-10 w-10 rounded-xl bg-[#D4A537] text-[#0E1114] flex items-center justify-center shrink-0">
          <Store className="h-5 w-5" />
        </div>
        <div>
          <p className="font-bold text-sm text-[#17212B]">
            SONKEI Brazilian Jiu-Jitsu
          </p>
          <p className="text-xs text-[#5B6B7C]">
            Gestão de Produção e Confecção de Faixas
          </p>
        </div>
      </div>

      {/* Lista de Módulos */}
      <div className="bg-white rounded-2xl border border-[#DCE3EA] divide-y divide-[#E9EEF2] overflow-hidden">
        {LINKS_MAIS.map((item) => {
          const Icone = item.icone;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3.5 p-4 hover:bg-[#F4F6F8] transition-colors"
            >
              <div className="h-10 w-10 rounded-xl bg-[#F4F6F8] text-[#17212B] flex items-center justify-center shrink-0">
                <Icone className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm text-[#17212B]">{item.titulo}</p>
                <p className="text-xs text-[#5B6B7C] truncate">{item.subtitulo}</p>
              </div>
              <ChevronRight className="h-4 w-4 text-[#8A99A8] shrink-0" />
            </Link>
          );
        })}
      </div>

      {/* Preferências */}
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase text-[#5B6B7C] px-1">
          Preferências
        </p>
        <div className="bg-white rounded-2xl border border-[#DCE3EA] divide-y divide-[#E9EEF2]">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <Bell className="h-5 w-5 text-[#17212B]" />
              <div>
                <p className="text-sm font-bold text-[#17212B]">Notificações</p>
                <p className="text-xs text-[#5B6B7C]">Alertas de estoque mínimo</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setNotificacoes(!notificacoes)}
              className={`h-7 w-12 rounded-full transition-colors p-1 cursor-pointer ${
                notificacoes ? "bg-[#D4A537]" : "bg-[#DCE3EA]"
              }`}
            >
              <span
                className={`block h-5 w-5 rounded-full bg-white transition-transform ${
                  notificacoes ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <Moon className="h-5 w-5 text-[#17212B]" />
              <div>
                <p className="text-sm font-bold text-[#17212B]">Tema</p>
                <p className="text-xs text-[#5B6B7C]">Escuro / Claro / Automático</p>
              </div>
            </div>
            <div className="relative grid grid-cols-3 bg-[#F4F6F8] p-1 rounded-xl border border-[#DCE3EA] w-[104px]">
              <span
                className={`absolute top-1 bottom-1 left-1 w-8 rounded-lg bg-[#D4A537] transition-transform duration-200 ease-out ${
                  tema === "claro"
                    ? "translate-x-0"
                    : tema === "escuro"
                    ? "translate-x-8"
                    : "translate-x-16"
                }`}
              />
              {(
                [
                  { id: "claro", icone: Sun },
                  { id: "escuro", icone: Moon },
                  { id: "auto", icone: Monitor },
                ] as const
              ).map(({ id, icone: Ic }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => trocarTema(id)}
                  className={`relative z-10 flex items-center justify-center h-7 w-8 rounded-lg cursor-pointer transition-colors ${
                    tema === id ? "text-[#0E1114]" : "text-[#5B6B7C]"
                  }`}
                >
                  <Ic className="h-4 w-4" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setConfirmReset(true)}
        className="w-full flex items-center justify-center gap-2 rounded-2xl border border-[#E5E7EB] bg-white p-3.5 text-sm font-semibold text-[#111315] hover:bg-[#F9FAFB] transition-colors cursor-pointer"
      >
        <RotateCcw className="h-4 w-4" />
        Zerar dados do aplicativo
      </button>

      <button
        type="button"
        onClick={() => {
          localStorage.removeItem("sonkei_auth_user");
          window.location.reload();
        }}
        className="w-full flex items-center justify-center gap-2 rounded-2xl border border-red-200 bg-white p-3.5 text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
      >
        <LogOut className="h-4 w-4" />
        Sair da conta
      </button>

      <ConfirmModal
        aberto={confirmReset}
        aoFechar={() => setConfirmReset(false)}
        aoConfirmar={() => {
          resetarDadosDemo();
          window.location.reload();
        }}
        titulo="Zerar dados do aplicativo"
        mensagem="Isso apagará estoque, clientes, fornecedores, orçamentos, OPs e zerará os custos de exemplo, mantendo apenas a tabela de medidas."
        textoConfirmar="Sim, zerar tudo"
      />
    </div>
  );
}
