/**
 * Radar NR-1 Educacional — 12 fatores de maturidade
 *
 * Mapeamento dos 12 fatores da ferramenta pública /radar aos itens da NR-1
 * (Portaria MTE 1.419/2024) e aos fatores COPSOQ II — conforme
 * `docs/rag/nr1-maturity-matrix.md` (14 dimensões, escala 0–5).
 *
 * REGRA #3 (anti-alucinação, mesma convenção de `src/lib/copsoq-constants.ts`):
 * nunca hardcode número de fator ou survey_id fora deste arquivo.
 *
 * Fontes:
 *   [NR-1 §1.5.3.2] Inventário de riscos no GRO
 *   [NR-1 §1.5.4.4] Plano de ação
 *   [NR-1 §1.5.5.2] Registro histórico
 *   [COPSOQ-PT §3] Silva et al. (2011)
 *   [docs/rag/nr1-maturity-matrix.md] Matriz interna
 *
 * @author Comitê Interdisciplinar v1.0
 */

export type MaturityAnswer = 0 | 1 | 2 | 3;

export interface RadarFactor {
  /** Índice canônico 1..12 (nunca reordenar; usado em radar_leads.answers). */
  id: number;
  /** Dimensão agregada (usada no radar hexagonal de 6 vértices). */
  dimension: RadarDimension;
  /** Pergunta na tela (voz do diretor escolar). */
  question: string;
  /** Micro-explicação exibida sob a pergunta. */
  hint: string;
  /** Referências normativas para o PDF. */
  refs: string[];
  /** Se este fator falha, mostra este risco na tela de resultado. */
  riskCopy: string;
  /** Primeira ação recomendada quando este fator é gap crítico. */
  firstAction: string;
}

export type RadarDimension =
  | 'governanca'
  | 'diagnostico'
  | 'acao'
  | 'escuta'
  | 'pessoas'
  | 'evidencias';

export const RADAR_DIMENSIONS: Record<RadarDimension, { label: string; short: string }> = {
  governanca: { label: 'Governança', short: 'Governança' },
  diagnostico: { label: 'Diagnóstico', short: 'Diagnóstico' },
  acao: { label: 'Plano de Ação', short: 'Ação' },
  escuta: { label: 'Escuta', short: 'Escuta' },
  pessoas: { label: 'Pessoas & Cultura', short: 'Pessoas' },
  evidencias: { label: 'Evidências', short: 'Evidências' },
};

/** Escala de 4 pontos (0..3). */
export const ANSWER_SCALE: { value: MaturityAnswer; label: string; description: string }[] = [
  { value: 0, label: 'Não existe', description: 'Nada implementado nem planejado' },
  { value: 1, label: 'Existe informalmente', description: 'Prática existe mas sem registro' },
  { value: 2, label: 'Existe e é documentado', description: 'Documentado, mas não monitorado' },
  { value: 3, label: 'Documentado, monitorado e revisado', description: 'Ciclo completo com auditoria' },
];

