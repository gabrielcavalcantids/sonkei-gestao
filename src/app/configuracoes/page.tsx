"use client";

import { useEffect, useState } from "react";
import { Save, RotateCcw, AlertTriangle, CheckCircle2 } from "lucide-react";
import { useSonkei } from "@/lib/repositories/sonkei-store";
import { TABELA_MEDIDAS } from "@/lib/calculo/motor-producao";
import type { ConfiguracaoProducao } from "@/lib/types/dominio";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatarNumero } from "@/lib/utils";

export default function ConfiguracoesPage() {
  const { estado, atualizarConfiguracoes, resetarDadosDemo } = useSonkei();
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#17212B]">Ficha Técnica</h1>
          <p className="text-sm text-[#5B6B7C]">
            Regras de corte, tabela de medidas, custos de insumos e preços da confecção.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            if (confirm("Restaurar todos os dados iniciais de demonstração?")) {
              resetarDadosDemo();
            }
          }}
        >
          <RotateCcw className="h-4 w-4" />
          Restaurar Demo
        </Button>
      </div>

      {estado.configuracoes.usandoValoresExemplo && (
        <div className="flex items-start gap-3 rounded-xl border border-[#D99B35]/50 bg-[#D99B35]/10 p-4 text-sm text-[#7A510D]">
          <AlertTriangle className="h-5 w-5 shrink-0 text-[#D99B35] mt-0.5" />
          <div>
            <p className="font-semibold">
              Parâmetros comerciais com valores de exemplo
            </p>
            <p className="text-xs mt-0.5">
              Os itens pendentes no PRD (largura da tira de EVA, mão de obra, linha,
              etiqueta, embalagem, grauzeira e tabela de venda) estão preenchidos apenas
              para demonstração. Revise e clique em <strong>Salvar Configurações</strong>{" "}
              para confirmar seus valores reais.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSalvar} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Regras de Corte e Medidas</CardTitle>
            <CardDescription>
              Baseadas na tabela física da máquina (referencias/tabela-medidas.jpg).
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <Label>Margem de corte do tecido (cm)</Label>
              <Input
                type="number"
                step="0.5"
                value={form.margemCorteTecidoCm}
                onChange={(e) => alterar("margemCorteTecidoCm", e.target.value)}
              />
            </div>
            <div>
              <Label>Margem de corte do E.V.A. (cm)</Label>
              <Input
                type="number"
                step="0.5"
                value={form.margemCorteEvaCm}
                onChange={(e) => alterar("margemCorteEvaCm", e.target.value)}
              />
            </div>
            <div>
              <Label>Largura da tira de tecido (cm)</Label>
              <Input
                type="number"
                step="0.5"
                value={form.larguraTiraTecidoCm}
                onChange={(e) => alterar("larguraTiraTecidoCm", e.target.value)}
              />
            </div>
            <div>
              <Label className="flex items-center gap-2">
                Largura da tira de E.V.A. (cm)
                {estado.configuracoes.usandoValoresExemplo && (
                  <Badge variant="warning">Exemplo</Badge>
                )}
              </Label>
              <Input
                type="number"
                step="0.1"
                value={form.larguraTiraEvaCm}
                onChange={(e) => alterar("larguraTiraEvaCm", e.target.value)}
              />
            </div>
            <div>
              <Label>Grauzeira — Largura de corte (cm)</Label>
              <Input
                type="number"
                step="0.5"
                value={form.grauzeiraCorteLarguraCm}
                onChange={(e) => alterar("grauzeiraCorteLarguraCm", e.target.value)}
              />
            </div>
            <div>
              <Label>Grauzeira — Comprimento de corte (cm)</Label>
              <Input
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

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle>Custos Unitários e Preços de Venda (Editáveis)</CardTitle>
                <CardDescription>
                  Usados automaticamente no Simulador de Produção e nos Orçamentos.
                </CardDescription>
              </div>
              {estado.configuracoes.usandoValoresExemplo && (
                <Badge variant="warning">Valores de Exemplo</Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <Label>Mão de obra por faixa (R$)</Label>
              <Input
                type="number"
                step="0.10"
                value={form.custoMaoDeObraPorFaixa}
                onChange={(e) => alterar("custoMaoDeObraPorFaixa", e.target.value)}
              />
            </div>
            <div>
              <Label>Linha de costura por faixa (R$)</Label>
              <Input
                type="number"
                step="0.05"
                value={form.custoLinhaPorFaixa}
                onChange={(e) => alterar("custoLinhaPorFaixa", e.target.value)}
              />
            </div>
            <div>
              <Label>Etiqueta por faixa (R$)</Label>
              <Input
                type="number"
                step="0.05"
                value={form.custoEtiquetaPorFaixa}
                onChange={(e) => alterar("custoEtiquetaPorFaixa", e.target.value)}
              />
            </div>
            <div>
              <Label>Embalagem por faixa (R$)</Label>
              <Input
                type="number"
                step="0.05"
                value={form.custoEmbalagemPorFaixa}
                onChange={(e) => alterar("custoEmbalagemPorFaixa", e.target.value)}
              />
            </div>
            <div>
              <Label>Grauzeira por faixa (R$)</Label>
              <Input
                type="number"
                step="0.05"
                value={form.custoGrauzeiraPorFaixa}
                onChange={(e) => alterar("custoGrauzeiraPorFaixa", e.target.value)}
              />
            </div>
            <div>
              <Label>Preço sugerido — Cores Padrão (R$)</Label>
              <Input
                type="number"
                step="1"
                value={form.precoVendaSugeridoPadrao}
                onChange={(e) => alterar("precoVendaSugeridoPadrao", e.target.value)}
              />
            </div>
            <div>
              <Label>Preço sugerido — Marrom/Preta (R$)</Label>
              <Input
                type="number"
                step="1"
                value={form.precoVendaSugeridoEspecial}
                onChange={(e) => alterar("precoVendaSugeridoEspecial", e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center gap-3">
          <Button type="submit" size="lg">
            <Save className="h-4 w-4" />
            Salvar Configurações
          </Button>
          {salvo && (
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#27966A]">
              <CheckCircle2 className="h-4 w-4" />
              Configurações salvas com sucesso!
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
          <div className="overflow-x-auto">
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
                    <td className="py-2 pr-4">{formatarNumero(m.medidaFinalM)} m</td>
                    <td className="py-2 pr-4 font-semibold text-[#17212B]">
                      {formatarNumero(
                        m.medidaFinalM + form.margemCorteTecidoCm / 100
                      )}{" "}
                      m
                    </td>
                    <td className="py-2">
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
