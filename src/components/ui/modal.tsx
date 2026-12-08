"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

interface ModalProps {
  aberto: boolean;
  aoFechar: () => void;
  titulo: string;
  descricao?: string;
  children: React.ReactNode;
  larguraMaxima?: string;
}

export function Modal({
  aberto,
  aoFechar,
  titulo,
  descricao,
  children,
  larguraMaxima = "max-w-xl",
}: ModalProps) {
  if (!aberto || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-3 sm:p-4 backdrop-blur-sm">
      <div
        className={`w-full ${larguraMaxima} max-h-[92vh] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden rounded-2xl bg-white shadow-xl border border-[#DCE3EA]`}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between border-b border-[#F4F4F5] bg-white px-5 py-3.5">
          <div>
            <h2 className="text-base font-bold text-[#17212B]">{titulo}</h2>
            {descricao && (
              <p className="text-xs text-[#5B6B7C] mt-0.5">{descricao}</p>
            )}
          </div>
          <button
            type="button"
            onClick={aoFechar}
            className="rounded-lg p-1 text-[#5B6B7C] hover:bg-[#F4F6F8] cursor-pointer"
            aria-label="Fechar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-4 sm:p-5">{children}</div>
      </div>
    </div>,
    document.body
  );
}

interface ConfirmModalProps {
  aberto: boolean;
  aoFechar: () => void;
  aoConfirmar: () => void;
  titulo: string;
  mensagem: string;
  textoConfirmar?: string;
}

export function ConfirmModal({
  aberto,
  aoFechar,
  aoConfirmar,
  titulo,
  mensagem,
  textoConfirmar = "Sim, excluir",
}: ConfirmModalProps) {
  if (!aberto || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl bg-white shadow-xl border border-[#DCE3EA] p-5 space-y-4">
        <div className="space-y-1">
          <h3 className="text-base font-bold text-[#111315]">{titulo}</h3>
          <p className="text-sm text-[#71717A]">{mensagem}</p>
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={aoFechar}
            className="h-9 px-4 rounded-xl border border-[#E5E7EB] bg-white text-sm font-medium text-[#111315] hover:bg-[#F9FAFB] cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => {
              aoConfirmar();
              aoFechar();
            }}
            className="h-9 px-4 rounded-xl bg-[#DC2626] text-white text-sm font-medium hover:bg-[#B91C1C] cursor-pointer"
          >
            {textoConfirmar}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
