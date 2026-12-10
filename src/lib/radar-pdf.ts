/**
 * Radar NR-1 · PDF Executivo (2 páginas)
 * Segue o padrão de `pdf-report-generator.ts`, versão enxuta para lead público.
 */
import jsPDF from 'jspdf';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  RADAR_FACTORS,
  RADAR_DIMENSIONS,
  MATURITY_LEVELS,
  ANSWER_SCALE,
  type MaturityAnswer,
  type RadarScore,
} from '@/config/radar-nr1';
import { brl, estimateFine, estimateTurnoverCost } from '@/config/nr1-exposure';

const BRAND = {
  primary: [16, 122, 87] as [number, number, number],
  ink: [30, 41, 55] as [number, number, number],
  muted: [107, 114, 128] as [number, number, number],
  soft: [243, 244, 246] as [number, number, number],
  red: [220, 38, 38] as [number, number, number],
  amber: [217, 119, 6] as [number, number, number],
  green: [22, 163, 74] as [number, number, number],
};

const statusColor = (v: MaturityAnswer): [number, number, number] => {
  if (v === 0) return BRAND.red;
  if (v === 1) return BRAND.amber;
  if (v === 2) return BRAND.primary;
  return BRAND.green;
};

interface Params {
  schoolName: string;
  contactName: string;
  staffCount: number;
  answers: Record<number, MaturityAnswer>;
  score: RadarScore;
}

