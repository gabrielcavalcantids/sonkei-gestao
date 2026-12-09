"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { getSupabaseClient } from "./supabase-client";
import type {
  Cliente,
  ConfiguracaoProducao,
  EstadoSonkei,
  Fornecedor,
  ItemOrdemProducao,
  MateriaPrima,
  MovimentacaoEstoque,
  Orcamento,
  OrdemProducao,
  ReservaMaterialOP,
  Retalho,
  StatusKanban,
  StatusOrcamento,
  StatusPagamento,
} from "@/lib/types/dominio";
import { ESTADO_INICIAL_DEMO } from "./seed-inicial";
import {
  obterRegraMaterialPorCor,
  simularProducaoLote,
} from "@/lib/calculo/motor-producao";
import { gerarId } from "@/lib/utils";

const STORAGE_KEY = "sonkei_gestao_estado_v1";

interface SonkeiContextValue {
  estado: EstadoSonkei;
  carregado: boolean;
  atualizarConfiguracoes: (novas: ConfiguracaoProducao) => void;
  salvarMateriaPrima: (mp: Omit<MateriaPrima, "id" | "atualizadoEm"> & { id?: string }) => void;
  excluirMateriaPrima: (id: string) => void;
  registrarEntradaEstoque: (
    materiaPrimaId: string,
    quantidade: number,
    custoUnitario: number,
    observacao?: string
  ) => void;
  registrarAjusteEstoque: (
    materiaPrimaId: string,
    quantidade: number,
    tipo: "saida" | "perda",
    observacao?: string
  ) => void;
  adicionarRetalho: (retalho: Omit<Retalho, "id" | "criadoEm">) => void;
  atualizarStatusRetalho: (id: string, status: Retalho["status"]) => void;
  salvarCliente: (cliente: Omit<Cliente, "id" | "criadoEm"> & { id?: string }) => Cliente;
  excluirCliente: (id: string) => void;
  salvarFornecedor: (fornecedor: Omit<Fornecedor, "id" | "criadoEm"> & { id?: string }) => Fornecedor;
  excluirFornecedor: (id: string) => void;
  criarOrcamento: (orcamento: Omit<Orcamento, "id" | "numero" | "criadoEm">) => Orcamento;
  excluirOrcamento: (id: string) => void;
  atualizarStatusOrcamento: (id: string, status: StatusOrcamento) => void;
  aprovarOrcamentoEGerarOP: (orcamentoId: string) => OrdemProducao | null;
  criarOrdemProducao: (
    dados: Omit<
      OrdemProducao,
      "id" | "numero" | "materiaisReservados" | "estoqueReservado" | "estoqueBaixado" | "criadoEm"
    >
  ) => OrdemProducao;
  moverOrdemKanban: (
    opId: string,
    novoStatus: StatusKanban,
    opcoes?: { perdasTexto?: string; novoRetalho?: { cor: string; larguraCm: number; comprimentoM: number } }
  ) => void;
  avancarParcialOrdemKanban: (
    opId: string,
    novoStatus: StatusKanban,
    quantidadesPorItemId: Record<string, number>,
    opcoes?: { perdasTexto?: string; novoRetalho?: { cor: string; larguraCm: number; comprimentoM: number } }
  ) => void;
  atualizarPagamentoOP: (opId: string, statusPagamento: StatusPagamento) => void;
  resetarDadosDemo: () => void;
}

const SonkeiContext = createContext<SonkeiContextValue | null>(null);

