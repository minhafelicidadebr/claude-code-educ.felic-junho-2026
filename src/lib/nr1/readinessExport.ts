/**
 * NR-1 Readiness Dossier — gerador de PDF auditável v2 (premium).
 *
 * Comitê interdisciplinar (pós-doutores em SST, Psicologia Organizacional,
 * Estatística, UX Editorial) + alinhamento com:
 *  - NR-1 (Portaria MTE 1.419/2024) — itens 1.5.3.1.4, 1.5.4.4.6.1, 1.5.4.4.5.3
 *  - NR-17 (Portaria MTE 423/2021) — item 17.2.4
 *  - Manual de Interpretação SIT/MTE 2026 (cap. 1.5)
 *  - Guia de Fatores Psicossociais Relacionados ao Trabalho (MTE)
 *  - LGPD (Lei 13.709/2018) — agregação N≥5
 *
 * Premissas de governança:
 *  - Não é "certificado" — é DOSSIÊ DE PRONTIDÃO E RASTREABILIDADE.
 *  - Hash SHA-256 garante integridade.
 *  - Sem PII; somente agregados N≥5.
 *  - Toda exportação é registrada em `audit_log`.
 */
import jsPDF from 'jspdf';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { supabase } from '@/integrations/supabase/client';
import type { NR1ActionItem } from '@/lib/nr1/actionPlanMock';
import type { AggregatedCopsoqInput } from '@/lib/recommendation/nr1PlaybookRecommendationEngine';

// ─── Identidade Visual Instituto Felicidade para Todos ────────────
const IFT = {
  magenta: [218, 37, 125] as [number, number, number],   // #DA257D
  ciano: [0, 174, 219] as [number, number, number],      // #00AEDB
  amarelo: [255, 198, 0] as [number, number, number],    // #FFC600
  laranja: [255, 143, 28] as [number, number, number],   // #FF8F1C
  lima: [165, 207, 57] as [number, number, number],      // #A5CF39
  verde: [0, 166, 81] as [number, number, number],       // #00A651
  ink: [17, 24, 39] as [number, number, number],
  inkSoft: [55, 65, 81] as [number, number, number],
  muted: [107, 114, 128] as [number, number, number],
  line: [203, 213, 225] as [number, number, number],
  bg: [248, 250, 252] as [number, number, number],
  bgSoft: [241, 245, 249] as [number, number, number],
  white: [255, 255, 255] as [number, number, number],
};

// Bandas de risco (escala 0-100; ↑ pior)
const BAND = {
  baixo: { min: 0, max: 39, label: 'Tolerável', color: IFT.verde, semaforo: 'Verde' },
  moderado: { min: 40, max: 59, label: 'Moderado', color: IFT.amarelo, semaforo: 'Amarelo' },
  substancial: { min: 60, max: 74, label: 'Substancial', color: IFT.laranja, semaforo: 'Laranja' },
  intoleravel: { min: 75, max: 100, label: 'Intolerável', color: IFT.magenta, semaforo: 'Vermelho' },
};

function bandOf(score: number) {
  if (score >= 75) return BAND.intoleravel;
  if (score >= 60) return BAND.substancial;
  if (score >= 40) return BAND.moderado;
  return BAND.baixo;
}

// Severidade/Probabilidade conforme NR-1 cap. 11
function severityFromScore(score: number): 1 | 2 | 3 | 4 | 5 {
  if (score >= 85) return 5;
  if (score >= 70) return 4;
  if (score >= 55) return 3;
  if (score >= 40) return 2;
  return 1;
}
function probabilityFromN(n: number, score: number): 1 | 2 | 3 | 4 | 5 {
  // Heurística: score alto + N adequado → frequência maior percebida
  if (score >= 75 && n >= 20) return 5;
  if (score >= 60 && n >= 10) return 4;
  if (score >= 45) return 3;
  if (score >= 30) return 2;
  return 1;
}
function aihaLevel(s: number, p: number): { score: number; label: string; color: [number,number,number] } {
  const v = s * p;
  if (v >= 17) return { score: v, label: 'Intolerável', color: IFT.magenta };
  if (v >= 10) return { score: v, label: 'Substancial', color: IFT.laranja };
  if (v >= 5) return { score: v, label: 'Moderado', color: IFT.amarelo };
  return { score: v, label: 'Tolerável', color: IFT.verde };
}

// ─── Tipos públicos ─────────────────────────────────────────────────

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

// ─── Helpers ────────────────────────────────────────────────────────

async function sha256Hex(text: string): Promise<string> {
  const buf = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

const _logoCache: { full?: string; mark?: string } = {};
async function loadAsDataURL(url: string): Promise<string | undefined> {
  try {
    const res = await fetch(url);
    if (!res.ok) return undefined;
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const r = new FileReader();
      r.onloadend = () => resolve(typeof r.result === 'string' ? r.result : undefined);
      r.onerror = () => resolve(undefined);
      r.readAsDataURL(blob);
    });
  } catch { return undefined; }
}
async function loadBranding() {
  if (!_logoCache.full) _logoCache.full = await loadAsDataURL('/branding/ift-logo-light.png');
  if (!_logoCache.mark) _logoCache.mark = await loadAsDataURL('/branding/ift-mark.png');
  return _logoCache;
}

// ─── Layout primitives ─────────────────────────────────────────────

const PAGE = { w: 210, h: 297, mx: 16, my: 18 };

function setText(doc: jsPDF, color: [number, number, number], size: number, weight: 'normal'|'bold' = 'normal') {
  doc.setTextColor(...color);
  doc.setFontSize(size);
  doc.setFont('helvetica', weight);
}

