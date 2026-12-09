"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  FileDown,
  MessageCircle,
  CheckCircle2,
  Trash2,
  XCircle,
} from "lucide-react";
import { useSonkei } from "@/lib/repositories/sonkei-store";
import {
  CORES_FAIXA,
  TABELA_MEDIDAS,
  obterRegraMaterialPorCor,
  simularProducaoLote,
} from "@/lib/calculo/motor-producao";
import type {
  CorFaixa,
  ItemOrcamento,
  StatusOrcamento,
  TamanhoFaixa,
} from "@/lib/types/dominio";
import {
  gerarOrcamentoPdf,
  montarLinkWhatsApp,
} from "@/lib/pdf/gerar-orcamento-pdf";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CurrencyInput, Input, Label, Select, Textarea } from "@/components/ui/input";
import { ConfirmModal, Modal } from "@/components/ui/modal";
import { formatarData, formatarMoeda, gerarId } from "@/lib/utils";
import { FaixaIcone } from "@/components/ui/faixa-icone";

const BADGE_STATUS: Record<
  StatusOrcamento,
  { label: string; variant: "outline" | "warning" | "success" | "secondary" | "danger" }
> = {
  rascunho: { label: "GERADO", variant: "outline" },
  enviado: { label: "ENVIADO", variant: "warning" },
  aprovado: { label: "APROVADO", variant: "success" },
  convertido: { label: "APROVADO E OP GERADA", variant: "success" },
  rejeitado: { label: "REJEITADO", variant: "danger" },
};

