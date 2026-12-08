"use client";

import { useEffect, useState } from "react";
import { Save, CheckCircle2, Scissors, KeyRound, Coins, Tag } from "lucide-react";
import { useSonkei } from "@/lib/repositories/sonkei-store";
import { TABELA_MEDIDAS } from "@/lib/calculo/motor-producao";
import type { ConfiguracaoProducao } from "@/lib/types/dominio";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CurrencyInput, Input, Label } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatarNumero } from "@/lib/utils";

function InputComUnidade({
  unidade,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { unidade: string }) {
  return (
    <div className="relative">
      <Input {...props} className="pr-10 tabular-nums" />
      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-[#71717A]">
        {unidade}
      </span>
    </div>
  );
}

export default function ConfiguracoesPage() {
  const { estado, atualizarConfiguracoes } = useSonkei();
  const [form, setForm] = useState<ConfiguracaoProducao>(estado.configuracoes);
  const [salvo, setSalvo] = useState(false);

  useEffect(() => {
    setForm(estado.configuracoes);
  }, [estado.configuracoes]);

  function alterar(campo: keyof ConfiguracaoProducao, valor: string) {
    setForm((prev) => ({
      ...prev,
      [campo]: Number(valor) || 0,
    }));
  }

  function handleSalvar(e: React.FormEvent) {
    e.preventDefault();
    atualizarConfiguracoes(form);
    setSalvo(true);
    setTimeout(() => setSalvo(false), 3000);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#111315]">
          Ficha Técnica
        </h1>
        <p className="text-xs sm:text-sm text-[#71717A] mt-0.5">
          Regras de corte, medidas de chaveiros, custos unitários e preços sugeridos.
        </p>
      </div>

      <form onSubmit={handleSalvar} className="space-y-5">
        {/* 1. Regras de Corte */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <Scissors className="h-4 w-4 text-[#A88332]" />
              Regras de Corte e Medidas
            </CardTitle>
            <CardDescription>
              Baseadas na tabela física da máquina (referencias/tabela-medidas.jpg).
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            <div>
              <Label>Margem de corte do tecido</Label>
              <InputComUnidade
                unidade="cm"
                type="number"
                step="0.5"
                value={form.margemCorteTecidoCm}
                onChange={(e) => alterar("margemCorteTecidoCm", e.target.value)}
              />
            </div>
            <div>
              <Label>Margem de corte do E.V.A.</Label>
              <InputComUnidade
                unidade="cm"
                type="number"
                step="0.5"
                value={form.margemCorteEvaCm}
                onChange={(e) => alterar("margemCorteEvaCm", e.target.value)}
              />
            </div>
            <div>
              <Label>Largura da tira de tecido</Label>
              <InputComUnidade
                unidade="cm"
                type="number"
                step="0.5"
                value={form.larguraTiraTecidoCm}
                onChange={(e) => alterar("larguraTiraTecidoCm", e.target.value)}
              />
            </div>
            <div>
              <Label>Largura da tira de E.V.A.</Label>
              <InputComUnidade
                unidade="cm"
                type="number"
                step="0.1"
                value={form.larguraTiraEvaCm}
                onChange={(e) => alterar("larguraTiraEvaCm", e.target.value)}
              />
            </div>
            <div>
              <Label>Grauzeira — Largura de corte</Label>
              <InputComUnidade
                unidade="cm"
                type="number"
                step="0.5"
                value={form.grauzeiraCorteLarguraCm}
                onChange={(e) =>
                  alterar("grauzeiraCorteLarguraCm", e.target.value)
                }
              />
            </div>
            <div>
              <Label>Grauzeira — Comprimento de corte</Label>
              <InputComUnidade
                unidade="cm"
                type="number"
                step="0.5"
                value={form.grauzeiraCorteComprimentoCm}
                onChange={(e) =>
                  alterar("grauzeiraCorteComprimentoCm", e.target.value)
                }
              />
            </div>
          </CardContent>
        </Card>

        {/* 2. Chaveiros (Aproveitamento de Sobras) */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-[#A88332]" />
              Chaveiros (Aproveitamento de Sobras)
            </CardTitle>
            <CardDescription>
              Medidas usadas para calcular quantos chaveiros rendem com as sobras de corte.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3 sm:gap-4">
            <div>
              <Label>Largura do corte do chaveiro</Label>
              <InputComUnidade
                unidade="cm"
                type="number"
                step="0.5"
                value={form.chaveiroLarguraCm ?? 0}
                onChange={(e) => alterar("chaveiroLarguraCm", e.target.value)}
              />
            </div>
            <div>
              <Label>Comprimento do corte do chaveiro</Label>
              <InputComUnidade
                unidade="cm"
                type="number"
                step="0.5"
                value={form.chaveiroComprimentoCm ?? 0}
                onChange={(e) => alterar("chaveiroComprimentoCm", e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        {/* 3. Custos Unitários */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <Coins className="h-4 w-4 text-[#A88332]" />
              Custos Unitários por Faixa
            </CardTitle>
            <CardDescription>
              Somados automaticamente ao custo do tecido e do E.V.A. no Simulador.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            <div>
              <Label>Mão de obra por faixa</Label>
              <CurrencyInput
                value={form.custoMaoDeObraPorFaixa}
                onValueChange={(v) =>
                  setForm((prev) => ({ ...prev, custoMaoDeObraPorFaixa: v }))
                }
              />
            </div>
            <div>
              <Label>Linha de costura por faixa</Label>
              <CurrencyInput
                value={form.custoLinhaPorFaixa}
                onValueChange={(v) =>
                  setForm((prev) => ({ ...prev, custoLinhaPorFaixa: v }))
                }
              />
            </div>
            <div>
              <Label>Etiqueta por faixa</Label>
              <CurrencyInput
                value={form.custoEtiquetaPorFaixa}
                onValueChange={(v) =>
                  setForm((prev) => ({ ...prev, custoEtiquetaPorFaixa: v }))
                }
              />
            </div>
            <div>
              <Label>Embalagem por faixa</Label>
              <CurrencyInput
                value={form.custoEmbalagemPorFaixa}
                onValueChange={(v) =>
                  setForm((prev) => ({ ...prev, custoEmbalagemPorFaixa: v }))
                }
              />
            </div>
            <div>
              <Label>Grauzeira por faixa</Label>
              <CurrencyInput
                value={form.custoGrauzeiraPorFaixa}
                onValueChange={(v) =>
                  setForm((prev) => ({ ...prev, custoGrauzeiraPorFaixa: v }))
                }
              />
            </div>
          </CardContent>
        </Card>

        {/* 4. Preços Sugeridos de Venda (Destaque) */}
        <Card className="border-[#A88332]/50 bg-[#A88332]/[0.04]">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-[#111315]">
              <Tag className="h-4 w-4 text-[#A88332]" />
              Preços Sugeridos de Venda
            </CardTitle>
            <CardDescription>
              Valores padrão preenchidos automaticamente ao montar orçamentos e simulações.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className="rounded-xl bg-white border border-[#E5E7EB] p-4 space-y-3">
              <Label className="mb-1 text-xs font-semibold text-[#111315]">
                Cores Padrão (Branca, Azul, Roxa, Infantis...)
              </Label>
              <CurrencyInput
                value={form.precoVendaSugeridoPadrao}
                onValueChange={(v) =>
                  setForm((prev) => ({ ...prev, precoVendaSugeridoPadrao: v }))
                }
                className="text-base font-semibold h-12"
              />
            </div>
            <div className="rounded-xl bg-white border border-[#E5E7EB] p-4 space-y-3">
              <Label className="mb-1 text-xs font-semibold text-[#111315]">
                Cores Especiais (Marrom e Preta — Brim)
              </Label>
              <CurrencyInput
                value={form.precoVendaSugeridoEspecial}
                onValueChange={(v) =>
                  setForm((prev) => ({
                    ...prev,
                    precoVendaSugeridoEspecial: v,
                  }))
                }
                className="text-base font-semibold h-12"
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center gap-3">
          <Button type="submit" size="lg">
            <Save className="h-4 w-4" />
            Salvar Ficha Técnica
          </Button>
          {salvo && (
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#27966A]">
              <CheckCircle2 className="h-4 w-4" />
              Salvo com sucesso!
            </span>
          )}
        </div>
      </form>

      <Card>
        <CardHeader>
          <CardTitle>Tabela de Medidas Oficial (Referência)</CardTitle>
          <CardDescription>
            Medidas finais + cortes calculados automaticamente com as margens atuais.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Mobile: Cards confortáveis */}
          <div className="sm:hidden space-y-2.5">
            {TABELA_MEDIDAS.map((m) => (
              <div
                key={m.tamanho}
                className="rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] p-3 space-y-2"
              >
                <div className="flex items-center justify-center pb-0.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#111315] text-white px-3.5 py-1 text-xs font-bold tracking-wide shadow-xs">
                    {m.categoria} · {m.tamanho}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-lg bg-white border border-[#E5E7EB] p-2">
                    <span className="block text-[10px] text-[#71717A]">Final</span>
                    <strong className="tabular-nums">
                      {formatarNumero(m.medidaFinalM)} m
                    </strong>
                  </div>
                  <div className="rounded-lg bg-white border border-[#E5E7EB] p-2">
                    <span className="block text-[10px] text-[#71717A]">Tecido</span>
                    <strong className="tabular-nums">
                      {formatarNumero(
                        m.medidaFinalM + form.margemCorteTecidoCm / 100
                      )}{" "}
                      m
                    </strong>
                  </div>
                  <div className="rounded-lg bg-white border border-[#E5E7EB] p-2">
                    <span className="block text-[10px] text-[#71717A]">EVA</span>
                    <strong className="tabular-nums">
                      {formatarNumero(m.medidaFinalM + form.margemCorteEvaCm / 100)} m
                    </strong>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop: Tabela completa */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#DCE3EA] text-left text-xs uppercase text-[#5B6B7C]">
                  <th className="py-2.5 pr-4">Categoria</th>
                  <th className="py-2.5 pr-4">Tamanho</th>
                  <th className="py-2.5 pr-4">Medida Final</th>
                  <th className="py-2.5 pr-4">
                    Corte Tecido (+{form.margemCorteTecidoCm} cm)
                  </th>
                  <th className="py-2.5">
                    Corte EVA (+{form.margemCorteEvaCm} cm)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9EEF2]">
                {TABELA_MEDIDAS.map((m) => (
                  <tr key={m.tamanho}>
                    <td className="py-2 pr-4 font-medium">{m.categoria}</td>
                    <td className="py-2 pr-4">
                      <Badge variant="secondary">{m.tamanho}</Badge>
                    </td>
                    <td className="py-2 pr-4 tabular-nums">
                      {formatarNumero(m.medidaFinalM)} m
                    </td>
                    <td className="py-2 pr-4 font-semibold text-[#17212B] tabular-nums">
                      {formatarNumero(
                        m.medidaFinalM + form.margemCorteTecidoCm / 100
                      )}{" "}
                      m
                    </td>
                    <td className="py-2 tabular-nums">
                      {formatarNumero(m.medidaFinalM + form.margemCorteEvaCm / 100)} m
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
