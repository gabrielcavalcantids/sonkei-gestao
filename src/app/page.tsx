"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, ChevronRight, ArrowUpRight } from "lucide-react";
import { useSonkei } from "@/lib/repositories/sonkei-store";
import {
  CORES_FAIXA,
  HEX_COR_FAIXA,
  TABELA_MEDIDAS,
  obterRegraMaterialPorCor,
  simularProducaoLote,
} from "@/lib/calculo/motor-producao";
import type { CorFaixa, StatusKanban, TamanhoFaixa } from "@/lib/types/dominio";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Label, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { formatarMoeda, formatarNumero, gerarId } from "@/lib/utils";
import { FaixaIcone } from "@/components/ui/faixa-icone";

const PROGRESSO_ETAPA: Record<StatusKanban, { label: string; pct: number }> = {
  aguardando: { label: "Aguardando", pct: 15 },
  corte: { label: "Corte", pct: 35 },
  costura: { label: "Costura", pct: 60 },
  acabamento: { label: "Acabamento", pct: 85 },
  concluido: { label: "Concluído", pct: 100 },
};

export default function DashboardPage() {
  const router = useRouter();
  const { estado, criarOrdemProducao, criarOrcamento } = useSonkei();

  // Pop-up Nova OP
  const [modalOpAberto, setModalOpAberto] = useState(false);
  const [opCliente, setOpCliente] = useState("Estoque Próprio SONKEI");
  const [opCor, setOpCor] = useState<CorFaixa>("Branca");
  const [opTamanho, setOpTamanho] = useState<TamanhoFaixa>("A2");
  const [opQtd, setOpQtd] = useState(12);

  // Pop-up Novo Orçamento Rápido
  const [modalOrcAberto, setModalOrcAberto] = useState(false);
  const [orcClienteId, setOrcClienteId] = useState(estado.clientes[0]?.id || "");
  const [orcCor, setOrcCor] = useState<CorFaixa>("Azul");
  const [orcTamanho, setOrcTamanho] = useState<TamanhoFaixa>("A2");
  const [orcQtd, setOrcQtd] = useState(10);
  const [orcPagamento, setOrcPagamento] = useState("50% Sinal + 50% na entrega");

  function handleCriarOpRapida(e: React.FormEvent) {
    e.preventDefault();
    criarOrdemProducao({
      clienteNome: opCliente.trim() || "Estoque Próprio SONKEI",
      status: "aguardando",
      prioridade: "normal",
      itens: [
        {
          id: gerarId("opi"),
          cor: opCor,
          tamanho: opTamanho,
          quantidade: Math.max(1, opQtd),
          precoUnitario:
            opCor === "Marrom" || opCor === "Preta"
              ? estado.configuracoes.precoVendaSugeridoEspecial
              : estado.configuracoes.precoVendaSugeridoPadrao,
          custoUnitarioEstimado: 15,
        },
      ],
    });
    setModalOpAberto(false);
    router.push("/producao");
  }

  function handleCriarOrcRapido(e: React.FormEvent) {
    e.preventDefault();
    const cliente = estado.clientes.find((c) => c.id === orcClienteId);
    const regra = obterRegraMaterialPorCor(orcCor);
    const preco = regra.ehEspecial
      ? estado.configuracoes.precoVendaSugeridoEspecial
      : estado.configuracoes.precoVendaSugeridoPadrao;
    const sim = simularProducaoLote({
      cor: orcCor,
      tamanho: orcTamanho,
      quantidade: orcQtd,
      precoVendaUnitario: preco,
      configuracao: estado.configuracoes,
      larguraRoloTecidoCm: 150,
      custoMetroTecido: regra.custoPadraoTecidoMetro,
      larguraRoloEvaCm: 150,
      custoMetroEva: 0,
    });

    criarOrcamento({
      clienteId: cliente?.id || "avulso",
      clienteNome: cliente?.nome || "Cliente Avulso",
      clienteTelefone: cliente?.telefone,
      status: "enviado",
      validadeDias: 15,
      formaPagamento: orcPagamento,
      desconto: 0,
      itens: [
        {
          id: gerarId("it"),
          cor: orcCor,
          tamanho: orcTamanho,
          quantidade: Math.max(1, orcQtd),
          precoUnitario: preco,
          custoUnitarioEstimado: sim.custoUnitario,
        },
      ],
    });
    setModalOrcAberto(false);
    router.push("/orcamentos");
  }

  const faturamentoMensal = estado.ordensProducao.reduce(
    (acc, op) =>
      acc + op.itens.reduce((s, i) => s + i.quantidade * i.precoUnitario, 0),
    0
  );

  const custoEstimadoMensal = estado.ordensProducao.reduce(
    (acc, op) =>
      acc +
      op.itens.reduce((s, i) => s + i.quantidade * i.custoUnitarioEstimado, 0),
    0
  );
  const lucroEstimado = Math.max(0, faturamentoMensal - custoEstimadoMensal);

  const opsAtivas = estado.ordensProducao.filter(
    (op) => op.status !== "concluido"
  );
  const faixasEmProducao = opsAtivas.reduce(
    (acc, op) => acc + op.itens.reduce((s, i) => s + i.quantidade, 0),
    0
  );

  const orcamentosAbertos = estado.orcamentos.filter(
    (o) => o.status === "rascunho" || o.status === "enviado"
  ).length;

  const principaisMateriais = estado.materiasPrimas
    .filter((m) => m.tipo === "tecido" || m.tipo === "eva")
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Cabeçalho Minimalista */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#111315]">
            Visão geral
          </h1>
          <p className="text-xs sm:text-sm text-[#71717A] mt-0.5">
            Resumo diário da confecção SONKEI.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setModalOrcAberto(true)}
            className="flex-1 sm:flex-none"
          >
            Novo orçamento
          </Button>
          <Button
            onClick={() => setModalOpAberto(true)}
            className="flex-1 sm:flex-none"
          >
            <Plus className="h-4 w-4" />
            Nova OP
          </Button>
        </div>
      </div>

      {/* KPIs Minimalistas */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4 sm:p-5">
            <p className="text-xs text-[#71717A]">Faturamento mensal</p>
            <p className="text-xl sm:text-2xl font-semibold tracking-tight tabular-nums mt-1.5">
              {formatarMoeda(faturamentoMensal)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 sm:p-5">
            <p className="text-xs text-[#71717A]">Lucro estimado</p>
            <p className="text-xl sm:text-2xl font-semibold tracking-tight tabular-nums text-emerald-700 mt-1.5">
              {formatarMoeda(lucroEstimado)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 sm:p-5">
            <p className="text-xs text-[#71717A]">Faixas em produção</p>
            <p className="text-xl sm:text-2xl font-semibold tracking-tight tabular-nums mt-1.5">
              {faixasEmProducao}{" "}
              <span className="text-xs font-normal text-[#71717A]">un</span>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 sm:p-5">
            <p className="text-xs text-[#71717A]">Orçamentos abertos</p>
            <p className="text-xl sm:text-2xl font-semibold tracking-tight tabular-nums mt-1.5">
              {orcamentosAbertos}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Conteúdo Principal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#F4F4F5]">
            <h2 className="text-sm font-semibold text-[#111315]">
              Produção em andamento
            </h2>
            <Link
              href="/producao"
              className="text-xs font-medium text-[#71717A] hover:text-[#111315] flex items-center gap-0.5"
            >
              Ver todas <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-[#F4F4F5]">
            {opsAtivas.length === 0 ? (
              <p className="text-xs text-[#71717A] text-center py-10">
                Nenhuma ordem em andamento no momento.
              </p>
            ) : (
              opsAtivas.slice(0, 5).map((op) => {
                const primeiro = op.itens[0];
                const totalUn = op.itens.reduce((s, i) => s + i.quantidade, 0);
                const prog = PROGRESSO_ETAPA[op.status];

                return (
                  <Link
                    key={op.id}
                    href="/producao"
                    className="flex items-center gap-3.5 px-5 py-3.5 hover:bg-[#FAFAFA] transition-colors"
                  >
                    <span
                      className="h-9 w-1.5 rounded-full shrink-0"
                      style={{
                        backgroundColor:
                          op.prioridade === "urgente"
                            ? "#DC2626"
                            : op.prioridade === "alta"
                            ? "#D97706"
                            : "#10B981",
                      }}
                    />

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {primeiro && <FaixaIcone cor={primeiro.cor} className="h-7 w-2.5" />}
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-[#111315] truncate">
                              {primeiro?.cor || "Mistas"} • {primeiro?.tamanho} ({totalUn} un)
                            </p>
                            <p className="text-xs text-[#71717A] truncate">
                              {op.numero}
                              {op.loteLabel ? ` · ${op.loteLabel}` : ""} · {op.clienteNome}
                            </p>
                          </div>
                        </div>
                        <Badge variant="secondary">{prog.label}</Badge>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <div className="flex-1 h-1.5 rounded-full bg-[#F4F4F5] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#A88332]"
                            style={{ width: `${prog.pct}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-medium text-[#71717A] tabular-nums w-8 text-right">
                          {prog.pct}%
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </Card>

        <Card className="lg:col-span-5">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#F4F4F5]">
            <h2 className="text-sm font-semibold text-[#111315]">
              Estoque de materiais
            </h2>
            <Link
              href="/estoque"
              className="text-xs font-medium text-[#71717A] hover:text-[#111315] flex items-center gap-0.5"
            >
              Gerenciar <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="p-5 space-y-4">
            {principaisMateriais.map((mp) => {
              const livre = Math.max(
                0,
                mp.quantidadeDisponivel - mp.quantidadeReservada
              );
              const meta = Math.max(mp.estoqueMinimo * 3, mp.comprimentoRoloM || 30);
              const pct = Math.min(100, Math.max(6, Math.round((livre / meta) * 100)));
              const baixo = livre <= mp.estoqueMinimo;

              return (
                <div key={mp.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#27272A] font-medium truncate pr-2">
                      {mp.nome}
                    </span>
                    <span
                      className={`font-semibold tabular-nums shrink-0 ${
                        baixo ? "text-red-600" : "text-[#111315]"
                      }`}
                    >
                      {formatarNumero(livre, 1)} {mp.unidade}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#F4F4F5] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        baixo ? "bg-red-500" : "bg-[#A88332]"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Pop-up Atalho: Nova OP */}
      <Modal
        aberto={modalOpAberto}
        aoFechar={() => setModalOpAberto(false)}
        titulo="Nova Ordem de Produção"
        descricao="Ao finalizar, você será levado para o quadro de Produção."
      >
        <form onSubmit={handleCriarOpRapida} className="space-y-4">
          <div>
            <Label>Cliente / Destino</Label>
            <Input
              required
              value={opCliente}
              onChange={(e) => setOpCliente(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label>Cor</Label>
              <Select
                value={opCor}
                onChange={(e) => setOpCor(e.target.value as CorFaixa)}
              >
                {CORES_FAIXA.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label>Tamanho</Label>
              <Select
                value={opTamanho}
                onChange={(e) => setOpTamanho(e.target.value as TamanhoFaixa)}
              >
                {TABELA_MEDIDAS.map((m) => (
                  <option key={m.tamanho} value={m.tamanho}>
                    {m.tamanho}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label>Quantidade</Label>
              <Input
                type="number"
                min={1}
                value={opQtd}
                onChange={(e) => setOpQtd(Number(e.target.value) || 1)}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpAberto(false)}
            >
              Cancelar
            </Button>
            <Button type="submit">Criar OP e Ir para Produção</Button>
          </div>
        </form>
      </Modal>

      {/* Pop-up Atalho: Novo Orçamento */}
      <Modal
        aberto={modalOrcAberto}
        aoFechar={() => setModalOrcAberto(false)}
        titulo="Novo Orçamento Rápido"
        descricao="Ao finalizar, você será levado para Orçamentos."
      >
        <form onSubmit={handleCriarOrcRapido} className="space-y-4">
          <div>
            <Label>Cliente</Label>
            <Select
              value={orcClienteId}
              onChange={(e) => setOrcClienteId(e.target.value)}
            >
              {estado.clientes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
            </Select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label>Cor</Label>
              <Select
                value={orcCor}
                onChange={(e) => setOrcCor(e.target.value as CorFaixa)}
              >
                {CORES_FAIXA.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label>Tamanho</Label>
              <Select
                value={orcTamanho}
                onChange={(e) => setOrcTamanho(e.target.value as TamanhoFaixa)}
              >
                {TABELA_MEDIDAS.map((m) => (
                  <option key={m.tamanho} value={m.tamanho}>
                    {m.tamanho}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label>Quantidade</Label>
              <Input
                type="number"
                min={1}
                value={orcQtd}
                onChange={(e) => setOrcQtd(Number(e.target.value) || 1)}
              />
            </div>
          </div>
          <div>
            <Label>Forma de Pagamento</Label>
            <Select
              value={orcPagamento}
              onChange={(e) => setOrcPagamento(e.target.value)}
            >
              <option value="50% Sinal + 50% na entrega">50% Sinal + 50% na entrega</option>
              <option value="Pix à vista">Pix à vista</option>
              <option value="Cartão de Crédito">Cartão de Crédito</option>
              <option value="Dinheiro">Dinheiro</option>
              <option value="A combinar">A combinar</option>
            </Select>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOrcAberto(false)}
            >
              Cancelar
            </Button>
            <Button type="submit">Gerar Orçamento</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
