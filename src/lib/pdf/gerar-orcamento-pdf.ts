import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { Orcamento } from "@/lib/types/dominio";
import { formatarData, formatarMoeda, formatarTelefoneBR } from "@/lib/utils";

async function carregarLogoBase64(): Promise<string | null> {
  try {
    const res = await fetch("/images/logo-sonkei.png");
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function gerarOrcamentoPdf(orcamento: Orcamento): Promise<void> {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

  // Cabeçalho Claro Minimalista SONKEI (contraste perfeito para logo preta)
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, 210, 34, "F");

  // Linha dourada fina
  doc.setFillColor(168, 131, 50); // #A88332
  doc.rect(14, 34, 182, 0.8, "F");

  const logoBase64 = await carregarLogoBase64();
  if (logoBase64) {
    doc.addImage(logoBase64, "PNG", 14, 7, 56, 20);
  } else {
    doc.setTextColor(17, 19, 21);
    doc.setFontSize(18);
    doc.text("SONKEI — Brazilian Jiu-Jitsu", 14, 20);
  }

  doc.setTextColor(17, 19, 21);
  doc.setFontSize(13);
  doc.text(`ORÇAMENTO ${orcamento.numero}`, 196, 15, { align: "right" });
  doc.setFontSize(9);
  doc.setTextColor(113, 113, 122);
  doc.text(`Emissão: ${formatarData(orcamento.criadoEm)}`, 196, 22, {
    align: "right",
  });
  doc.text(`Validade: ${orcamento.validadeDias} dias`, 196, 28, {
    align: "right",
  });

  // Dados do cliente
  doc.setTextColor(23, 33, 43);
  doc.setFontSize(11);
  doc.text("Dados do Cliente", 14, 46);
  doc.setFontSize(10);
  doc.setTextColor(91, 107, 124);
  doc.text(`Cliente: ${orcamento.clienteNome}`, 14, 52);
  if (orcamento.clienteTelefone) {
    doc.text(
      `WhatsApp / Telefone: ${formatarTelefoneBR(orcamento.clienteTelefone)}`,
      14,
      58
    );
  }
  if (orcamento.formaPagamento) {
    doc.text(`Forma de Pagamento: ${orcamento.formaPagamento}`, 196, 58, {
      align: "right",
    });
  }

  // Tabela de itens
  const subtotal = orcamento.itens.reduce(
    (acc, item) => acc + item.quantidade * item.precoUnitario,
    0
  );
  const totalFinal = Math.max(0, subtotal - (orcamento.desconto || 0));

  autoTable(doc, {
    startY: 66,
    head: [["Cor da Faixa", "Tamanho", "Qtd.", "Valor Unit.", "Subtotal"]],
    body: orcamento.itens.map((item) => [
      item.cor,
      item.tamanho,
      String(item.quantidade),
      formatarMoeda(item.precoUnitario),
      formatarMoeda(item.quantidade * item.precoUnitario),
    ]),
    headStyles: {
      fillColor: [23, 33, 43],
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    alternateRowStyles: { fillColor: [244, 246, 248] },
    styles: { fontSize: 10, cellPadding: 3.5 },
  });

  const finalY =
    (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable
      ?.finalY || 120;

  doc.setFontSize(10);
  doc.setTextColor(91, 107, 124);
  doc.text(`Subtotal: ${formatarMoeda(subtotal)}`, 196, finalY + 10, {
    align: "right",
  });
  if (orcamento.desconto > 0) {
    doc.text(
      `Desconto: - ${formatarMoeda(orcamento.desconto)}`,
      196,
      finalY + 16,
      { align: "right" }
    );
  }
  doc.setFontSize(13);
  doc.setTextColor(23, 33, 43);
  doc.text(
    `TOTAL: ${formatarMoeda(totalFinal)}`,
    196,
    finalY + (orcamento.desconto > 0 ? 24 : 18),
    { align: "right" }
  );

  if (orcamento.observacoes) {
    doc.setFontSize(10);
    doc.setTextColor(23, 33, 43);
    doc.text("Observações:", 14, finalY + 34);
    doc.setFontSize(9);
    doc.setTextColor(91, 107, 124);
    doc.text(orcamento.observacoes, 14, finalY + 40, { maxWidth: 182 });
  }

  doc.save(`${orcamento.numero}.pdf`);
}

export function montarLinkWhatsApp(orcamento: Orcamento): string {
  const subtotal = orcamento.itens.reduce(
    (acc, item) => acc + item.quantidade * item.precoUnitario,
    0
  );
  const totalFinal = Math.max(0, subtotal - (orcamento.desconto || 0));

  const linhasItens = orcamento.itens
    .map(
      (i) =>
        `• ${i.quantidade}x Faixa ${i.cor} (${i.tamanho}) — ${formatarMoeda(
          i.precoUnitario
        )}/un`
    )
    .join("\n");

  const mensagem = [
    `*SONKEI Brazilian Jiu-Jitsu*`,
    `Olá, ${orcamento.clienteNome}! Segue o orçamento *${orcamento.numero}*:`,
    "",
    linhasItens,
    "",
    orcamento.desconto > 0
      ? `Desconto: ${formatarMoeda(orcamento.desconto)}`
      : null,
    `*Total: ${formatarMoeda(totalFinal)}*`,
    orcamento.formaPagamento ? `Pagamento: ${orcamento.formaPagamento}` : null,
    `Validade: ${orcamento.validadeDias} dias`,
    orcamento.observacoes ? `\nObs.: ${orcamento.observacoes}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  const foneLimpo = (orcamento.clienteTelefone || "").replace(/\D/g, "");
  const numero = foneLimpo.startsWith("55")
    ? foneLimpo
    : foneLimpo
    ? `55${foneLimpo}`
    : "";

  return `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;
}
