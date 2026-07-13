/**
 * 🌻 Diagnostic PDF Generator — Instituto Felicidade para Todos
 *
 * Gera relatórios PDF científicos individualizados para:
 *  • PERMA+V Profiler  (Butler & Kern, 2016)
 *  • FIB Escolar       (Furtado, 2020)
 *  • VIA Strengths     (Peterson & Seligman, 2004)
 *
 * Princípios deste motor (ver docs/ai/diagnostic-pdf-master-prompt.md):
 *  1. Determinístico   — mesmo input ⇒ mesmo PDF.
 *  2. Anti-alucinação  — apenas dados do input + bandas pré-definidas.
 *  3. Narrativa em 1ª pessoa do avatar, em pt-BR, empática.
 *  4. Identidade visual Instituto Felicidade para Todos.
 *
 * Engine version: diagnostic-pdf@1.0.0
 */

import jsPDF from 'jspdf';

export const REPORT_ENGINE_VERSION = 'diagnostic-pdf@1.0.0';

// ────────────────────────────────────────────────
// BRAND
// ────────────────────────────────────────────────
const BRAND = {
  magenta: [218, 37, 125] as [number, number, number],
  cyan: [0, 174, 219] as [number, number, number],
  yellow: [255, 198, 0] as [number, number, number],
  orange: [255, 143, 28] as [number, number, number],
  lime: [165, 207, 57] as [number, number, number],
  green: [0, 166, 81] as [number, number, number],
  ink: [33, 37, 41] as [number, number, number],
  body: [70, 75, 82] as [number, number, number],
  mute: [140, 145, 152] as [number, number, number],
  hair: [228, 230, 234] as [number, number, number],
  cream: [253, 251, 246] as [number, number, number],
};

// Score bands — única fonte de verdade qualitativa (anti-alucinação)
const BANDS = [
  { min: 1.0, max: 2.49, label: 'Em Desenvolvimento', emoji: '🌱', color: [220, 90, 75] as [number, number, number] },
  { min: 2.5, max: 3.49, label: 'Moderado',           emoji: '🌿', color: [240, 175, 30] as [number, number, number] },
  { min: 3.5, max: 4.49, label: 'Desenvolvido',       emoji: '🌳', color: [60, 170, 100] as [number, number, number] },
  { min: 4.5, max: 5.0,  label: 'Florescendo',        emoji: '🌸', color: [50, 145, 220] as [number, number, number] },
];

function getBand(score: number) {
  return BANDS.find(b => score >= b.min && score <= b.max) ?? BANDS[0];
}

// ────────────────────────────────────────────────
// INPUT CONTRACT
// ────────────────────────────────────────────────
export interface DiagnosticPdfInput {
  user: {
    fullName: string;
    email?: string;
    schoolName?: string;
    userId: string;
  };
  avatar: {
    name: string;             // AlegrIA / FIBia / LilIA
    surveyId: string;         // perma-pro / fib-corp / via-strengths
    surveyTitle: string;      // "PERMA+V Profiler"
    methodology: string;      // "Butler & Kern (2016)"
  };
  scores: Record<string, number>;
  overallScore: number;
  maxScore: number;           // 4 ou 5
  factors: Array<{
    key: string;
    name: string;             // "Emoções Positivas"
    description: string;
    score: number;
    tips: string[];
  }>;
  aiReport?: string;          // markdown opcional
  references: Array<{ author: string; year: number; title: string }>;
  generatedAt: Date;
}

// ────────────────────────────────────────────────
// HELPERS
// ────────────────────────────────────────────────
const PAGE = { w: 210, h: 297, margin: 18 } as const;

function setFill(doc: jsPDF, c: [number, number, number]) { doc.setFillColor(c[0], c[1], c[2]); }
function setText(doc: jsPDF, c: [number, number, number]) { doc.setTextColor(c[0], c[1], c[2]); }
function setDraw(doc: jsPDF, c: [number, number, number]) { doc.setDrawColor(c[0], c[1], c[2]); }

function wrap(doc: jsPDF, text: string, maxWidth: number): string[] {
  return doc.splitTextToSize(text, maxWidth) as string[];
}