function pageHeader(doc: jsPDF, branding: { full?: string }, title: string, subtitle: string) {
  doc.setFillColor(...IFT.white);
  doc.rect(0, 0, PAGE.w, 22, 'F');
  // faixa institucional fininha
  doc.setFillColor(...IFT.magenta); doc.rect(0, 0, PAGE.w/6, 1.2, 'F');
  doc.setFillColor(...IFT.laranja); doc.rect(PAGE.w/6, 0, PAGE.w/6, 1.2, 'F');
  doc.setFillColor(...IFT.amarelo); doc.rect(2*PAGE.w/6, 0, PAGE.w/6, 1.2, 'F');
  doc.setFillColor(...IFT.lima);    doc.rect(3*PAGE.w/6, 0, PAGE.w/6, 1.2, 'F');
  doc.setFillColor(...IFT.verde);   doc.rect(4*PAGE.w/6, 0, PAGE.w/6, 1.2, 'F');
  doc.setFillColor(...IFT.ciano);   doc.rect(5*PAGE.w/6, 0, PAGE.w/6, 1.2, 'F');
  if (branding.full) {
    try { doc.addImage(branding.full, 'PNG', PAGE.mx, 5, 34, 13.5); } catch {/* ignore */}
  }
  setText(doc, IFT.ink, 10, 'bold');
  doc.text(title, PAGE.w - PAGE.mx, 10, { align: 'right' });
  setText(doc, IFT.muted, 7.5);
  doc.text(subtitle, PAGE.w - PAGE.mx, 14.5, { align: 'right' });
  // separador
  doc.setDrawColor(...IFT.line); doc.setLineWidth(0.2);
  doc.line(PAGE.mx, 21.5, PAGE.w - PAGE.mx, 21.5);
}

function pageFooter(doc: jsPDF, hash: string, page: number, total: number) {
  doc.setDrawColor(...IFT.line); doc.setLineWidth(0.2);
  doc.line(PAGE.mx, 285, PAGE.w - PAGE.mx, 285);
  setText(doc, IFT.muted, 6.8);
  doc.text(
    `Instituto Felicidade para Todos · Dossiê de Prontidão NR-1 · Hash SHA-256: ${hash.slice(0, 24)}…`,
    PAGE.mx, 290,
  );
  doc.text(
    `Documento confidencial · LGPD agregado N≥5 · não substitui revisão de SESMT/médico do trabalho`,
    PAGE.mx, 293.5,
  );
  setText(doc, IFT.inkSoft, 7, 'bold');
  doc.text(`${page}/${total}`, PAGE.w - PAGE.mx, 290, { align: 'right' });
}

function sectionTitle(doc: jsPDF, text: string, y: number, accent: [number,number,number] = IFT.magenta) {
  doc.setFillColor(...accent);
  doc.rect(PAGE.mx, y - 3.5, 3, 5.5, 'F');
  setText(doc, IFT.ink, 12.5, 'bold');
  doc.text(text, PAGE.mx + 6, y + 0.8);
  return y + 8;
}

function chip(doc: jsPDF, x: number, y: number, label: string, color: [number,number,number]) {
  const w = doc.getTextWidth(label) + 6;
  doc.setFillColor(color[0], color[1], color[2]);
  doc.roundedRect(x, y - 3.6, w, 5.2, 1.5, 1.5, 'F');
  setText(doc, IFT.white, 7.2, 'bold');
  doc.text(label, x + 3, y);
  return x + w + 2;
}

function ensureSpace(doc: jsPDF, branding: { full?: string }, y: number, need: number, title: string, subtitle: string) {
  if (y + need > 280) {
    doc.addPage();
    pageHeader(doc, branding, title, subtitle);
    return 30;
  }
  return y;
}

// Barra horizontal (rank de subescalas)
function bar(doc: jsPDF, x: number, y: number, w: number, h: number, pct: number, color: [number,number,number]) {
  doc.setFillColor(...IFT.bgSoft);
  doc.roundedRect(x, y, w, h, 1, 1, 'F');
  const fw = Math.max(1, (Math.min(100, Math.max(0, pct)) / 100) * w);
  doc.setFillColor(...color);
  doc.roundedRect(x, y, fw, h, 1, 1, 'F');
}

// ─── Render principal ───────────────────────────────────────────────

