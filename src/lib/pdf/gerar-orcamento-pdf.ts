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

  // 1. Topo: Logo à esquerda + Dados SONKEI à direita
  const logoBase64 = await carregarLogoBase64();
  if (logoBase64) {
    doc.addImage(logoBase64, "PNG", 14, 10, 56, 20);
  } else {
    doc.setTextColor(17, 19, 21);
    doc.setFontSize(18);
    doc.text("SONKEI", 14, 22);
  }

  doc.setTextColor(17, 19, 21);
  doc.setFontSize(11);
  doc.text("SONKEI — Brazilian Jiu-Jitsu", 196, 15, { align: "right" });
  doc.setFontSize(9);
  doc.setTextColor(113, 113, 122);
  doc.text("Confecção Especializada de Faixas", 196, 21, { align: "right" });
  doc.text("WhatsApp / Instagram: @sonkeibjj", 196, 26, { align: "right" });

  // 2. Bloco cinza claro arredondado: Dados do Cliente & Cotação
  doc.setFillColor(244, 244, 245); // #F4F4F5
  doc.roundedRect(14, 36, 182, 26, 3, 3, "F");

  doc.setFontSize(10);
  doc.setTextColor(17, 19, 21);
  doc.text(`Cliente: ${orcamento.clienteNome}`, 18, 44);
  if (orcamento.clienteTelefone) {
    doc.text(
      `Telefone: ${formatarTelefoneBR(orcamento.clienteTelefone)}`,
      18,
      51
    );
  }
  doc.text(
    `Prazo de Produção: ${orcamento.prazoProducao || "A combinar"}`,
    18,
    58
  );

  doc.text(`Orçamento nº: ${orcamento.numero}`, 192, 44, { align: "right" });
  doc.text(`Data: ${formatarData(orcamento.criadoEm)}`, 192, 51, {
    align: "right",
  });
  doc.text(`Validade: ${orcamento.validadeDias} dias`, 192, 58, {
    align: "right",
  });

  // 3. Tabela gradeada de itens
  const subtotal = orcamento.itens.reduce(
    (acc, item) => acc + item.quantidade * item.precoUnitario,
    0
  );
  const totalFinal = Math.max(0, subtotal - (orcamento.desconto || 0));

  autoTable(doc, {
    startY: 68,
    theme: "grid",
    head: [["Qtd.", "Discriminação do Produto", "V. Unit.", "Total"]],
    body: orcamento.itens.map((item) => [
      `${item.quantidade} un`,
      `Faixa ${item.cor} — Tamanho ${item.tamanho}`,
      formatarMoeda(item.precoUnitario),
      formatarMoeda(item.quantidade * item.precoUnitario),
    ]),
    headStyles: {
      fillColor: [228, 228, 231],
      textColor: [17, 19, 21],
      fontStyle: "bold",
      lineColor: [161, 161, 170],
      lineWidth: 0.2,
    },
    styles: {
      fontSize: 10,
      cellPadding: 3.5,
      lineColor: [161, 161, 170],
      lineWidth: 0.2,
      textColor: [17, 19, 21],
    },
    columnStyles: {
      0: { halign: "center", cellWidth: 22 },
      2: { halign: "right", cellWidth: 32 },
      3: { halign: "right", cellWidth: 34 },
    },
  });

  const finalY =
    (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable
      ?.finalY || 120;
  const baseY = finalY + 8;

  // 4. Rodapé em 2 colunas: Observações (esquerda) + Total & Pagamento (direita)
  doc.setFillColor(244, 244, 245);
  doc.rect(14, baseY, 96, 36, "F");
  doc.setFontSize(9);
  doc.setTextColor(113, 113, 122);
  doc.text("OBSERVAÇÕES", 18, baseY + 7);
  doc.setTextColor(17, 19, 21);
  doc.text(
    orcamento.observacoes || "Faixas confeccionadas conforme padrão SONKEI.",
    18,
    baseY + 14,
    { maxWidth: 88 }
  );

  // Coluna direita: TOTAL R$ + Forma de pagamento
  doc.setFillColor(228, 228, 231);
  doc.rect(116, baseY, 80, 10, "F");
  doc.setFontSize(11);
  doc.setTextColor(17, 19, 21);
  doc.text("TOTAL", 120, baseY + 6.8);
  doc.text(formatarMoeda(totalFinal), 192, baseY + 6.8, { align: "right" });

  doc.setFontSize(9);
  doc.setTextColor(113, 113, 122);
  if (orcamento.desconto > 0) {
    doc.text(
      `Desconto aplicado: - ${formatarMoeda(orcamento.desconto)}`,
      116,
      baseY + 17
    );
  }
  doc.setTextColor(17, 19, 21);
  doc.text(
    `Pagamento: ${orcamento.formaPagamento || "A combinar"}`,
    116,
    baseY + (orcamento.desconto > 0 ? 24 : 18)
  );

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
    orcamento.prazoProducao ? `Prazo de produção: ${orcamento.prazoProducao}` : null,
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
