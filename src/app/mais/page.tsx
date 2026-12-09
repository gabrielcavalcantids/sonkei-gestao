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

function formatarCpfCnpj(valor: string): string {
  const d = valor.replace(/\D/g, "").slice(0, 14);
  if (d.length <= 11) {
    return d
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
  }
  return d
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d{1,2})$/, "$1-$2");
}

function formatarTelefoneBr(valor: string): string {
  const d = valor.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 10) {
    return d
      .replace(/(\d{2})(\d)/, "($1) $2")
      .replace(/(\d{4})(\d{1,4})$/, "$1-$2");
  }
  return d
    .replace(/(\d{2})(\d)/, "($1) $2")
    .replace(/(\d{5})(\d{1,4})$/, "$1-$2");
}

export default function MaisPage() {
  const { resetarDadosDemo } = useSonkei();
  const [notificacoes, setNotificacoes] = useState(true);
  const [tema, setTema] = useState<"claro" | "escuro" | "auto">("claro");
  const [confirmReset, setConfirmReset] = useState(false);
  const [empresa, setEmpresa] = useState({
    nomeSocial: "SONKEI Brazilian Jiu-Jitsu",
    documento: "42.815.930/0001-64",
    endereco: "Rua das Palmeiras, 410 - Botafogo, Rio de Janeiro - RJ",
    contato: "(21) 98765-4321",
    email: "contato@sonkeibjj.com.br",
  });
  const [empresaSalva, setEmpresaSalva] = useState(false);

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

    try {
      const empRaw = localStorage.getItem("sonkei_empresa");
      if (empRaw) setEmpresa(JSON.parse(empRaw));
    } catch {
      // ignora erro de parse
    }

    function aoMudarTema(e: Event) {
      const novo = (e as CustomEvent<"claro" | "escuro" | "auto">).detail;
      if (novo) setTema(novo);
    }
    window.addEventListener("sonkei-tema-change", aoMudarTema);
    return () => window.removeEventListener("sonkei-tema-change", aoMudarTema);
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

      <details className="rounded-2xl border border-[#E5E7EB] bg-white p-4">
        <summary className="text-sm font-bold text-[#17212B] cursor-pointer select-none">
          Dados da Empresa (SONKEI)
        </summary>
        <div className="space-y-2.5 pt-3">
          <div>
            <label className="text-xs font-medium text-[#5B6B7C]">Nome Social / Razão Social</label>
            <input
              type="text"
              value={empresa.nomeSocial}
              onChange={(e) => setEmpresa((p) => ({ ...p, nomeSocial: e.target.value }))}
              className="mt-1 w-full h-9 rounded-lg border border-[#DCE3EA] px-3 text-xs bg-white text-[#17212B]"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs font-medium text-[#5B6B7C]">CNPJ / CPF</label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={18}
                value={empresa.documento}
                onChange={(e) =>
                  setEmpresa((p) => ({ ...p, documento: formatarCpfCnpj(e.target.value) }))
                }
                placeholder="00.000.000/0001-00"
                className="mt-1 w-full h-9 rounded-lg border border-[#DCE3EA] px-3 text-xs bg-white text-[#17212B]"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-[#5B6B7C]">Contato / WhatsApp</label>
              <input
                type="text"
                inputMode="tel"
                maxLength={15}
                value={empresa.contato}
                onChange={(e) =>
                  setEmpresa((p) => ({ ...p, contato: formatarTelefoneBr(e.target.value) }))
                }
                placeholder="(21) 99999-0000"
                className="mt-1 w-full h-9 rounded-lg border border-[#DCE3EA] px-3 text-xs bg-white text-[#17212B]"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-[#5B6B7C]">E-mail</label>
            <input
              type="email"
              value={empresa.email}
              onChange={(e) => setEmpresa((p) => ({ ...p, email: e.target.value }))}
              placeholder="contato@sonkei.com.br"
              className="mt-1 w-full h-9 rounded-lg border border-[#DCE3EA] px-3 text-xs bg-white text-[#17212B]"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-[#5B6B7C]">Endereço de Entrega</label>
            <input
              type="text"
              value={empresa.endereco}
              onChange={(e) => setEmpresa((p) => ({ ...p, endereco: e.target.value }))}
              placeholder="Rua, número, bairro, cidade - UF"
              className="mt-1 w-full h-9 rounded-lg border border-[#DCE3EA] px-3 text-xs bg-white text-[#17212B]"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              localStorage.setItem("sonkei_empresa", JSON.stringify(empresa));
              setEmpresaSalva(true);
              setTimeout(() => setEmpresaSalva(false), 2000);
            }}
            className="w-full h-9 rounded-xl bg-[#111315] text-white text-xs font-semibold cursor-pointer hover:opacity-90"
          >
            {empresaSalva ? "Dados salvos!" : "Salvar dados da empresa"}
          </button>
        </div>
      </details>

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
