import type {
  ConfiguracaoProducao,
  CorFaixa,
  MedidaFaixa,
  Retalho,
  TamanhoFaixa,
} from "@/lib/types/dominio";

/**
 * Tabela oficial de medidas das faixas SONKEI (referencias/tabela-medidas.jpg)
 */
export const TABELA_MEDIDAS: MedidaFaixa[] = [
  { categoria: "Adulto", tamanho: "A0", medidaFinalM: 2.55 },
  { categoria: "Adulto", tamanho: "A1", medidaFinalM: 2.6 },
  { categoria: "Adulto", tamanho: "A2", medidaFinalM: 2.8 },
  { categoria: "Adulto", tamanho: "A3", medidaFinalM: 3.0 },
  { categoria: "Adulto", tamanho: "A4", medidaFinalM: 3.2 },
  { categoria: "Adulto", tamanho: "A5", medidaFinalM: 3.4 },
  { categoria: "Infantil", tamanho: "M0", medidaFinalM: 1.9 },
  { categoria: "Infantil", tamanho: "M1", medidaFinalM: 2.0 },
  { categoria: "Infantil", tamanho: "M2", medidaFinalM: 2.2 },
  { categoria: "Infantil", tamanho: "M3", medidaFinalM: 2.4 },
  { categoria: "Infantil", tamanho: "M4", medidaFinalM: 2.5 },
];

export const CORES_FAIXA: CorFaixa[] = [
  "Branca",
  "Cinza",
  "Amarela",
  "Laranja",
  "Verde",
  "Azul",
  "Roxa",
  "Marrom",
  "Preta",
];

export const CORES_ESPECIAIS: CorFaixa[] = ["Marrom", "Preta"];

export const HEX_COR_FAIXA: Record<CorFaixa, string> = {
  Branca: "#E5E7EB",
  Cinza: "#9CA3AF",
  Amarela: "#FACC15",
  Laranja: "#FB923C",
  Verde: "#22C55E",
  Azul: "#2563EB",
  Roxa: "#7C3AED",
  Marrom: "#78350F",
  Preta: "#111827",
};

export const CONFIGURACAO_INICIAL: ConfiguracaoProducao = {
  margemCorteTecidoCm: 15,
  margemCorteEvaCm: 6,
  larguraTiraTecidoCm: 12,
  larguraTiraEvaCm: 0, // Pendente no PRD — preencher na Ficha Técnica
  grauzeiraFinalCm: 14,
  grauzeiraCorteLarguraCm: 12,
  grauzeiraCorteComprimentoCm: 18,
  chaveiroLarguraCm: 0,
  chaveiroComprimentoCm: 0,
  // Custos comerciais pendentes no PRD — iniciam zerados (preencher na Ficha Técnica)
  custoMaoDeObraPorFaixa: 0,
  custoLinhaPorFaixa: 0,
  custoEtiquetaPorFaixa: 0,
  custoEmbalagemPorFaixa: 0,
  custoGrauzeiraPorFaixa: 0,
  precoVendaSugeridoPadrao: 0,
  precoVendaSugeridoEspecial: 0,
  usandoValoresExemplo: false,
};

export interface RegraMaterialCor {
  ehEspecial: boolean;
  subtipoTecido: "oxford" | "brim_pesado";
  nomeTecido: string;
  custoPadraoTecidoMetro: number;
  subtipoEva: "eva_4mm" | "eva_3mm";
  nomeEva: string;
}

export function obterRegraMaterialPorCor(cor: CorFaixa): RegraMaterialCor {
  const ehEspecial = CORES_ESPECIAIS.includes(cor);
  if (ehEspecial) {
    return {
      ehEspecial: true,
      subtipoTecido: "brim_pesado",
      nomeTecido: "Brim Pesado",
      custoPadraoTecidoMetro: 25.0,
      subtipoEva: "eva_3mm",
      nomeEva: "EVA 3 mm",
    };
  }
  return {
    ehEspecial: false,
    subtipoTecido: "oxford",
    nomeTecido: "Oxford",
    custoPadraoTecidoMetro: 5.4,
    subtipoEva: "eva_4mm",
    nomeEva: "EVA 4 mm",
  };
}

