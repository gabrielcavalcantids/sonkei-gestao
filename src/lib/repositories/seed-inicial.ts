import { CONFIGURACAO_INICIAL } from "@/lib/calculo/motor-producao";
import type { EstadoSonkei } from "@/lib/types/dominio";

export const ESTADO_INICIAL_DEMO: EstadoSonkei = {
  configuracoes: CONFIGURACAO_INICIAL,
  materiasPrimas: [],
  retalhos: [],
  movimentacoes: [],
  clientes: [],
  fornecedores: [],
  orcamentos: [],
  ordensProducao: [],
};