function ensureSpace(doc: jsPDF, y: number, needed: number, addFooter: () => void): number {
  if (y + needed > PAGE.h - 22) {
    addFooter();
    doc.addPage();
    return PAGE.margin + 8;
  }
  return y;
}

// Sanitiza markdown para PDF (remove ##, **, links, html)
function stripMarkdown(md: string): string {
  return md
    .replace(/!\[[^\]]*]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\*(.+?)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^[->]\s+/gm, '• ')
    .trim();
}

// Carta em 1ª pessoa do avatar — TEMPLATE DETERMINÍSTICO (sem IA)
function buildAvatarLetter(input: DiagnosticPdfInput): string[] {
  const firstName = input.user.fullName.trim().split(/\s+/)[0] || 'amigo(a)';
  const top = [...input.factors].sort((a, b) => b.score - a.score)[0];
  const focus = [...input.factors].sort((a, b) => a.score - b.score)[0];
  const overallBand = getBand(input.overallScore);

  return [
    `Olá, ${firstName}! Aqui é a ${input.avatar.name} 🌻`,
    ``,
    `Quando olhei para as suas respostas no ${input.avatar.surveyTitle}, percebi algo bonito: você reservou um tempo para escutar a si mesmo(a) — e isso, por si só, já é um ato de cuidado.`,
    ``,
    `O seu indicador geral ficou em ${input.overallScore.toFixed(2)}/${input.maxScore.toFixed(1)}, o que se traduz, dentro da metodologia ${input.avatar.methodology}, como "${overallBand.label}" ${overallBand.emoji}.`,
    ``,
    top ? `Vejo que ${top.name} aparece como uma das suas dimensões mais vivas neste momento — ${top.score.toFixed(2)}/${input.maxScore.toFixed(1)}. Isso é uma força que merece ser celebrada e compartilhada.` : '',
    ``,
    focus && focus.key !== top?.key ? `Por outro lado, ${focus.name} (${focus.score.toFixed(2)}/${input.maxScore.toFixed(1)}) aparece como um convite gentil ao olhar — não como falha, mas como horizonte de crescimento.` : '',
    ``,
    `Nas próximas páginas, você encontra cada dimensão explicada com calma, com sugestões práticas extraídas do nosso ecossistema científico. Lembre-se: os números aqui são fotografias de hoje, não sentenças sobre o amanhã.`,
    ``,
    `Com carinho,`,
    `${input.avatar.name} · Avatar do Instituto Felicidade para Todos`,
  ].filter(Boolean);
}