export function obterMedidaFaixa(tamanho: TamanhoFaixa): MedidaFaixa {
  const encontrada = TABELA_MEDIDAS.find((m) => m.tamanho === tamanho);
  if (!encontrada) {
    throw new Error(`Tamanho de faixa inválido: ${tamanho}`);
  }
  return encontrada;
}

export interface AproveitamentoRolo {
  tirasPorLargura: number;
  larguraUtilizadaCm: number;
  sobraLateralCm: number;
  percentualAproveitamento: number;
}

/**
 * Calcula o rendimento na largura do rolo: Math.floor(largura_rolo_cm / largura_tira_cm)
 */
export function calcularAproveitamentoRolo(
  larguraRoloCm: number,
  larguraTiraCm: number
): AproveitamentoRolo {
  if (larguraRoloCm <= 0 || larguraTiraCm <= 0) {
    return {
      tirasPorLargura: 0,
      larguraUtilizadaCm: 0,
      sobraLateralCm: 0,
      percentualAproveitamento: 0,
    };
  }
  const tirasPorLargura = Math.floor(larguraRoloCm / larguraTiraCm);
  const larguraUtilizadaCm = tirasPorLargura * larguraTiraCm;
  const sobraLateralCm = Math.max(0, larguraRoloCm - larguraUtilizadaCm);
  const percentualAproveitamento = Number(
    ((larguraUtilizadaCm / larguraRoloCm) * 100).toFixed(2)
  );

  return {
    tirasPorLargura,
    larguraUtilizadaCm,
    sobraLateralCm,
    percentualAproveitamento,
  };
}

export interface ParametrosSimulacao {
  cor: CorFaixa;
  tamanho: TamanhoFaixa;
  quantidade: number;
  precoVendaUnitario: number;
  configuracao: ConfiguracaoProducao;
  larguraRoloTecidoCm: number;
  custoMetroTecido: number;
  larguraRoloEvaCm: number;
  custoMetroEva: number;
  retalhosTecidoDisponiveis?: Retalho[];
}

export interface ResultadoSimulacao {
  regraMaterial: RegraMaterialCor;
  medidaFinalM: number;
  corteTecidoM: number;
  corteEvaM: number;
  aproveitamentoTecido: AproveitamentoRolo;
  aproveitamentoEva: AproveitamentoRolo;
  // Consumo linear do rolo (em metros corridos)
  consumoLinearTecidoBrutoM: number;
  tirasAbatidasPorRetalho: number;
  consumoLinearTecidoLiquidoM: number;
  consumoLinearEvaM: number;
  // Custos detalhados
  custoTecidoTotal: number;
  custoEvaTotal: number;
  custoGrauzeiraTotal: number;
  custoInsumosExtrasTotal: number;
  custoMaoDeObraTotal: number;
  custoTotalLote: number;
  custoUnitario: number;
  // Financeiro
  receitaTotal: number;
  lucroLiquido: number;
  margemPercentual: number;
}

