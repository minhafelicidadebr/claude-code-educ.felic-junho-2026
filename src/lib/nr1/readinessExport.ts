/**
 * NR-1 Readiness Dossier — gerador de PDF auditável.
 *
 * Premissas de governança (Comitê v3.1):
 *  - Não é "certificado" nem "compliance garantido"; é um DOSSIÊ DE PRONTIDÃO.
 *  - Cada execução produz um hash SHA-256 do conteúdo (rastreabilidade).
 *  - Nenhum dado individual é incluído (somente agregados N≥5).
 *  - Toda exportação é registrada em `audit_log`.
 */
import jsPDF from 'jspdf';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { supabase } from '@/integrations/supabase/client';
import type { NR1ActionItem } from '@/lib/nr1/actionPlanMock';
import type { AggregatedCopsoqInput } from '@/lib/recommendation/nr1PlaybookRecommendationEngine';

const PALETTE = {
  primary: [13, 148, 136] as [number, number, number], // teal-600
  accent: [217, 70, 239] as [number, number, number],
  ink: [17, 24, 39] as [number, number, number],
  muted: [107, 114, 128] as [number, number, number],
  bg: [243, 244, 246] as [number, number, number],
  ok: [16, 185, 129] as [number, number, number],
  warn: [245, 158, 11] as [number, number, number],
  high: [239, 68, 68] as [number, number, number],
};

export interface ReadinessExportInput {
  schoolId: string | null;
  schoolName?: string;
  globalScore: number;
  defensabilidade: number;
  motorScores: Array<{ motorId: number; motorNome: string; score: number }>;
  aggregatedScores: AggregatedCopsoqInput[];
  actions: NR1ActionItem[];
  generatedByRole: string;
}

export interface ReadinessExportResult {
  hash: string;
  filename: string;
  generatedAt: string;
  blob: Blob;
}

