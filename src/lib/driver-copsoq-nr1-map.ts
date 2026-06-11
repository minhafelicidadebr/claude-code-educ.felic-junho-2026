/**
 * MAPA DE CONEXÕES — Driver Playbook 2.0 ↔ Subescala COPSOQ II ↔ FRPRT NR-1
 *
 * Tecido conjuntivo entre os 3 frameworks. Fonte única de verdade para
 * cálculo de driver scores, recomendações cruzadas e geração de plano de ação.
 *
 * Referências:
 *   [Oxford/Indeed 2023] Work Wellbeing Playbook 2.0 — 12 drivers
 *   [COPSOQ-PT §3] Manual COPSOQ II — Versão Portuguesa
 *   [NR-1 §1.5] Gerenciamento de Riscos Ocupacionais (FRPRT)
 *   [docs/rag/copsoq-playbook-matrix.md]
 *
 * @author Comitê Interdisciplinar v3.0
 */

export type FRPRTCategory =
  | 'sobrecarga'
  | 'autonomia'
  | 'relacional'
  | 'reconhecimento'
  | 'organizacao'
  | 'resultado';

export interface PlaybookDriver {
  id: number;
  slug: string;
  name: string;
  icon: string;
  color: string;
  bgColor: string;
  description: string;
  /**
   * Ponte explícita para o catálogo de UI (`wellbeing-drivers-data.ts`), que usa
   * outra nomenclatura. Dois catálogos coexistem por decisão documentada
   * (2026-06-11): este (numérico, NR-1/matriz) e o de UI (slugs WWP).
   * Mapeamentos semânticos não-1:1: belonging+inclusion → inclusion_belonging;
   * autonomy → flexibility. `management` e `stress` (UI) não têm contraparte aqui.
   */
  uiSlug: string;
}

/** Os 12 Drivers do Work Wellbeing Playbook 2.0 (Oxford × Indeed, 2023). */
export const PLAYBOOK_DRIVERS: PlaybookDriver[] = [
  { id: 1, slug: 'fair-pay', uiSlug: 'compensation', name: 'Salário Justo', icon: 'BadgeDollarSign', color: 'text-emerald-600', bgColor: 'bg-emerald-500/10', description: 'Compensação adequada ao esforço e ao mercado.' },
  { id: 2, slug: 'belonging', uiSlug: 'inclusion_belonging', name: 'Pertencimento', icon: 'Users', color: 'text-rose-600', bgColor: 'bg-rose-500/10', description: 'Sentir-se aceito e parte da comunidade.' },
  { id: 3, slug: 'purpose', uiSlug: 'purpose', name: 'Propósito', icon: 'Compass', color: 'text-violet-600', bgColor: 'bg-violet-500/10', description: 'Conexão entre tarefas e impacto significativo.' },
  { id: 4, slug: 'achievement', uiSlug: 'achievement', name: 'Conquista', icon: 'Trophy', color: 'text-amber-600', bgColor: 'bg-amber-500/10', description: 'Sensação de progresso e realização.' },
  { id: 5, slug: 'support', uiSlug: 'support', name: 'Suporte', icon: 'HeartHandshake', color: 'text-sky-600', bgColor: 'bg-sky-500/10', description: 'Apoio prático e emocional de líderes e pares.' },
  { id: 6, slug: 'inclusion', uiSlug: 'inclusion_belonging', name: 'Inclusão', icon: 'Globe2', color: 'text-fuchsia-600', bgColor: 'bg-fuchsia-500/10', description: 'Diversidade respeitada, voz garantida.' },
  { id: 7, slug: 'flexibility', uiSlug: 'flexibility', name: 'Flexibilidade', icon: 'Shuffle', color: 'text-cyan-600', bgColor: 'bg-cyan-500/10', description: 'Autonomia sobre quando, onde e como trabalhar.' },
  { id: 8, slug: 'energy', uiSlug: 'energy', name: 'Energia', icon: 'BatteryCharging', color: 'text-orange-600', bgColor: 'bg-orange-500/10', description: 'Vitalidade física e mental sustentável.' },
  { id: 9, slug: 'learning', uiSlug: 'learning', name: 'Aprendizado', icon: 'GraduationCap', color: 'text-indigo-600', bgColor: 'bg-indigo-500/10', description: 'Oportunidades de crescimento e desenvolvimento.' },
  { id: 10, slug: 'trust', uiSlug: 'trust', name: 'Confiança', icon: 'ShieldCheck', color: 'text-blue-600', bgColor: 'bg-blue-500/10', description: 'Crença na liderança e na organização.' },
  { id: 11, slug: 'autonomy', uiSlug: 'flexibility', name: 'Autonomia', icon: 'Wand2', color: 'text-teal-600', bgColor: 'bg-teal-500/10', description: 'Liberdade de decidir sobre o próprio trabalho.' },
  { id: 12, slug: 'recognition', uiSlug: 'appreciation', name: 'Reconhecimento', icon: 'Award', color: 'text-pink-600', bgColor: 'bg-pink-500/10', description: 'Esforços percebidos e valorizados.' },
];