export default function OrcamentosPage() {
  const router = useRouter();
  const {
    estado,
    criarOrcamento,
    excluirOrcamento,
    atualizarStatusOrcamento,
    aprovarOrcamentoEGerarOP,
  } = useSonkei();

  const [modalAberto, setModalAberto] = useState(false);
  const [confirmExcluirOrc, setConfirmExcluirOrc] = useState<{
    id: string;
    numero: string;
  } | null>(null);
  const [clienteId, setClienteId] = useState(estado.clientes[0]?.id || "");
  const [validadeDias, setValidadeDias] = useState(15);
  const [prazoProducao, setPrazoProducao] = useState("7 dias úteis");
  const [formaPagamento, setFormaPagamento] = useState("50% Sinal + 50% na entrega");
  const [desconto, setDesconto] = useState(0);
  const [observacoes, setObservacoes] = useState("");

  // Seleção sequencial: Cor -> Categoria -> Tamanho -> Qtd -> Preço
  const [corItem, setCorItem] = useState<CorFaixa>("Branca");
  const [categoriaGrade, setCategoriaGrade] = useState<"Adulto" | "Infantil">("Adulto");
  const [tamanhoItem, setTamanhoItem] = useState<TamanhoFaixa>("A2");
  const [qtdItem, setQtdItem] = useState<number>(1);
  const [precoItem, setPrecoItem] = useState(
    estado.configuracoes.precoVendaSugeridoPadrao
  );
  const [itens, setItens] = useState<ItemOrcamento[]>([]);

  function adicionarItem() {
    const regra = obterRegraMaterialPorCor(corItem);
    const qtd = Math.max(1, Math.floor(qtdItem || 1));
    const sim = simularProducaoLote({
      cor: corItem,
      tamanho: tamanhoItem,
      quantidade: qtd,
      precoVendaUnitario: precoItem,
      configuracao: estado.configuracoes,
      larguraRoloTecidoCm: 150,
      custoMetroTecido: regra.custoPadraoTecidoMetro,
      larguraRoloEvaCm: 150,
      custoMetroEva: 0,
    });

    setItens((prev) => [
      ...prev,
      {
        id: gerarId("it"),
        cor: corItem,
        tamanho: tamanhoItem,
        quantidade: qtd,
        precoUnitario: precoItem,
        custoUnitarioEstimado: sim.custoUnitario,
      },
    ]);
  }

  function handleCriarOrcamento(e: React.FormEvent) {
    e.preventDefault();
    if (itens.length === 0) return;
    const cliente = estado.clientes.find((c) => c.id === clienteId);
    criarOrcamento({
      clienteId: cliente?.id || "avulso",
      clienteNome: cliente?.nome || "Cliente Avulso",
      clienteTelefone: cliente?.telefone,
      status: "rascunho",
      validadeDias,
      prazoProducao,
      formaPagamento,
      desconto,
      itens,
      observacoes,
    });
    setItens([]);
    setDesconto(0);
    setModalAberto(false);
  }

  const subtotalModal = itens.reduce(
    (acc, i) => acc + i.quantidade * i.precoUnitario,
    0
  );

  const qtdRascunhos = estado.orcamentos.filter((o) => o.status === "rascunho").length;
  const qtdEnviados = estado.orcamentos.filter((o) => o.status === "enviado").length;
  const qtdAprovados = estado.orcamentos.filter(
    (o) => o.status === "aprovado" || o.status === "convertido"
  ).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#17212B]">Orçamentos</h1>
          <p className="text-sm text-[#5B6B7C]">
            Gerencie propostas, exporte em PDF, envie no WhatsApp e converta em OP.
          </p>
        </div>
        <Button onClick={() => setModalAberto(true)} className="w-full sm:w-auto">
          <Plus className="h-4 w-4" />
          Novo orçamento
        </Button>
      </div>

      {/* Contadores (Referência 1) */}
      <div className="grid grid-cols-3 gap-2.5">
        <Card>
          <CardContent className="p-3.5 flex items-center justify-between">
            <span className="text-xs text-[#5B6B7C]">Gerados</span>
            <span className="text-xl font-bold text-[#17212B]">{qtdRascunhos}</span>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3.5 flex items-center justify-between">
            <span className="text-xs text-[#5B6B7C]">Enviados</span>
            <span className="text-xl font-bold text-[#D99B35]">{qtdEnviados}</span>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3.5 flex items-center justify-between">
            <span className="text-xs text-[#5B6B7C]">Aprovados</span>
            <span className="text-xl font-bold text-[#27966A]">{qtdAprovados}</span>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        {estado.orcamentos.map((orc) => {
          const subtotal = orc.itens.reduce(
            (acc, i) => acc + i.quantidade * i.precoUnitario,
            0
          );
          const total = Math.max(0, subtotal - (orc.desconto || 0));
          const totalFaixas = orc.itens.reduce((acc, i) => acc + i.quantidade, 0);
          const st = BADGE_STATUS[orc.status];

          return (
            <Card key={orc.id}>
              <CardContent className="p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h3 className="text-lg font-bold text-[#17212B]">
                        {orc.numero}
                      </h3>
                      <Badge variant={st.variant}>{st.label}</Badge>
                    </div>
                    <p className="text-sm text-[#5B6B7C]">
                      {orc.clienteNome} • Emitido em {formatarData(orc.criadoEm)} •{" "}
                      {totalFaixas} faixas
                      {orc.formaPagamento ? ` • ${orc.formaPagamento}` : ""}
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-xs text-[#5B6B7C]">Total do Orçamento</p>
                    <p className="text-xl font-bold text-[#17212B]">
                      {formatarMoeda(total)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {orc.itens.map((item) => (
                    <span
                      key={item.id}
                      className="inline-flex items-center gap-1.5 text-xs bg-[#F4F6F8] border border-[#DCE3EA] rounded-lg px-2.5 py-1 text-[#17212B]"
                    >
                      <FaixaIcone cor={item.cor} className="h-4 w-1.5" />
                      <strong>{item.quantidade}x</strong> {item.cor} ({item.tamanho}) —{" "}
                      {formatarMoeda(item.precoUnitario)}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E9EEF2]">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      if (orc.status === "rascunho") {
                        atualizarStatusOrcamento(orc.id, "enviado");
                      }
                      gerarOrcamentoPdf(orc);
                    }}
                  >
                    <FileDown className="h-4 w-4" />
                    Exportar PDF
                  </Button>
                  <a
                    href={montarLinkWhatsApp(orc)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      if (orc.status === "rascunho") {
                        atualizarStatusOrcamento(orc.id, "enviado");
                      }
                    }}
                  >
                    <Button size="sm" variant="success">
                      <MessageCircle className="h-4 w-4" />
                      Enviar no WhatsApp
                    </Button>
                  </a>
                  {orc.status !== "convertido" && orc.status !== "rejeitado" && (
                    <Button
                      size="sm"
                      onClick={() => {
                        const op = aprovarOrcamentoEGerarOP(orc.id);
                        if (op) {
                          router.push("/producao");
                        }
                      }}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Aprovar e Gerar Ordem de Produção
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-red-600 hover:bg-red-50 ml-auto"
                    onClick={() =>
                      setConfirmExcluirOrc({ id: orc.id, numero: orc.numero })
                    }
                  >
                    <Trash2 className="h-4 w-4" />
                    Excluir
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Modal Novo Orçamento */}
      <Modal
        aberto={modalAberto}
        aoFechar={() => setModalAberto(false)}
        titulo="Novo Orçamento"
        larguraMaxima="max-w-2xl"
      >
        <form onSubmit={handleCriarOrcamento} className="space-y-2.5">
          <div>
            <Label>Cliente</Label>
            <Select
              value={clienteId}
              onChange={(e) => setClienteId(e.target.value)}
              className="h-9 text-xs"
            >
              {estado.clientes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
            </Select>
          </div>

          <div className="rounded-xl bg-[#F4F6F8] p-2.5 space-y-2 border border-[#DCE3EA]">
            <p className="text-[11px] font-bold uppercase text-[#5B6B7C]">
              Adicionar Item
            </p>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <Label>Cor</Label>
                <Select
                  value={corItem}
                  className="h-9 text-xs"
                  onChange={(e) => {
                    const nova = e.target.value as CorFaixa;
                    setCorItem(nova);
                    const regra = obterRegraMaterialPorCor(nova);
                    setPrecoItem(
                      regra.ehEspecial
                        ? estado.configuracoes.precoVendaSugeridoEspecial
                        : estado.configuracoes.precoVendaSugeridoPadrao
                    );
                  }}
                >
                  {CORES_FAIXA.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>Categoria</Label>
                <Select
                  value={categoriaGrade}
                  onChange={(e) => {
                    const novaCat = e.target.value as "Adulto" | "Infantil";
                    setCategoriaGrade(novaCat);
                    setTamanhoItem(novaCat === "Adulto" ? "A2" : "M2");
                  }}
                  className="h-9 text-xs"
                >
                  <option value="Adulto">Adulto</option>
                  <option value="Infantil">Infantil</option>
                </Select>
              </div>
              <div>
                <Label>Tamanho</Label>
                <Select
                  value={tamanhoItem}
                  onChange={(e) => setTamanhoItem(e.target.value as TamanhoFaixa)}
                  className="h-9 text-xs"
                >
                  {TABELA_MEDIDAS.filter((m) => m.categoria === categoriaGrade).map(
                    (m) => (
                      <option key={m.tamanho} value={m.tamanho}>
                        {m.tamanho}
                      </option>
                    )
                  )}
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-[72px_1fr_auto] gap-2 items-end">
              <div>
                <Label>Qtd.</Label>
                <Input
                  type="number"
                  min={1}
                  value={qtdItem}
                  onChange={(e) => setQtdItem(Number(e.target.value) || 1)}
                  className="h-9 text-xs text-center"
                />
              </div>
              <div>
                <Label>Preço Unit.</Label>
                <CurrencyInput
                  value={precoItem}
                  onValueChange={setPrecoItem}
                  className="h-9 text-xs"
                />
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="h-9 px-3"
                onClick={adicionarItem}
              >
                <Plus className="h-3.5 w-3.5" />
                Incluir
              </Button>
            </div>
          </div>

          {itens.length > 0 && (
            <div className="space-y-1.5">
              {itens.map((it) => (
                <div
                  key={it.id}
                  className="flex items-center justify-between rounded-lg border border-[#DCE3EA] px-2.5 py-1.5 text-xs"
                >
                  <span className="truncate pr-2">
                    <strong>{it.quantidade}x</strong> {it.cor} ({it.tamanho}) —{" "}
                    {formatarMoeda(it.precoUnitario)}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-bold">
                      {formatarMoeda(it.quantidade * it.precoUnitario)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setItens((prev) => prev.filter((x) => x.id !== it.id))
                      }
                      className="text-[#C94242] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
              <div className="flex items-center justify-between pt-1">
                <div className="w-36">
                  <Label>Desconto (R$)</Label>
                  <CurrencyInput
                    value={desconto}
                    onValueChange={setDesconto}
                    className="h-8 text-xs"
                  />
                </div>
                <div className="text-right">
                  <p className="text-[11px] text-[#5B6B7C]">Total Líquido</p>
                  <p className="text-lg font-bold text-[#17212B]">
                    {formatarMoeda(Math.max(0, subtotalModal - desconto))}
                  </p>
                </div>
              </div>
            </div>
          )}

          <details className="rounded-xl border border-[#DCE3EA] px-3 py-2">
            <summary className="text-xs font-semibold text-[#5B6B7C] cursor-pointer select-none">
              Condições e Observações ({prazoProducao} • {formaPagamento})
            </summary>
            <div className="grid grid-cols-3 gap-2 pt-2.5">
              <div>
                <Label>Prazo de Produção</Label>
                <Select
                  value={prazoProducao}
                  onChange={(e) => setPrazoProducao(e.target.value)}
                  className="h-9 text-xs"
                >
                  <option value="Imediato">Imediato</option>
                  <option value="3 dias úteis">3 dias úteis</option>
                  <option value="5 dias úteis">5 dias úteis</option>
                  <option value="7 dias úteis">7 dias úteis</option>
                  <option value="10 dias úteis">10 dias úteis</option>
                  <option value="15 dias úteis">15 dias úteis</option>
                  <option value="20 dias úteis">20 dias úteis</option>
                  <option value="30 dias úteis">30 dias úteis</option>
                  <option value="45 dias úteis">45 dias úteis</option>
                  <option value="60 dias úteis">60 dias úteis</option>
                </Select>
              </div>
              <div>
                <Label>Validade da Proposta</Label>
                <Select
                  value={validadeDias}
                  onChange={(e) => setValidadeDias(Number(e.target.value) || 15)}
                  className="h-9 text-xs"
                >
                  <option value={1}>1 dia</option>
                  <option value={3}>3 dias</option>
                  <option value={5}>5 dias</option>
                  <option value={7}>7 dias</option>
                  <option value={10}>10 dias</option>
                  <option value={15}>15 dias</option>
                  <option value={20}>20 dias</option>
                  <option value={30}>30 dias</option>
                  <option value={45}>45 dias</option>
                  <option value={60}>60 dias</option>
                </Select>
              </div>
              <div>
                <Label>Forma de Pagamento</Label>
                <Select
                  value={formaPagamento}
                  onChange={(e) => setFormaPagamento(e.target.value)}
                  className="h-9 text-xs"
                >
                  <option value="50% Sinal + 50% na entrega">50% Sinal + 50% na entrega</option>
                  <option value="Pix à vista">Pix à vista</option>
                  <option value="Cartão de Crédito">Cartão de Crédito</option>
                  <option value="Dinheiro">Dinheiro</option>
                  <option value="Boleto / Faturado">Boleto / Faturado</option>
                  <option value="A combinar">A combinar</option>
                </Select>
              </div>
              <div className="col-span-3">
                <Label>Observações</Label>
                <Textarea
                  rows={1}
                  value={observacoes}
                  onChange={(e) => {
                    setObservacoes(e.target.value);
                    e.target.style.height = "auto";
                    e.target.style.height = `${e.target.scrollHeight}px`;
                  }}
                  className="text-xs min-h-[36px] resize-none overflow-hidden py-2"
                />
              </div>
            </div>
          </details>

          <div className="flex justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalAberto(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={itens.length === 0}>
              Gerar Orçamento
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        aberto={Boolean(confirmExcluirOrc)}
        aoFechar={() => setConfirmExcluirOrc(null)}
        aoConfirmar={() => {
          if (confirmExcluirOrc) {
            excluirOrcamento(confirmExcluirOrc.id);
          }
        }}
        titulo="Excluir orçamento"
        mensagem={`Tem certeza que deseja excluir o orçamento ${confirmExcluirOrc?.numero}?`}
      />
    </div>
  );
}
