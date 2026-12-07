"use client";

import { useState } from "react";
import { Plus, Phone, Mail, Truck, Edit3, Trash2 } from "lucide-react";
import { useSonkei } from "@/lib/repositories/sonkei-store";
import type { CategoriaFornecedor, Fornecedor } from "@/lib/types/dominio";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { ConfirmModal, Modal } from "@/components/ui/modal";
import { formatarTelefoneBR } from "@/lib/utils";

const LABEL_CATEGORIA: Record<CategoriaFornecedor, string> = {
  tecidos: "Tecidos",
  eva: "E.V.A.",
  aviamentos: "Aviamentos",
  geral: "Geral",
};

export default function FornecedoresPage() {
  const { estado, salvarFornecedor, excluirFornecedor } = useSonkei();
  const fornecedores = estado.fornecedores || [];

  const [busca, setBusca] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState<string>("todas");
  const [modalAberto, setModalAberto] = useState(false);
  const [editando, setEditando] = useState<Fornecedor | null>(null);
  const [confirmExcluir, setConfirmExcluir] = useState<Fornecedor | null>(null);

  const [nome, setNome] = useState("");
  const [categoria, setCategoria] = useState<CategoriaFornecedor>("tecidos");
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");
  const [documento, setDocumento] = useState("");
  const [endereco, setEndereco] = useState("");
  const [observacoes, setObservacoes] = useState("");

  function abrirNovo() {
    setEditando(null);
    setNome("");
    setCategoria("tecidos");
    setTelefone("");
    setEmail("");
    setDocumento("");
    setEndereco("");
    setObservacoes("");
    setModalAberto(true);
  }

  function abrirEditar(f: Fornecedor) {
    setEditando(f);
    setNome(f.nome);
    setCategoria(f.categoria);
    setTelefone(formatarTelefoneBR(f.telefone));
    setEmail(f.email || "");
    setDocumento(f.documento || "");
    setEndereco(f.endereco || "");
    setObservacoes(f.observacoes || "");
    setModalAberto(true);
  }

  function handleSalvar(e: React.FormEvent) {
    e.preventDefault();
    salvarFornecedor({
      id: editando?.id,
      nome: nome.trim(),
      categoria,
      telefone: telefone.trim(),
      email: email.trim() || undefined,
      documento: documento.trim() || undefined,
      endereco: endereco.trim() || undefined,
      observacoes: observacoes.trim() || undefined,
    });
    setModalAberto(false);
  }

  const filtrados = fornecedores.filter((f) => {
    const matchCat =
      filtroCategoria === "todas" || f.categoria === filtroCategoria;
    const matchBusca =
      !busca.trim() ||
      f.nome.toLowerCase().includes(busca.toLowerCase()) ||
      f.telefone.includes(busca);
    return matchCat && matchBusca;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#111315]">
            Fornecedores
          </h1>
          <p className="text-xs sm:text-sm text-[#71717A] mt-0.5">
            Cadastre fornecedores por categoria para agilizar pedidos de reposição.
          </p>
        </div>
        <Button onClick={abrirNovo} className="w-full sm:w-auto">
          <Plus className="h-4 w-4" />
          Novo fornecedor
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5">
        <Input
          placeholder="Buscar fornecedor por nome ou telefone..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          className="sm:max-w-sm"
        />
        <Select
          value={filtroCategoria}
          onChange={(e) => setFiltroCategoria(e.target.value)}
          className="sm:max-w-[200px]"
        >
          <option value="todas">Todas as categorias</option>
          <option value="tecidos">Tecidos</option>
          <option value="eva">E.V.A.</option>
          <option value="aviamentos">Aviamentos</option>
          <option value="geral">Geral</option>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtrados.map((f) => (
          <Card key={f.id}>
            <CardContent className="p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-[#17212B] flex items-center gap-2">
                    <Truck className="h-4 w-4 text-[#A88332]" />
                    {f.nome}
                  </h3>
                  <Badge variant="outline" className="mt-1.5">
                    {LABEL_CATEGORIA[f.categoria]}
                  </Badge>
                </div>
                <button
                  type="button"
                  onClick={() => abrirEditar(f)}
                  className="p-1.5 rounded-lg text-[#5B6B7C] hover:bg-[#F4F6F8] cursor-pointer"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-1 text-xs text-[#5B6B7C]">
                <p className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5" />
                  {f.telefone ? formatarTelefoneBR(f.telefone) : "Sem telefone"}
                </p>
                {f.email && (
                  <p className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5" />
                    {f.email}
                  </p>
                )}
              </div>
              {f.observacoes && (
                <p className="text-xs text-[#5B6B7C] bg-[#F4F6F8] rounded-lg p-2.5">
                  {f.observacoes}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Modal
        aberto={modalAberto}
        aoFechar={() => setModalAberto(false)}
        titulo={editando ? "Editar Fornecedor" : "Novo Fornecedor"}
      >
        <form onSubmit={handleSalvar} className="space-y-4">
          <div>
            <Label>Nome / Razão Social</Label>
            <Input
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex.: Têxtil Brasil Ltda"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Categoria</Label>
              <Select
                value={categoria}
                onChange={(e) =>
                  setCategoria(e.target.value as CategoriaFornecedor)
                }
              >
                <option value="tecidos">Tecidos</option>
                <option value="eva">E.V.A.</option>
                <option value="aviamentos">Aviamentos</option>
                <option value="geral">Geral</option>
              </Select>
            </div>
            <div>
              <Label>WhatsApp / Telefone</Label>
              <Input
                required
                value={telefone}
                onChange={(e) => setTelefone(formatarTelefoneBR(e.target.value))}
                placeholder="(21) 99999-0000"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label>CNPJ / CPF (opcional)</Label>
              <Input
                value={documento}
                onChange={(e) => setDocumento(e.target.value)}
              />
            </div>
            <div>
              <Label>E-mail (opcional)</Label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>
          <div>
            <Label>Endereço / Cidade (opcional)</Label>
            <Input
              value={endereco}
              onChange={(e) => setEndereco(e.target.value)}
            />
          </div>
          <div>
            <Label>Observações</Label>
            <Textarea
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
            />
          </div>
          <div className="flex justify-between items-center gap-2 pt-2">
            {editando ? (
              <Button
                type="button"
                variant="destructive"
                onClick={() => setConfirmExcluir(editando)}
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
                onClick={() => setModalAberto(false)}
              >
                Cancelar
              </Button>
              <Button type="submit">Salvar Fornecedor</Button>
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        aberto={Boolean(confirmExcluir)}
        aoFechar={() => setConfirmExcluir(null)}
        aoConfirmar={() => {
          if (confirmExcluir) {
            excluirFornecedor(confirmExcluir.id);
            setModalAberto(false);
          }
        }}
        titulo="Excluir fornecedor"
        mensagem={`Tem certeza que deseja excluir o fornecedor "${confirmExcluir?.nome}"?`}
      />
    </div>
  );
}
