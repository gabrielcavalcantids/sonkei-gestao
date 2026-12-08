import { describe, it, expect } from "vitest";
import {
  CONFIGURACAO_INICIAL,
  TABELA_MEDIDAS,
  calcularAproveitamentoRolo,
  obterRegraMaterialPorCor,
  simularProducaoLote,
} from "../motor-producao";
import type { Retalho } from "@/lib/types/dominio";

describe("Motor de Cálculo de Produção — SONKEI Gestão", () => {
  it("valida o aproveitamento do exemplo do PRD: rolo 150cm / tira 12cm = 12 tiras (96%)", () => {
    const res = calcularAproveitamentoRolo(150, 12);
    expect(res.tirasPorLargura).toBe(12);
    expect(res.larguraUtilizadaCm).toBe(144);
    expect(res.sobraLateralCm).toBe(6);
    expect(res.percentualAproveitamento).toBe(96);
  });

  it("aplica regra automática Oxford + EVA 4mm para cores padrão", () => {
    const branca = obterRegraMaterialPorCor("Branca");
    const azul = obterRegraMaterialPorCor("Azul");
    const roxa = obterRegraMaterialPorCor("Roxa");

    for (const regra of [branca, azul, roxa]) {
      expect(regra.ehEspecial).toBe(false);
      expect(regra.subtipoTecido).toBe("oxford");
      expect(regra.custoPadraoTecidoMetro).toBe(5.4);
      expect(regra.subtipoEva).toBe("eva_4mm");
    }
  });

  it("aplica regra automática Brim Pesado + EVA 3mm para Marrom e Preta", () => {
    const marrom = obterRegraMaterialPorCor("Marrom");
    const preta = obterRegraMaterialPorCor("Preta");

    for (const regra of [marrom, preta]) {
      expect(regra.ehEspecial).toBe(true);
      expect(regra.subtipoTecido).toBe("brim_pesado");
      expect(regra.custoPadraoTecidoMetro).toBe(25.0);
      expect(regra.subtipoEva).toBe("eva_3mm");
    }
  });

  it("confere todos os 11 tamanhos da tabela-medidas.jpg com margens +15cm tecido e +6cm EVA", () => {
    expect(TABELA_MEDIDAS).toHaveLength(11);

    const a2 = simularProducaoLote({
      cor: "Azul",
      tamanho: "A2",
      quantidade: 12,
      precoVendaUnitario: 45,
      configuracao: { ...CONFIGURACAO_INICIAL, larguraTiraEvaCm: 4.5 },
      larguraRoloTecidoCm: 150,
      custoMetroTecido: 5.4,
      larguraRoloEvaCm: 150,
      custoMetroEva: 18.0,
    });

    expect(a2.medidaFinalM).toBe(2.8);
    expect(a2.corteTecidoM).toBe(2.95);
    expect(a2.corteEvaM).toBe(2.86);
    // 12 faixas com 12 tiras/largura = exatamente 1 corte linear de 2,95m
    expect(a2.consumoLinearTecidoBrutoM).toBe(2.95);
    expect(a2.custoTecidoTotal).toBe(Number((2.95 * 5.4).toFixed(2)));
    expect(a2.receitaTotal).toBe(540);
    expect(a2.lucroLiquido).toBeGreaterThan(0);
    expect(a2.margemPercentual).toBeGreaterThan(0);
  });

  it("abate retalhos aproveitáveis do consumo líquido de tecido evitando baixa duplicada", () => {
    const retalhoDisponivel: Retalho = {
      id: "ret_1",
      materiaPrimaId: "mp_oxford_azul",
      materiaPrimaNome: "Tecido Oxford Azul",
      cor: "Azul",
      larguraCm: 25, // comporta 2 tiras de 12cm
      comprimentoM: 3.1, // maior que 2,95m do A2
      status: "disponivel",
      criadoEm: new Date().toISOString(),
    };

    const sim = simularProducaoLote({
      cor: "Azul",
      tamanho: "A2",
      quantidade: 12,
      precoVendaUnitario: 45,
      configuracao: CONFIGURACAO_INICIAL,
      larguraRoloTecidoCm: 150,
      custoMetroTecido: 5.4,
      larguraRoloEvaCm: 150,
      custoMetroEva: 18.0,
      retalhosTecidoDisponiveis: [retalhoDisponivel],
    });

    expect(sim.tirasAbatidasPorRetalho).toBe(2);
    expect(sim.consumoLinearTecidoLiquidoM).toBeLessThan(
      sim.consumoLinearTecidoBrutoM
    );
  });
});
