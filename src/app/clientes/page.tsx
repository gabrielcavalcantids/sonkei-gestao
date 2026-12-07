"use client";

import { useState } from "react";
import { Plus, Phone, Mail, Building2, Edit3, Trash2 } from "lucide-react";
import { useSonkei } from "@/lib/repositories/sonkei-store";
import { formatarTelefoneBR } from "@/lib/utils";
import type { Cliente, TipoCliente } from "@/lib/types/dominio";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { ConfirmModal, Modal } from "@/components/ui/modal";

const LABEL_TIPO: Record<TipoCliente, string> = {
  academia: "Academia",
  revendedor: "Revendedor",
  cliente_final: "Cliente Final",
};

export default function ClientesPage() {
  const { estado, salvarCliente, excluirCliente } = useSonkei();
  const [busca, setBusca] = useState("");
  const [modalAberto, setModalAberto] = useState(false);
  const [editando, setEditando] = useState<Cliente | null>(null);
  const [confirmExcluirCli, setConfirmExcluirCli] = useState<Cliente | null>(null);

  const [nome, setNome] = useState("");
  const [tipo, setTipo] = useState<TipoCliente>("academia");
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");
  const [documento, setDocumento] = useState("");
  const [responsavel, setResponsavel] = useState("");
  const [endereco, setEndereco] = useState("");
  const [observacoes, setObservacoes] = useState("");

  function abrirNovo() {
    setEditando(null);
    setNome("");
    setTipo("academia");
    setTelefone("");
    setEmail("");
    setDocumento("");
    setResponsavel("");
    setEndereco("");
    setObservacoes("");
    setModalAberto(true);
  }

  function abrirEditar(c: Cliente) {
    setEditando(c);
    setNome(c.nome);
    setTipo(c.tipo);
    setTelefone(formatarTelefoneBR(c.telefone));
    setEmail(c.email || "");
    setDocumento(c.documento || "");
    setResponsavel(c.responsavel || "");
    setEndereco(c.endereco || "");
    setObservacoes(c.observacoes || "");
    setModalAberto(true);
  }

  function handleSalvar(e: React.FormEvent) {
    e.preventDefault();
    salvarCliente({
      id: editando?.id,
      nome: nome.trim(),
      tipo,
      telefone: telefone.trim(),
      email: email.trim() || undefined,
      documento: documento.trim() || undefined,
      responsavel: responsavel.trim() || undefined,
      endereco: endereco.trim() || undefined,
      observacoes: observacoes.trim() || undefined,
    });
    setModalAberto(false);
  }

  const filtrados = estado.clientes.filter(
    (c) =>
      !busca.trim() ||
      c.nome.toLowerCase().includes(busca.toLowerCase()) ||
      c.telefone.includes(busca)
  );

  const academias = estado.clientes.filter((c) => c.tipo === "academia").length;
  const revendedores = estado.clientes.filter((c) => c.tipo === "revendedor").length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#17212B]">Clientes</h1>
          <p className="text-sm text-[#5B6B7C]">
            Gerencie academias, revendedores e parceiros.
          </p>
        </div>
        <Button onClick={abrirNovo} className="w-full sm:w-auto">
          <Plus className="h-4 w-4" />
          Novo cliente
        </Button>
      </div>

      {/* 3 Contadores (Referência 2) */}
      <div className="grid grid-cols-3 gap-2.5">
        <Card>
          <CardContent className="p-3.5 text-center">
            <p className="text-[11px] text-[#5B6B7C]">Total</p>
            <p className="text-2xl font-bold text-[#17212B] mt-0.5">
              {estado.clientes.length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3.5 text-center">
            <p className="text-[11px] text-[#5B6B7C]">Academias</p>
            <p className="text-2xl font-bold text-[#17212B] mt-0.5">
              {academias}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3.5 text-center">
            <p className="text-[11px] text-[#5B6B7C]">Revendedores</p>
            <p className="text-2xl font-bold text-[#17212B] mt-0.5">
              {revendedores}
            </p>
          </CardContent>
        </Card>
      </div>

      <Input
        placeholder="Buscar cliente por nome ou telefone..."
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
        className="sm:max-w-sm"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtrados.map((cliente) => (
          <Card key={cliente.id}>
            <CardContent className="p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-[#17212B] flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-[#B8923A]" />
                    {cliente.nome}
                  </h3>
                  <Badge variant="outline" className="mt-1.5">
                    {LABEL_TIPO[cliente.tipo]}
                  </Badge>
                </div>
                <button
                  type="button"
                  onClick={() => abrirEditar(cliente)}
                  className="p-1.5 rounded-lg text-[#5B6B7C] hover:bg-[#F4F6F8] cursor-pointer"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-1 text-xs text-[#5B6B7C]">
                <p className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5" />
                  {cliente.telefone ? formatarTelefoneBR(cliente.telefone) : "Sem telefone"}
                </p>
                {cliente.email && (
                  <p className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5" />
                    {cliente.email}
                  </p>
                )}
              </div>
              {cliente.observacoes && (
                <p className="text-xs text-[#5B6B7C] bg-[#F4F6F8] rounded-lg p-2.5">
                  {cliente.observacoes}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Modal
        aberto={modalAberto}
        aoFechar={() => setModalAberto(false)}
        titulo={editando ? "Editar Cliente" : "Novo Cliente"}
      >
        <form onSubmit={handleSalvar} className="space-y-3">
          <div>
            <Label>Nome / Razão Social</Label>
            <Input
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex.: Academia Checkmat Paulista"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Tipo</Label>
              <Select
                value={tipo}
                onChange={(e) => setTipo(e.target.value as TipoCliente)}
              >
                <option value="academia">Academia</option>
                <option value="revendedor">Revendedor</option>
                <option value="cliente_final">Cliente Final</option>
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
                placeholder="00.000.000/0001-00"
              />
            </div>
            <div>
              <Label>Responsável (opcional)</Label>
              <Input
                value={responsavel}
                onChange={(e) => setResponsavel(e.target.value)}
                placeholder="Nome do contato"
              />
            </div>
          </div>
          <div>
            <Label>Endereço / Cidade (opcional)</Label>
            <Input
              value={endereco}
              onChange={(e) => setEndereco(e.target.value)}
              placeholder="Rua, nº, bairro, cidade - UF"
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
          <div>
            <Label>Observações</Label>
            <Textarea
              className="min-h-[60px]"
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
            />
          </div>
          <div className="flex justify-between items-center gap-2 pt-2">
            {editando ? (
              <Button
                type="button"
                variant="destructive"
                onClick={() => setConfirmExcluirCli(editando)}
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
              <Button type="submit">Salvar Cliente</Button>
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        aberto={Boolean(confirmExcluirCli)}
        aoFechar={() => setConfirmExcluirCli(null)}
        aoConfirmar={() => {
          if (confirmExcluirCli) {
            excluirCliente(confirmExcluirCli.id);
            setModalAberto(false);
          }
        }}
        titulo="Excluir cliente"
        mensagem={`Tem certeza que deseja excluir o cliente "${confirmExcluirCli?.nome}"?`}
      />
    </div>
  );
}