export const getDriverById = (id: number) => PLAYBOOK_DRIVERS.find((d) => d.id === id);

/** Mapeamento canônico subescala COPSOQ → drivers Playbook → FRPRT NR-1. */
export interface MatrixNode {
  copsoqSubscale: string; // id da subescala (ver src/lib/copsoq2-data.ts)
  copsoqName: string;
  drivers: Array<{ driverId: number; weight: number }>;
  frprtNR1: string;
  frprtCategory: FRPRTCategory;
  questSuggestion: string;
  interventionSuggestion: string;
}

export const COPSOQ_DRIVER_NR1_MATRIX: MatrixNode[] = [
  // Domínio 1 · Exigências
  { copsoqSubscale: 'quantitative_demands', copsoqName: 'Exigências quantitativas',
    drivers: [{ driverId: 8, weight: 0.6 }, { driverId: 7, weight: 0.4 }],
    frprtNR1: 'Sobrecarga de trabalho', frprtCategory: 'sobrecarga',
    questSuggestion: 'Bloqueio de 2h sem reunião na agenda',
    interventionSuggestion: 'Revisão de carga e redistribuição (30d)' },
  { copsoqSubscale: 'work_pace', copsoqName: 'Ritmo de trabalho',
    drivers: [{ driverId: 8, weight: 0.7 }, { driverId: 11, weight: 0.3 }],
    frprtNR1: 'Pressão temporal', frprtCategory: 'sobrecarga',
    questSuggestion: 'Técnica Pomodoro nas correções',
    interventionSuggestion: 'Buffer de 20% no planejamento (45d)' },
  { copsoqSubscale: 'cognitive_demands', copsoqName: 'Exigências cognitivas',
    drivers: [{ driverId: 9, weight: 0.5 }, { driverId: 8, weight: 0.5 }],
    frprtNR1: 'Sobrecarga cognitiva', frprtCategory: 'sobrecarga',
    questSuggestion: 'Pausa de 10min a cada bloco de aula',
    interventionSuggestion: 'Materiais de apoio padronizados (60d)' },
  { copsoqSubscale: 'emotional_demands', copsoqName: 'Exigências emocionais',
    drivers: [{ driverId: 5, weight: 0.6 }, { driverId: 8, weight: 0.4 }],
    frprtNR1: 'Sobrecarga emocional', frprtCategory: 'sobrecarga',
    questSuggestion: 'Diário de descompressão semanal',
    interventionSuggestion: 'Supervisão psicossocial mensal (60d)' },

  // Domínio 2 · Organização
  { copsoqSubscale: 'influence', copsoqName: 'Influência no trabalho',
    drivers: [{ driverId: 11, weight: 0.7 }, { driverId: 7, weight: 0.3 }],
    frprtNR1: 'Baixa autonomia', frprtCategory: 'autonomia',
    questSuggestion: 'Sugerir 1 melhoria na rotina semanal',
    interventionSuggestion: 'Co-design do calendário (45d)' },
  { copsoqSubscale: 'development', copsoqName: 'Possibilidades de desenvolvimento',
    drivers: [{ driverId: 9, weight: 0.7 }, { driverId: 4, weight: 0.3 }],
    frprtNR1: 'Falta de desenvolvimento', frprtCategory: 'autonomia',
    questSuggestion: 'Inscrever-se em 1 trilha do app',
    interventionSuggestion: 'Plano de desenvolvimento individual (90d)' },
  { copsoqSubscale: 'meaning', copsoqName: 'Significado do trabalho',
    drivers: [{ driverId: 3, weight: 1.0 }],
    frprtNR1: 'Ausência de sentido', frprtCategory: 'reconhecimento',
    questSuggestion: 'Anotar 1 impacto positivo da semana',
    interventionSuggestion: 'Storytelling de ex-alunos em reuniões (30d)' },
  { copsoqSubscale: 'commitment', copsoqName: 'Compromisso com o local',
    drivers: [{ driverId: 2, weight: 0.5 }, { driverId: 3, weight: 0.5 }],
    frprtNR1: 'Baixo engajamento', frprtCategory: 'reconhecimento',
    questSuggestion: 'Compartilhar 1 conquista com a equipe',
    interventionSuggestion: 'Rituais de celebração mensais (45d)' },

  // Domínio 3 · Relações & Liderança
  { copsoqSubscale: 'predictability', copsoqName: 'Previsibilidade',
    drivers: [{ driverId: 10, weight: 0.6 }, { driverId: 5, weight: 0.4 }],
    frprtNR1: 'Falta de previsibilidade', frprtCategory: 'organizacao',
    questSuggestion: 'Pedir agenda da semana antecipada',
    interventionSuggestion: 'Calendário fixo + comunicado semanal (30d)' },
  { copsoqSubscale: 'rewards', copsoqName: 'Reconhecimento',
    drivers: [{ driverId: 12, weight: 0.8 }, { driverId: 1, weight: 0.2 }],
    frprtNR1: 'Baixo reconhecimento', frprtCategory: 'reconhecimento',
    questSuggestion: 'Reconhecer 1 colega esta semana',
    interventionSuggestion: 'Programa Reconhecimento Mensal (45d)' },
  { copsoqSubscale: 'role_clarity', copsoqName: 'Transparência do papel',
    drivers: [{ driverId: 5, weight: 0.5 }, { driverId: 10, weight: 0.5 }],
    frprtNR1: 'Conflito de papel', frprtCategory: 'organizacao',
    questSuggestion: 'Revisar descrição do cargo',
    interventionSuggestion: 'Workshop de clareza de funções (60d)' },
  { copsoqSubscale: 'role_conflicts', copsoqName: 'Conflitos de papéis',
    drivers: [{ driverId: 10, weight: 0.6 }, { driverId: 5, weight: 0.4 }],
    frprtNR1: 'Conflito de papel', frprtCategory: 'organizacao',
    questSuggestion: 'Mapear demandas conflitantes',
    interventionSuggestion: 'Mediação de prioridades pela liderança (45d)' },
  { copsoqSubscale: 'leadership_quality', copsoqName: 'Qualidade da liderança',
    drivers: [{ driverId: 10, weight: 0.7 }, { driverId: 5, weight: 0.3 }],
    frprtNR1: 'Liderança inadequada', frprtCategory: 'relacional',
    questSuggestion: 'Solicitar 1:1 quinzenal',
    interventionSuggestion: 'Treinamento "Liderança que apoia" (90d)' },
  { copsoqSubscale: 'social_support_sup', copsoqName: 'Apoio social de superiores',
    drivers: [{ driverId: 5, weight: 1.0 }],
    frprtNR1: 'Baixo apoio social', frprtCategory: 'relacional',
    questSuggestion: 'Compartilhar 1 dificuldade no 1:1',
    interventionSuggestion: 'Mentoria reversa direção-equipe (60d)' },
  { copsoqSubscale: 'social_support_col', copsoqName: 'Apoio social de colegas',
    drivers: [{ driverId: 5, weight: 0.7 }, { driverId: 2, weight: 0.3 }],
    frprtNR1: 'Baixo apoio social', frprtCategory: 'relacional',
    questSuggestion: 'Almoço com colega novo da escola',
    interventionSuggestion: 'Grupos de codocência por área (45d)' },
  { copsoqSubscale: 'community', copsoqName: 'Comunidade social no trabalho',
    drivers: [{ driverId: 2, weight: 1.0 }],
    frprtNR1: 'Isolamento social', frprtCategory: 'relacional',
    questSuggestion: 'Participar de 1 evento coletivo',
    interventionSuggestion: 'Café coletivo semanal + rituais (30d)' },

  // Domínio 4 · Valores
  { copsoqSubscale: 'vertical_trust', copsoqName: 'Confiança vertical',
    drivers: [{ driverId: 10, weight: 1.0 }],
    frprtNR1: 'Baixa confiança', frprtCategory: 'relacional',
    questSuggestion: 'Trazer 1 sugestão à direção',
    interventionSuggestion: 'Fórum aberto trimestral (90d)' },
  { copsoqSubscale: 'horizontal_trust', copsoqName: 'Confiança horizontal',
    drivers: [{ driverId: 2, weight: 0.5 }, { driverId: 10, weight: 0.5 }],
    frprtNR1: 'Baixa confiança', frprtCategory: 'relacional',
    questSuggestion: 'Conversa franca com colega',
    interventionSuggestion: 'Treinamento de comunicação não-violenta (60d)' },
  { copsoqSubscale: 'justice', copsoqName: 'Justiça e respeito',
    drivers: [{ driverId: 6, weight: 0.7 }, { driverId: 10, weight: 0.3 }],
    frprtNR1: 'Injustiça organizacional', frprtCategory: 'organizacao',
    questSuggestion: 'Reportar prática injusta no canal seguro',
    interventionSuggestion: 'Comitê de ética e revisão de políticas (90d)' },

  // Domínio 5 · Interface trabalho-indivíduo
  { copsoqSubscale: 'insecurity', copsoqName: 'Insegurança laboral',
    drivers: [{ driverId: 10, weight: 0.5 }, { driverId: 1, weight: 0.5 }],
    frprtNR1: 'Insegurança laboral', frprtCategory: 'organizacao',
    questSuggestion: 'Conversar com RH sobre plano de carreira',
    interventionSuggestion: 'Comunicação clara de planos de futuro (45d)' },
  { copsoqSubscale: 'work_family', copsoqName: 'Conflito Trabalho-Família',
    drivers: [{ driverId: 7, weight: 0.7 }, { driverId: 5, weight: 0.3 }],
    frprtNR1: 'Conflito trabalho-família', frprtCategory: 'sobrecarga',
    questSuggestion: 'Bloquear 1 noite/semana sem trabalho',
    interventionSuggestion: 'Política de não-resposta após 19h (30d)' },

  // Domínio 6 · Saúde (resultados)
  { copsoqSubscale: 'satisfaction', copsoqName: 'Satisfação laboral',
    drivers: [{ driverId: 4, weight: 0.4 }, { driverId: 3, weight: 0.4 }, { driverId: 12, weight: 0.2 }],
    frprtNR1: '(resultado)', frprtCategory: 'resultado',
    questSuggestion: 'Acompanhamento contínuo',
    interventionSuggestion: 'Indicador de eficácia das intervenções' },
  { copsoqSubscale: 'general_health', copsoqName: 'Saúde Geral',
    drivers: [{ driverId: 8, weight: 1.0 }],
    frprtNR1: '(resultado)', frprtCategory: 'resultado',
    questSuggestion: 'Check-up anual + atividade física',
    interventionSuggestion: 'Programa de saúde ocupacional (90d)' },
  { copsoqSubscale: 'burnout', copsoqName: 'Burnout',
    drivers: [{ driverId: 8, weight: 1.0 }],
    frprtNR1: 'Burnout', frprtCategory: 'sobrecarga',
    questSuggestion: 'Respiração 4-4-6 + buscar SESMT',
    interventionSuggestion: 'Avaliação clínica + redução de carga (imediato)' },
  { copsoqSubscale: 'stress', copsoqName: 'Stress',
    drivers: [{ driverId: 8, weight: 1.0 }],
    frprtNR1: 'Estresse crônico', frprtCategory: 'sobrecarga',
    questSuggestion: 'Prática de mindfulness diária',
    interventionSuggestion: 'Programa de gestão de estresse (60d)' },
  { copsoqSubscale: 'depressive', copsoqName: 'Sintomas depressivos',
    drivers: [{ driverId: 8, weight: 0.6 }, { driverId: 5, weight: 0.4 }],
    frprtNR1: '(sinal de alerta clínico)', frprtCategory: 'resultado',
    questSuggestion: 'CVV 188 + apoio profissional',
    interventionSuggestion: 'Encaminhamento ao médico do trabalho (imediato)' },
];

/** Lookup rápido por id de subescala. */
export const getMatrixNode = (subscaleId: string): MatrixNode | undefined =>
  COPSOQ_DRIVER_NR1_MATRIX.find((n) => n.copsoqSubscale === subscaleId);

/** Subescalas que mapeiam para um driver. */
export const subscalesForDriver = (driverId: number): MatrixNode[] =>
  COPSOQ_DRIVER_NR1_MATRIX.filter((n) => n.drivers.some((d) => d.driverId === driverId));