// ────────────────────────────────────────────────
// PAGE BUILDERS
// ────────────────────────────────────────────────
function drawCover(doc: jsPDF, input: DiagnosticPdfInput) {
  // Fundo gradiente (faixas horizontais)
  setFill(doc, BRAND.magenta); doc.rect(0, 0, PAGE.w, 70, 'F');
  setFill(doc, BRAND.orange);  doc.rect(0, 70, PAGE.w, 14, 'F');
  setFill(doc, BRAND.yellow);  doc.rect(0, 84, PAGE.w, 8, 'F');
  setFill(doc, BRAND.cream);   doc.rect(0, 92, PAGE.w, PAGE.h - 92, 'F');

  // Selo girassol estilizado (círculos concêntricos)
  setFill(doc, BRAND.yellow); doc.circle(PAGE.w - 30, 35, 12, 'F');
  setFill(doc, BRAND.orange); doc.circle(PAGE.w - 30, 35, 7, 'F');
  setFill(doc, BRAND.magenta); doc.circle(PAGE.w - 30, 35, 3, 'F');

  // Título
  setText(doc, [255, 255, 255]);
  doc.setFont('helvetica', 'bold').setFontSize(11);
  doc.text('INSTITUTO FELICIDADE PARA TODOS', PAGE.margin, 22);
  doc.setFontSize(9).setFont('helvetica', 'normal');
  doc.text('Game da Felicidade · Missão Escola Viva', PAGE.margin, 28);

  doc.setFont('helvetica', 'bold').setFontSize(26);
  const titleLines = wrap(doc, 'Relatório Pessoal de Florescimento', PAGE.w - PAGE.margin * 2 - 30);
  titleLines.forEach((ln, i) => doc.text(ln, PAGE.margin, 46 + i * 9));

  // Card central
  setFill(doc, [255, 255, 255]);
  doc.roundedRect(PAGE.margin, 110, PAGE.w - PAGE.margin * 2, 110, 6, 6, 'F');

  setText(doc, BRAND.mute);
  doc.setFont('helvetica', 'normal').setFontSize(9);
  doc.text('PARA', PAGE.margin + 10, 124);

  setText(doc, BRAND.ink);
  doc.setFont('helvetica', 'bold').setFontSize(20);
  doc.text(input.user.fullName, PAGE.margin + 10, 134);

  if (input.user.schoolName) {
    setText(doc, BRAND.body);
    doc.setFont('helvetica', 'normal').setFontSize(11);
    doc.text(input.user.schoolName, PAGE.margin + 10, 142);
  }

  // Linha divisória
  setDraw(doc, BRAND.hair); doc.setLineWidth(0.3);
  doc.line(PAGE.margin + 10, 150, PAGE.w - PAGE.margin - 10, 150);

  // Instrumento + metodologia
  setText(doc, BRAND.mute); doc.setFontSize(8); doc.setFont('helvetica', 'bold');
  doc.text('INSTRUMENTO', PAGE.margin + 10, 160);
  setText(doc, BRAND.ink); doc.setFontSize(13); doc.setFont('helvetica', 'bold');
  doc.text(input.avatar.surveyTitle, PAGE.margin + 10, 167);

  setText(doc, BRAND.mute); doc.setFontSize(8); doc.setFont('helvetica', 'bold');
  doc.text('METODOLOGIA', PAGE.margin + 10, 178);
  setText(doc, BRAND.body); doc.setFontSize(10); doc.setFont('helvetica', 'normal');
  doc.text(input.avatar.methodology, PAGE.margin + 10, 184);

  setText(doc, BRAND.mute); doc.setFontSize(8); doc.setFont('helvetica', 'bold');
  doc.text('AVATAR-MENTOR(A)', PAGE.margin + 10, 195);
  setText(doc, BRAND.magenta); doc.setFontSize(11); doc.setFont('helvetica', 'bold');
  doc.text(input.avatar.name, PAGE.margin + 10, 201);

  setText(doc, BRAND.mute); doc.setFontSize(8); doc.setFont('helvetica', 'bold');
  doc.text('GERADO EM', PAGE.margin + 10, 212);
  setText(doc, BRAND.body); doc.setFontSize(10); doc.setFont('helvetica', 'normal');
  doc.text(input.generatedAt.toLocaleString('pt-BR', { dateStyle: 'long', timeStyle: 'short' }), PAGE.margin + 10, 218);

  // Score destaque
  const band = getBand(input.overallScore);
  setFill(doc, band.color);
  doc.roundedRect(PAGE.margin, 235, PAGE.w - PAGE.margin * 2, 36, 5, 5, 'F');
  setText(doc, [255, 255, 255]);
  doc.setFontSize(9).setFont('helvetica', 'bold');
  doc.text('ÍNDICE GERAL DE FLORESCIMENTO', PAGE.margin + 8, 246);
  doc.setFontSize(28);
  doc.text(`${input.overallScore.toFixed(2)} / ${input.maxScore.toFixed(1)}`, PAGE.margin + 8, 263);
  doc.setFontSize(13);
  doc.text(`${band.emoji} ${band.label}`, PAGE.w - PAGE.margin - 8, 263, { align: 'right' });

  // Disclaimer LGPD
  setText(doc, BRAND.mute);
  doc.setFontSize(7).setFont('helvetica', 'italic');
  const disc = wrap(doc,
    'Este relatório contém dados pessoais sensíveis protegidos pela LGPD (Lei 13.709/2018). Não compartilhe sem o seu consentimento. As interpretações aqui apresentadas têm finalidade pedagógica e de autoconhecimento, não substituindo avaliação clínica ou psicológica profissional.',
    PAGE.w - PAGE.margin * 2,
  );
  disc.forEach((ln, i) => doc.text(ln, PAGE.margin, PAGE.h - 14 + i * 3));
}