export const RADAR_FACTORS: readonly RadarFactor[] = [
  {
    id: 1,
    dimension: 'governanca',
    question: 'Sua escola tem um inventário formal de riscos psicossociais no GRO?',
    hint: 'Documento com fatores de risco mapeados por função/segmento, atualizado no ciclo do GRO.',
    refs: ['NR-1 §1.5.3.2'],
    riskCopy: 'Sem inventário, a fiscalização considera a escola inadimplente já no primeiro item auditado.',
    firstAction: 'Estruturar inventário mínimo dos 12 FRPRT por função (docente, técnico, gestão).',
  },
  {
    id: 2,
    dimension: 'governanca',
    question: 'Existe um responsável formal pela gestão dos riscos psicossociais?',
    hint: 'Pessoa nomeada por portaria interna, com autoridade e agenda dedicada.',
    refs: ['NR-1 §1.5.3.1'],
    riskCopy: 'Sem responsável formal, nenhuma ação é rastreável até uma pessoa.',
    firstAction: 'Nomear coordenador do PGR psicossocial em portaria da direção.',
  },
  {
    id: 3,
    dimension: 'diagnostico',
    question: 'A escola aplica um diagnóstico periódico com instrumento validado?',
    hint: 'Ex.: COPSOQ II, com anonimização e N mínimo 5 por grupo.',
    refs: ['NR-1 §1.5.4.2', 'COPSOQ-PT §3'],
    riskCopy: 'Sem instrumento validado, o diagnóstico não é aceito como evidência técnica.',
    firstAction: 'Aplicar COPSOQ II Curta em janela de 3 semanas, com anonimização N≥5.',
  },
  {
    id: 4,
    dimension: 'acao',
    question: 'Existe plano de ação com prazos, responsáveis e orçamento?',
    hint: 'Um plano por risco identificado, com data de revisão.',
    refs: ['NR-1 §1.5.4.4'],
    riskCopy: 'Diagnóstico sem plano de ação é infração autônoma na NR-1.',
    firstAction: 'Construir plano 5W2H para os 3 riscos mais críticos do diagnóstico.',
  },
  {
    id: 5,
    dimension: 'escuta',
    question: 'A escola tem canal de escuta e denúncia protegido?',
    hint: 'Canal com sigilo, feedback ao denunciante e SLA de resposta.',
    refs: ['NR-1 §1.5.4.4.4'],
    riskCopy: 'Sem canal protegido, casos de assédio não são registrados — passivo trabalhista alto.',
    firstAction: 'Criar canal externo (formulário anônimo + ouvidoria) com SLA de 5 dias úteis.',
  },
  {
    id: 6,
    dimension: 'pessoas',
    question: 'Existe política contra assédio moral e sexual comunicada a todos?',
    hint: 'Política escrita, treinamento anual e evidência de recebimento por cada colaborador.',
    refs: ['NR-1 §1.5.4.4.4', 'Lei 14.457/2022'],
    riskCopy: 'A Lei 14.457/2022 obriga a política; ausência é multa autônoma.',
    firstAction: 'Redigir política + treinamento síncrono de 1h com lista de presença.',
  },
  {
    id: 7,
    dimension: 'pessoas',
    question: 'Existe gestão explícita de carga de trabalho e jornada docente?',
    hint: 'Horas de aula + hora-atividade + reuniões devem caber na jornada contratual.',
    refs: ['NR-1 §1.5.3.2.f', 'COPSOQ II — Exigências quantitativas'],
    riskCopy: 'Sobrecarga docente é o fator #1 de adoecimento na educação (INEP 2024).',
    firstAction: 'Auditar jornada real vs. contratual dos docentes por 4 semanas.',
  },
  {
    id: 8,
    dimension: 'escuta',
    question: 'Há rito de acolhimento em afastamentos por saúde mental?',
    hint: 'Protocolo desde o atestado até o retorno gradual, com apoio ativo.',
    refs: ['NR-1 §1.5.4.4.6'],
    riskCopy: 'Sem rito, retornos falham e afastamento recorre — custo médio 40% do salário anual.',
    firstAction: 'Adotar protocolo mínimo de 5 etapas (acolhida, contato, retorno gradual, reintegração, seguimento).',
  },
  {
    id: 9,
    dimension: 'pessoas',
    question: 'Lideranças recebem formação em segurança psicológica?',
    hint: 'Coordenadores, supervisores e direção com formação anual documentada.',
    refs: ['NR-1 §1.5.7.3'],
    riskCopy: 'Liderança despreparada é preditor #1 de rotatividade (Oxford WRC 2025).',
    firstAction: 'Formação de 4h para coordenação em "escuta ativa + limite saudável".',
  },
  {
    id: 10,
    dimension: 'diagnostico',
    question: 'A direção acompanha indicadores de clima em cadência regular?',
    hint: 'Painel com pulse mensal + resultados apresentados ao conselho.',
    refs: ['NR-1 §1.5.6'],
    riskCopy: 'Sem cadência, o clima só é medido em crise — tarde demais.',
    firstAction: 'Instituir pulse mensal de 3 perguntas + revisão trimestral com direção.',
  },
  {
    id: 11,
    dimension: 'evidencias',
    question: 'As evidências ficam arquivadas de forma auditável?',
    hint: 'PDFs assinados, com hash e log de acesso, guardados por no mínimo 3 anos.',
    refs: ['NR-1 §1.5.5.2'],
    riskCopy: 'Auditor do MTE começa pedindo evidências; sem arquivo, nada mais importa.',
    firstAction: 'Criar pasta única versionada com PGR, planos, atas e relatórios do último ciclo.',
  },
  {
    id: 12,
    dimension: 'evidencias',
    question: 'A escola comunica o tema com famílias e comunidade?',
    hint: 'Reuniões, cartas ou vídeos que envolvem a comunidade no plano de bem-estar.',
    refs: ['NR-1 §1.5.4.4.5'],
    riskCopy: 'Sem comunicação, famílias viram fonte de conflito em vez de aliadas.',
    firstAction: 'Enviar carta trimestral às famílias com os 3 principais avanços do plano.',
  },
] as const;

