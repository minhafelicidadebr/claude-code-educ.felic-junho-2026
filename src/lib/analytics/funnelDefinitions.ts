// ============================================
// FUNNEL DEFINITIONS — Growth & conversion funnels
// JSON_09: PRODUCT_ANALYTICS_AND_GROWTH_INSTRUMENTATION
// ============================================

import { ANALYTICS_EVENTS } from './events';

export interface FunnelStep {
  event: string;
  label: string;
  description: string;
}

export interface FunnelDefinition {
  id: string;
  name: string;
  description: string;
  steps: FunnelStep[];
  expectedCompletionDays: number;
}

export const FUNNELS: FunnelDefinition[] = [
  {
    id: 'foundation_rail',
    name: 'Trilho da Fundação (Fluxo 1)',
    description: 'Tempo até o primeiro valor — meta: 1ª recomendação em <5min [v5.0 Loop Velocity]',
    steps: [
      { event: ANALYTICS_EVENTS.SIGNUP_COMPLETED, label: 'Cadastro', description: 'Usuário cria conta' },
      { event: ANALYTICS_EVENTS.FIRST_CHECKIN, label: '1º Check-in', description: 'Registro emocional inicial' },
      { event: ANALYTICS_EVENTS.FIRST_DIAGNOSTIC, label: '1º Diagnóstico', description: 'Baseline PERMA+V → 1ª recomendação' },
      { event: ANALYTICS_EVENTS.FOUNDATION_TRAIL_COMPLETED, label: 'Trilho completo', description: 'Todos os passos da fundação concluídos' },
    ],
    expectedCompletionDays: 1,
  },
  {
    id: 'activation',
    name: 'Funil de Ativação',
    description: 'Jornada do cadastro até o primeiro valor percebido (Aha Moment)',
    steps: [
      { event: ANALYTICS_EVENTS.SIGNUP_COMPLETED, label: 'Cadastro', description: 'Usuário cria conta' },
      { event: ANALYTICS_EVENTS.EMAIL_VERIFIED, label: 'Email verificado', description: 'Confirma endereço' },
      { event: ANALYTICS_EVENTS.ONBOARDING_COMPLETED, label: 'Onboarding', description: 'Completa personalização' },
      { event: ANALYTICS_EVENTS.FIRST_CHECKIN, label: 'Primeiro Check-in', description: 'Realiza pulse check' },
      { event: ANALYTICS_EVENTS.FIRST_DIAGNOSTIC, label: 'Primeiro Diagnóstico', description: 'Completa PERMA+V' },
    ],
    expectedCompletionDays: 3,
  },
  {
    id: 'engagement_loop',
    name: 'Loop de Engajamento Semanal',
    description: 'Ciclo recorrente de ações que gera hábito',
    steps: [
      { event: ANALYTICS_EVENTS.CHECKIN_COMPLETED, label: 'Check-in', description: 'Registro diário' },
      { event: ANALYTICS_EVENTS.MISSION_COMPLETED, label: 'Missão', description: 'Completa missão individual' },
      { event: ANALYTICS_EVENTS.AI_SESSION_STARTED, label: 'IA Mentora', description: 'Inicia sessão com Alegria' },
      { event: ANALYTICS_EVENTS.PRACTICE_COMPLETED, label: 'Prática', description: 'Completa prática guiada' },
    ],
    expectedCompletionDays: 7,
  },
  {
    id: 'premium_conversion',
    name: 'Conversão Premium',
    description: 'Jornada do uso gratuito até a assinatura paga',
    steps: [
      { event: ANALYTICS_EVENTS.FEATURE_GATE_HIT, label: 'Gate atingido', description: 'Encontra limite do plano' },
      { event: ANALYTICS_EVENTS.PRICING_PAGE_VIEWED, label: 'Vê preços', description: 'Acessa página de planos' },
      { event: ANALYTICS_EVENTS.UPGRADE_CTA_CLICKED, label: 'Clica upgrade', description: 'Inicia fluxo de upgrade' },
      { event: ANALYTICS_EVENTS.SUBSCRIPTION_CREATED, label: 'Assina', description: 'Completa pagamento' },
    ],
    expectedCompletionDays: 30,
  },
  {
    id: 'institutional_onboarding',
    name: 'Onboarding Institucional',
    description: 'Setup completo de uma escola na plataforma',
    steps: [
      { event: ANALYTICS_EVENTS.SCHOOL_CREATED, label: 'Escola criada', description: 'Registro da unidade' },
      { event: ANALYTICS_EVENTS.INVITE_SENT, label: 'Convites', description: 'Envia convites para equipe' },
      { event: ANALYTICS_EVENTS.CSV_IMPORT_STARTED, label: 'Importação', description: 'Importa dados de alunos' },
      { event: ANALYTICS_EVENTS.DIAGNOSTIC_COMPLETED, label: 'Diagnóstico', description: 'Primeira coleta realizada' },
    ],
    expectedCompletionDays: 14,
  },
  {
    id: 'gro_cycle',
    name: 'Ciclo GRO (NR-1)',
    description: 'Quão longe as escolas chegam no ciclo operacional NR-1 — marcos derivados de dado real, não cliques.',
    steps: [
      { event: ANALYTICS_EVENTS.GRO_ORG_READY, label: 'Organização', description: 'Escola/rede configurada' },
      { event: ANALYTICS_EVENTS.GRO_CAMPAIGN_CREATED, label: 'Campanha', description: 'Triagem COPSOQ criada' },
      { event: ANALYTICS_EVENTS.GRO_LISTENING_K5, label: 'Escuta k≥5', description: 'Adesão mínima de anonimato atingida' },
      { event: ANALYTICS_EVENTS.GRO_RISK_MAPPED, label: 'Riscos', description: 'Motores GRO com dado real' },
      { event: ANALYTICS_EVENTS.GRO_ACTION_DEFINED, label: 'Ações', description: 'Plano de ação com medidas reais' },
      { event: ANALYTICS_EVENTS.GRO_DOCUMENT_GENERATED, label: 'Documento', description: 'Relatório de apoio auditável' },
    ],
    expectedCompletionDays: 90,
  },
];