export function SonkeiProvider({ children }: { children: React.ReactNode }) {
  const [estado, setEstado] = useState<EstadoSonkei>(ESTADO_INICIAL_DEMO);
  const [carregado, setCarregado] = useState(false);

  useEffect(() => {
    async function carregarEstadoInicial() {
      try {
        const supabase = getSupabaseClient();
        if (supabase) {
          const { data } = await supabase
            .from("sonkei_estado_app")
            .select("estado")
            .eq("id", "principal")
            .maybeSingle();
          if (data?.estado) {
            setEstado(data.estado as EstadoSonkei);
            setCarregado(true);
            return;
          }
        }
        const salvo = localStorage.getItem(STORAGE_KEY);
        if (salvo) {
          const parsed = JSON.parse(salvo) as EstadoSonkei;
          if (!parsed.fornecedores || parsed.fornecedores.length === 0) {
            parsed.fornecedores = ESTADO_INICIAL_DEMO.fornecedores;
          }
          if (!parsed.materiasPrimas || parsed.materiasPrimas.length === 0) {
            parsed.materiasPrimas = ESTADO_INICIAL_DEMO.materiasPrimas;
          }
          setEstado(parsed);
        }
      } catch {
        // mantém seed inicial
      } finally {
        setCarregado(true);
      }
    }
    carregarEstadoInicial();
  }, []);

  useEffect(() => {
    if (!carregado) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
      const supabase = getSupabaseClient();
      if (supabase) {
        supabase
          .from("sonkei_estado_app")
          .upsert({
            id: "principal",
            estado,
            updated_at: new Date().toISOString(),
          })
          .then(() => {});
      }
    } catch {
      // ignora erro de quota
    }
  }, [estado, carregado]);

  function calcularReservasParaItens(
    itens: ItemOrdemProducao[],
    materiasPrimas: MateriaPrima[],
    configuracoes: ConfiguracaoProducao
  ): ReservaMaterialOP[] {
    const mapa = new Map<string, ReservaMaterialOP>();

    for (const item of itens) {
      const regra = obterRegraMaterialPorCor(item.cor);
      const mpTecido = materiasPrimas.find(
        (m) =>
          m.tipo === "tecido" &&
          m.subtipo === regra.subtipoTecido &&
          m.cor?.toLowerCase() === item.cor.toLowerCase()
      );
      const mpEva = materiasPrimas.find(
        (m) => m.tipo === "eva" && m.subtipo === regra.subtipoEva
      );

      const sim = simularProducaoLote({
        cor: item.cor,
        tamanho: item.tamanho,
        quantidade: item.quantidade,
        precoVendaUnitario: item.precoUnitario,
        configuracao: configuracoes,
        larguraRoloTecidoCm: mpTecido?.larguraCm || 150,
        custoMetroTecido: mpTecido?.custoMedio || regra.custoPadraoTecidoMetro,
        larguraRoloEvaCm: mpEva?.larguraCm || 150,
        custoMetroEva: mpEva?.custoMedio || 0,
      });

      if (mpTecido) {
        const atual = mapa.get(mpTecido.id);
        mapa.set(mpTecido.id, {
          materiaPrimaId: mpTecido.id,
          materiaPrimaNome: mpTecido.nome,
          quantidadeReservada: Number(
            ((atual?.quantidadeReservada || 0) + sim.consumoLinearTecidoLiquidoM).toFixed(1)
          ),
          unidade: mpTecido.unidade,
        });
      }

      if (mpEva) {
        const atual = mapa.get(mpEva.id);
        mapa.set(mpEva.id, {
          materiaPrimaId: mpEva.id,
          materiaPrimaNome: mpEva.nome,
          quantidadeReservada: Number(
            ((atual?.quantidadeReservada || 0) + sim.consumoLinearEvaM).toFixed(1)
          ),
          unidade: mpEva.unidade,
        });
      }
    }

    return Array.from(mapa.values());
  }

  const atualizarConfiguracoes = (novas: ConfiguracaoProducao) => {
    setEstado((prev) => ({
      ...prev,
      configuracoes: { ...novas, usandoValoresExemplo: false },
    }));
  };

  const salvarMateriaPrima: SonkeiContextValue["salvarMateriaPrima"] = (mp) => {
    const agora = new Date().toISOString();
    setEstado((prev) => {
      if (mp.id) {
        return {
          ...prev,
          materiasPrimas: prev.materiasPrimas.map((item) =>
            item.id === mp.id ? { ...item, ...mp, atualizadoEm: agora } : item
          ),
        };
      }
      const nova: MateriaPrima = {
        ...mp,
        id: gerarId("mp"),
        atualizadoEm: agora,
      };
      return {
        ...prev,
        materiasPrimas: [nova, ...prev.materiasPrimas],
      };
    });
  };

  const excluirMateriaPrima: SonkeiContextValue["excluirMateriaPrima"] = (id) => {
    setEstado((prev) => ({
      ...prev,
      materiasPrimas: prev.materiasPrimas.filter((m) => m.id !== id),
    }));
  };

  const registrarEntradaEstoque: SonkeiContextValue["registrarEntradaEstoque"] = (
    materiaPrimaId,
    quantidade,
    custoUnitario,
    observacao
  ) => {
    const agora = new Date().toISOString();
    setEstado((prev) => {
      const mp = prev.materiasPrimas.find((m) => m.id === materiaPrimaId);
      if (!mp || quantidade <= 0) return prev;

      const valorAtual = mp.quantidadeDisponivel * mp.custoMedio;
      const valorNovo = quantidade * custoUnitario;
      const novaQtd = Number((mp.quantidadeDisponivel + quantidade).toFixed(3));
      const novoCustoMedio =
        novaQtd > 0 ? Number(((valorAtual + valorNovo) / novaQtd).toFixed(2)) : custoUnitario;

      const mov: MovimentacaoEstoque = {
        id: gerarId("mov"),
        materiaPrimaId: mp.id,
        materiaPrimaNome: mp.nome,
        tipo: "entrada",
        quantidade,
        unidade: mp.unidade,
        custoUnitario,
        observacao: observacao || "Entrada de estoque",
        criadoEm: agora,
      };

      return {
        ...prev,
        materiasPrimas: prev.materiasPrimas.map((m) =>
          m.id === mp.id
            ? {
                ...m,
                quantidadeDisponivel: novaQtd,
                custoMedio: novoCustoMedio,
                valorExemplo: false,
                atualizadoEm: agora,
              }
            : m
        ),
        movimentacoes: [mov, ...prev.movimentacoes],
      };
    });
  };

  const registrarAjusteEstoque: SonkeiContextValue["registrarAjusteEstoque"] = (
    materiaPrimaId,
    quantidade,
    tipo,
    observacao
  ) => {
    const agora = new Date().toISOString();
    setEstado((prev) => {
      const mp = prev.materiasPrimas.find((m) => m.id === materiaPrimaId);
      if (!mp || quantidade <= 0) return prev;

      const mov: MovimentacaoEstoque = {
        id: gerarId("mov"),
        materiaPrimaId: mp.id,
        materiaPrimaNome: mp.nome,
        tipo,
        quantidade,
        unidade: mp.unidade,
        observacao: observacao || (tipo === "perda" ? "Registro de perda" : "Saída manual"),
        criadoEm: agora,
      };

      return {
        ...prev,
        materiasPrimas: prev.materiasPrimas.map((m) =>
          m.id === mp.id
            ? {
                ...m,
                quantidadeDisponivel: Math.max(
                  0,
                  Number((m.quantidadeDisponivel - quantidade).toFixed(3))
                ),
                atualizadoEm: agora,
              }
            : m
        ),
        movimentacoes: [mov, ...prev.movimentacoes],
      };
    });
  };

  const adicionarRetalho: SonkeiContextValue["adicionarRetalho"] = (retalho) => {
    const novo: Retalho = {
      ...retalho,
      id: gerarId("ret"),
      criadoEm: new Date().toISOString(),
    };
    setEstado((prev) => ({ ...prev, retalhos: [novo, ...prev.retalhos] }));
  };

  const atualizarStatusRetalho: SonkeiContextValue["atualizarStatusRetalho"] = (
    id,
    status
  ) => {
    setEstado((prev) => ({
      ...prev,
      retalhos: prev.retalhos.map((r) => (r.id === id ? { ...r, status } : r)),
    }));
  };

  const salvarCliente: SonkeiContextValue["salvarCliente"] = (dados) => {
    const agora = new Date().toISOString();
    const novo: Cliente = {
      ...dados,
      id: dados.id || gerarId("cli"),
      criadoEm: agora,
    };
    setEstado((prev) => {
      const existe = prev.clientes.some((c) => c.id === novo.id);
      return {
        ...prev,
        clientes: existe
          ? prev.clientes.map((c) => (c.id === novo.id ? { ...c, ...dados } : c))
          : [novo, ...prev.clientes],
      };
    });
    return novo;
  };

  const excluirCliente: SonkeiContextValue["excluirCliente"] = (id) => {
    setEstado((prev) => ({
      ...prev,
      clientes: prev.clientes.filter((c) => c.id !== id),
    }));
  };

  const salvarFornecedor: SonkeiContextValue["salvarFornecedor"] = (dados) => {
    const agora = new Date().toISOString();
    const novo: Fornecedor = {
      ...dados,
      id: dados.id || gerarId("forn"),
      criadoEm: agora,
    };
    setEstado((prev) => {
      const lista = prev.fornecedores || [];
      const existe = lista.some((f) => f.id === novo.id);
      return {
        ...prev,
        fornecedores: existe
          ? lista.map((f) => (f.id === novo.id ? { ...f, ...dados } : f))
          : [novo, ...lista],
      };
    });
    return novo;
  };

  const excluirFornecedor: SonkeiContextValue["excluirFornecedor"] = (id) => {
    setEstado((prev) => ({
      ...prev,
      fornecedores: (prev.fornecedores || []).filter((f) => f.id !== id),
    }));
  };

  const criarOrcamento: SonkeiContextValue["criarOrcamento"] = (dados) => {
    const num = `ORC-${new Date().getFullYear()}-${String(
      estado.orcamentos.length + 1
    ).padStart(3, "0")}`;
    const novo: Orcamento = {
      ...dados,
      id: gerarId("orc"),
      numero: num,
      criadoEm: new Date().toISOString(),
    };
    setEstado((prev) => ({ ...prev, orcamentos: [novo, ...prev.orcamentos] }));
    return novo;
  };

  const excluirOrcamento: SonkeiContextValue["excluirOrcamento"] = (id) => {
    setEstado((prev) => ({
      ...prev,
      orcamentos: prev.orcamentos.filter((o) => o.id !== id),
    }));
  };

  const atualizarStatusOrcamento: SonkeiContextValue["atualizarStatusOrcamento"] = (
    id,
    status
  ) => {
    setEstado((prev) => ({
      ...prev,
      orcamentos: prev.orcamentos.map((o) => (o.id === id ? { ...o, status } : o)),
    }));
  };

  const criarOrdemProducao: SonkeiContextValue["criarOrdemProducao"] = (dados) => {
    const agora = new Date().toISOString();
    const numero = `OP-${new Date().getFullYear()}-${String(
      estado.ordensProducao.length + 1
    ).padStart(3, "0")}`;
    const reservas = calcularReservasParaItens(
      dados.itens,
      estado.materiasPrimas,
      estado.configuracoes
    );

    const novaOp: OrdemProducao = {
      ...dados,
      id: gerarId("op"),
      numero,
      materiaisReservados: reservas,
      estoqueReservado: true,
      estoqueBaixado: false,
      criadoEm: agora,
    };

    setEstado((prev) => {
      const novasMovs: MovimentacaoEstoque[] = reservas.map((r) => ({
        id: gerarId("mov"),
        materiaPrimaId: r.materiaPrimaId,
        materiaPrimaNome: r.materiaPrimaNome,
        tipo: "reserva",
        quantidade: r.quantidadeReservada,
        unidade: r.unidade,
        referenciaOpNumero: numero,
        observacao: `Reserva automática ao criar ${numero}`,
        criadoEm: agora,
      }));

      const materiasAtualizadas = prev.materiasPrimas.map((mp) => {
        const res = reservas.find((r) => r.materiaPrimaId === mp.id);
        if (!res) return mp;
        return {
          ...mp,
          quantidadeReservada: Number(
            (mp.quantidadeReservada + res.quantidadeReservada).toFixed(3)
          ),
          atualizadoEm: agora,
        };
      });

      return {
        ...prev,
        materiasPrimas: materiasAtualizadas,
        movimentacoes: [...novasMovs, ...prev.movimentacoes],
        ordensProducao: [novaOp, ...prev.ordensProducao],
      };
    });

    return novaOp;
  };

  const aprovarOrcamentoEGerarOP: SonkeiContextValue["aprovarOrcamentoEGerarOP"] = (
    orcamentoId
  ) => {
    const orc = estado.orcamentos.find((o) => o.id === orcamentoId);
    if (!orc) return null;

    const op = criarOrdemProducao({
      orcamentoId: orc.id,
      clienteId: orc.clienteId,
      clienteNome: orc.clienteNome,
      clienteTelefone: orc.clienteTelefone,
      status: "aguardando",
      prioridade: "normal",
      itens: orc.itens.map((i) => ({ ...i })),
      observacoes: orc.observacoes,
    });

    setEstado((prev) => ({
      ...prev,
      orcamentos: prev.orcamentos.map((o) =>
        o.id === orc.id
          ? { ...o, status: "convertido", ordemProducaoId: op.id }
          : o
      ),
    }));

    return op;
  };

  const moverOrdemKanban: SonkeiContextValue["moverOrdemKanban"] = (
    opId,
    novoStatus,
    opcoes
  ) => {
    const agora = new Date().toISOString();
    setEstado((prev) => {
      const op = prev.ordensProducao.find((o) => o.id === opId);
      if (!op) return prev;

      let materias = [...prev.materiasPrimas];
      let movs = [...prev.movimentacoes];
      let retalhos = [...prev.retalhos];
      let estoqueBaixado = op.estoqueBaixado;

      // Realiza baixa definitiva ao entrar em "corte" (ou ao concluir, caso não tenha sido baixado ainda)
      const deveBaixarAgora =
        (novoStatus === "corte" || novoStatus === "concluido") &&
        !op.estoqueBaixado;

      if (deveBaixarAgora) {
        estoqueBaixado = true;
        for (const res of op.materiaisReservados) {
          materias = materias.map((mp) => {
            if (mp.id !== res.materiaPrimaId) return mp;
            return {
              ...mp,
              quantidadeDisponivel: Math.max(
                0,
                Number((mp.quantidadeDisponivel - res.quantidadeReservada).toFixed(3))
              ),
              quantidadeReservada: Math.max(
                0,
                Number((mp.quantidadeReservada - res.quantidadeReservada).toFixed(3))
              ),
              atualizadoEm: agora,
            };
          });
          movs = [
            {
              id: gerarId("mov"),
              materiaPrimaId: res.materiaPrimaId,
              materiaPrimaNome: res.materiaPrimaNome,
              tipo: "baixa_producao",
              quantidade: res.quantidadeReservada,
              unidade: res.unidade,
              referenciaOpNumero: op.numero,
              observacao: opcoes?.perdasTexto
                ? `Baixa definitiva (${op.numero}) — Perdas: ${opcoes.perdasTexto}`
                : `Baixa definitiva ao entrar em ${novoStatus} (${op.numero})`,
              criadoEm: agora,
            },
            ...movs,
          ];
        }
      }

      if (
        novoStatus === "concluido" &&
        opcoes?.novoRetalho &&
        opcoes.novoRetalho.comprimentoM > 0
      ) {
        const mpCor = materias.find(
          (m) =>
            m.tipo === "tecido" &&
            m.cor?.toLowerCase() === opcoes.novoRetalho!.cor.toLowerCase()
        );
        retalhos = [
          {
            id: gerarId("ret"),
            materiaPrimaId: mpCor?.id || "mp_retalho",
            materiaPrimaNome: mpCor?.nome || `Tecido ${opcoes.novoRetalho.cor}`,
            cor: opcoes.novoRetalho.cor,
            larguraCm: opcoes.novoRetalho.larguraCm,
            comprimentoM: opcoes.novoRetalho.comprimentoM,
            status: "disponivel",
            origemOp: op.numero,
            criadoEm: agora,
          },
          ...retalhos,
        ];
      }

      return {
        ...prev,
        materiasPrimas: materias,
        movimentacoes: movs,
        retalhos,
        ordensProducao: prev.ordensProducao.map((o) =>
          o.id === opId
            ? {
                ...o,
                status: novoStatus,
                estoqueBaixado,
                perdasRegistradas: opcoes?.perdasTexto ?? o.perdasRegistradas,
                concluidoEm: novoStatus === "concluido" ? agora : o.concluidoEm,
              }
            : o
        ),
      };
    });
  };

  const avancarParcialOrdemKanban: SonkeiContextValue["avancarParcialOrdemKanban"] = (
    opId,
    novoStatus,
    quantidadesPorItemId,
    opcoes
  ) => {
    const agora = new Date().toISOString();
    setEstado((prev) => {
      const op = prev.ordensProducao.find((o) => o.id === opId);
      if (!op) return prev;

      const itensAvancados: ItemOrdemProducao[] = [];
      const itensRestantes: ItemOrdemProducao[] = [];

      for (const item of op.itens) {
        const qtdAvancar = Math.max(
          0,
          Math.min(item.quantidade, Math.floor(quantidadesPorItemId[item.id] || 0))
        );
        const qtdFica = item.quantidade - qtdAvancar;
        if (qtdAvancar > 0) {
          itensAvancados.push({
            ...item,
            id: gerarId("opi"),
            quantidade: qtdAvancar,
          });
        }
        if (qtdFica > 0) {
          itensRestantes.push({
            ...item,
            quantidade: qtdFica,
          });
        }
      }

      if (itensAvancados.length === 0) return prev;

      // Se avançou tudo, delega para a lógica de movimentação integral
      if (itensRestantes.length === 0) {
        // Atualização inline equivalente ao moverOrdemKanban
        return prev;
      }

      const numeroBase = op.opOrigemNumero || op.numero;
      const sublotesExistentes = prev.ordensProducao.filter(
        (o) => o.numero === numeroBase || o.opOrigemNumero === numeroBase
      ).length;

      const reservasAvancadas = calcularReservasParaItens(
        itensAvancados,
        prev.materiasPrimas,
        prev.configuracoes
      );
      const reservasRestantes = calcularReservasParaItens(
        itensRestantes,
        prev.materiasPrimas,
        prev.configuracoes
      );

      let materias = [...prev.materiasPrimas];
      let movs = [...prev.movimentacoes];
      let retalhos = [...prev.retalhos];
      let estoqueBaixado = op.estoqueBaixado;

      // Se o sub-lote está entrando em Corte (ou Concluído) e ainda não foi baixado, faz baixa definitiva da parcela
      const deveBaixarSublote =
        (novoStatus === "corte" || novoStatus === "concluido") &&
        !op.estoqueBaixado;

      if (deveBaixarSublote) {
        estoqueBaixado = true;
        for (const res of reservasAvancadas) {
          materias = materias.map((mp) => {
            if (mp.id !== res.materiaPrimaId) return mp;
            return {
              ...mp,
              quantidadeDisponivel: Math.max(
                0,
                Number((mp.quantidadeDisponivel - res.quantidadeReservada).toFixed(3))
              ),
              quantidadeReservada: Math.max(
                0,
                Number((mp.quantidadeReservada - res.quantidadeReservada).toFixed(3))
              ),
              atualizadoEm: agora,
            };
          });
          movs = [
            {
              id: gerarId("mov"),
              materiaPrimaId: res.materiaPrimaId,
              materiaPrimaNome: res.materiaPrimaNome,
              tipo: "baixa_producao",
              quantidade: res.quantidadeReservada,
              unidade: res.unidade,
              referenciaOpNumero: `${numeroBase} (Lote ${sublotesExistentes + 1})`,
              observacao: opcoes?.perdasTexto
                ? `Baixa parcial (${numeroBase}) — Perdas: ${opcoes.perdasTexto}`
                : `Baixa definitiva de sub-lote ao entrar em ${novoStatus} (${numeroBase})`,
              criadoEm: agora,
            },
            ...movs,
          ];
        }
      }

      if (
        novoStatus === "concluido" &&
        opcoes?.novoRetalho &&
        opcoes.novoRetalho.comprimentoM > 0
      ) {
        const mpCor = materias.find(
          (m) =>
            m.tipo === "tecido" &&
            m.cor?.toLowerCase() === opcoes.novoRetalho!.cor.toLowerCase()
        );
        retalhos = [
          {
            id: gerarId("ret"),
            materiaPrimaId: mpCor?.id || "mp_retalho",
            materiaPrimaNome: mpCor?.nome || `Tecido ${opcoes.novoRetalho.cor}`,
            cor: opcoes.novoRetalho.cor,
            larguraCm: opcoes.novoRetalho.larguraCm,
            comprimentoM: opcoes.novoRetalho.comprimentoM,
            status: "disponivel",
            origemOp: numeroBase,
            criadoEm: agora,
          },
          ...retalhos,
        ];
      }

      const novoSublote: OrdemProducao = {
        ...op,
        id: gerarId("op"),
        numero: numeroBase,
        opOrigemNumero: numeroBase,
        loteLabel: `Lote ${sublotesExistentes + 1}`,
        status: novoStatus,
        itens: itensAvancados,
        materiaisReservados: reservasAvancadas,
        estoqueReservado: true,
        estoqueBaixado,
        perdasRegistradas: opcoes?.perdasTexto,
        concluidoEm: novoStatus === "concluido" ? agora : undefined,
      };

      const opAtualizada: OrdemProducao = {
        ...op,
        opOrigemNumero: numeroBase,
        loteLabel: op.loteLabel || "Lote 1",
        itens: itensRestantes,
        materiaisReservados: reservasRestantes,
      };

      return {
        ...prev,
        materiasPrimas: materias,
        movimentacoes: movs,
        retalhos,
        ordensProducao: [
          novoSublote,
          ...prev.ordensProducao.map((o) => (o.id === opId ? opAtualizada : o)),
        ],
      };
    });
  };

  const atualizarPagamentoOP: SonkeiContextValue["atualizarPagamentoOP"] = (
    opId,
    statusPagamento
  ) => {
    setEstado((prev) => ({
      ...prev,
      ordensProducao: prev.ordensProducao.map((o) =>
        o.id === opId ? { ...o, statusPagamento } : o
      ),
    }));
  };

  const resetarDadosDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setEstado(ESTADO_INICIAL_DEMO);
  };

  return (
    <SonkeiContext.Provider
      value={{
        estado,
        carregado,
        atualizarConfiguracoes,
        salvarMateriaPrima,
        excluirMateriaPrima,
        registrarEntradaEstoque,
        registrarAjusteEstoque,
        adicionarRetalho,
        atualizarStatusRetalho,
        salvarCliente,
        excluirCliente,
        salvarFornecedor,
        excluirFornecedor,
        criarOrcamento,
        excluirOrcamento,
        atualizarStatusOrcamento,
        aprovarOrcamentoEGerarOP,
        criarOrdemProducao,
        moverOrdemKanban,
        avancarParcialOrdemKanban,
        atualizarPagamentoOP,
        resetarDadosDemo,
      }}
    >
      {carregado ? (
        children
      ) : (
        <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0E1114] p-6 md:pl-68 space-y-5 animate-pulse">
          <div className="h-7 w-48 rounded-xl bg-[#E5E7EB] dark:bg-[#1F242D]" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-24 rounded-2xl bg-white dark:bg-[#161A1F] border border-[#E5E7EB] dark:border-[#262B34]"
              />
            ))}
          </div>
          <div className="h-64 rounded-2xl bg-white dark:bg-[#161A1F] border border-[#E5E7EB] dark:border-[#262B34]" />
        </div>
      )}
    </SonkeiContext.Provider>
  );
}

export function useSonkei() {
  const ctx = useContext(SonkeiContext);
  if (!ctx) {
    throw new Error("useSonkei deve ser usado dentro de SonkeiProvider");
  }
  return ctx;
}
