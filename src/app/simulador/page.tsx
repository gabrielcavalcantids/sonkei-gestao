"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Calculator,
  AlertTriangle,
  CheckCircle2,
  Scissors,
  ArrowRight,
} from "lucide-react";
import { useSonkei } from "@/lib/repositories/sonkei-store";
import {
  CORES_FAIXA,
  HEX_COR_FAIXA,
  TABELA_MEDIDAS,
  obterRegraMaterialPorCor,
  simularProducaoLote,
} from "@/lib/calculo/motor-producao";
import type { CorFaixa, TamanhoFaixa } from "@/lib/types/dominio";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Label, Select } from "@/components/ui/input";
import { formatarMoeda, formatarNumero } from "@/lib/utils";

export default function SimuladorPage() {
  const { estado } = useSonkei();
  const [cor, setCor] = useState<CorFaixa>("Azul");
  const [tamanho, setTamanho] = useState<TamanhoFaixa>("A2");
  const [quantidade, setQuantidade] = useState<number>(12);
  const [usarRetalhos, setUsarRetalhos] = useState<boolean>(true);
  const [precoVenda, setPrecoVenda] = useState<number>(
    estado.configuracoes.precoVendaSugeridoPadrao
  );

  const regra = obterRegraMaterialPorCor(cor);

  const mpTecido = estado.materiasPrimas.find(
    (m) =>
      m.tipo === "tecido" &&
      m.subtipo === regra.subtipoTecido &&
      m.cor?.toLowerCase() === cor.toLowerCase()
  );
  const mpEva = estado.materiasPrimas.find(
    (m) => m.tipo === "eva" && m.subtipo === regra.subtipoEva
  );

  const retalhosDaCor = useMemo(
    () =>
      usarRetalhos
        ? estado.retalhos.filter(
            (r) =>
              r.status === "disponivel" &&
              r.cor?.toLowerCase() === cor.toLowerCase()
          )
        : [],
    [estado.retalhos, cor, usarRetalhos]
  );

  const resultado = useMemo(
    () =>
      simularProducaoLote({
        cor,
        tamanho,
        quantidade,
        precoVendaUnitario: precoVenda,
        configuracao: estado.configuracoes,
        larguraRoloTecidoCm: mpTecido?.larguraCm || 150,
        custoMetroTecido: mpTecido?.custoMedio || regra.custoPadraoTecidoMetro,
        larguraRoloEvaCm: mpEva?.larguraCm || 150,
        custoMetroEva: mpEva?.custoMedio || 18,
        retalhosTecidoDisponiveis: retalhosDaCor,
      }),
    [cor, tamanho, quantidade, precoVenda, estado.configuracoes, mpTecido, mpEva, regra, retalhosDaCor]
  );

  const saldoLivreTecido = mpTecido
    ? mpTecido.quantidadeDisponivel - mpTecido.quantidadeReservada
    : 0;
  const saldoLivreEva = mpEva
    ? mpEva.quantidadeDisponivel - mpEva.quantidadeReservada
    : 0;

  const faltaTecido =
    !mpTecido || saldoLivreTecido < resultado.consumoLinearTecidoLiquidoM;
  const faltaEva = !mpEva || saldoLivreEva < resultado.consumoLinearEvaM;

  function handleTrocarCor(novaCor: CorFaixa) {
    setCor(novaCor);
    const novaRegra = obterRegraMaterialPorCor(novaCor);
    setPrecoVenda(
      novaRegra.ehEspecial
        ? estado.configuracoes.precoVendaSugeridoEspecial
        : estado.configuracoes.precoVendaSugeridoPadrao
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#17212B]">
            Simulador de Produção e Custos
          </h1>
          <p className="text-sm text-[#5B6B7C]">
            Cálculo instantâneo de aproveitamento de rolo, consumo de tecido/EVA, custo e lucro.
          </p>
        </div>
        <Link href="/orcamentos">
          <Button>
            Ir para Orçamentos
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Formulário */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-[#B8923A]" />
              Parâmetros do Lote
            </CardTitle>
            <CardDescription>
              A regra de tecido e EVA é aplicada automaticamente pela cor.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Cor da Faixa</Label>
              <div className="grid grid-cols-3 gap-2">
                {CORES_FAIXA.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => handleTrocarCor(c)}
                    className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                      cor === c
                        ? "border-[#B8923A] bg-[#B8923A]/10 text-[#17212B] ring-1 ring-[#B8923A]"
                        : "border-[#DCE3EA] bg-white text-[#5B6B7C] hover:bg-[#F4F6F8]"
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-black/15 shrink-0"
                      style={{ backgroundColor: HEX_COR_FAIXA[c] }}
                    />
                    <span className="truncate">{c}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Tamanho</Label>
                <Select
                  value={tamanho}
                  onChange={(e) => setTamanho(e.target.value as TamanhoFaixa)}
                >
                  <optgroup label="Adulto">
                    {TABELA_MEDIDAS.filter((m) => m.categoria === "Adulto").map(
                      (m) => (
                        <option key={m.tamanho} value={m.tamanho}>
                          {m.tamanho} ({formatarNumero(m.medidaFinalM)} m)
                        </option>
                      )
                    )}
                  </optgroup>
                  <optgroup label="Infantil">
                    {TABELA_MEDIDAS.filter((m) => m.categoria === "Infantil").map(
                      (m) => (
                        <option key={m.tamanho} value={m.tamanho}>
                          {m.tamanho} ({formatarNumero(m.medidaFinalM)} m)
                        </option>
                      )
                    )}
                  </optgroup>
                </Select>
              </div>
              <div>
                <Label>Quantidade (faixas)</Label>
                <Input
                  type="number"
                  min={1}
                  value={quantidade}
                  onChange={(e) =>
                    setQuantidade(Math.max(1, Number(e.target.value) || 1))
                  }
                />
              </div>
            </div>

            <div>
              <Label>Preço de Venda Unitário (R$)</Label>
              <Input
                type="number"
                step="0.50"
                value={precoVenda}
                onChange={(e) => setPrecoVenda(Number(e.target.value) || 0)}
              />
            </div>

            <label className="flex items-center gap-2.5 text-sm text-[#17212B] cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={usarRetalhos}
                onChange={(e) => setUsarRetalhos(e.target.checked)}
                className="h-4 w-4 accent-[#B8923A]"
              />
              <span>Abater retalhos aproveitáveis disponíveis desta cor</span>
            </label>

            <div className="rounded-xl bg-[#FAFAFA] border border-[#E5E7EB] text-[#111315] p-4 space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#71717A] font-medium">Regra aplicada</span>
                <Badge variant={regra.ehEspecial ? "warning" : "secondary"}>
                  {regra.ehEspecial ? "Cor Especial" : "Cor Padrão"}
                </Badge>
              </div>
              <p className="text-[#52525B]">
                Tecido: <strong className="text-[#111315]">{regra.nomeTecido}</strong> (
                {formatarMoeda(mpTecido?.custoMedio || regra.custoPadraoTecidoMetro)}/m)
              </p>
              <p className="text-[#52525B]">
                Enchimento: <strong className="text-[#111315]">{regra.nomeEva}</strong> (
                {formatarMoeda(mpEva?.custoMedio || 18)}/m)
              </p>
              <p className="text-[#52525B]">
                Corte: Tecido{" "}
                <strong className="text-[#111315]">
                  {formatarNumero(resultado.corteTecidoM)} m
                </strong>{" "}
                · EVA{" "}
                <strong className="text-[#111315]">
                  {formatarNumero(resultado.corteEvaM)} m
                </strong>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Resultados */}
        <div className="lg:col-span-7 space-y-4">
          {/* KPIs Financeiros */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Card>
              <CardContent className="p-4">
                <p className="text-xs text-[#5B6B7C]">Custo Unitário</p>
                <p className="text-xl font-bold text-[#17212B] mt-1">
                  {formatarMoeda(resultado.custoUnitario)}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-xs text-[#5B6B7C]">Custo Total</p>
                <p className="text-xl font-bold text-[#17212B] mt-1">
                  {formatarMoeda(resultado.custoTotalLote)}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-xs text-[#5B6B7C]">Lucro Líquido</p>
                <p
                  className={`text-xl font-bold mt-1 ${
                    resultado.lucroLiquido >= 0
                      ? "text-[#27966A]"
                      : "text-[#C94242]"
                  }`}
                >
                  {formatarMoeda(resultado.lucroLiquido)}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-xs text-[#5B6B7C]">Margem</p>
                <p className="text-xl font-bold text-[#B8923A] mt-1">
                  {formatarNumero(resultado.margemPercentual, 1)}%
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Aproveitamento e Estoque */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Scissors className="h-5 w-5 text-[#B8923A]" />
                Aproveitamento de Rolo e Consumo
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl bg-[#F4F6F8] p-4 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#5B6B7C]">
                      TECIDO ({regra.nomeTecido})
                    </span>
                    <Badge variant="success">
                      {resultado.aproveitamentoTecido.percentualAproveitamento}% aprov.
                    </Badge>
                  </div>
                  <p className="text-lg font-bold text-[#17212B]">
                    {formatarNumero(resultado.consumoLinearTecidoLiquidoM, 2)} m corridos
                  </p>
                  <p className="text-xs text-[#5B6B7C]">
                    {resultado.aproveitamentoTecido.tirasPorLargura} tiras/largura •
                    Sobra lateral: {resultado.aproveitamentoTecido.sobraLateralCm} cm
                  </p>
                  {resultado.tirasAbatidasPorRetalho > 0 && (
                    <p className="text-xs font-semibold text-[#27966A]">
                      ✓ {resultado.tirasAbatidasPorRetalho} tira(s) abatida(s) via retalho
                    </p>
                  )}
                </div>

                <div className="rounded-xl bg-[#F4F6F8] p-4 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#5B6B7C]">
                      ENCHIMENTO ({regra.nomeEva})
                    </span>
                    <Badge variant="success">
                      {resultado.aproveitamentoEva.percentualAproveitamento}% aprov.
                    </Badge>
                  </div>
                  <p className="text-lg font-bold text-[#17212B]">
                    {formatarNumero(resultado.consumoLinearEvaM, 2)} m corridos
                  </p>
                  <p className="text-xs text-[#5B6B7C]">
                    {resultado.aproveitamentoEva.tirasPorLargura} tiras/largura •
                    Sobra lateral: {formatarNumero(resultado.aproveitamentoEva.sobraLateralCm, 1)} cm
                  </p>
                </div>
              </div>

              {/* Status de Estoque */}
              <div
                className={`flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm ${
                  faltaTecido || faltaEva
                    ? "bg-[#C94242]/10 text-[#992525] border border-[#C94242]/30"
                    : "bg-[#27966A]/10 text-[#1E7552] border border-[#27966A]/30"
                }`}
              >
                {faltaTecido || faltaEva ? (
                  <>
                    <AlertTriangle className="h-5 w-5 shrink-0" />
                    <span>
                      Atenção: saldo livre insuficiente em estoque para{" "}
                      {faltaTecido ? `Tecido ${cor}` : ""}
                      {faltaTecido && faltaEva ? " e " : ""}
                      {faltaEva ? regra.nomeEva : ""}.
                    </span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-5 w-5 shrink-0" />
                    <span>
                      Estoque disponível suficiente para produzir este lote imediatamente.
                    </span>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Composição de Custos */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Composição de Custos do Lote ({quantidade} faixas)</CardTitle>
                {estado.configuracoes.usandoValoresExemplo && (
                  <Badge variant="warning">Contém custos de exemplo</Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between py-1.5 border-b border-[#E9EEF2]">
                <span className="text-[#5B6B7C]">Tecido ({regra.nomeTecido})</span>
                <span className="font-semibold">
                  {formatarMoeda(resultado.custoTecidoTotal)}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#E9EEF2]">
                <span className="text-[#5B6B7C]">Enchimento ({regra.nomeEva})</span>
                <span className="font-semibold">
                  {formatarMoeda(resultado.custoEvaTotal)}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#E9EEF2]">
                <span className="text-[#5B6B7C]">Grauzeira (12 × 18 cm)</span>
                <span className="font-semibold">
                  {formatarMoeda(resultado.custoGrauzeiraTotal)}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#E9EEF2]">
                <span className="text-[#5B6B7C]">
                  Insumos (linha, etiqueta e embalagem)
                </span>
                <span className="font-semibold">
                  {formatarMoeda(resultado.custoInsumosExtrasTotal)}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#E9EEF2]">
                <span className="text-[#5B6B7C]">Mão de obra</span>
                <span className="font-semibold">
                  {formatarMoeda(resultado.custoMaoDeObraTotal)}
                </span>
              </div>
              <div className="flex justify-between pt-2 text-base font-bold text-[#17212B]">
                <span>Receita Total ({formatarMoeda(precoVenda)}/un)</span>
                <span className="text-[#27966A]">
                  {formatarMoeda(resultado.receitaTotal)}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
