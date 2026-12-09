import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { ConfiguracaoProducao, OrdemProducao } from "@/lib/types/dominio";
import {
  TABELA_MEDIDAS,
  obterRegraMaterialPorCor,
} from "@/lib/calculo/motor-producao";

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

export function gerarEtiquetaPdf(op: OrdemProducao) {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: [100, 50],
  });

  doc.setDrawColor(17, 19, 21);
  doc.setLineWidth(0.4);
  doc.rect(3, 3, 94, 44);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(168, 131, 50);
  doc.text("SONKEI BRAZILIAN JIU-JITSU", 50, 10, { align: "center" });

  doc.setFontSize(12);
  doc.setTextColor(17, 19, 21);
  doc.text(op.clienteNome, 50, 18, { align: "center", maxWidth: 88 });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(90, 98, 106);
  const subtitulo = op.loteLabel ? `${op.numero} • ${op.loteLabel}` : op.numero;
  doc.text(subtitulo, 50, 24, { align: "center" });

  doc.setDrawColor(220, 227, 234);
  doc.line(8, 27, 92, 27);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(17, 19, 21);
  const resumoItens = op.itens
    .map((it) => `${it.quantidade}x ${it.cor} (${it.tamanho})`)
    .join("  |  ");
  doc.text(resumoItens, 50, 34, { align: "center", maxWidth: 86 });

  doc.save(`Etiqueta-${op.numero}.pdf`);
}

export async function gerarFichaCortePdf(
  op: OrdemProducao,
  configuracoes: ConfiguracaoProducao
) {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const logoBase64 = await carregarLogoBase64();

  // Faixa dourada superior da marca SONKEI
  doc.setFillColor(168, 131, 50);
  doc.rect(0, 0, pageWidth, 3, "F");

  if (logoBase64) {
    doc.addImage(logoBase64, "PNG", 14, 8, 48, 17);
  } else {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(17, 19, 21);
    doc.text("SONKEI", 14, 20);
  }

  // Título à direita
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(17, 19, 21);
  doc.text("FICHA DE CORTE E COSTURA", pageWidth - 14, 15, { align: "right" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(168, 131, 50);
  const tituloOp = op.loteLabel ? `${op.numero} • ${op.loteLabel}` : op.numero;
  doc.text(tituloOp, pageWidth - 14, 22, { align: "right" });

  // Linha divisória
  doc.setDrawColor(229, 231, 235);
  doc.setLineWidth(0.3);
  doc.line(14, 29, pageWidth - 14, 29);

  // Bloco de resumo da OP
  const totalPecas = op.itens.reduce((acc, it) => acc + it.quantidade, 0);
  doc.setFillColor(249, 250, 251);
  doc.setDrawColor(229, 231, 235);
  doc.roundedRect(14, 33, pageWidth - 28, 16, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(113, 113, 122);
  doc.text("CLIENTE", 18, 39);
  doc.text("PRIORIDADE", 130, 39);
  doc.text("PRAZO DE ENTREGA", 185, 39);
  doc.text("TOTAL DE FAIXAS", pageWidth - 18, 39, { align: "right" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(17, 19, 21);
  doc.text(op.clienteNome, 18, 45);
  doc.text(op.prioridade.toUpperCase(), 130, 45);
  doc.text(op.prazoEntrega || "A definir", 185, 45);
  doc.text(`${totalPecas} un`, pageWidth - 18, 45, { align: "right" });

  const linhas = op.itens.map((it) => {
    const medida = TABELA_MEDIDAS.find((m) => m.tamanho === it.tamanho);
    const medidaFinal = medida?.medidaFinalM ?? 2.8;
    const corteTecidoM = (
      medidaFinal +
      configuracoes.margemCorteTecidoCm / 100
    ).toFixed(2);
    const corteEvaM = (
      medidaFinal +
      configuracoes.margemCorteEvaCm / 100
    ).toFixed(2);
    const regra = obterRegraMaterialPorCor(it.cor);

    return [
      it.cor,
      it.tamanho,
      `${it.quantidade} un`,
      `${regra.nomeTecido} (${corteTecidoM} m/un)`,
      `${regra.nomeEva} (${corteEvaM} m/un)`,
      `${configuracoes.grauzeiraCorteLarguraCm}x${configuracoes.grauzeiraCorteComprimentoCm} cm`,
    ];
  });

  autoTable(doc, {
    startY: 54,
    margin: { left: 14, right: 14 },
    head: [["Cor", "Tam.", "Qtd.", "Tecido (Corte)", "EVA (Corte)", "Grauzeira"]],
    body: linhas,
    styles: {
      fontSize: 9.5,
      cellPadding: 3.5,
      textColor: [17, 19, 21],
      lineColor: [229, 231, 235],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: [17, 19, 21],
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    alternateRowStyles: {
      fillColor: [249, 250, 251],
    },
  });

  doc.save(`Ficha-Corte-${op.numero}.pdf`);
}