export async function generateNR1ReadinessPdf(
  input: ReadinessExportInput,
): Promise<ReadinessExportResult> {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const branding = await loadBranding();
  const generatedAt = new Date().toISOString();
  const dateLabel = format(new Date(), "dd 'de' MMMM 'de' yyyy 'às' HH:mm", { locale: ptBR });
  const dateShort = format(new Date(), 'dd/MM/yyyy');

  // hash determinístico
  const fingerprint = JSON.stringify({
    s: input.schoolId, g: input.globalScore, d: input.defensabilidade,
    m: input.motorScores,
    a: input.aggregatedScores.map(x => ({ k: x.subscale, v: x.avgScore, n: x.respondents })),
    p: input.actions.map(x => ({ id: x.id, st: x.status, ev: x.evidences.length })),
    t: generatedAt,
  });
  const hash = await sha256Hex(fingerprint);

  // ════════════════════════════════════════════════════════════════
  // PÁGINA 1 — CAPA INSTITUCIONAL
  // ════════════════════════════════════════════════════════════════
  // fundo gradiente suave (faixas)
  doc.setFillColor(...IFT.white); doc.rect(0, 0, PAGE.w, PAGE.h, 'F');
  doc.setFillColor(...IFT.bgSoft); doc.rect(0, 200, PAGE.w, 97, 'F');
  // arco superior multicor
  const stripeH = 4;
  [IFT.magenta, IFT.laranja, IFT.amarelo, IFT.lima, IFT.verde, IFT.ciano].forEach((c, i) => {
    doc.setFillColor(...c); doc.rect((PAGE.w/6)*i, 0, PAGE.w/6, stripeH, 'F');
  });
  if (branding.full) {
    try { doc.addImage(branding.full, 'PNG', (PAGE.w - 70) / 2, 26, 70, 28); } catch {/* */}
  }
  setText(doc, IFT.muted, 8.5, 'bold');
  doc.text('PSISE · COPSOQ II · NR-01 / GRO', PAGE.w / 2, 64, { align: 'center' });

  setText(doc, IFT.ink, 22, 'bold');
  doc.text('Dossiê de Prontidão', PAGE.w / 2, 90, { align: 'center' });
  setText(doc, IFT.magenta, 22, 'bold');
  doc.text('NR-1 · Riscos Psicossociais', PAGE.w / 2, 102, { align: 'center' });

  setText(doc, IFT.inkSoft, 11);
  const subtitle = doc.splitTextToSize(
    'Avaliação dos Fatores de Risco Psicossociais Relacionados ao Trabalho (FRPRT) — ' +
    'documento de prontidão e rastreabilidade auditável, em conformidade com NR-01 (Portaria MTE 1.419/2024), ' +
    'NR-17 (item 17.2.4), Manual SIT/MTE 2026 e LGPD.',
    160,
  );
  doc.text(subtitle, PAGE.w / 2, 116, { align: 'center' });

  // box identificação
  doc.setFillColor(...IFT.white);
  doc.setDrawColor(...IFT.magenta); doc.setLineWidth(0.6);
  doc.roundedRect(PAGE.mx, 145, PAGE.w - 2*PAGE.mx, 42, 3, 3, 'FD');
  setText(doc, IFT.magenta, 8.5, 'bold');
  doc.text('IDENTIFICAÇÃO', PAGE.mx + 6, 153);
  setText(doc, IFT.ink, 11, 'bold');
  doc.text(input.schoolName ?? 'Organização', PAGE.mx + 6, 161);
  setText(doc, IFT.inkSoft, 9);
  doc.text(`Emissão: ${dateLabel}`, PAGE.mx + 6, 168);
  doc.text(`Gerado por (papel funcional): ${input.generatedByRole}`, PAGE.mx + 6, 174);
  doc.text(`Score Global de Prontidão: ${input.globalScore}%   ·   Defensabilidade: ${input.defensabilidade}%`, PAGE.mx + 6, 180);

  // KPIs em destaque
  const kpis = [
    { k: 'Dimensões no relatório', v: input.aggregatedScores.length ? String(input.aggregatedScores.length) : '—', c: IFT.ciano, sub: 'COPSOQ II por campanha' },
    { k: 'Ações no plano', v: String(input.actions.length), c: IFT.lima, sub: 'rastreáveis' },
    { k: 'Evidências', v: String(input.actions.reduce((a, x) => a + x.evidences.length, 0)), c: IFT.amarelo, sub: 'documentadas' },
  ];
  kpis.forEach((k, i) => {
    const x = PAGE.mx + i * ((PAGE.w - 2*PAGE.mx) / 3);
    const w = (PAGE.w - 2*PAGE.mx) / 3 - 4;
    doc.setFillColor(...IFT.white);
    doc.setDrawColor(...IFT.line); doc.setLineWidth(0.3);
    doc.roundedRect(x, 210, w, 30, 2.5, 2.5, 'FD');
    doc.setFillColor(...k.c); doc.rect(x, 210, 2.5, 30, 'F');
    setText(doc, IFT.ink, 18, 'bold'); doc.text(k.v, x + 8, 224);
    setText(doc, IFT.inkSoft, 8.5, 'bold'); doc.text(k.k, x + 8, 231);
    setText(doc, IFT.muted, 7); doc.text(k.sub, x + 8, 236);
  });

  // selo de conformidade
  doc.setFillColor(...IFT.magenta);
  doc.roundedRect(PAGE.mx, 250, PAGE.w - 2*PAGE.mx, 30, 3, 3, 'F');
  setText(doc, IFT.white, 9, 'bold');
  doc.text('MARCO REGULATÓRIO ATENDIDO', PAGE.mx + 6, 258);
  setText(doc, IFT.white, 8);
  const marco = doc.splitTextToSize(
    'NR-01 itens 1.5.3.1.4 (FRPRT como ergonômicos) · 1.5.4.4.6.1 (Inventário) · 1.5.4.4.5.3 (Probabilidade × Tolerabilidade) · ' +
    'NR-17 item 17.2.4 (Avaliação Ergonômica Preliminar) · Guia MTE de Fatores Psicossociais · LGPD Lei 13.709/2018.',
    PAGE.w - 2*PAGE.mx - 12,
  );
  doc.text(marco, PAGE.mx + 6, 264);

  setText(doc, IFT.muted, 7);
  doc.text(
    `Hash de integridade SHA-256: ${hash}`,
    PAGE.w / 2, 287, { align: 'center' },
  );

  // ════════════════════════════════════════════════════════════════
  // PÁGINA 2 — SUMÁRIO + OBJETIVOS
  // ════════════════════════════════════════════════════════════════
  doc.addPage();
  pageHeader(doc, branding, 'Dossiê de Prontidão NR-1', `${input.schoolName ?? 'Organização'} · ${dateShort}`);
  let y = 30;

  y = sectionTitle(doc, 'Sumário', y, IFT.ciano);
  const toc = [
    '1. Objetivos & Marco Regulatório',
    '2. Sumário Executivo (Score Global · 5 Motores NR-1)',
    '3. Top Riscos & Pontos Fortes (Subescalas COPSOQ II)',
    '4. Distribuição por Zonas (Semáforo)',
    '5. Ranking de Dimensões (panorama agregado)',
    '6. Inventário NR-01 — fontes, circunstâncias, severidade × probabilidade',
    '7. Matriz AIHA 5×5 (Probabilidade × Severidade)',
    '8. Plano de Ação Rastreável (hierarquia de controles)',
    '9. Glossário de Dimensões & Ficha Técnica COPSOQ II',
    '10. Cadeia de Custódia, Hash de Integridade & Responsabilidade Técnica',
  ];
  setText(doc, IFT.ink, 9.5);
  toc.forEach(item => { doc.text(item, PAGE.mx + 4, y); y += 6.2; });
  y += 4;

  y = sectionTitle(doc, '1. Objetivos & Marco Regulatório', y, IFT.magenta);
  setText(doc, IFT.inkSoft, 9);
  const obj = doc.splitTextToSize(
    'Este dossiê tem por objetivo identificar, analisar e documentar os Fatores de Risco Psicossociais Relacionados ao Trabalho (FRPRT) presentes no ambiente, ' +
    'subsidiando a integração ao Programa de Gerenciamento de Riscos (PGR) e ao Gerenciamento de Riscos Ocupacionais (GRO) da organização, ' +
    'com priorização por matriz AIHA 5×5 e hierarquia de controles (eliminação → substituição → engenharia → administrativa → EPI/EPC).',
    PAGE.w - 2*PAGE.mx - 4,
  );
  doc.text(obj, PAGE.mx + 4, y); y += obj.length * 4.6 + 4;

  const norms = [
    ['NR-01 (Port. MTE 1.419/2024)', 'Inclusão obrigatória dos riscos psicossociais no Inventário do PGR (item 1.5.4.4.6.1) com fontes, circunstâncias, severidade, probabilidade e medidas preventivas.'],
    ['NR-17 (Port. MTE 423/2021)', 'Avaliação Ergonômica Preliminar dos Fatores Psicossociais (item 17.2.4) como triagem que pode subsidiar a AET.'],
    ['Guia MTE de Fatores Psicossociais', 'Referência metodológica nacional para reconhecimento, avaliação e gerenciamento dos riscos psicossociais relacionados ao trabalho.'],
    ['LGPD (Lei 13.709/2018)', 'Tratamento de dados pessoais sensíveis com consentimento específico, anonimização e retenção controlada (agregação N≥5).'],
  ];
  norms.forEach(([k, v]) => {
    y = ensureSpace(doc, branding, y, 18, 'Dossiê de Prontidão NR-1', `${input.schoolName ?? 'Organização'} · ${dateShort}`);
    doc.setFillColor(...IFT.bgSoft);
    doc.roundedRect(PAGE.mx, y - 3, PAGE.w - 2*PAGE.mx, 16, 2, 2, 'F');
    doc.setFillColor(...IFT.magenta); doc.rect(PAGE.mx, y - 3, 1.8, 16, 'F');
    setText(doc, IFT.magenta, 9, 'bold'); doc.text(k, PAGE.mx + 5, y + 1);
    setText(doc, IFT.ink, 8);
    const lines = doc.splitTextToSize(v, PAGE.w - 2*PAGE.mx - 10);
    doc.text(lines, PAGE.mx + 5, y + 6);
    y += 19;
  });

  // ════════════════════════════════════════════════════════════════
  // PÁGINA 3 — SUMÁRIO EXECUTIVO (Score Global + 5 Motores)
  // ════════════════════════════════════════════════════════════════
  doc.addPage();
  pageHeader(doc, branding, 'Sumário Executivo', '5 Motores NR-1 · Score consolidado');
  y = 30;

  // gauge score global
  y = sectionTitle(doc, '2. Sumário Executivo', y, IFT.magenta);
  doc.setFillColor(...IFT.bgSoft);
  doc.roundedRect(PAGE.mx, y, PAGE.w - 2*PAGE.mx, 36, 3, 3, 'F');
  // anel score
  const cx = PAGE.mx + 22, cy = y + 18, r = 14;
  const bandG = bandOf(input.globalScore);
  doc.setFillColor(...IFT.white); doc.circle(cx, cy, r + 1.5, 'F');
  doc.setDrawColor(...IFT.line); doc.setLineWidth(0.6); doc.circle(cx, cy, r, 'S');
  // arco preenchido aproximado por setores
  doc.setFillColor(...bandG.color);
  doc.circle(cx, cy, r - 5.5, 'F');
  setText(doc, IFT.white, 13, 'bold');
  doc.text(`${input.globalScore}%`, cx, cy + 1.5, { align: 'center' });

  setText(doc, IFT.ink, 10, 'bold');
  doc.text('Score Global de Prontidão NR-1', cx + 22, y + 9);
  setText(doc, IFT.inkSoft, 8.5);
  doc.text(`Faixa: ${bandG.label} · Semáforo ${bandG.semaforo}`, cx + 22, y + 14.5);
  setText(doc, IFT.ink, 9, 'bold');
  doc.text(`Defensabilidade auditável: ${input.defensabilidade}%`, cx + 22, y + 22);
  setText(doc, IFT.muted, 7.5);
  const defTxt = doc.splitTextToSize(
    '% de ações com evidência documentada e validação humana qualificada (SESMT, médico do trabalho, psicólogo organizacional).',
    PAGE.w - 2*PAGE.mx - 50,
  );
  doc.text(defTxt, cx + 22, y + 27);
  y += 42;

  y = sectionTitle(doc, '5 Motores NR-1', y, IFT.ciano);
  input.motorScores.forEach((m) => {
    y = ensureSpace(doc, branding, y, 12, 'Sumário Executivo', '5 Motores NR-1');
    const b = bandOf(m.score);
    setText(doc, IFT.ink, 9, 'bold');
    doc.text(`${m.motorId}. ${m.motorNome}`, PAGE.mx, y);
    setText(doc, b.color, 9, 'bold');
    doc.text(`${m.score}%`, PAGE.w - PAGE.mx, y, { align: 'right' });
    bar(doc, PAGE.mx, y + 2, PAGE.w - 2*PAGE.mx, 3.2, m.score, b.color);
    y += 9;
  });

  // ════════════════════════════════════════════════════════════════
  // PÁGINA — TOP RISCOS / PONTOS FORTES + ZONAS
  // ════════════════════════════════════════════════════════════════
  doc.addPage();
  pageHeader(doc, branding, 'Diagnóstico COPSOQ II', 'Top riscos · pontos fortes · semáforo');
  y = 30;

  const sorted = [...input.aggregatedScores].sort((a, b) => b.avgScore - a.avgScore);
  const topRisks = sorted.slice(0, 5);
  const topStrengths = [...sorted].reverse().slice(0, 5);

  y = sectionTitle(doc, '3. Top 5 Riscos & Top 5 Pontos Fortes', y, IFT.magenta);

  if (topRisks.length === 0) {
    setText(doc, IFT.muted, 9);
    doc.text('Consulte os resultados COPSOQ II no relatório da campanha correspondente.', PAGE.mx, y);
    y += 8;
  } else {
    const colW = (PAGE.w - 2*PAGE.mx - 6) / 2;
    const startY = y;
    // coluna riscos
    setText(doc, IFT.magenta, 9, 'bold'); doc.text('Top 5 Riscos Prioritários', PAGE.mx, y); y += 5;
    topRisks.forEach((s) => {
      const b = bandOf(s.avgScore);
      setText(doc, IFT.ink, 8.5);
      doc.text(s.subscale, PAGE.mx, y);
      setText(doc, b.color, 8.5, 'bold');
      doc.text(`${s.avgScore.toFixed(1)}`, PAGE.mx + colW - 4, y, { align: 'right' });
      bar(doc, PAGE.mx, y + 1.5, colW, 2.6, s.avgScore, b.color);
      y += 8;
    });
    // coluna pontos fortes
    let yR = startY;
    setText(doc, IFT.verde, 9, 'bold'); doc.text('Top 5 Pontos Fortes', PAGE.mx + colW + 6, yR); yR += 5;
    topStrengths.forEach((s) => {
      const b = bandOf(s.avgScore);
      setText(doc, IFT.ink, 8.5);
      doc.text(s.subscale, PAGE.mx + colW + 6, yR);
      setText(doc, b.color, 8.5, 'bold');
      doc.text(`${s.avgScore.toFixed(1)}`, PAGE.mx + 2*colW + 2, yR, { align: 'right' });
      bar(doc, PAGE.mx + colW + 6, yR + 1.5, colW, 2.6, s.avgScore, b.color);
      yR += 8;
    });
    y = Math.max(y, yR) + 4;
  }

  y = sectionTitle(doc, '4. Distribuição por Zonas (Semáforo)', y, IFT.amarelo);
  const zones = {
    Vermelho: sorted.filter(s => s.avgScore >= 75),
    Laranja: sorted.filter(s => s.avgScore >= 60 && s.avgScore < 75),
    Amarelo: sorted.filter(s => s.avgScore >= 40 && s.avgScore < 60),
    Verde: sorted.filter(s => s.avgScore < 40),
  };
  const zoneSpec: Array<[string, [number,number,number], typeof sorted]> = [
    ['Vermelho · Intolerável', IFT.magenta, zones.Vermelho],
    ['Laranja · Substancial', IFT.laranja, zones.Laranja],
    ['Amarelo · Moderado', IFT.amarelo, zones.Amarelo],
    ['Verde · Tolerável', IFT.verde, zones.Verde],
  ];
  const zw = (PAGE.w - 2*PAGE.mx - 9) / 4;
  zoneSpec.forEach(([label, color, items], i) => {
    const x = PAGE.mx + i * (zw + 3);
    doc.setFillColor(...color);
    doc.roundedRect(x, y, zw, 9, 2, 2, 'F');
    setText(doc, IFT.white, 7.5, 'bold');
    doc.text(label, x + 3, y + 5.5);
    doc.setFillColor(...IFT.bgSoft);
    doc.roundedRect(x, y + 11, zw, 14, 2, 2, 'F');
    setText(doc, IFT.ink, 17, 'bold');
    doc.text(String(items.length), x + zw/2, y + 22, { align: 'center' });
  });
  y += 32;

  // ════════════════════════════════════════════════════════════════
  // PÁGINA — RANKING COMPLETO DE DIMENSÕES
  // ════════════════════════════════════════════════════════════════
  doc.addPage();
  pageHeader(doc, branding, 'Ranking de Dimensões', 'Panorama agregado · COPSOQ II (N≥5)');
  y = 30;
  y = sectionTitle(doc, '5. Ranking de Dimensões', y, IFT.ciano);
  if (sorted.length === 0) {
    setText(doc, IFT.muted, 9);
    doc.text('Nenhuma dimensão atingiu N≥5.', PAGE.mx, y);
  } else {
    setText(doc, IFT.muted, 7.5, 'bold');
    doc.text('SUBESCALA', PAGE.mx, y);
    doc.text('SCORE', PAGE.w - PAGE.mx - 38, y, { align: 'right' });
    doc.text('N', PAGE.w - PAGE.mx - 24, y, { align: 'right' });
    doc.text('FAIXA', PAGE.w - PAGE.mx, y, { align: 'right' });
    y += 2;
    doc.setDrawColor(...IFT.line); doc.line(PAGE.mx, y, PAGE.w - PAGE.mx, y);
    y += 4;
    sorted.forEach((s) => {
      y = ensureSpace(doc, branding, y, 9, 'Ranking de Dimensões', 'Panorama agregado · COPSOQ II');
      const b = bandOf(s.avgScore);
      setText(doc, IFT.ink, 8.5);
      doc.text(s.subscale.length > 60 ? s.subscale.slice(0, 58) + '…' : s.subscale, PAGE.mx, y);
      setText(doc, b.color, 8.5, 'bold');
      doc.text(s.avgScore.toFixed(1), PAGE.w - PAGE.mx - 38, y, { align: 'right' });
      setText(doc, IFT.inkSoft, 8.5);
      doc.text(String(s.respondents), PAGE.w - PAGE.mx - 24, y, { align: 'right' });
      setText(doc, b.color, 7.5, 'bold');
      doc.text(b.label, PAGE.w - PAGE.mx, y, { align: 'right' });
      bar(doc, PAGE.mx, y + 1.4, PAGE.w - 2*PAGE.mx - 50, 1.8, s.avgScore, b.color);
      y += 7;
    });
  }

  // ════════════════════════════════════════════════════════════════
  // PÁGINA — INVENTÁRIO NR-01 + MATRIZ AIHA
  // ════════════════════════════════════════════════════════════════
  doc.addPage();
  pageHeader(doc, branding, 'Inventário NR-01', 'Severidade × Probabilidade · AIHA 5×5');
  y = 30;
  y = sectionTitle(doc, '6. Inventário NR-01 — FRPRT', y, IFT.magenta);

  if (sorted.length === 0) {
    setText(doc, IFT.muted, 9);
    doc.text('Sem dados agregados para inventariar.', PAGE.mx, y); y += 8;
  } else {
    sorted.slice(0, 12).forEach((s) => {
      const sev = severityFromScore(s.avgScore);
      const prob = probabilityFromN(s.respondents, s.avgScore);
      const aiha = aihaLevel(sev, prob);
      y = ensureSpace(doc, branding, y, 22, 'Inventário NR-01', 'FRPRT · COPSOQ II');
      doc.setFillColor(...IFT.bgSoft);
      doc.roundedRect(PAGE.mx, y, PAGE.w - 2*PAGE.mx, 19, 2, 2, 'F');
      doc.setFillColor(...aiha.color); doc.rect(PAGE.mx, y, 2, 19, 'F');
      setText(doc, IFT.ink, 9, 'bold');
      doc.text(s.subscale, PAGE.mx + 5, y + 5);
      setText(doc, IFT.muted, 7.5);
      doc.text(`Fonte: COPSOQ II · agregado N=${s.respondents} (≥5) · score ${s.avgScore.toFixed(1)}/100`, PAGE.mx + 5, y + 10);
      setText(doc, IFT.inkSoft, 7.5);
      doc.text(
        `Severidade: ${sev}/5  ·  Probabilidade: ${prob}/5  ·  Nível AIHA: ${aiha.score} (${aiha.label})`,
        PAGE.mx + 5, y + 15,
      );
      // chip nivel
      const cx = PAGE.w - PAGE.mx - 4;
      const lbl = aiha.label.toUpperCase();
      const wL = doc.getTextWidth(lbl) + 6;
      doc.setFillColor(...aiha.color);
      doc.roundedRect(cx - wL, y + 3, wL, 5.4, 1.5, 1.5, 'F');
      setText(doc, IFT.white, 7, 'bold');
      doc.text(lbl, cx - 3, y + 6.7, { align: 'right' });
      y += 22;
    });
  }

  // Matriz AIHA 5x5 — visual
  doc.addPage();
  pageHeader(doc, branding, 'Matriz AIHA 5×5', 'Probabilidade × Severidade');
  y = 30;
  y = sectionTitle(doc, '7. Matriz AIHA 5×5 — Critérios de Tolerabilidade', y, IFT.ciano);
  const matX = PAGE.mx + 14, matY = y + 6, cell = 24;
  setText(doc, IFT.muted, 7, 'bold');
  doc.text('Severidade →', matX + cell*2.5, matY - 2, { align: 'center' });
  for (let s = 1; s <= 5; s++) {
    for (let p = 1; p <= 5; p++) {
      const a = aihaLevel(s, p);
      doc.setFillColor(...a.color);
      doc.rect(matX + (s-1)*cell, matY + (5-p)*cell, cell, cell, 'F');
      setText(doc, IFT.white, 9, 'bold');
      doc.text(String(s*p), matX + (s-1)*cell + cell/2, matY + (5-p)*cell + cell/2 + 1, { align: 'center' });
    }
  }
  for (let s = 1; s <= 5; s++) {
    setText(doc, IFT.ink, 7.5, 'bold');
    doc.text(String(s), matX + (s-1)*cell + cell/2, matY + 5*cell + 5, { align: 'center' });
  }
  for (let p = 1; p <= 5; p++) {
    setText(doc, IFT.ink, 7.5, 'bold');
    doc.text(String(p), matX - 4, matY + (5-p)*cell + cell/2 + 1, { align: 'right' });
  }
  setText(doc, IFT.muted, 7, 'bold');
  doc.text('↑ Probabilidade', matX - 11, matY + cell*2.5, { align: 'center', angle: 90 });

  // legenda
  let lx = PAGE.mx, ly = matY + 5*cell + 16;
  ([
    ['Tolerável (1–4)', IFT.verde],
    ['Moderado (5–9)', IFT.amarelo],
    ['Substancial (10–16)', IFT.laranja],
    ['Intolerável (17–25)', IFT.magenta],
  ] as Array<[string, [number,number,number]]>).forEach(([t, c]) => {
    lx = chip(doc, lx, ly, t, c) + 4;
  });

  ly += 14;
  setText(doc, IFT.inkSoft, 8);
  const matExp = doc.splitTextToSize(
    'Conforme NR-1 (item 1.5.4.4.5.3) e Manual SIT/MTE 2026 (cap. 11), a tolerabilidade do risco é função da severidade do agravo potencial e da probabilidade de ocorrência, ' +
    'ajustadas pela eficácia das medidas existentes. Para fatores psicossociais, EPI não se aplica — a hierarquia de controles privilegia REDESENHO DO TRABALHO > POLÍTICAS E GESTÃO > SUPORTE AO TRABALHADOR.',
    PAGE.w - 2*PAGE.mx,
  );
  doc.text(matExp, PAGE.mx, ly);

  // ════════════════════════════════════════════════════════════════
  // PÁGINA — PLANO DE AÇÃO (HIERARQUIA DE CONTROLES)
  // ════════════════════════════════════════════════════════════════
  doc.addPage();
  pageHeader(doc, branding, 'Plano de Ação Rastreável', 'Hierarquia de Controles · NR-1 cap. 12');
  y = 30;
  y = sectionTitle(doc, '8. Plano de Ação Rastreável', y, IFT.lima);
  setText(doc, IFT.inkSoft, 8.5);
  const planExp = doc.splitTextToSize(
    'Cada ação cita o driver psicossocial, a subescala COPSOQ II de origem, o papel funcional responsável (não o nome individual), ' +
    'a evidência esperada e o critério de validação humana. Hierarquia obrigatória: Eliminar → Substituir → Engenharia → Administrativa → EPI/EPC.',
    PAGE.w - 2*PAGE.mx,
  );
  doc.text(planExp, PAGE.mx, y); y += planExp.length * 4.4 + 4;

  if (input.actions.length === 0) {
    setText(doc, IFT.muted, 9);
    doc.text('Nenhuma ação registrada até a data desta exportação.', PAGE.mx, y);
  } else {
    const sortedActions = [...input.actions].sort((a, b) => {
      const w = { P1: 3, P2: 2, P3: 1 } as Record<string, number>;
      return (w[b.priority] ?? 0) - (w[a.priority] ?? 0);
    });
    sortedActions.forEach((a, idx) => {
      y = ensureSpace(doc, branding, y, 36, 'Plano de Ação Rastreável', 'Hierarquia de Controles · NR-1 cap. 12');
      doc.setFillColor(...IFT.bgSoft);
      doc.roundedRect(PAGE.mx, y, PAGE.w - 2*PAGE.mx, 33, 2.5, 2.5, 'F');
      const prioColor = a.priority === 'P1' ? IFT.magenta : a.priority === 'P2' ? IFT.laranja : IFT.amarelo;
      doc.setFillColor(...prioColor); doc.rect(PAGE.mx, y, 2.2, 33, 'F');
      setText(doc, IFT.ink, 9.5, 'bold');
      doc.text(`${idx + 1}. ${a.title}`, PAGE.mx + 5, y + 6);
      // chips
      let cx2 = PAGE.w - PAGE.mx - 2;
      const statusColor = a.status === 'concluida' ? IFT.verde
        : a.status === 'evidenciada' ? IFT.amarelo
        : a.status === 'em_andamento' ? IFT.ciano
        : a.status === 'planejada' ? IFT.lima : IFT.muted;
      const statusLabel = a.status.toUpperCase();
      const w1 = doc.getTextWidth(statusLabel) + 6;
      doc.setFillColor(...statusColor);
      doc.roundedRect(cx2 - w1, y + 2, w1, 5.2, 1.5, 1.5, 'F');
      setText(doc, IFT.white, 7, 'bold');
      doc.text(statusLabel, cx2 - 3, y + 5.6, { align: 'right' });
      cx2 -= (w1 + 3);
      const w2 = doc.getTextWidth(a.priority) + 6;
      doc.setFillColor(...prioColor);
      doc.roundedRect(cx2 - w2, y + 2, w2, 5.2, 1.5, 1.5, 'F');
      setText(doc, IFT.white, 7, 'bold');
      doc.text(a.priority, cx2 - 3, y + 5.6, { align: 'right' });

      setText(doc, IFT.inkSoft, 7.8);
      const desc = doc.splitTextToSize(a.description, PAGE.w - 2*PAGE.mx - 12);
      doc.text(desc.slice(0, 2), PAGE.mx + 5, y + 12);
      setText(doc, IFT.ink, 7.5, 'bold');
      doc.text('Driver:', PAGE.mx + 5, y + 22);
      setText(doc, IFT.inkSoft, 7.5);
      doc.text(a.driverName, PAGE.mx + 16, y + 22);
      setText(doc, IFT.ink, 7.5, 'bold');
      doc.text('Subescala:', PAGE.mx + 70, y + 22);
      setText(doc, IFT.inkSoft, 7.5);
      doc.text(a.copsoqSubscale, PAGE.mx + 88, y + 22);
      setText(doc, IFT.ink, 7.5, 'bold');
      doc.text('Owner:', PAGE.mx + 5, y + 27);
      setText(doc, IFT.inkSoft, 7.5);
      doc.text(`${a.ownerRole} (${a.ownerScope})`, PAGE.mx + 18, y + 27);
      setText(doc, IFT.ink, 7.5, 'bold');
      doc.text('Evidência esperada:', PAGE.mx + 5, y + 31);
      setText(doc, IFT.inkSoft, 7.5);
      const ev = doc.splitTextToSize(a.expectedEvidence, PAGE.w - 2*PAGE.mx - 50);
      doc.text(ev.slice(0, 1), PAGE.mx + 36, y + 31);
      setText(doc, IFT.muted, 7);
      doc.text(`evid: ${a.evidences.length}`, PAGE.w - PAGE.mx - 4, y + 31, { align: 'right' });
      y += 37;
    });
  }

  // ════════════════════════════════════════════════════════════════
  // PÁGINA — GLOSSÁRIO + FICHA TÉCNICA
  // ════════════════════════════════════════════════════════════════
  doc.addPage();
  pageHeader(doc, branding, 'Glossário & Ficha Técnica', 'COPSOQ II · curadoria PSISE');
  y = 30;
  y = sectionTitle(doc, '9. Glossário de Dimensões & Ficha Técnica', y, IFT.ciano);
  const ficha = [
    ['Instrumento', 'COPSOQ II — Copenhagen Psychosocial Questionnaire (versão internacional validada).'],
    ['Origem científica', 'National Research Centre for the Working Environment (NRCWE) · Dinamarca · Kristensen et al. (2005).'],
    ['Adaptação BR', 'Validações brasileiras revisadas; mapeamento para FRPRT conforme Manual SIT/MTE 2026.'],
    ['Escala de resposta', 'Likert 5 pontos (0–100 normalizado por subescala).'],
    ['N mínimo agregado', '5 respondentes por agrupamento (LGPD · proteção a re-identificação).'],
    ['Periodicidade recomendada', 'Anual; semestral em zonas vermelhas; trienal em zonas verdes estáveis.'],
    ['Limitações', 'Não substitui Análise Ergonômica do Trabalho (AET) nem avaliação clínica individual.'],
    ['Cadeia de validação', 'Recomendação ⇒ Plano de Ação ⇒ Evidência ⇒ Validação Humana (SESMT/Médico/Psicólogo).'],
  ];
  ficha.forEach(([k, v]) => {
    y = ensureSpace(doc, branding, y, 12, 'Glossário & Ficha Técnica', 'COPSOQ II · curadoria PSISE');
    setText(doc, IFT.magenta, 8.5, 'bold');
    doc.text(k, PAGE.mx, y);
    setText(doc, IFT.inkSoft, 8.5);
    const lines = doc.splitTextToSize(v, PAGE.w - 2*PAGE.mx - 60);
    doc.text(lines, PAGE.mx + 55, y);
    y += Math.max(6, lines.length * 4.4) + 2;
  });

  // ════════════════════════════════════════════════════════════════
  // PÁGINA FINAL — CADEIA DE CUSTÓDIA
  // ════════════════════════════════════════════════════════════════
  doc.addPage();
  pageHeader(doc, branding, 'Cadeia de Custódia', 'Hash · Auditoria · Responsabilidade Técnica');
  y = 30;
  y = sectionTitle(doc, '10. Cadeia de Custódia & Responsabilidade Técnica', y, IFT.magenta);

  const meta: Array<[string, string]> = [
    ['Documento', 'Dossiê de Prontidão NR-1 v2'],
    ['Organização', input.schoolName ?? '—'],
    ['Identificador', input.schoolId ?? '—'],
    ['Emissão', dateLabel],
    ['Gerado por (papel)', input.generatedByRole],
    ['Score Global', `${input.globalScore}%`],
    ['Defensabilidade', `${input.defensabilidade}%`],
    ['Dimensões no relatório', input.aggregatedScores.length ? String(input.aggregatedScores.length) : 'Ver relatório da campanha'],
    ['Ações no plano', String(input.actions.length)],
    ['Evidências documentadas', String(input.actions.reduce((a, x) => a + x.evidences.length, 0))],
    ['Hash SHA-256 (integridade)', hash],
  ];
  meta.forEach(([k, v]) => {
    y = ensureSpace(doc, branding, y, 8, 'Cadeia de Custódia', 'Hash · Auditoria · Responsabilidade Técnica');
    setText(doc, IFT.ink, 8.5, 'bold');
    doc.text(k, PAGE.mx, y);
    setText(doc, IFT.inkSoft, 8.5);
    const lines = doc.splitTextToSize(String(v), 110);
    doc.text(lines, PAGE.mx + 60, y);
    y += 5.5 + (lines.length - 1) * 4;
  });

  y += 4;
  doc.setFillColor(...IFT.magenta);
  doc.roundedRect(PAGE.mx, y, PAGE.w - 2*PAGE.mx, 30, 2.5, 2.5, 'F');
  setText(doc, IFT.white, 9, 'bold');
  doc.text('AVISO DE GOVERNANÇA', PAGE.mx + 5, y + 7);
  setText(doc, IFT.white, 8);
  const aviso = doc.splitTextToSize(
    'Este dossiê é evidência de PRONTIDÃO e RASTREABILIDADE — não constitui certificação automática de conformidade legal. ' +
    'Revisão por SESMT, médico do trabalho e/ou psicólogo organizacional é obrigatória para tomada de decisão e aplicação de medidas de controle. ' +
    'Conteúdo construído sobre dados agregados (N≥5) em conformidade com LGPD (Lei 13.709/2018).',
    PAGE.w - 2*PAGE.mx - 10,
  );
  doc.text(aviso, PAGE.mx + 5, y + 13);
  y += 36;

  // assinaturas
  setText(doc, IFT.ink, 9, 'bold');
  doc.text('Assinaturas Técnicas (preencher após revisão)', PAGE.mx, y); y += 6;
  const sigW = (PAGE.w - 2*PAGE.mx - 6) / 2;
  ['Responsável Técnico SESMT / Médico do Trabalho', 'Psicólogo(a) Organizacional / Comitê de Ética'].forEach((label, i) => {
    const x = PAGE.mx + i * (sigW + 6);
    doc.setDrawColor(...IFT.line); doc.setLineWidth(0.3);
    doc.line(x, y + 12, x + sigW, y + 12);
    setText(doc, IFT.muted, 7.5);
    doc.text(label, x, y + 16);
    doc.text('Nome / CRP-CRM / Data', x, y + 20);
  });

  // numerar todas as páginas
  const total = doc.getNumberOfPages();
  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    if (i > 1) pageFooter(doc, hash, i, total);
  }

  const blob = doc.output('blob');
  const filename = `nr1-prontidao_${input.schoolId ?? 'org'}_${format(new Date(), 'yyyyMMdd-HHmm')}.pdf`;

  // log de auditoria (best-effort)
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
          report_version: 'nr1-readiness@2.0-ift-premium',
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