function drawHeader(doc: jsPDF, title: string, subtitle: string) {
  setFill(doc, BRAND.magenta); doc.rect(0, 0, PAGE.w, 4, 'F');
  setText(doc, BRAND.ink);
  doc.setFont('helvetica', 'bold').setFontSize(16);
  doc.text(title, PAGE.margin, 18);
  setText(doc, BRAND.mute);
  doc.setFont('helvetica', 'normal').setFontSize(9);
  doc.text(subtitle, PAGE.margin, 24);
  setDraw(doc, BRAND.hair); doc.setLineWidth(0.3);
  doc.line(PAGE.margin, 28, PAGE.w - PAGE.margin, 28);
}

function drawFooter(doc: jsPDF, pageNum: number, totalPages: number, input: DiagnosticPdfInput) {
  setDraw(doc, BRAND.hair); doc.setLineWidth(0.2);
  doc.line(PAGE.margin, PAGE.h - 14, PAGE.w - PAGE.margin, PAGE.h - 14);
  setText(doc, BRAND.mute);
  doc.setFont('helvetica', 'normal').setFontSize(7);
  doc.text(
    `© Instituto Felicidade para Todos · Dados protegidos por LGPD · ${REPORT_ENGINE_VERSION}`,
    PAGE.margin, PAGE.h - 8,
  );
  doc.text(`Página ${pageNum} de ${totalPages}`, PAGE.w - PAGE.margin, PAGE.h - 8, { align: 'right' });
}

function drawLetter(doc: jsPDF, input: DiagnosticPdfInput) {
  drawHeader(doc, `Carta da ${input.avatar.name}`, 'Uma leitura íntima do seu momento atual');

  const lines = buildAvatarLetter(input);
  let y = 38;
  setText(doc, BRAND.body);
  doc.setFont('helvetica', 'normal').setFontSize(11);

  for (const para of lines) {
    if (!para) { y += 3; continue; }
    const isSig = para.startsWith('Com carinho') || para.startsWith(input.avatar.name);
    if (isSig) {
      doc.setFont('helvetica', 'italic'); setText(doc, BRAND.magenta);
    }
    const wrapped = wrap(doc, para, PAGE.w - PAGE.margin * 2);
    for (const w of wrapped) {
      if (y > PAGE.h - 24) { return y; }
      doc.text(w, PAGE.margin, y);
      y += 6;
    }
    y += 2;
    if (isSig) { doc.setFont('helvetica', 'normal'); setText(doc, BRAND.body); }
  }
  return y;
}

function drawOverview(doc: jsPDF, input: DiagnosticPdfInput) {
  drawHeader(doc, 'Mapa Geral · Radar de Dimensões', `${input.avatar.surveyTitle} · ${input.avatar.methodology}`);

  // Tabela visual de scores com barras
  let y = 42;
  const barX = PAGE.margin + 75;
  const barW = PAGE.w - PAGE.margin - barX - 22;

  setText(doc, BRAND.ink);
  doc.setFont('helvetica', 'bold').setFontSize(10);
  doc.text('DIMENSÃO', PAGE.margin, y);
  doc.text('SCORE', barX, y);
  doc.text('BANDA', PAGE.w - PAGE.margin, y, { align: 'right' });
  y += 2;
  setDraw(doc, BRAND.hair); doc.line(PAGE.margin, y, PAGE.w - PAGE.margin, y);
  y += 6;

  for (const f of input.factors) {
    const band = getBand(f.score);
    const ratio = Math.max(0, Math.min(1, f.score / input.maxScore));

    setText(doc, BRAND.ink);
    doc.setFont('helvetica', 'bold').setFontSize(10);
    const nm = wrap(doc, f.name, 70);
    doc.text(nm[0], PAGE.margin, y);

    // trilho
    setFill(doc, BRAND.hair);
    doc.roundedRect(barX, y - 4, barW, 5, 2, 2, 'F');
    // valor
    setFill(doc, band.color);
    doc.roundedRect(barX, y - 4, Math.max(2, barW * ratio), 5, 2, 2, 'F');

    setText(doc, BRAND.body);
    doc.setFont('helvetica', 'normal').setFontSize(9);
    doc.text(`${f.score.toFixed(2)}`, barX + barW + 3, y);

    setText(doc, band.color);
    doc.setFont('helvetica', 'bold').setFontSize(9);
    doc.text(band.label, PAGE.w - PAGE.margin, y, { align: 'right' });

    y += 11;
  }

  // Legenda das bandas
  y += 4;
  setDraw(doc, BRAND.hair); doc.line(PAGE.margin, y, PAGE.w - PAGE.margin, y);
  y += 8;
  setText(doc, BRAND.ink);
  doc.setFont('helvetica', 'bold').setFontSize(10);
  doc.text('Como interpretar as bandas', PAGE.margin, y);
  y += 7;

  for (const b of BANDS) {
    setFill(doc, b.color);
    doc.roundedRect(PAGE.margin, y - 3, 4, 4, 1, 1, 'F');
    setText(doc, BRAND.ink);
    doc.setFont('helvetica', 'bold').setFontSize(9);
    doc.text(`${b.emoji} ${b.label}`, PAGE.margin + 7, y);
    setText(doc, BRAND.body);
    doc.setFont('helvetica', 'normal').setFontSize(9);
    doc.text(`(${b.min.toFixed(1)} – ${b.max.toFixed(1)})`, PAGE.margin + 60, y);
    y += 6;
  }
}