export function generateRadarPdf(p: Params): jsPDF {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 40;

  // ---------- PAGE 1 ----------
  // Header band
  doc.setFillColor(...BRAND.primary);
  doc.rect(0, 0, W, 72, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('Radar NR-1 Educacional', M, 34);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Diagnóstico executivo de maturidade psicossocial', M, 52);
  doc.text(format(new Date(), "dd 'de' MMMM 'de' yyyy", { locale: ptBR }), W - M, 52, { align: 'right' });

  // School block
  let y = 96;
  doc.setTextColor(...BRAND.ink);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(p.schoolName, M, y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(...BRAND.muted);
  y += 16;
  doc.text(`Responsável: ${p.contactName}  ·  Funcionários CLT: ${p.staffCount}`, M, y);

  // Gauge (numérico grande)
  y += 40;
  const level = p.score.maturity;
  const info = MATURITY_LEVELS[level];
  doc.setFillColor(...BRAND.soft);
  doc.roundedRect(M, y, W - 2 * M, 130, 12, 12, 'F');

  doc.setTextColor(...BRAND.muted);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('NÍVEL DE MATURIDADE', M + 20, y + 26);

  doc.setTextColor(...BRAND.primary);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(64);
  doc.text(String(level), M + 20, y + 96);
  doc.setFontSize(14);
  doc.setTextColor(...BRAND.ink);
  doc.text(`${info.label}`, M + 110, y + 68);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(...BRAND.muted);
  const desc = doc.splitTextToSize(info.description, W - 2 * M - 140);
  doc.text(desc, M + 110, y + 86);

  // Percent right column
  doc.setTextColor(...BRAND.ink);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text(`${p.score.overallPct}%`, W - M - 20, y + 60, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...BRAND.muted);
  doc.text('do estado da arte', W - M - 20, y + 76, { align: 'right' });

  y += 150;

  // Radar hexagonal SVG-like drawn manually
  const cx = M + 130;
  const cy = y + 130;
  const R = 90;
  const dims = Object.keys(RADAR_DIMENSIONS) as (keyof typeof RADAR_DIMENSIONS)[];
  const n = dims.length;

  // rings
  doc.setDrawColor(210, 213, 219);
  doc.setLineWidth(0.5);
  for (let r = 1; r <= 4; r++) {
    const rr = (R * r) / 4;
    const pts: [number, number][] = [];
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]);
    }
    for (let i = 0; i < n; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[(i + 1) % n];
      doc.line(x1, y1, x2, y2);
    }
  }
  // spokes + labels
  doc.setFontSize(8);
  doc.setTextColor(...BRAND.muted);
  dims.forEach((d, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    doc.line(cx, cy, cx + R * Math.cos(a), cy + R * Math.sin(a));
    const lx = cx + (R + 14) * Math.cos(a);
    const ly = cy + (R + 14) * Math.sin(a) + 3;
    doc.text(RADAR_DIMENSIONS[d].short, lx, ly, { align: 'center' });
  });
  // polygon
  const poly: [number, number][] = dims.map((d, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    const rr = (p.score.byDimension[d].score05 / 5) * R;
    return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)];
  });
  doc.setDrawColor(...BRAND.primary);
  doc.setLineWidth(1.5);
  doc.setFillColor(BRAND.primary[0], BRAND.primary[1], BRAND.primary[2]);
  // API de opacidade do jsPDF é opcional conforme o build; acesso defensivo.
  const gs = doc as unknown as { setGState?: (g: unknown) => unknown; GState?: (o: { opacity: number }) => unknown };
  const oldGState = gs.setGState?.(gs.GState?.({ opacity: 0.28 }));
  poly.forEach(([x1, y1], i) => {
    const [x2, y2] = poly[(i + 1) % poly.length];
    doc.line(x1, y1, x2, y2);
  });
  if (oldGState) gs.setGState?.(gs.GState?.({ opacity: 1 }));

  // Exposure block (right of radar)
  const fine = estimateFine(p.staffCount);
  const turnover = estimateTurnoverCost(p.staffCount);
  const bx = cx + R + 60;
  const by = y + 40;
  doc.setTextColor(...BRAND.muted);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('EXPOSIÇÃO ESTIMADA', bx, by);
  doc.setTextColor(...BRAND.ink);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Multa NR-1 (por infração):', bx, by + 20);
  doc.setFont('helvetica', 'normal');
  doc.text(`${brl(fine.min)} — ${brl(fine.max)}`, bx, by + 34);
  doc.setFont('helvetica', 'bold');
  doc.text('Custo estimado de rotatividade/ano:', bx, by + 58);
  doc.setFont('helvetica', 'normal');
  doc.text(brl(turnover), bx, by + 72);
  doc.setFontSize(7);
  doc.setTextColor(...BRAND.muted);
  const src = doc.splitTextToSize(
    'Estimativa educativa. Base: porte × infrações típicas NR-1 (Portaria MTP 423/2021) e turnover setorial docente 18%/ano (PNAD/IBGE 2024).',
    W - bx - M,
  );
  doc.text(src, bx, by + 92);

  // Footer signature
  doc.setDrawColor(...BRAND.soft);
  doc.setLineWidth(1);
  doc.line(M, H - 44, W - M, H - 44);
  doc.setFontSize(8);
  doc.setTextColor(...BRAND.muted);
  doc.text('Radar NR-1 Educacional · Documento educativo de autoavaliação', M, H - 28);
  doc.text('Página 1 de 2', W - M, H - 28, { align: 'right' });

  // ---------- PAGE 2 ----------
  doc.addPage();
  doc.setFillColor(...BRAND.primary);
  doc.rect(0, 0, W, 42, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Radar NR-1 Educacional · Detalhamento', M, 26);
  doc.setTextColor(...BRAND.ink);

  let py = 70;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Os 12 fatores auditados', M, py);
  py += 6;
  doc.setDrawColor(...BRAND.soft);
  doc.line(M, py, W - M, py);
  py += 14;

  // Table
  doc.setFontSize(9);
  RADAR_FACTORS.forEach((f, i) => {
    const v = (p.answers[f.id] ?? 0) as MaturityAnswer;
    const c = statusColor(v);
    doc.setFillColor(...c);
    doc.circle(M + 4, py - 3, 3.2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...BRAND.ink);
    doc.text(`${i + 1}.`, M + 14, py);
    doc.setFont('helvetica', 'normal');
    const q = doc.splitTextToSize(f.question, W - 2 * M - 130);
    doc.text(q, M + 28, py);
    doc.setTextColor(...c);
    doc.setFont('helvetica', 'bold');
    doc.text(ANSWER_SCALE[v].label, W - M, py, { align: 'right' });
    doc.setTextColor(...BRAND.ink);
    py += Math.max(14, q.length * 11);
  });

  // Gaps
  py += 8;
  doc.setDrawColor(...BRAND.soft);
  doc.line(M, py, W - M, py);
  py += 16;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(...BRAND.ink);
  doc.text('3 gaps mais críticos', M, py);
  py += 14;

  const gaps = p.score.gaps.slice(0, 3);
  gaps.forEach((g, idx) => {
    if (py > H - 110) return;
    doc.setFillColor(...BRAND.red);
    doc.circle(M + 4, py - 3, 3.2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...BRAND.ink);
    doc.text(`${idx + 1}. ${g.question}`, M + 14, py);
    py += 14;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...BRAND.muted);
    const risk = doc.splitTextToSize(`Risco: ${g.riskCopy}`, W - 2 * M - 14);
    doc.text(risk, M + 14, py);
    py += risk.length * 11 + 2;
    doc.setTextColor(...BRAND.primary);
    doc.setFont('helvetica', 'bold');
    const action = doc.splitTextToSize(`Primeira ação: ${g.firstAction}`, W - 2 * M - 14);
    doc.text(action, M + 14, py);
    py += action.length * 11 + 8;
    doc.setTextColor(...BRAND.ink);
  });

  if (gaps.length === 0) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(10);
    doc.setTextColor(...BRAND.green);
    doc.text('Nenhum gap crítico detectado. Foco em elevar do nível 4 ao 5.', M, py);
  }

  // Legal footer
  doc.setDrawColor(...BRAND.soft);
  doc.line(M, H - 60, W - M, H - 60);
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.setTextColor(...BRAND.muted);
  const legal = doc.splitTextToSize(
    'Documento educativo de autoavaliação; não substitui laudo de profissional habilitado. Base normativa: NR-1 (Portaria MTE 1.419/2024), COPSOQ II (Silva et al., 2011).',
    W - 2 * M,
  );
  doc.text(legal, M, H - 44);
  doc.text('radar.game-felicidade — /radar?ref=pdf', M, H - 20);
  doc.text('Página 2 de 2', W - M, H - 20, { align: 'right' });

  return doc;
}