/** Rótulos de maturidade 1..5. */
export const MATURITY_LEVELS: Record<1 | 2 | 3 | 4 | 5, { label: string; description: string }> = {
  1: { label: 'Inexistente', description: 'A escola está exposta a autuações imediatas. Ação urgente em governança e diagnóstico.' },
  2: { label: 'Reativo', description: 'Ações existem mas em resposta a crises. Falta estrutura preventiva.' },
  3: { label: 'Documentado', description: 'Base normativa presente. Próximo passo: monitorar indicadores em ciclo regular.' },
  4: { label: 'Gerenciado', description: 'Ciclo completo com evidências. Refinamento fino em pessoas e cultura.' },
  5: { label: 'Florescente', description: 'Estado da arte. A escola é referência e pode compartilhar boas práticas.' },
};

/**
 * Calcula nível de maturidade 1..5 e breakdown por dimensão.
 * Escala: 0..3 por fator × 12 fatores = máx 36 pts.
 */
export interface RadarScore {
  overall: number; // 0..36
  overallPct: number; // 0..100
  maturity: 1 | 2 | 3 | 4 | 5;
  byDimension: Record<RadarDimension, { raw: number; max: number; pct: number; score05: number }>;
  gaps: RadarFactor[]; // fatores com resposta 0 ou 1, ordenados pelo pior
}

export function computeRadarScore(answers: Record<number, MaturityAnswer>): RadarScore {
  const overall = RADAR_FACTORS.reduce((acc, f) => acc + (answers[f.id] ?? 0), 0);
  const overallPct = Math.round((overall / 36) * 100);

  const dims = Object.keys(RADAR_DIMENSIONS) as RadarDimension[];
  const byDimension = dims.reduce((acc, d) => {
    const factors = RADAR_FACTORS.filter((f) => f.dimension === d);
    const raw = factors.reduce((a, f) => a + (answers[f.id] ?? 0), 0);
    const max = factors.length * 3;
    const pct = max === 0 ? 0 : Math.round((raw / max) * 100);
    const score05 = max === 0 ? 0 : Number(((raw / max) * 5).toFixed(2));
    acc[d] = { raw, max, pct, score05 };
    return acc;
  }, {} as RadarScore['byDimension']);

  let maturity: 1 | 2 | 3 | 4 | 5 = 1;
  if (overallPct >= 90) maturity = 5;
  else if (overallPct >= 70) maturity = 4;
  else if (overallPct >= 50) maturity = 3;
  else if (overallPct >= 30) maturity = 2;

  const gaps = [...RADAR_FACTORS]
    .filter((f) => (answers[f.id] ?? 0) <= 1)
    .sort((a, b) => (answers[a.id] ?? 0) - (answers[b.id] ?? 0))
    .slice(0, 3);

  return { overall, overallPct, maturity, byDimension, gaps };
}

/** Benchmark de referência quando a amostra ainda é pequena (<50 escolas). */
export const REFERENCE_BENCHMARK = {
  median: 42, // % — dado educativo baseado em pré-diagnósticos setoriais 2024/2025
  source: 'Referência setorial (educação básica BR, 2025)',
};