export function simularProducaoLote(
  params: ParametrosSimulacao
): ResultadoSimulacao {
  const {
    cor,
    tamanho,
    quantidade,
    precoVendaUnitario,
    configuracao,
    larguraRoloTecidoCm,
    custoMetroTecido,
    larguraRoloEvaCm,
    custoMetroEva,
    retalhosTecidoDisponiveis = [],
  } = params;

  const qtd = Math.max(1, Math.floor(quantidade));
  const medida = obterMedidaFaixa(tamanho);
  const regraMaterial = obterRegraMaterialPorCor(cor);

  const corteTecidoM = Number(
    (medida.medidaFinalM + configuracao.margemCorteTecidoCm / 100).toFixed(2)
  );
  const corteEvaM = Number(
    (medida.medidaFinalM + configuracao.margemCorteEvaCm / 100).toFixed(2)
  );

  const aproveitamentoTecido = calcularAproveitamentoRolo(
    larguraRoloTecidoCm,
    configuracao.larguraTiraTecidoCm
  );
  const aproveitamentoEva = calcularAproveitamentoRolo(
    larguraRoloEvaCm,
    configuracao.larguraTiraEvaCm
  );

  // Verifica quantas tiras podem ser aproveitadas de retalhos disponíveis da mesma cor
  let tirasAbatidasPorRetalho = 0;
  for (const retalho of retalhosTecidoDisponiveis) {
    if (
      retalho.status === "disponivel" &&
      retalho.comprimentoM >= corteTecidoM &&
      retalho.larguraCm >= configuracao.larguraTiraTecidoCm
    ) {
      const tirasNoRetalho = Math.floor(
        retalho.larguraCm / configuracao.larguraTiraTecidoCm
      );
      tirasAbatidasPorRetalho += tirasNoRetalho;
    }
  }
  tirasAbatidasPorRetalho = Math.min(qtd, tirasAbatidasPorRetalho);
  const tirasDoRoloTecido = Math.max(0, qtd - tirasAbatidasPorRetalho);

  const tirasTecidoPorLargura = Math.max(
    1,
    aproveitamentoTecido.tirasPorLargura
  );
  const tirasEvaPorLargura = Math.max(1, aproveitamentoEva.tirasPorLargura);

  // Consumo proporcional linear de rolo (em metros corridos)
  const consumoLinearTecidoBrutoM = Number(
    ((qtd / tirasTecidoPorLargura) * corteTecidoM).toFixed(3)
  );
  const consumoLinearTecidoLiquidoM = Number(
    ((tirasDoRoloTecido / tirasTecidoPorLargura) * corteTecidoM).toFixed(3)
  );
  const consumoLinearEvaM = Number(
    ((qtd / tirasEvaPorLargura) * corteEvaM).toFixed(3)
  );

  // Custos proporcionais
  const custoTecidoTotal = Number(
    (consumoLinearTecidoLiquidoM * custoMetroTecido).toFixed(2)
  );
  const custoEvaTotal = Number((consumoLinearEvaM * custoMetroEva).toFixed(2));
  const custoGrauzeiraTotal = Number(
    (qtd * configuracao.custoGrauzeiraPorFaixa).toFixed(2)
  );
  const custoInsumosExtrasTotal = Number(
    (
      qtd *
      (configuracao.custoLinhaPorFaixa +
        configuracao.custoEtiquetaPorFaixa +
        configuracao.custoEmbalagemPorFaixa)
    ).toFixed(2)
  );
  const custoMaoDeObraTotal = Number(
    (qtd * configuracao.custoMaoDeObraPorFaixa).toFixed(2)
  );

  const custoTotalLote = Number(
    (
      custoTecidoTotal +
      custoEvaTotal +
      custoGrauzeiraTotal +
      custoInsumosExtrasTotal +
      custoMaoDeObraTotal
    ).toFixed(2)
  );
  const custoUnitario = Number((custoTotalLote / qtd).toFixed(2));

  const receitaTotal = Number((qtd * precoVendaUnitario).toFixed(2));
  const lucroLiquido = Number((receitaTotal - custoTotalLote).toFixed(2));
  const margemPercentual =
    receitaTotal > 0
      ? Number(((lucroLiquido / receitaTotal) * 100).toFixed(2))
      : 0;

  return {
    regraMaterial,
    medidaFinalM: medida.medidaFinalM,
    corteTecidoM,
    corteEvaM,
    aproveitamentoTecido,
    aproveitamentoEva,
    consumoLinearTecidoBrutoM,
    tirasAbatidasPorRetalho,
    consumoLinearTecidoLiquidoM,
    consumoLinearEvaM,
    custoTecidoTotal,
    custoEvaTotal,
    custoGrauzeiraTotal,
    custoInsumosExtrasTotal,
    custoMaoDeObraTotal,
    custoTotalLote,
    custoUnitario,
    receitaTotal,
    lucroLiquido,
    margemPercentual,
  };
}