function drawFactorDetail(doc: jsPDF, factor: DiagnosticPdfInput['factors'][number], input: DiagnosticPdfInput, y: number, addFooter: () => void): number {
  const band = getBand(factor.score);
  const ratio = Math.max(0, Math.min(1, factor.score / input.maxScore));

  y = ensureSpace(doc, y, 60, addFooter);

  // Card
  setDraw(doc, BRAND.hair); doc.setLineWidth(0.3);
  setFill(doc, [255, 255, 255]);
  doc.roundedRect(PAGE.margin, y, PAGE.w - PAGE.margin * 2, 56, 4, 4, 'FD');

  // Faixa lateral colorida
  setFill(doc, band.color);
  doc.roundedRect(PAGE.margin, y, 3, 56, 1.5, 1.5, 'F');

  // Nome + score
  setText(doc, BRAND.ink);
  doc.setFont('helvetica', 'bold').setFontSize(13);
  doc.text(factor.name, PAGE.margin + 8, y + 9);

  setText(doc, band.color);
  doc.setFont('helvetica', 'bold').setFontSize(11);
  doc.text(`${factor.score.toFixed(2)}/${input.maxScore.toFixed(1)} · ${band.emoji} ${band.label}`, PAGE.w - PAGE.margin - 5, y + 9, { align: 'right' });

  // Barra
  setFill(doc, BRAND.hair);
  doc.roundedRect(PAGE.margin + 8, y + 13, PAGE.w - PAGE.margin * 2 - 16, 3, 1.5, 1.5, 'F');
  setFill(doc, band.color);
  doc.roundedRect(PAGE.margin + 8, y + 13, (PAGE.w - PAGE.margin * 2 - 16) * ratio, 3, 1.5, 1.5, 'F');

  // Descrição
  setText(doc, BRAND.body);
  doc.setFont('helvetica', 'normal').setFontSize(9.5);
  const desc = wrap(doc, factor.description, PAGE.w - PAGE.margin * 2 - 16);
  desc.slice(0, 2).forEach((ln, i) => doc.text(ln, PAGE.margin + 8, y + 22 + i * 5));

  // Tip
  if (factor.tips.length > 0) {
    setText(doc, BRAND.magenta);
    doc.setFont('helvetica', 'bold').setFontSize(9);
    doc.text('💡 Sugestão prática:', PAGE.margin + 8, y + 38);
    setText(doc, BRAND.body);
    doc.setFont('helvetica', 'normal').setFontSize(9);
    const tip = wrap(doc, factor.tips[0], PAGE.w - PAGE.margin * 2 - 16);
    tip.slice(0, 2).forEach((ln, i) => doc.text(ln, PAGE.margin + 8, y + 44 + i * 4.5));
  }

  return y + 62;
}

function drawAiReport(doc: jsPDF, input: DiagnosticPdfInput, addFooter: () => void) {
  if (!input.aiReport) return;
  addFooter();
  doc.addPage();
  drawHeader(doc, 'Devolutiva da IA', `Análise complementar gerada pela ${input.avatar.name}`);

  let y = 42;
  setText(doc, BRAND.body);
  doc.setFont('helvetica', 'normal').setFontSize(10);

  const clean = stripMarkdown(input.aiReport);
  const paragraphs = clean.split(/\n{2,}/);

  for (const p of paragraphs) {
    const lines = wrap(doc, p, PAGE.w - PAGE.margin * 2);
    for (const ln of lines) {
      if (y > PAGE.h - 24) {
        addFooter();
        doc.addPage();
        drawHeader(doc, 'Devolutiva da IA · continuação', `${input.avatar.surveyTitle}`);
        y = 42;
      }
      doc.text(ln, PAGE.margin, y);
      y += 5.5;
    }
    y += 3;
  }
}

