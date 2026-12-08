"use client";

import { useMemo, useState } from "react";
import {
  Plus,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  PackageCheck,
  AlertCircle,
  Scissors,
  Printer,
  MessageCircle,
  Split,
  ClipboardList,
  Search,
  LayoutList,
  Columns3,
  Tag,
} from "lucide-react";
import { useSonkei } from "@/lib/repositories/sonkei-store";
import {
  CORES_FAIXA,
  HEX_COR_FAIXA,
  TABELA_MEDIDAS,
  obterMedidaFaixa,
  obterRegraMaterialPorCor,
  simularProducaoLote,
} from "@/lib/calculo/motor-producao";
import type {
  CorFaixa,
  OrdemProducao,
  StatusKanban,
  StatusPagamento,
  TamanhoFaixa,
} from "@/lib/types/dominio";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Label, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { formatarData, formatarNumero, gerarId } from "@/lib/utils";
import { FaixaIcone } from "@/components/ui/faixa-icone";

const COLUNAS: { id: StatusKanban; titulo: string; pct: number }[] = [
  { id: "aguardando", titulo: "Aguardando", pct: 15 },
  { id: "corte", titulo: "Corte", pct: 35 },
  { id: "costura", titulo: "Costura", pct: 60 },
  { id: "acabamento", titulo: "Acabamento", pct: 85 },
  { id: "concluido", titulo: "Concluído", pct: 100 },
];

