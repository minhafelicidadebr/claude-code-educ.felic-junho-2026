import jsPDF from 'jspdf';
import { DOMAIN_LABEL, RISK_BAND_LABEL, type CampaignAggregate } from './copsoq-scoring';
import { DEFAULT_PDF_PRIMARY, pdfEndorsementLine, type PdfBranding } from '@/lib/pdf/pdf-branding';

interface ExportOpts {
  campaignTitle: string;
  orgName?: string;
  aggregate: CampaignAggregate;
  narrative?: string | null;
  /** Marca da instituição (resolvePdfBranding). Omitido = layout atual, sem linha de endosso. */
  branding?: PdfBranding;
}

const BAND_COLORS = {
  low: [16, 185, 129] as [number, number, number],
  moderate: [234, 179, 8] as [number, number, number],
  high: [239, 68, 68] as [number, number, number],
};

export function exportCopsoqPdf({ campaignTitle, orgName, aggregate, narrative, branding }: ExportOpts): Blob {
  const accent = branding?.primary ?? DEFAULT_PDF_PRIMARY;
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const W = doc.internal.pageSize.getWidth();
  const M = 40;
  let y = M;

  const ensureSpace = (h: number) => {
    if (y + h > doc.internal.pageSize.getHeight() - M) {
      doc.addPage();
      y = M;
    }
  };

  // Header
  doc.setFillColor(...accent);
  doc.rect(0, 0, W, 56, 'F');
  doc.setTextColor(255);
  doc.setFontSize(16);
  doc.text('Relatório NR-1 · COPSOQ II', M, 24);
  doc.setFontSize(10);
  doc.text('Apoio ao GRO/PGR — fatores psicossociais (uso institucional, não clínico)', M, 42);
  y = 76;

  doc.setTextColor(20);
  doc.setFontSize(13);
  doc.text(campaignTitle, M, y); y += 16;
  if (orgName) { doc.setFontSize(10); doc.setTextColor(90); doc.text(orgName, M, y); y += 14; }
  doc.setTextColor(20);
  doc.setFontSize(10);
  doc.text(`Respostas válidas: ${aggregate.totalResponses}  ·  Índice global de risco: ${aggregate.overallRisk}/100`, M, y);
  y += 18;

  // Top risks block
  doc.setFontSize(12); doc.setTextColor(...accent);
  doc.text('Principais riscos psicossociais', M, y); y += 14;
  doc.setTextColor(20); doc.setFontSize(10);

  if (aggregate.topRisks.length === 0) {
    doc.text('Nenhum fator com risco moderado/elevado detectado.', M, y); y += 16;
  } else {
    aggregate.topRisks.forEach((s) => {
      ensureSpace(22);
      const [r, g, b] = BAND_COLORS[s.band];
      doc.setFillColor(r, g, b);
      doc.rect(M, y - 9, 10, 10, 'F');
      doc.setTextColor(20);
      doc.text(`${s.name} — ${s.riskScore}/100 (${RISK_BAND_LABEL[s.band]})`, M + 16, y);
      doc.setTextColor(110);
      doc.setFontSize(8);
      doc.text(DOMAIN_LABEL[s.domain], M + 16, y + 10);
      doc.setFontSize(10);
      y += 22;
    });
  }
  y += 6;

  // All subscales
  ensureSpace(30);
  doc.setFontSize(12); doc.setTextColor(...accent);
  doc.text('Resultado por subescala', M, y); y += 14;
  doc.setTextColor(20); doc.setFontSize(9);

  aggregate.subscales
    .slice()
    .sort((a, b) => b.riskScore - a.riskScore)
    .forEach((s) => {
      ensureSpace(18);
      const [r, g, b] = BAND_COLORS[s.band];
      doc.setFillColor(230, 232, 236);
      doc.rect(M, y - 8, W - M * 2, 10, 'F');
      const pct = Math.max(0, Math.min(100, s.riskScore)) / 100;
      doc.setFillColor(r, g, b);
      doc.rect(M, y - 8, (W - M * 2) * pct, 10, 'F');
      doc.setTextColor(20);
      doc.text(`${s.name}`, M, y - 10);
      doc.text(`${s.riskScore}`, W - M - 16, y - 10);
      y += 16;
    });

  // Sectors
  if (aggregate.sectors.length > 0) {
    y += 8;
    ensureSpace(30);
    doc.setFontSize(12); doc.setTextColor(...accent);
    doc.text('Por setor (N≥5)', M, y); y += 14;
    doc.setTextColor(20); doc.setFontSize(10);
    aggregate.sectors.forEach((sec) => {
      ensureSpace(16);
      doc.text(`• ${sec.sector} (n=${sec.n}) — risco médio ${sec.overallRisk}/100`, M, y);
      y += 14;
    });
  }

  // Narrative
  if (narrative) {
    y += 10;
    ensureSpace(30);
    doc.setFontSize(12); doc.setTextColor(...accent);
    doc.text('Leitura técnica (AlegrIA)', M, y); y += 14;
    doc.setTextColor(20); doc.setFontSize(10);
    const lines = doc.splitTextToSize(narrative, W - M * 2) as string[];
    lines.forEach((line) => {
      ensureSpace(14);
      doc.text(line, M, y);
      y += 13;
    });
  }

  // Footer disclaimer
  ensureSpace(40);
  y += 10;
  doc.setDrawColor(220); doc.line(M, y, W - M, y); y += 12;
  doc.setFontSize(8); doc.setTextColor(110);
  const disclaimer =
    'Instrumento de apoio à avaliação coletiva de fatores psicossociais relacionados ao trabalho (COPSOQ II). ' +
    'Não constitui diagnóstico clínico individual e não substitui a análise de responsável técnico em SST. ' +
    'Em situações de sofrimento, ligue 188 (CVV) — gratuito, 24h.';
  const dl = doc.splitTextToSize(disclaimer, W - M * 2) as string[];
  dl.forEach((l) => { doc.text(l, M, y); y += 10; });
  if (branding) { y += 4; doc.text(pdfEndorsementLine(branding), M, y); }

  return doc.output('blob');
}