async function sha256Hex(text: string): Promise<string> {
  const buf = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function bandColor(score: number): [number, number, number] {
  if (score >= 70) return PALETTE.high;
  if (score >= 40) return PALETTE.warn;
  return PALETTE.ok;
}

function bandLabel(score: number): string {
  if (score >= 70) return 'Alto';
  if (score >= 40) return 'Moderado';
  return 'Baixo';
}

function header(doc: jsPDF, title: string, subtitle: string) {
  doc.setFillColor(...PALETTE.primary);
  doc.rect(0, 0, 210, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(title, 14, 14);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(subtitle, 14, 22);
}

function footer(doc: jsPDF, hash: string, page: number, total: number) {
  doc.setFontSize(7);
  doc.setTextColor(...PALETTE.muted);
  doc.text(
    `Hash de integridade SHA-256: ${hash.slice(0, 32)}…  ·  Página ${page}/${total}`,
    14,
    290,
  );
  doc.text('Documento de prontidão — não substitui revisão humana qualificada', 14, 294);
}

export async function generateNR1ReadinessPdf(
  input: ReadinessExportInput,
): Promise<ReadinessExportResult> {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const generatedAt = new Date().toISOString();
  const dateLabel = format(new Date(), "dd 'de' MMMM 'de' yyyy 'às' HH:mm", { locale: ptBR });

  // payload normalizado para hash determinístico
  const fingerprint = JSON.stringify({
    s: input.schoolId,
    g: input.globalScore,
    d: input.defensabilidade,
    m: input.motorScores,
    a: input.aggregatedScores.map((x) => ({ k: x.subscale, v: x.avgScore, n: x.respondents })),
    p: input.actions.map((x) => ({ id: x.id, st: x.status, ev: x.evidences.length })),
    t: generatedAt,
  });
  const hash = await sha256Hex(fingerprint);

  // ── Página 1 — Capa & Sumário Executivo ──
  header(doc, 'Dossiê de Prontidão NR-1', `Riscos Psicossociais · ${dateLabel}`);
  doc.setTextColor(...PALETTE.ink);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(input.schoolName ?? 'Organização', 14, 40);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...PALETTE.muted);
  doc.text(`Gerado por papel funcional: ${input.generatedByRole}`, 14, 46);
  doc.text('Confidencialidade: agregado N≥5 · sem dados individuais', 14, 51);

  // Score Global
  doc.setFillColor(...PALETTE.bg);
  doc.roundedRect(14, 58, 182, 30, 3, 3, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...PALETTE.primary);
  doc.setFontSize(28);
  doc.text(`${input.globalScore}%`, 22, 78);
  doc.setFontSize(9);
  doc.setTextColor(...PALETTE.muted);
  doc.text('Score Global de Prontidão', 22, 84);
  doc.setTextColor(...PALETTE.ink);
  doc.setFontSize(10);
  doc.text(`Defensabilidade auditável: ${input.defensabilidade}%`, 90, 72);
  doc.setFontSize(8);
  doc.setTextColor(...PALETTE.muted);
  doc.text('Métrica: % de ações com evidência documentada e validação humana.', 90, 78);

  // Motores
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...PALETTE.ink);
  doc.setFontSize(11);
  doc.text('5 Motores NR-1', 14, 100);
  let y = 108;
  input.motorScores.forEach((m) => {
    doc.setFillColor(...PALETTE.bg);
    doc.roundedRect(14, y - 5, 182, 10, 2, 2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...PALETTE.ink);
    doc.text(`${m.motorId}. ${m.motorNome}`, 18, y + 1);
    doc.setFont('helvetica', 'normal');
    const c = m.score >= 70 ? PALETTE.ok : m.score >= 40 ? PALETTE.warn : PALETTE.high;
    doc.setTextColor(...c);
    doc.text(`${m.score}%`, 180, y + 1, { align: 'right' });
    y += 12;
  });

  // ── Página 2 — Subescalas COPSOQ II (agregadas) ──
  doc.addPage();
  header(doc, 'Subescalas COPSOQ II', 'Agregação confidencial · N≥5 por grupo');
  doc.setTextColor(...PALETTE.ink);
  doc.setFontSize(9);
  y = 40;
  if (input.aggregatedScores.length === 0) {
    doc.setTextColor(...PALETTE.muted);
    doc.text(
      'Nenhuma subescala atingiu o limiar mínimo de 5 respondentes. Continue a campanha COPSOQ II.',
      14,
      y,
    );
  } else {
    doc.setFont('helvetica', 'bold');
    doc.text('Subescala', 14, y);
    doc.text('Score', 130, y, { align: 'right' });
    doc.text('N', 150, y, { align: 'right' });
    doc.text('Banda', 190, y, { align: 'right' });
    y += 4;
    doc.setDrawColor(...PALETTE.muted);
    doc.line(14, y, 196, y);
    y += 5;
    doc.setFont('helvetica', 'normal');
    input.aggregatedScores.forEach((s) => {
      if (y > 270) {
        doc.addPage();
        header(doc, 'Subescalas COPSOQ II (cont.)', '');
        y = 40;
      }
      const c = bandColor(s.avgScore);
      doc.setTextColor(...PALETTE.ink);
      doc.text(s.subscale, 14, y);
      doc.text(s.avgScore.toFixed(1), 130, y, { align: 'right' });
      doc.text(String(s.respondents), 150, y, { align: 'right' });
      doc.setTextColor(...c);
      doc.text(bandLabel(s.avgScore), 190, y, { align: 'right' });
      y += 6;
    });
  }

  // ── Página 3+ — Plano de Ação ──
  doc.addPage();
  header(doc, 'Plano de Ação Rastreável', 'Cada ação cita driver, subescala e evidência esperada');
  doc.setTextColor(...PALETTE.ink);
  y = 40;
  if (input.actions.length === 0) {
    doc.setTextColor(...PALETTE.muted);
    doc.setFontSize(9);
    doc.text('Nenhuma ação registrada até a data desta exportação.', 14, y);
  } else {
    input.actions.forEach((a, idx) => {
      if (y > 250) {
        doc.addPage();
        header(doc, 'Plano de Ação (cont.)', '');
        y = 40;
      }
      doc.setFillColor(...PALETTE.bg);
      doc.roundedRect(14, y, 182, 32, 2, 2, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(...PALETTE.ink);
      doc.text(`${idx + 1}. ${a.title}`, 18, y + 6);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(...PALETTE.muted);
      const desc = doc.splitTextToSize(a.description, 174);
      doc.text(desc.slice(0, 2), 18, y + 12);
      doc.setTextColor(...PALETTE.ink);
      doc.text(
        `Driver: ${a.driverName}  ·  Subescala: ${a.copsoqSubscale}  ·  Owner: ${a.ownerRole} (${a.ownerScope})`,
        18,
        y + 22,
      );
      doc.text(
        `Status: ${a.status.toUpperCase()}  ·  Prioridade: ${a.priority}  ·  Evidências: ${a.evidences.length}`,
        18,
        y + 27,
      );
      y += 36;
    });
  }

  // ── Página final — Metadados de auditoria ──
  doc.addPage();
  header(doc, 'Metadados de Auditoria', 'Integridade & Cadeia de Custódia');
  doc.setTextColor(...PALETTE.ink);
  doc.setFontSize(9);
  y = 42;
  const meta = [
    ['Gerado em', dateLabel],
    ['Gerado por (papel)', input.generatedByRole],
    ['Escola (ID)', input.schoolId ?? '—'],
    ['Score Global', `${input.globalScore}%`],
    ['Defensabilidade', `${input.defensabilidade}%`],
    ['Subescalas válidas (N≥5)', String(input.aggregatedScores.length)],
    ['Ações no plano', String(input.actions.length)],
    ['Hash SHA-256 (integridade)', hash],
  ];
  meta.forEach(([k, v]) => {
    doc.setFont('helvetica', 'bold');
    doc.text(k, 14, y);
    doc.setFont('helvetica', 'normal');
    const lines = doc.splitTextToSize(String(v), 130);
    doc.text(lines, 70, y);
    y += 6 + (lines.length - 1) * 4;
  });

  doc.setFillColor(...PALETTE.bg);
  doc.roundedRect(14, y + 4, 182, 30, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...PALETTE.primary);
  doc.setFontSize(9);
  doc.text('Aviso de governança', 18, y + 12);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...PALETTE.ink);
  doc.setFontSize(8);
  const aviso = doc.splitTextToSize(
    'Este dossiê é uma evidência de PRONTIDÃO e RASTREABILIDADE. Não constitui certificação de conformidade legal automática. ' +
      'Revisão por SESMT, médico do trabalho e/ou psicólogo organizacional é obrigatória para decisões e medidas de controle. ' +
      'Conteúdo construído sobre dados agregados (N≥5) em conformidade com LGPD.',
    176,
  );
  doc.text(aviso, 18, y + 18);

  // numerar todas as páginas no rodapé
  const total = doc.getNumberOfPages();
  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    footer(doc, hash, i, total);
  }

  const blob = doc.output('blob');
  const filename = `nr1-prontidao_${input.schoolId ?? 'org'}_${format(new Date(), 'yyyyMMdd-HHmm')}.pdf`;

  // log de auditoria (best-effort, não bloqueia download)
  try {
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData?.user?.id;
    if (userId) {
      await supabase.from('audit_log').insert({
        user_id: userId,
        action: 'nr1_readiness_export',
        resource: 'nr1_readiness',
        metadata: {
          school_id: input.schoolId,
          hash,
          generated_at: generatedAt,
          global_score: input.globalScore,
          defensabilidade: input.defensabilidade,
          actions_count: input.actions.length,
          subscales_count: input.aggregatedScores.length,
          generated_by_role: input.generatedByRole,
        },
      });
    }
  } catch (e) {
    console.warn('audit_log insert failed (non-blocking)', e);
  }

  return { hash, filename, generatedAt, blob };
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