export default function ProducaoPage() {
  const {
    estado,
    criarOrdemProducao,
    moverOrdemKanban,
    avancarParcialOrdemKanban,
    atualizarPagamentoOP,
  } = useSonkei();

  const [visualizacao, setVisualizacao] = useState<"lista" | "kanban">("lista");
  const [busca, setBusca] = useState("");
  const [filtroEtapa, setFiltroEtapa] = useState<string>("todas");

  const [modalNovaOp, setModalNovaOp] = useState(false);
  const [clienteNome, setClienteNome] = useState("Estoque Próprio SONKEI");
  const [cor, setCor] = useState<CorFaixa>("Branca");
  const [tamanho, setTamanho] = useState<TamanhoFaixa>("A2");
  const [quantidade, setQuantidade] = useState(12);
  const [prioridade, setPrioridade] = useState<"normal" | "alta" | "urgente">(
    "normal"
  );

  const [opAvancando, setOpAvancando] = useState<{
    op: OrdemProducao;
    destino: StatusKanban;
  } | null>(null);
  const [qtdsParciais, setQtdsParciais] = useState<Record<string, number>>({});
  const [perdasTexto, setPerdasTexto] = useState("");
  const [retalhoLargura, setRetalhoLargura] = useState("");
  const [retalhoComprimento, setRetalhoComprimento] = useState("");

  const [opFichaCorte, setOpFichaCorte] = useState<OrdemProducao | null>(null);
  const [opEtiqueta, setOpEtiqueta] = useState<OrdemProducao | null>(null);
  const [modalFilaCorte, setModalFilaCorte] = useState(false);

  function handleCriarOp(e: React.FormEvent) {
    e.preventDefault();
    criarOrdemProducao({
      clienteNome: clienteNome.trim() || "Estoque Próprio SONKEI",
      status: "aguardando",
      prioridade,
      itens: [
        {
          id: gerarId("opi"),
          cor,
          tamanho,
          quantidade: Math.max(1, quantidade),
          precoUnitario:
            cor === "Marrom" || cor === "Preta"
              ? estado.configuracoes.precoVendaSugeridoEspecial
              : estado.configuracoes.precoVendaSugeridoPadrao,
          custoUnitarioEstimado: 15,
        },
      ],
    });
    setModalNovaOp(false);
  }

  function abrirModalAvancar(op: OrdemProducao) {
    const idx = COLUNAS.findIndex((c) => c.id === op.status);
    if (idx < 0 || idx >= COLUNAS.length - 1) return;
    const destino = COLUNAS[idx + 1].id;

    const totalUn = op.itens.reduce((s, i) => s + i.quantidade, 0);
    if (totalUn === 1 && destino !== "concluido") {
      moverOrdemKanban(op.id, destino);
      return;
    }

    const iniciais: Record<string, number> = {};
    for (const it of op.itens) {
      iniciais[it.id] = it.quantidade;
    }
    setQtdsParciais(iniciais);
    setPerdasTexto("");
    setRetalhoLargura("");
    setRetalhoComprimento("");
    setOpAvancando({ op, destino });
  }

  function voltarEtapa(op: OrdemProducao) {
    const idx = COLUNAS.findIndex((c) => c.id === op.status);
    if (idx <= 0 || op.status === "concluido") return;
    moverOrdemKanban(op.id, COLUNAS[idx - 1].id);
  }

  function confirmarAvanco(e: React.FormEvent) {
    e.preventDefault();
    if (!opAvancando) return;
    const { op, destino } = opAvancando;

    const totalOriginal = op.itens.reduce((s, i) => s + i.quantidade, 0);
    const totalSelecionado = op.itens.reduce(
      (s, i) => s + Math.max(0, Math.min(i.quantidade, qtdsParciais[i.id] || 0)),
      0
    );
    if (totalSelecionado <= 0) return;

    const corPrincipal = op.itens[0]?.cor || "Branca";
    const opcoesConclusao =
      destino === "concluido"
        ? {
            perdasTexto: perdasTexto.trim() || undefined,
            novoRetalho:
              Number(retalhoComprimento) > 0 && Number(retalhoLargura) > 0
                ? {
                    cor: corPrincipal,
                    larguraCm: Number(retalhoLargura),
                    comprimentoM: Number(retalhoComprimento),
                  }
                : undefined,
          }
        : undefined;

    if (totalSelecionado >= totalOriginal) {
      moverOrdemKanban(op.id, destino, opcoesConclusao);
    } else {
      avancarParcialOrdemKanban(op.id, destino, qtdsParciais, opcoesConclusao);
    }
    setOpAvancando(null);
  }

  function montarLinkWhatsAppPronto(op: OrdemProducao): string {
    const cliente = estado.clientes.find(
      (c) => c.id === op.clienteId || c.nome === op.clienteNome
    );
    const telefone = op.clienteTelefone || cliente?.telefone || "";
    const foneLimpo = telefone.replace(/\D/g, "");
    const numero = foneLimpo.startsWith("55")
      ? foneLimpo
      : foneLimpo
      ? `55${foneLimpo}`
      : "";

    const itensTexto = op.itens
      .map((i) => `• ${i.quantidade}x Faixa ${i.cor} (${i.tamanho})`)
      .join("\n");

    const msg = [
      `*SONKEI Brazilian Jiu-Jitsu*`,
      `Olá, ${op.clienteNome}! Seu pedido *${op.numero}${
        op.loteLabel ? ` (${op.loteLabel})` : ""
      }* está pronto!`,
      "",
      itensTexto,
      "",
      `Pode combinar a retirada ou entrega por aqui.`,
    ].join("\n");

    return `https://wa.me/${numero}?text=${encodeURIComponent(msg)}`;
  }

  const filaCorteAgrupada = useMemo(() => {
    const opsCorte = estado.ordensProducao.filter((o) => o.status === "corte");
    const mapa = new Map<
      string,
      {
        cor: CorFaixa;
        nomeTecido: string;
        nomeEva: string;
        tamanho: TamanhoFaixa;
        quantidade: number;
        corteTecidoM: number;
        corteEvaM: number;
        consumoTecidoM: number;
      }
    >();

    for (const op of opsCorte) {
      for (const item of op.itens) {
        const chave = `${item.cor}__${item.tamanho}`;
        const regra = obterRegraMaterialPorCor(item.cor);
        const sim = simularProducaoLote({
          cor: item.cor,
          tamanho: item.tamanho,
          quantidade: item.quantidade,
          precoVendaUnitario: item.precoUnitario,
          configuracao: estado.configuracoes,
          larguraRoloTecidoCm: 150,
          custoMetroTecido: regra.custoPadraoTecidoMetro,
          larguraRoloEvaCm: 150,
          custoMetroEva: 0,
        });

        const atual = mapa.get(chave);
        mapa.set(chave, {
          cor: item.cor,
          nomeTecido: regra.nomeTecido,
          nomeEva: regra.nomeEva,
          tamanho: item.tamanho,
          quantidade: (atual?.quantidade || 0) + item.quantidade,
          corteTecidoM: sim.corteTecidoM,
          corteEvaM: sim.corteEvaM,
          consumoTecidoM: Number(
            ((atual?.consumoTecidoM || 0) + sim.consumoLinearTecidoLiquidoM).toFixed(2)
          ),
        });
      }
    }

    return Array.from(mapa.values()).sort((a, b) => a.cor.localeCompare(b.cor));
  }, [estado.ordensProducao, estado.configuracoes]);

  const opsFiltradas = estado.ordensProducao.filter((op) => {
    const matchEtapa = filtroEtapa === "todas" || op.status === filtroEtapa;
    const matchBusca =
      !busca.trim() ||
      op.numero.toLowerCase().includes(busca.toLowerCase()) ||
      op.clienteNome.toLowerCase().includes(busca.toLowerCase()) ||
      op.itens.some(
        (i) =>
          i.cor.toLowerCase().includes(busca.toLowerCase()) ||
          i.tamanho.toLowerCase().includes(busca.toLowerCase())
      );
    return matchEtapa && matchBusca;
  });

  return (
    <div className="space-y-5">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#111315]">
            Produção
          </h1>
          <p className="text-xs sm:text-sm text-[#71717A] mt-0.5">
            Ordens de produção, avanço parcial por sub-lotes e fichas de corte.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setModalFilaCorte(true)}
            className="flex-1 sm:flex-none"
          >
            <ClipboardList className="h-4 w-4 text-[#A88332]" />
            Fila de Corte ({filaCorteAgrupada.length})
          </Button>
          <Button
            onClick={() => setModalNovaOp(true)}
            className="flex-1 sm:flex-none"
          >
            <Plus className="h-4 w-4" />
            Nova OP
          </Button>
        </div>
      </div>

      {/* Controles: Busca + Filtro + Segmented Lista/Kanban */}
      <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-[#A1A1AA] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por nº, cliente, cor ou tamanho..."
            className="pl-10 h-10"
          />
        </div>
        <div className="flex items-center gap-2">
          <Select
            value={filtroEtapa}
            onChange={(e) => setFiltroEtapa(e.target.value)}
            className="h-10 sm:w-40"
          >
            <option value="todas">Todas as etapas</option>
            {COLUNAS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.titulo}
              </option>
            ))}
          </Select>

          <div className="flex items-center bg-[#F4F4F5] p-1 rounded-xl border border-[#E5E7EB] shrink-0">
            <button
              type="button"
              onClick={() => setVisualizacao("lista")}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                visualizacao === "lista"
                  ? "bg-white text-[#111315] shadow-xs"
                  : "text-[#71717A]"
              }`}
            >
              <LayoutList className="h-3.5 w-3.5" />
              Lista
            </button>
            <button
              type="button"
              onClick={() => setVisualizacao("kanban")}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                visualizacao === "kanban"
                  ? "bg-white text-[#111315] shadow-xs"
                  : "text-[#71717A]"
              }`}
            >
              <Columns3 className="h-3.5 w-3.5" />
              Kanban
            </button>
          </div>
        </div>
      </div>

      {/* Visualização LISTA */}
      {visualizacao === "lista" && (
        <div className="space-y-2.5">
          {opsFiltradas.map((op) => {
            const primeiro = op.itens[0];
            const totalUn = op.itens.reduce((s, i) => s + i.quantidade, 0);
            const col = COLUNAS.find((c) => c.id === op.status) || COLUNAS[0];

            return (
              <Card key={op.id}>
                <CardContent className="p-4 flex gap-3.5">
                  <div
                    className="w-1.5 rounded-full shrink-0"
                    style={{
                      backgroundColor:
                        op.prioridade === "urgente"
                          ? "#DC2626"
                          : op.prioridade === "alta"
                          ? "#D97706"
                          : "#10B981",
                    }}
                  />

                  <div className="flex-1 min-w-0 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-semibold text-[#111315] font-mono">
                          {op.numero}
                        </span>
                        {op.loteLabel && <Badge>{op.loteLabel}</Badge>}
                        {op.prioridade === "urgente" && (
                          <Badge variant="danger">Urgente</Badge>
                        )}
                        {op.prioridade === "alta" && (
                          <Badge variant="warning">Alta</Badge>
                        )}
                      </div>
                      <Badge
                        variant={
                          op.status === "concluido" ? "success" : "secondary"
                        }
                      >
                        {col.titulo}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-2.5">
                      {primeiro && <FaixaIcone cor={primeiro.cor} className="h-8 w-2.5" />}
                      <div>
                        <p className="text-sm font-semibold text-[#111315]">
                          {op.itens
                            .map((i) => `${i.cor} ${i.tamanho} (${i.quantidade}x)`)
                            .join(" · ")}
                        </p>
                        <p className="text-xs text-[#71717A] mt-0.5">
                          {op.clienteNome} · {totalUn} unidades
                          {op.dataEntrega
                            ? ` · Entrega ${formatarData(op.dataEntrega)}`
                            : ""}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <div className="flex-1 h-1.5 rounded-full bg-[#F4F4F5] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#A88332]"
                          style={{ width: `${col.pct}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-medium text-[#71717A] tabular-nums w-8 text-right">
                        {col.pct}%
                      </span>
                    </div>

                    <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
                      <span className="text-[11px] flex items-center gap-1 text-[#71717A]">
                        {op.estoqueBaixado ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                            Estoque baixado
                          </>
                        ) : (
                          <>
                            <PackageCheck className="h-3.5 w-3.5 text-[#A88332]" />
                            Material reservado
                          </>
                        )}
                      </span>

                      <div className="flex items-center gap-1.5 flex-wrap">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setOpEtiqueta(op)}
                        >
                          <Tag className="h-3.5 w-3.5" />
                          Etiqueta
                        </Button>

                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setOpFichaCorte(op)}
                        >
                          <Scissors className="h-3.5 w-3.5" />
                          Ficha
                        </Button>

                        {op.status !== "concluido" ? (
                          <>
                            {op.status !== "aguardando" && (
                              <Button
                                size="sm"
                                variant="ghost"
                                className="px-2"
                                onClick={() => voltarEtapa(op)}
                              >
                                <ChevronLeft className="h-4 w-4" />
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant={
                                op.status === "acabamento"
                                  ? "success"
                                  : "default"
                              }
                              onClick={() => abrirModalAvancar(op)}
                            >
                              {op.status === "acabamento"
                                ? "Concluir"
                                : "Avançar"}
                              <ChevronRight className="h-3.5 w-3.5" />
                            </Button>
                          </>
                        ) : (
                          <a
                            href={montarLinkWhatsAppPronto(op)}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Button size="sm" variant="success">
                              <MessageCircle className="h-3.5 w-3.5" />
                              WhatsApp
                            </Button>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Visualização KANBAN */}
      {visualizacao === "kanban" && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3.5 items-start">
          {COLUNAS.map((col) => {
            const ops = opsFiltradas.filter((o) => o.status === col.id);
            return (
              <div
                key={col.id}
                className="rounded-2xl bg-[#F4F4F5]/70 border border-[#E5E7EB] overflow-hidden"
              >
                <div className="px-3.5 py-3 flex items-center justify-between border-b border-[#E5E7EB] bg-white">
                  <span className="font-semibold text-xs text-[#111315]">
                    {col.titulo}
                  </span>
                  <Badge variant="outline">{ops.length}</Badge>
                </div>
                <div className="p-2.5 space-y-2.5 min-h-[140px]">
                  {ops.map((op) => (
                    <Card key={op.id}>
                      <CardContent className="p-3 space-y-2">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-semibold font-mono text-[#111315]">
                            {op.numero}
                          </span>
                          {op.loteLabel && <Badge>{op.loteLabel}</Badge>}
                        </div>
                        <p className="text-xs text-[#71717A] truncate">
                          {op.clienteNome}
                        </p>
                        <div className="space-y-1">
                          {op.itens.map((it) => (
                            <div
                              key={it.id}
                              className="text-xs flex items-center justify-between bg-[#FAFAFA] rounded-lg px-2 py-1 border border-[#F4F4F5]"
                            >
                              <span>
                                {it.cor} ({it.tamanho})
                              </span>
                              <strong className="tabular-nums">
                                {it.quantidade}x
                              </strong>
                            </div>
                          ))}
                        </div>
                        {op.perdasRegistradas && (
                          <p className="text-[11px] text-red-600 flex items-center gap-1">
                            <AlertCircle className="h-3 w-3 shrink-0" />
                            {op.perdasRegistradas}
                          </p>
                        )}
                        <div className="flex gap-1.5 pt-1">
                          <Button
                            size="sm"
                            variant="outline"
                            className="px-2"
                            onClick={() => setOpFichaCorte(op)}
                            title="Ficha de Corte"
                          >
                            <Scissors className="h-3.5 w-3.5" />
                          </Button>
                          {op.status !== "concluido" ? (
                            <Button
                              size="sm"
                              className="flex-1"
                              onClick={() => abrirModalAvancar(op)}
                            >
                              {op.status === "acabamento"
                                ? "Concluir"
                                : "Avançar"}
                            </Button>
                          ) : (
                            <a
                              href={montarLinkWhatsAppPronto(op)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1"
                            >
                              <Button
                                size="sm"
                                variant="success"
                                className="w-full"
                              >
                                WhatsApp
                              </Button>
                            </a>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modais */}
      <Modal
        aberto={Boolean(opAvancando)}
        aoFechar={() => setOpAvancando(null)}
        titulo={`Avançar ${opAvancando?.op.numero || ""} para ${
          COLUNAS.find((c) => c.id === opAvancando?.destino)?.titulo || ""
        }`}
        descricao="Avance tudo de uma vez ou escolha apenas as unidades que seguem agora (sub-lote)."
      >
        {opAvancando && (
          <form onSubmit={confirmarAvanco} className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="mb-0 flex items-center gap-1.5">
                  <Split className="h-4 w-4 text-[#A88332]" />
                  Quantidades que avançam agora
                </Label>
                <button
                  type="button"
                  className="text-xs font-medium text-[#A88332] hover:underline cursor-pointer"
                  onClick={() => {
                    const todos: Record<string, number> = {};
                    for (const it of opAvancando.op.itens) {
                      todos[it.id] = it.quantidade;
                    }
                    setQtdsParciais(todos);
                  }}
                >
                  Selecionar tudo
                </button>
              </div>
              {opAvancando.op.itens.map((it) => (
                <div
                  key={it.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] px-3 py-2.5"
                >
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <span
                      className="h-3 w-3 rounded-full border border-black/15"
                      style={{ backgroundColor: HEX_COR_FAIXA[it.cor] }}
                    />
                    <span>
                      {it.cor} ({it.tamanho})
                    </span>
                    <span className="text-xs text-[#71717A]">
                      de {it.quantidade}x
                    </span>
                  </div>
                  <Input
                    type="number"
                    min={0}
                    max={it.quantidade}
                    value={qtdsParciais[it.id] ?? 0}
                    onChange={(e) =>
                      setQtdsParciais((prev) => ({
                        ...prev,
                        [it.id]: Math.max(
                          0,
                          Math.min(it.quantidade, Number(e.target.value) || 0)
                        ),
                      }))
                    }
                    className="w-24 h-9 text-center font-semibold"
                  />
                </div>
              ))}
            </div>

            {opAvancando.destino === "concluido" && (
              <>
                <div>
                  <Label>Houve perdas ou defeitos? (opcional)</Label>
                  <Input
                    value={perdasTexto}
                    onChange={(e) => setPerdasTexto(e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Retalho — Largura (cm)</Label>
                    <Input
                      type="number"
                      value={retalhoLargura}
                      onChange={(e) => setRetalhoLargura(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Retalho — Comprimento (m)</Label>
                    <Input
                      type="number"
                      step="0.05"
                      value={retalhoComprimento}
                      onChange={(e) => setRetalhoComprimento(e.target.value)}
                    />
                  </div>
                </div>
              </>
            )}

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpAvancando(null)}
              >
                Cancelar
              </Button>
              <Button type="submit">Confirmar</Button>
            </div>
          </form>
        )}
      </Modal>

      <Modal
        aberto={Boolean(opEtiqueta)}
        aoFechar={() => setOpEtiqueta(null)}
        titulo={`Etiqueta de Identificação — ${opEtiqueta?.numero || ""}`}
      >
        {opEtiqueta && (
          <div className="space-y-4">
            <div className="border-2 border-dashed border-[#111315] rounded-2xl p-5 bg-white text-center space-y-2">
              <p className="text-[11px] font-bold tracking-widest uppercase text-[#A88332]">
                SONKEI Brazilian Jiu-Jitsu
              </p>
              <p className="text-lg font-bold text-[#111315]">
                {opEtiqueta.clienteNome}
              </p>
              <p className="text-xs font-mono text-[#71717A]">
                {opEtiqueta.numero}
                {opEtiqueta.loteLabel ? ` · ${opEtiqueta.loteLabel}` : ""}
              </p>
              <div className="pt-2 flex flex-wrap justify-center gap-2">
                {opEtiqueta.itens.map((it) => (
                  <span
                    key={it.id}
                    className="px-3 py-1 rounded-lg bg-[#F4F4F5] text-xs font-semibold text-[#111315]"
                  >
                    {it.quantidade}x {it.cor} · {it.tamanho}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => window.print()}>
                <Printer className="h-4 w-4" />
                Imprimir Etiqueta
              </Button>
              <Button onClick={() => setOpEtiqueta(null)}>Fechar</Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        aberto={Boolean(opFichaCorte)}
        aoFechar={() => setOpFichaCorte(null)}
        titulo={`Ficha de Corte — ${opFichaCorte?.numero || ""}`}
        descricao={opFichaCorte?.clienteNome}
        larguraMaxima="max-w-2xl"
      >
        {opFichaCorte && (
          <div className="space-y-4">
            <div className="rounded-xl bg-[#FAFAFA] border border-[#E5E7EB] p-3 text-xs text-[#52525B] flex flex-wrap gap-x-5 gap-y-1">
              <span>Tecido: +{estado.configuracoes.margemCorteTecidoCm} cm</span>
              <span>EVA: +{estado.configuracoes.margemCorteEvaCm} cm</span>
              <span>Tira: {estado.configuracoes.larguraTiraTecidoCm} cm</span>
              <span>
                Grauzeira: {estado.configuracoes.grauzeiraCorteLarguraCm}×
                {estado.configuracoes.grauzeiraCorteComprimentoCm} cm
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#E5E7EB] text-left text-xs text-[#71717A]">
                    <th className="py-2 pr-3 font-medium">Cor / Material</th>
                    <th className="py-2 pr-3 font-medium">Tam.</th>
                    <th className="py-2 pr-3 font-medium">Qtd.</th>
                    <th className="py-2 pr-3 font-medium">Corte Tecido</th>
                    <th className="py-2 font-medium">Corte EVA</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4F4F5]">
                  {opFichaCorte.itens.map((it) => {
                    const med = obterMedidaFaixa(it.tamanho);
                    const regra = obterRegraMaterialPorCor(it.cor);
                    return (
                      <tr key={it.id}>
                        <td className="py-2.5 pr-3">
                          <span className="font-medium">{it.cor}</span>
                          <span className="block text-xs text-[#71717A]">
                            {regra.nomeTecido} · {regra.nomeEva}
                          </span>
                        </td>
                        <td className="py-2.5 pr-3">
                          <Badge variant="secondary">{it.tamanho}</Badge>
                        </td>
                        <td className="py-2.5 pr-3 font-semibold tabular-nums">
                          {it.quantidade}x
                        </td>
                        <td className="py-2.5 pr-3 font-semibold tabular-nums">
                          {formatarNumero(
                            med.medidaFinalM +
                              estado.configuracoes.margemCorteTecidoCm / 100
                          )}{" "}
                          m
                        </td>
                        <td className="py-2.5 tabular-nums">
                          {formatarNumero(
                            med.medidaFinalM +
                              estado.configuracoes.margemCorteEvaCm / 100
                          )}{" "}
                          m
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => window.print()}>
                <Printer className="h-4 w-4" />
                Imprimir
              </Button>
              <Button onClick={() => setOpFichaCorte(null)}>Fechar</Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        aberto={modalFilaCorte}
        aoFechar={() => setModalFilaCorte(false)}
        titulo="Fila de Corte do Dia"
        descricao="Agrupamento das OPs na etapa Corte por cor, tecido e tamanho."
        larguraMaxima="max-w-2xl"
      >
        <div className="space-y-4">
          {filaCorteAgrupada.length === 0 ? (
            <p className="text-sm text-center text-[#71717A] py-6">
              Nenhuma OP na etapa Corte no momento.
            </p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E5E7EB] text-left text-xs text-[#71717A]">
                  <th className="py-2 pr-3 font-medium">Cor / Material</th>
                  <th className="py-2 pr-3 font-medium">Tam.</th>
                  <th className="py-2 pr-3 font-medium">Tiras</th>
                  <th className="py-2 font-medium">Total Rolo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4F4F5]">
                {filaCorteAgrupada.map((l) => (
                  <tr key={`${l.cor}-${l.tamanho}`}>
                    <td className="py-2.5 pr-3">
                      <span className="font-medium">{l.cor}</span>
                      <span className="block text-xs text-[#71717A]">
                        {l.nomeTecido} · {l.nomeEva}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3">
                      <Badge variant="secondary">{l.tamanho}</Badge>
                    </td>
                    <td className="py-2.5 pr-3 font-semibold tabular-nums">
                      {l.quantidade}x
                    </td>
                    <td className="py-2.5 font-semibold tabular-nums">
                      {formatarNumero(l.consumoTecidoM)} m
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => window.print()}>
              <Printer className="h-4 w-4" />
              Imprimir
            </Button>
            <Button onClick={() => setModalFilaCorte(false)}>Fechar</Button>
          </div>
        </div>
      </Modal>

      <Modal
        aberto={modalNovaOp}
        aoFechar={() => setModalNovaOp(false)}
        titulo="Nova Ordem de Produção"
      >
        <form onSubmit={handleCriarOp} className="space-y-4">
          <div>
            <Label>Cliente / Destino</Label>
            <Input
              required
              value={clienteNome}
              onChange={(e) => setClienteNome(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Cor</Label>
              <Select
                value={cor}
                onChange={(e) => setCor(e.target.value as CorFaixa)}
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
                value={tamanho}
                onChange={(e) => setTamanho(e.target.value as TamanhoFaixa)}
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
                value={quantidade}
                onChange={(e) => setQuantidade(Number(e.target.value) || 1)}
              />
            </div>
            <div>
              <Label>Prioridade</Label>
              <Select
                value={prioridade}
                onChange={(e) =>
                  setPrioridade(e.target.value as "normal" | "alta" | "urgente")
                }
              >
                <option value="normal">Normal</option>
                <option value="alta">Alta</option>
                <option value="urgente">Urgente</option>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalNovaOp(false)}
            >
              Cancelar
            </Button>
            <Button type="submit">Criar OP e Reservar</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
