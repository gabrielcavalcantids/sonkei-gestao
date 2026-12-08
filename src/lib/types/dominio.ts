export type CategoriaFaixa = "Adulto" | "Infantil";

export type TamanhoFaixa =
  | "A0"
  | "A1"
  | "A2"
  | "A3"
  | "A4"
  | "A5"
  | "M0"
  | "M1"
  | "M2"
  | "M3"
  | "M4";

export type CorFaixa =
  | "Branca"
  | "Cinza"
  | "Amarela"
  | "Laranja"
  | "Verde"
  | "Azul"
  | "Roxa"
  | "Marrom"
  | "Preta";

export type TipoMateriaPrima = "tecido" | "eva" | "grauzeira" | "insumo";
export type UnidadeMedida = "m" | "un" | "rolo";

export interface MedidaFaixa {
  categoria: CategoriaFaixa;
  tamanho: TamanhoFaixa;
  medidaFinalM: number;
}

export interface ConfiguracaoProducao {
  margemCorteTecidoCm: number; // Padrão PRD: 15
  margemCorteEvaCm: number; // Padrão PRD: 6
  larguraTiraTecidoCm: number; // Padrão PRD: 12
  larguraTiraEvaCm: number; // Pendente no PRD (editável)
  grauzeiraFinalCm: number; // Padrão PRD: 14
  grauzeiraCorteLarguraCm: number; // Padrão PRD: 12
  grauzeiraCorteComprimentoCm: number; // Padrão PRD: 18
  chaveiroLarguraCm?: number; // Medida para aproveitamento de sobras
  chaveiroComprimentoCm?: number;
  // Custos pendentes no PRD (editáveis — sinalizados como exemplo até confirmação)
  custoMaoDeObraPorFaixa: number;
  custoLinhaPorFaixa: number;
  custoEtiquetaPorFaixa: number;
  custoEmbalagemPorFaixa: number;
  custoGrauzeiraPorFaixa: number;
  precoVendaSugeridoPadrao: number;
  precoVendaSugeridoEspecial: number;
  // Flag indicando se os valores pendentes ainda são de demonstração
  usandoValoresExemplo: boolean;
}

export interface MateriaPrima {
  id: string;
  nome: string;
  tipo: TipoMateriaPrima;
  subtipo?: "oxford" | "brim_pesado" | "eva_4mm" | "eva_3mm" | "outro";
  cor?: string;
  larguraCm?: number;
  comprimentoRoloM?: number;
  espessuraMm?: number;
  fornecedor: string;
  custoMedio: number; // R$ por unidade (m ou un)
  quantidadeDisponivel: number;
  quantidadeReservada: number;
  estoqueMinimo: number;
  unidade: UnidadeMedida;
  valorExemplo?: boolean;
  atualizadoEm: string;
}

export interface Retalho {
  id: string;
  materiaPrimaId: string;
  materiaPrimaNome: string;
  cor?: string;
  larguraCm: number;
  comprimentoM: number;
  status: "disponivel" | "reservado" | "consumido";
  origemOp?: string;
  criadoEm: string;
}

export type TipoMovimentacao =
  | "entrada"
  | "saida"
  | "reserva"
  | "liberacao_reserva"
  | "baixa_producao"
  | "perda";

export interface MovimentacaoEstoque {
  id: string;
  materiaPrimaId: string;
  materiaPrimaNome: string;
  tipo: TipoMovimentacao;
  quantidade: number;
  unidade: UnidadeMedida;
  custoUnitario?: number;
  referenciaOpNumero?: string;
  observacao?: string;
  criadoEm: string;
}

export type TipoCliente = "academia" | "revendedor" | "cliente_final";

export interface Cliente {
  id: string;
  nome: string;
  tipo: TipoCliente;
  telefone: string;
  email?: string;
  documento?: string; // CNPJ ou CPF
  responsavel?: string;
  endereco?: string;
  observacoes?: string;
  criadoEm: string;
}

export interface ItemOrcamento {
  id: string;
  cor: CorFaixa;
  tamanho: TamanhoFaixa;
  quantidade: number;
  precoUnitario: number;
  custoUnitarioEstimado: number;
}

export type StatusOrcamento =
  | "rascunho"
  | "enviado"
  | "aprovado"
  | "convertido"
  | "rejeitado";

export interface Orcamento {
  id: string;
  numero: string;
  clienteId: string;
  clienteNome: string;
  clienteTelefone?: string;
  status: StatusOrcamento;
  validadeDias: number;
  prazoProducao?: string;
  formaPagamento?: string;
  desconto: number;
  itens: ItemOrcamento[];
  observacoes?: string;
  ordemProducaoId?: string;
  criadoEm: string;
}

export type StatusKanban =
  | "aguardando"
  | "corte"
  | "costura"
  | "acabamento"
  | "concluido";

export interface ItemOrdemProducao {
  id: string;
  cor: CorFaixa;
  tamanho: TamanhoFaixa;
  quantidade: number;
  precoUnitario: number;
  custoUnitarioEstimado: number;
}

export interface ReservaMaterialOP {
  materiaPrimaId: string;
  materiaPrimaNome: string;
  quantidadeReservada: number;
  unidade: UnidadeMedida;
}

export type StatusPagamento = "pendente" | "sinal_50" | "pago";

export interface OrdemProducao {
  id: string;
  numero: string;
  opOrigemNumero?: string; // Vínculo quando a OP foi dividida em sub-lotes
  loteLabel?: string; // Ex.: "Lote 1", "Lote 2"
  orcamentoId?: string;
  clienteId?: string;
  clienteNome: string;
  clienteTelefone?: string;
  status: StatusKanban;
  prioridade: "normal" | "alta" | "urgente";
  statusPagamento?: StatusPagamento;
  dataEntrega?: string;
  itens: ItemOrdemProducao[];
  materiaisReservados: ReservaMaterialOP[];
  estoqueReservado: boolean;
  estoqueBaixado: boolean;
  perdasRegistradas?: string;
  observacoes?: string;
  criadoEm: string;
  concluidoEm?: string;
}

export type CategoriaFornecedor = "tecidos" | "eva" | "aviamentos" | "geral";

export interface Fornecedor {
  id: string;
  nome: string;
  categoria: CategoriaFornecedor;
  telefone: string;
  email?: string;
  documento?: string;
  endereco?: string;
  observacoes?: string;
  criadoEm: string;
}

export interface EstadoSonkei {
  configuracoes: ConfiguracaoProducao;
  materiasPrimas: MateriaPrima[];
  retalhos: Retalho[];
  movimentacoes: MovimentacaoEstoque[];
  clientes: Cliente[];
  fornecedores: Fornecedor[];
  orcamentos: Orcamento[];
  ordensProducao: OrdemProducao[];
}