function drawReferences(doc: jsPDF, input: DiagnosticPdfInput, addFooter: () => void) {
  addFooter();
  doc.addPage();
  drawHeader(doc, 'Referências Científicas & Privacidade', 'Base metodológica e seus direitos');

  let y = 42;
  setText(doc, BRAND.ink);
  doc.setFont('helvetica', 'bold').setFontSize(11);
  doc.text('Referências utilizadas neste relatório', PAGE.margin, y);
  y += 7;

  setText(doc, BRAND.body);
  doc.setFont('helvetica', 'normal').setFontSize(9.5);
  for (const r of input.references) {
    const cite = `${r.author} (${r.year}). ${r.title}.`;
    const ln = wrap(doc, `• ${cite}`, PAGE.w - PAGE.margin * 2);
    ln.forEach(l => { doc.text(l, PAGE.margin, y); y += 5; });
    y += 1;
  }

  y += 6;
  setText(doc, BRAND.ink);
  doc.setFont('helvetica', 'bold').setFontSize(11);
  doc.text('Seus direitos sob a LGPD', PAGE.margin, y);
  y += 7;

  setText(doc, BRAND.body);
  doc.setFont('helvetica', 'normal').setFontSize(9.5);
  const lgpd = [
    'Você tem direito a acessar, corrigir, exportar e excluir seus dados a qualquer momento, conforme a Lei 13.709/2018.',
    'Os dados utilizados neste relatório são tratados com finalidade exclusivamente pedagógica e de autoconhecimento.',
    'Para exercer seus direitos, acesse a área "Privacidade & Meus Dados" no aplicativo.',
    'Este documento não constitui diagnóstico clínico nem prescrição terapêutica. Em caso de sofrimento, procure apoio profissional ou ligue 188 (CVV, 24h).',
  ];
  for (const t of lgpd) {
    const ln = wrap(doc, `• ${t}`, PAGE.w - PAGE.margin * 2);
    ln.forEach(l => { doc.text(l, PAGE.margin, y); y += 5; });
    y += 1;
  }
}

// ────────────────────────────────────────────────
// MAIN
// ────────────────────────────────────────────────
export function generateDiagnosticPdf(input: DiagnosticPdfInput): { blob: Blob; filename: string } {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });

  // 1. CAPA
  drawCover(doc, input);

  // 2. CARTA
  doc.addPage();
  drawLetter(doc, input);

  // 3. OVERVIEW
  doc.addPage();
  drawOverview(doc, input);

  // 4. DETALHES POR FATOR
  doc.addPage();
  drawHeader(doc, 'Detalhes por Dimensão', 'Cada dimensão é uma janela para o seu florescimento');
  let y = 42;
  // Footer placeholder (paginação aplicada no final)
  const noopFooter = () => {};
  for (const f of input.factors) {
    y = drawFactorDetail(doc, f, input, y, noopFooter);
  }

  // 5. RELATÓRIO IA
  drawAiReport(doc, input, noopFooter);

  // 6. REFERÊNCIAS
  drawReferences(doc, input, noopFooter);

  // 7. APLICAR FOOTER em todas as páginas
  const total = doc.getNumberOfPages();
  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    drawFooter(doc, i, total, input);
  }

  const dateStr = input.generatedAt.toISOString().slice(0, 10);
  const userShort = input.user.userId.slice(0, 8);
  const filename = `relatorio-${input.avatar.surveyId}-${userShort}-${dateStr}.pdf`;

  return { blob: doc.output('blob'), filename };
}

/** Gatilho de download no browser. */
export function downloadDiagnosticPdf(input: DiagnosticPdfInput): string {
  const { blob, filename } = generateDiagnosticPdf(input);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; document.body.appendChild(a); a.click();
  document.body.removeChild(a); URL.revokeObjectURL(url);
  return filename;
}
