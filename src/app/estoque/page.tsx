"use client";

import { useState } from "react";
import {
  Plus,
  ArrowDownCircle,
  ArrowUpCircle,
  AlertTriangle,
  Scissors,
  History,
  Package,
  Edit3,
  Download,
  ShoppingCart,
  Trash2,
  FileDown,
} from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { useSonkei } from "@/lib/repositories/sonkei-store";
import type {
  MateriaPrima,
  TipoMateriaPrima,
  UnidadeMedida,
} from "@/lib/types/dominio";
import { CORES_FAIXA } from "@/lib/calculo/motor-producao";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CurrencyInput, Input, Label, Select } from "@/components/ui/input";
import { ConfirmModal, Modal } from "@/components/ui/modal";
import { formatarData, formatarMoeda, formatarNumero } from "@/lib/utils";

type AbaEstoque = "materiais" | "retalhos" | "movimentacoes";

export default function EstoquePage() {
  const {
    estado,
    salvarMateriaPrima,
    excluirMateriaPrima,
    registrarEntradaEstoque,
    registrarAjusteEstoque,
    adicionarRetalho,
    atualizarStatusRetalho,
  } = useSonkei();

  const [aba, setAba] = useState<AbaEstoque>("materiais");
  const [filtroTipo, setFiltroTipo] = useState<string>("todos");
  const [busca, setBusca] = useState("");

  // Modais
  const [modalMpAberto, setModalMpAberto] = useState(false);
  const [mpEditando, setMpEditando] = useState<MateriaPrima | null>(null);
  const [modalEntradaMp, setModalEntradaMp] = useState<MateriaPrima | null>(null);
  const [modalSaidaMp, setModalSaidaMp] = useState<MateriaPrima | null>(null);
  const [modalRetalhoAberto, setModalRetalhoAberto] = useState(false);
  const [modalComprasAberto, setModalComprasAberto] = useState(false);
  const [confirmExcluirMp, setConfirmExcluirMp] = useState<MateriaPrima | null>(null);
  const [fornecedorPedido, setFornecedorPedido] = useState<string>("");
  const [novoFornecedorPedido, setNovoFornecedorPedido] = useState<string>("");
  const [qtdsPedido, setQtdsPedido] = useState<Record<string, number>>({});

  // Form MP
  const [nome, setNome] = useState("");
  const [tipo, setTipo] = useState<TipoMateriaPrima>("tecido");
  const [subtipo, setSubtipo] = useState<MateriaPrima["subtipo"]>("oxford");
  const [cor, setCor] = useState("Branca");
  const [larguraCm, setLarguraCm] = useState("150");
  const [comprimentoRoloM, setComprimentoRoloM] = useState("50");
  const [espessuraMm, setEspessuraMm] = useState("");
  const [fornecedor, setFornecedor] = useState("");
  const [custoMedio, setCustoMedio] = useState("5.40");
  const [quantidadeDisponivel, setQuantidadeDisponivel] = useState("0");
  const [estoqueMinimo, setEstoqueMinimo] = useState("10");
  const [unidade, setUnidade] = useState<UnidadeMedida>("m");

  // Form Entrada / Saída
  const [qtdMov, setQtdMov] = useState("10");
  const [custoMov, setCustoMov] = useState("5.40");
  const [obsMov, setObsMov] = useState("");
  const [tipoSaida, setTipoSaida] = useState<"saida" | "perda">("saida");

  // Form Retalho
  const [retCor, setRetCor] = useState("Azul");
  const [retLargura, setRetLargura] = useState("24");
  const [retComprimento, setRetComprimento] = useState("3.0");

  function abrirModalNovaMp() {
    setMpEditando(null);
    setNome("");
    setTipo("tecido");
    setSubtipo("oxford");
    setCor("");
    setLarguraCm("");
    setComprimentoRoloM("");
    setEspessuraMm("");
    setFornecedor("");
    setCustoMedio("0");
    setQuantidadeDisponivel("0");
    setEstoqueMinimo("0");
    setUnidade("m");
    setModalMpAberto(true);
  }

  function abrirModalEditarMp(mp: MateriaPrima) {
    setMpEditando(mp);
    setNome(mp.nome);
    setTipo(mp.tipo);
    setSubtipo(mp.subtipo || "outro");
    setCor(mp.cor || "");
    setLarguraCm(mp.larguraCm ? String(mp.larguraCm) : "");
    setComprimentoRoloM(mp.comprimentoRoloM ? String(mp.comprimentoRoloM) : "");
    setEspessuraMm(mp.espessuraMm ? String(mp.espessuraMm) : "");
    setFornecedor(mp.fornecedor);
    setCustoMedio(Number(mp.custoMedio).toFixed(2));
    setQuantidadeDisponivel(Number(mp.quantidadeDisponivel).toFixed(1));
    setEstoqueMinimo(String(mp.estoqueMinimo));
    setUnidade(mp.unidade);
    setModalMpAberto(true);
  }

  function handleSalvarMp(e: React.FormEvent) {
    e.preventDefault();
    salvarMateriaPrima({
      id: mpEditando?.id,
      nome: nome.trim(),
      tipo,
      subtipo: tipo === "tecido" || tipo === "eva" ? subtipo : "outro",
      cor: cor.trim() || undefined,
      larguraCm: larguraCm ? Number(larguraCm) : undefined,
      comprimentoRoloM: comprimentoRoloM ? Number(comprimentoRoloM) : undefined,
      espessuraMm: espessuraMm ? Number(espessuraMm) : undefined,
      fornecedor: fornecedor.trim() || "Não informado",
      custoMedio: Number((Number(custoMedio) || 0).toFixed(2)),
      quantidadeDisponivel: Number((Number(quantidadeDisponivel) || 0).toFixed(1)),
      quantidadeReservada: mpEditando?.quantidadeReservada || 0,
      estoqueMinimo: Number(estoqueMinimo) || 0,
      unidade,
      valorExemplo: false,
    });
    setModalMpAberto(false);
  }

  function handleConfirmarEntrada(e: React.FormEvent) {
    e.preventDefault();
    if (!modalEntradaMp) return;
    registrarEntradaEstoque(
      modalEntradaMp.id,
      Number(qtdMov) || 0,
      Number(custoMov) || modalEntradaMp.custoMedio,
      obsMov
    );
    setModalEntradaMp(null);
    setObsMov("");
  }

  function handleConfirmarSaida(e: React.FormEvent) {
    e.preventDefault();
    if (!modalSaidaMp) return;
    registrarAjusteEstoque(
      modalSaidaMp.id,
      Number(qtdMov) || 0,
      tipoSaida,
      obsMov
    );
    setModalSaidaMp(null);
    setObsMov("");
  }

  function handleSalvarRetalho(e: React.FormEvent) {
    e.preventDefault();
    const mpCor = estado.materiasPrimas.find(
      (m) => m.tipo === "tecido" && m.cor?.toLowerCase() === retCor.toLowerCase()
    );
    adicionarRetalho({
      materiaPrimaId: mpCor?.id || "mp_retalho",
      materiaPrimaNome: mpCor?.nome || `Tecido ${retCor}`,
      cor: retCor,
      larguraCm: Number(retLargura) || 12,
      comprimentoM: Number(retComprimento) || 2.5,
      status: "disponivel",
    });
    setModalRetalhoAberto(false);
  }

  const materiaisFiltrados = estado.materiasPrimas.filter((m) => {
    const matchTipo = filtroTipo === "todos" || m.tipo === filtroTipo;
    const matchBusca =
      !busca.trim() ||
      m.nome.toLowerCase().includes(busca.toLowerCase()) ||
      (m.cor || "").toLowerCase().includes(busca.toLowerCase()) ||
      m.fornecedor.toLowerCase().includes(busca.toLowerCase());
    return matchTipo && matchBusca;
  });

  function exportarEstoqueCsv() {
    const cabecalho = [
      "Material",
      "Tipo",
      "Cor",
      "Fornecedor",
      "Disponivel",
      "Reservado",
      "Livre",
      "Minimo",
      "Unidade",
      "Custo Medio",
    ];
    const linhas = estado.materiasPrimas.map((m) => [
      m.nome,
      m.tipo,
      m.cor || "",
      m.fornecedor,
      m.quantidadeDisponivel,
      m.quantidadeReservada,
      Number((m.quantidadeDisponivel - m.quantidadeReservada).toFixed(2)),
      m.estoqueMinimo,
      m.unidade,
      m.custoMedio,
    ]);
    const csv =
      "\uFEFF" +
      [cabecalho, ...linhas]
        .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(";"))
        .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sonkei-estoque-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const listaCompras = estado.materiasPrimas
    .map((m) => {
      const livre = m.quantidadeDisponivel - m.quantidadeReservada;
      const faltaParaMinimo = Math.max(0, m.estoqueMinimo * 2 - livre);
      return {
        ...m,
        livre,
        sugestaoCompra:
          livre <= m.estoqueMinimo ? Number(faltaParaMinimo.toFixed(1)) : 0,
      };
    })
    .filter((m) => m.sugestaoCompra > 0);

  function abrirModalPedidoReposicao() {
    const iniciais: Record<string, number> = {};
    for (const item of listaCompras) {
      iniciais[item.id] = item.sugestaoCompra;
    }
    setQtdsPedido(iniciais);
    setFornecedorPedido((estado.fornecedores || [])[0]?.nome || "__novo__");
    setNovoFornecedorPedido("");
    setModalComprasAberto(true);
  }

  function gerarPdfPedidoReposicao() {
    const nomeForn =
      fornecedorPedido === "__novo__"
        ? novoFornecedorPedido.trim() || "Fornecedor"
        : fornecedorPedido;
    const itensSelecionados = listaCompras
      .map((i) => ({ ...i, qtdPedida: qtdsPedido[i.id] ?? i.sugestaoCompra }))
      .filter((i) => i.qtdPedida > 0);

    if (itensSelecionados.length === 0) return;

    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    doc.setFontSize(16);
    doc.setTextColor(17, 19, 21);
    doc.text("SONKEI — Pedido de Reposição de Estoque", 14, 18);
    doc.setFontSize(10);
    doc.setTextColor(113, 113, 122);
    doc.text(`Fornecedor: ${nomeForn}`, 14, 26);
    doc.text(
      `Data: ${new Intl.DateTimeFormat("pt-BR").format(new Date())}`,
      196,
      26,
      { align: "right" }
    );

    autoTable(doc, {
      startY: 34,
      head: [["Material", "Saldo Atual", "Qtd. Solicitada", "Custo Est.", "Subtotal"]],
      body: itensSelecionados.map((i) => [
        i.nome,
        `${formatarNumero(i.livre, 1)} ${i.unidade}`,
        `${formatarNumero(i.qtdPedida, 1)} ${i.unidade}`,
        formatarMoeda(i.custoMedio),
        formatarMoeda(i.qtdPedida * i.custoMedio),
      ]),
      headStyles: { fillColor: [17, 19, 21], textColor: [255, 255, 255] },
    });

    const totalEst = itensSelecionados.reduce(
      (acc, i) => acc + i.qtdPedida * i.custoMedio,
      0
    );
    const finalY =
      (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable
        ?.finalY || 100;
    doc.setFontSize(12);
    doc.setTextColor(17, 19, 21);
    doc.text(`Total Estimado: ${formatarMoeda(totalEst)}`, 196, finalY + 12, {
      align: "right",
    });
    doc.save(`pedido-reposicao-${nomeForn.toLowerCase().replace(/\s+/g, "-")}.pdf`);
    setModalComprasAberto(false);
  }

  const alertasMinimo = estado.materiasPrimas.filter(
    (m) => m.quantidadeDisponivel - m.quantidadeReservada <= m.estoqueMinimo
  ).length;

  const valorTotalEstoque = estado.materiasPrimas.reduce(
    (acc, m) => acc + m.quantidadeDisponivel * m.custoMedio,
    0
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#111315]">
            Estoque
          </h1>
          <p className="text-xs sm:text-sm text-[#71717A] mt-0.5">
            Rolos de tecido, EVA, retalhos aproveitáveis e movimentações.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 shrink-0">
          <Button variant="outline" size="sm" onClick={exportarEstoqueCsv} className="w-full sm:w-auto">
            <Download className="h-4 w-4" />
            Exportar CSV
          </Button>
          <Button variant="outline" size="sm" onClick={abrirModalPedidoReposicao} className="w-full sm:w-auto">
            <ShoppingCart className="h-4 w-4 text-[#A88332]" />
            Reposição ({listaCompras.length})
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setModalRetalhoAberto(true)}
            className="w-full sm:w-auto"
          >
            <Scissors className="h-4 w-4 text-[#A88332]" />
            Novo retalho
          </Button>
          <Button
            size="sm"
            onClick={abrirModalNovaMp}
            className="w-full sm:w-auto"
          >
            <Plus className="h-4 w-4" />
            Adicionar material
          </Button>
        </div>
      </div>

      {/* 3 KPIs Minimalistas */}
      <div className="grid grid-cols-3 gap-3">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-[#71717A]">Cadastrados</p>
            <p className="text-xl font-semibold tabular-nums mt-1">
              {estado.materiasPrimas.length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-[#71717A]">Estoque baixo</p>
            <p className="text-xl font-semibold tabular-nums text-red-600 mt-1">
              {alertasMinimo}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-[#71717A]">Valor total</p>
            <p className="text-lg sm:text-xl font-semibold tabular-nums mt-1 truncate">
              {formatarMoeda(valorTotalEstoque)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Abas */}
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2">
          <Button
            variant={aba === "materiais" ? "default" : "outline"}
            size="sm"
            onClick={() => setAba("materiais")}
          >
            <Package className="h-3.5 w-3.5" />
            Materiais ({estado.materiasPrimas.length})
          </Button>
          <Button
            variant={aba === "retalhos" ? "default" : "outline"}
            size="sm"
            onClick={() => setAba("retalhos")}
          >
            <Scissors className="h-3.5 w-3.5" />
            Retalhos ({estado.retalhos.filter((r) => r.status === "disponivel").length})
          </Button>
          <Button
            variant={aba === "movimentacoes" ? "default" : "outline"}
            size="sm"
            onClick={() => setAba("movimentacoes")}
          >
            <History className="h-3.5 w-3.5" />
            Histórico ({estado.movimentacoes.length})
          </Button>
        </div>

      {aba === "materiais" && (
        <div className="space-y-4">
          {alertasMinimo > 0 && (
            <div className="flex items-center gap-2.5 rounded-xl border border-[#D99B35]/50 bg-[#D99B35]/10 px-4 py-3 text-sm text-[#7A510D]">
              <AlertTriangle className="h-5 w-5 text-[#D99B35] shrink-0" />
              <span>
                <strong>{alertasMinimo}</strong> item(ns) com saldo líquido igual ou
                abaixo do estoque mínimo.
              </span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <Input
              placeholder="Buscar por nome, cor ou fornecedor..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              className="sm:max-w-xs"
            />
            <Select
              value={filtroTipo}
              onChange={(e) => setFiltroTipo(e.target.value)}
              className="sm:max-w-[200px]"
            >
              <option value="todos">Todos os tipos</option>
              <option value="tecido">Tecidos</option>
              <option value="eva">E.V.A.</option>
              <option value="grauzeira">Grauzeira</option>
              <option value="insumo">Insumos</option>
            </Select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {materiaisFiltrados.map((mp) => {
              const saldoLivre = Number(
                (mp.quantidadeDisponivel - mp.quantidadeReservada).toFixed(2)
              );
              const critico = saldoLivre <= mp.estoqueMinimo;

              return (
                <Card
                  key={mp.id}
                  className={critico ? "border-[#D99B35] ring-1 ring-[#D99B35]/30" : ""}
                >
                  <CardContent className="p-5 space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-bold text-[#17212B]">{mp.nome}</h3>
                          {mp.valorExemplo && (
                            <Badge variant="warning">Custo Exemplo</Badge>
                          )}
                        </div>
                        <p className="text-xs text-[#5B6B7C] mt-0.5">
                          Fornecedor: {mp.fornecedor}
                          {mp.larguraCm ? ` • Largura: ${mp.larguraCm} cm` : ""}
                          {mp.espessuraMm ? ` • ${mp.espessuraMm} mm` : ""}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => abrirModalEditarMp(mp)}
                        className="p-1.5 rounded-lg text-[#5B6B7C] hover:bg-[#F4F6F8] cursor-pointer"
                        title="Editar"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#F4F6F8] p-3 text-center">
                      <div>
                        <p className="text-[11px] text-[#5B6B7C]">Disponível</p>
                        <p className="font-bold text-[#17212B]">
                          {formatarNumero(mp.quantidadeDisponivel, 1)} {mp.unidade}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-[#5B6B7C]">Reservado</p>
                        <p className="font-bold text-[#D99B35]">
                          {formatarNumero(mp.quantidadeReservada, 1)} {mp.unidade}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-[#5B6B7C]">Livre</p>
                        <p
                          className={`font-bold ${
                            critico ? "text-[#C94242]" : "text-[#27966A]"
                          }`}
                        >
                          {formatarNumero(saldoLivre, 1)} {mp.unidade}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-[#5B6B7C]">
                      <span>
                        Custo médio:{" "}
                        <strong className="text-[#17212B]">
                          {formatarMoeda(mp.custoMedio)}/{mp.unidade}
                        </strong>
                      </span>
                      <span>
                        Mínimo: {formatarNumero(mp.estoqueMinimo, 0)} {mp.unidade}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <Button
                        size="sm"
                        variant="success"
                        onClick={() => {
                          setModalEntradaMp(mp);
                          setQtdMov(mp.comprimentoRoloM ? String(mp.comprimentoRoloM) : "10");
                          setCustoMov(String(mp.custoMedio));
                        }}
                      >
                        <ArrowDownCircle className="h-4 w-4" />
                        Entrada
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setModalSaidaMp(mp);
                          setQtdMov("1");
                          setTipoSaida("saida");
                        }}
                      >
                        <ArrowUpCircle className="h-4 w-4" />
                        Saída/Perda
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {aba === "retalhos" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {estado.retalhos.map((ret) => (
            <Card key={ret.id}>
              <CardContent className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#17212B]">
                    {ret.materiaPrimaNome}
                  </span>
                  <Badge
                    variant={
                      ret.status === "disponivel"
                        ? "success"
                        : ret.status === "reservado"
                        ? "warning"
                        : "outline"
                    }
                  >
                    {ret.status}
                  </Badge>
                </div>
                <p className="text-sm text-[#5B6B7C]">
                  Dimensão: <strong>{ret.larguraCm} cm</strong> largura ×{" "}
                  <strong>{formatarNumero(ret.comprimentoM)} m</strong> comprimento
                </p>
                {ret.origemOp && (
                  <p className="text-xs text-[#5B6B7C]">Origem: {ret.origemOp}</p>
                )}
                {ret.status === "disponivel" && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full"
                    onClick={() => atualizarStatusRetalho(ret.id, "consumido")}
                  >
                    Marcar como Consumido
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {aba === "movimentacoes" && (
        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#DCE3EA] bg-[#F4F6F8] text-left text-xs uppercase text-[#5B6B7C]">
                  <th className="p-3.5">Data</th>
                  <th className="p-3.5">Material</th>
                  <th className="p-3.5">Tipo</th>
                  <th className="p-3.5">Quantidade</th>
                  <th className="p-3.5">Observação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9EEF2]">
                {estado.movimentacoes.map((mov) => (
                  <tr key={mov.id}>
                    <td className="p-3.5 whitespace-nowrap text-[#5B6B7C]">
                      {formatarData(mov.criadoEm)}
                    </td>
                    <td className="p-3.5 font-medium">{mov.materiaPrimaNome}</td>
                    <td className="p-3.5">
                      <Badge
                        variant={
                          mov.tipo === "entrada"
                            ? "success"
                            : mov.tipo === "reserva"
                            ? "warning"
                            : mov.tipo === "perda"
                            ? "danger"
                            : "secondary"
                        }
                      >
                        {mov.tipo === "baixa_producao"
                          ? "Baixa Produção"
                          : mov.tipo === "entrada"
                          ? "Entrada"
                          : mov.tipo === "saida"
                          ? "Saída"
                          : mov.tipo === "reserva"
                          ? "Reserva"
                          : mov.tipo === "liberacao_reserva"
                          ? "Liberação de Reserva"
                          : "Perda"}
                      </Badge>
                    </td>
                    <td className="p-3.5 font-semibold">
                      {formatarNumero(mov.quantidade, 2)} {mov.unidade}
                    </td>
                    <td className="p-3.5 text-[#5B6B7C]">
                      {mov.observacao || "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {/* Modal Cadastro/Edição MP */}
      <Modal
        aberto={modalMpAberto}
        aoFechar={() => setModalMpAberto(false)}
        titulo={mpEditando ? "Editar Matéria-Prima" : "Nova Matéria-Prima"}
      >
        <form onSubmit={handleSalvarMp} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <Label>Nome do Material</Label>
              <Input
                required
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex.: Tecido Oxford Verde"
              />
            </div>
            <div>
              <Label>Tipo</Label>
              <Select
                value={tipo}
                onChange={(e) => {
                  const novoTipo = e.target.value as TipoMateriaPrima;
                  setTipo(novoTipo);
                  setSubtipo(
                    novoTipo === "tecido"
                      ? "oxford"
                      : novoTipo === "eva"
                      ? "eva_4mm"
                      : "outro"
                  );
                }}
              >
                <option value="tecido">Tecido</option>
                <option value="eva">E.V.A.</option>
                <option value="grauzeira">Grauzeira</option>
                <option value="insumo">Insumo</option>
              </Select>
            </div>
            <div>
              <Label>Cor (se aplicável)</Label>
              <Input
                value={cor}
                onChange={(e) => setCor(e.target.value)}
                placeholder="Branca, Azul, Preta..."
              />
            </div>
            {(tipo === "tecido" || tipo === "eva") && (
              <div className="sm:col-span-2">
                <Label>
                  {tipo === "tecido"
                    ? "Tipo de tecido (define a regra por cor)"
                    : "Espessura do EVA (define a regra por cor)"}
                </Label>
                <Select
                  value={subtipo}
                  onChange={(e) =>
                    setSubtipo(e.target.value as MateriaPrima["subtipo"])
                  }
                >
                  {tipo === "tecido" ? (
                    <>
                      <option value="oxford">Oxford (cores padrão)</option>
                      <option value="brim_pesado">Brim Pesado (Marrom e Preta)</option>
                    </>
                  ) : (
                    <>
                      <option value="eva_4mm">EVA 4 mm (cores padrão)</option>
                      <option value="eva_3mm">EVA 3 mm (Marrom e Preta)</option>
                    </>
                  )}
                </Select>
              </div>
            )}
            <div>
              <Label>Largura do rolo (cm)</Label>
              <Input
                type="number"
                value={larguraCm}
                onChange={(e) => setLarguraCm(e.target.value)}
              />
            </div>
            <div>
              <Label>Comprimento do rolo (m)</Label>
              <Input
                type="number"
                value={comprimentoRoloM}
                onChange={(e) => setComprimentoRoloM(e.target.value)}
              />
            </div>
            <div>
              <Label>Fornecedor</Label>
              <Input
                value={fornecedor}
                onChange={(e) => setFornecedor(e.target.value)}
              />
            </div>
            <div>
              <Label>Custo médio (R$)</Label>
              <CurrencyInput
                value={Number(custoMedio) || 0}
                onValueChange={(v) => setCustoMedio(String(v))}
              />
            </div>
            <div>
              <Label>Quantidade disponível</Label>
              <Input
                type="number"
                step="0.1"
                value={quantidadeDisponivel}
                onChange={(e) => setQuantidadeDisponivel(e.target.value)}
              />
            </div>
            <div>
              <Label>Estoque mínimo</Label>
              <Input
                type="number"
                step="0.1"
                value={estoqueMinimo}
                onChange={(e) => setEstoqueMinimo(e.target.value)}
              />
            </div>
            <div>
              <Label>Unidade</Label>
              <Select
                value={unidade}
                onChange={(e) => setUnidade(e.target.value as UnidadeMedida)}
              >
                <option value="m">Metros (m)</option>
                <option value="un">Unidades (un)</option>
                <option value="rolo">Rolos</option>
              </Select>
            </div>
          </div>
          <div className="flex justify-between items-center gap-2 pt-2">
            {mpEditando ? (
              <Button
                type="button"
                variant="destructive"
                onClick={() => setConfirmExcluirMp(mpEditando)}
              >
                <Trash2 className="h-4 w-4" />
                Excluir
              </Button>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalMpAberto(false)}
              >
                Cancelar
              </Button>
              <Button type="submit">Salvar Material</Button>
            </div>
          </div>
        </form>
      </Modal>

      {/* Modal Entrada */}
      <Modal
        aberto={Boolean(modalEntradaMp)}
        aoFechar={() => setModalEntradaMp(null)}
        titulo={`Entrada de Estoque — ${modalEntradaMp?.nome || ""}`}
      >
        <form onSubmit={handleConfirmarEntrada} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Quantidade ({modalEntradaMp?.unidade})</Label>
              <Input
                type="number"
                step="0.1"
                required
                value={qtdMov}
                onChange={(e) => setQtdMov(e.target.value)}
              />
            </div>
            <div>
              <Label>Custo unitário da compra (R$)</Label>
              <CurrencyInput
                required
                value={Number(custoMov) || 0}
                onValueChange={(v) => setCustoMov(String(v))}
              />
            </div>
          </div>
          <div>
            <Label>Observação / Nota Fiscal</Label>
            <Input
              value={obsMov}
              onChange={(e) => setObsMov(e.target.value)}
              placeholder="Ex.: Compra rolo novo NF 1234"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalEntradaMp(null)}
            >
              Cancelar
            </Button>
            <Button type="submit" variant="success">
              Confirmar Entrada
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Saída / Perda */}
      <Modal
        aberto={Boolean(modalSaidaMp)}
        aoFechar={() => setModalSaidaMp(null)}
        titulo={`Saída / Perda — ${modalSaidaMp?.nome || ""}`}
      >
        <form onSubmit={handleConfirmarSaida} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Tipo</Label>
              <Select
                value={tipoSaida}
                onChange={(e) => setTipoSaida(e.target.value as "saida" | "perda")}
              >
                <option value="saida">Saída Manual</option>
                <option value="perda">Perda / Defeito</option>
              </Select>
            </div>
            <div>
              <Label>Quantidade ({modalSaidaMp?.unidade})</Label>
              <Input
                type="number"
                step="0.1"
                required
                value={qtdMov}
                onChange={(e) => setQtdMov(e.target.value)}
              />
            </div>
          </div>
          <div>
            <Label>Motivo</Label>
            <Input
              value={obsMov}
              onChange={(e) => setObsMov(e.target.value)}
              placeholder="Ex.: Defeito de corte"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalSaidaMp(null)}
            >
              Cancelar
            </Button>
            <Button type="submit" variant="destructive">
              Confirmar
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Retalho */}
      <Modal
        aberto={modalRetalhoAberto}
        aoFechar={() => setModalRetalhoAberto(false)}
        titulo="Cadastrar Retalho Aproveitável"
      >
        <form onSubmit={handleSalvarRetalho} className="space-y-4">
          <div>
            <Label>Cor do Tecido</Label>
            <Select value={retCor} onChange={(e) => setRetCor(e.target.value)}>
              {CORES_FAIXA.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Largura (cm)</Label>
              <Input
                type="number"
                required
                value={retLargura}
                onChange={(e) => setRetLargura(e.target.value)}
              />
            </div>
            <div>
              <Label>Comprimento (m)</Label>
              <Input
                type="number"
                step="0.05"
                required
                value={retComprimento}
                onChange={(e) => setRetComprimento(e.target.value)}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalRetalhoAberto(false)}
            >
              Cancelar
            </Button>
            <Button type="submit">Salvar Retalho</Button>
          </div>
        </form>
      </Modal>

      {/* Modal Pedido de Reposição de Estoque */}
      <Modal
        aberto={modalComprasAberto}
        aoFechar={() => setModalComprasAberto(false)}
        titulo="Gerar Pedido de Reposição"
        descricao="Escolha o fornecedor e ajuste os itens sugeridos abaixo do estoque mínimo."
        larguraMaxima="max-w-xl"
      >
        <div className="space-y-4">
          <div>
            <Label>Fornecedor</Label>
            <Select
              value={fornecedorPedido}
              onChange={(e) => setFornecedorPedido(e.target.value)}
            >
              {(estado.fornecedores || []).map((f) => (
                <option key={f.id} value={f.nome}>
                  {f.nome} ({f.categoria})
                </option>
              ))}
              <option value="__novo__">+ Outro / Novo fornecedor...</option>
            </Select>
          </div>

          {fornecedorPedido === "__novo__" && (
            <div>
              <Label>Nome do novo fornecedor</Label>
              <Input
                value={novoFornecedorPedido}
                onChange={(e) => setNovoFornecedorPedido(e.target.value)}
                placeholder="Digite o nome do fornecedor"
              />
            </div>
          )}

          {listaCompras.length === 0 ? (
            <p className="text-sm text-center text-[#71717A] py-6">
              Nenhum material abaixo do estoque mínimo no momento.
            </p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {listaCompras.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] p-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[#111315] truncate">
                      {item.nome}
                    </p>
                    <p className="text-xs text-[#71717A]">
                      Livre: {formatarNumero(item.livre, 1)} {item.unidade} · Mín:{" "}
                      {item.estoqueMinimo} {item.unidade}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Input
                      type="number"
                      step="0.5"
                      min={0}
                      value={qtdsPedido[item.id] ?? item.sugestaoCompra}
                      onChange={(e) =>
                        setQtdsPedido((prev) => ({
                          ...prev,
                          [item.id]: Math.max(0, Number(e.target.value) || 0),
                        }))
                      }
                      className="w-20 h-9 text-center font-semibold"
                    />
                    <span className="text-xs text-[#71717A] w-6">
                      {item.unidade}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalComprasAberto(false)}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              disabled={listaCompras.length === 0}
              onClick={gerarPdfPedidoReposicao}
            >
              <FileDown className="h-4 w-4" />
              Gerar PDF do Pedido
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmModal
        aberto={Boolean(confirmExcluirMp)}
        aoFechar={() => setConfirmExcluirMp(null)}
        aoConfirmar={() => {
          if (confirmExcluirMp) {
            excluirMateriaPrima(confirmExcluirMp.id);
            setModalMpAberto(false);
          }
        }}
        titulo="Excluir material"
        mensagem={`Tem certeza que deseja excluir o material "${confirmExcluirMp?.nome}"?`}
      />
      </div>
    </div>
  );
}
