/**
 * foundation-trail — Modo Fundação (Fluxo 1 · tempo até o primeiro valor)
 *
 * Trilho único que guia o usuário novo ao momento-aha em <5min:
 * Check-in → Diagnóstico → COPSOQ → NR-1, conforme o papel.
 *
 * Princípios de design (Árvore 7 / anti-dark-pattern C3):
 *   - O trilho RECOMENDA, não tranca: todos os passos ficam clicáveis.
 *   - "Explorar mais" revela o app inteiro — abundância opcional, não default.
 *   - Cada passo cita sua base científica (regra C2).
 *
 * Referências:
 *   [Fredrickson 2001] broaden-and-build — emoções positivas constroem recursos
 *   [Butler & Kern 2016] PERMA-Profiler — baseline mensurável de florescimento
 *   [COPSOQ-PT 2013 §5.2] Manual COPSOQ Portugal — tercis 2.33/3.66
 *   [Guia MTE 2026] GRO/PGR — identificar→avaliar→controlar riscos psicossociais
 *   [WWP 2.0] Work Wellbeing Playbook — 12 drivers de bem-estar no trabalho
 *
 * Lógica pura — sem React/Supabase — para teste unitário direto.
 */

import { Role } from '@/lib/types';

export type FoundationStepId = 'checkin' | 'diagnostico' | 'copsoq' | 'wwp' | 'nr1';

export interface FoundationStep {
  id: FoundationStepId;
  label: string;
  description: string;
  to: string;
  icon: string; // nome de ícone lucide, como em rbac.ts
  science: string; // citação curta da base científica (regra C2)
}

const STEP_CATALOG: Record<FoundationStepId, FoundationStep> = {
  checkin: {
    id: 'checkin',
    label: 'Check-in emocional',
    description: 'Registre como você está — 30 segundos',
    to: '/checkin',
    icon: 'Heart',
    science: 'Emoções positivas ampliam repertório e constroem recursos duradouros [Fredrickson 2001 · WWP 2.0]',
  },
  diagnostico: {
    id: 'diagnostico',
    label: 'Diagnóstico PERMA+V',
    description: 'Seu baseline de florescimento em 5 minutos',
    to: '/diagnosticos',
    icon: 'ClipboardList',
    science: 'Sem baseline não há ciência: PERMA+V mensurável [Butler & Kern 2016]',
  },
  copsoq: {
    id: 'copsoq',
    label: 'Campanha COPSOQ',
    description: 'Mapeie os riscos psicossociais da escola (N≥5)',
    to: '/gestao-psicossocial',
    icon: 'BarChart3',
    science: 'COPSOQ II versão média recomendada para PGR; tercis 2.33/3.66 [Manual COPSOQ-PT 2013 §5.2]',
  },
  wwp: {
    id: 'wwp',
    label: 'Bem-Estar no Trabalho',
    description: 'Conheça os 12 drivers do seu bem-estar',
    to: '/bem-estar-trabalho',
    icon: 'Sparkles',
    science: '12 drivers de bem-estar no trabalho [Work Wellbeing Playbook 2.0]',
  },
  nr1: {
    id: 'nr1',
    label: 'Painel NR-1',
    description: 'Veja a conformidade psicossocial da escola',
    to: '/nr1-compliance',
    icon: 'ShieldCheck',
    science: 'GRO: identificar → avaliar → controlar riscos psicossociais [NR-1 §1.5 · Guia MTE 2026]',
  },
};

/** Trilhas por papel (regra R4: persona pagante ≠ persona usuária). */
const TRACKS: Array<{ roles: Role[]; steps: FoundationStepId[] }> = [
  {
    roles: [Role.GESTOR_ESCOLAR, Role.ADMIN_REDE],
    steps: ['checkin', 'diagnostico', 'copsoq', 'nr1'],
  },
  {
    roles: [Role.PROFESSOR_MENTOR],
    steps: ['checkin', 'diagnostico', 'wwp', 'nr1'],
  },
];

/** Trilha mínima para papéis sem acesso aos módulos corporativos. */
const DEFAULT_TRACK: FoundationStepId[] = ['checkin', 'diagnostico'];

export function getFoundationSteps(role: Role): FoundationStep[] {
  const track = TRACKS.find((t) => t.roles.includes(role));
  return (track?.steps ?? DEFAULT_TRACK).map((id) => STEP_CATALOG[id]);
}

export type StepStatus = 'completed' | 'current' | 'pending';

export interface FoundationProgressInput {
  hasCheckin: boolean;
  hasDiagnostic: boolean;
  hasCopsoqResponses: boolean;
  /** Passos informativos (wwp/nr1) contam como concluídos após a 1ª visita. */
  visitedSteps: FoundationStepId[];
}

export interface FoundationTrailState {
  steps: Array<FoundationStep & { status: StepStatus }>;
  currentStepId: FoundationStepId | null;
  completedCount: number;
  totalSteps: number;
  isComplete: boolean;
}

function isStepCompleted(id: FoundationStepId, input: FoundationProgressInput): boolean {
  switch (id) {
    case 'checkin':
      return input.hasCheckin;
    case 'diagnostico':
      return input.hasDiagnostic;
    case 'copsoq':
      return input.hasCopsoqResponses;
    case 'wwp':
    case 'nr1':
      return input.visitedSteps.includes(id);
  }
}

export function resolveTrailProgress(
  steps: FoundationStep[],
  input: FoundationProgressInput,
): FoundationTrailState {
  let currentAssigned = false;
  const resolved = steps.map((step) => {
    if (isStepCompleted(step.id, input)) {
      return { ...step, status: 'completed' as StepStatus };
    }
    if (!currentAssigned) {
      currentAssigned = true;
      return { ...step, status: 'current' as StepStatus };
    }
    return { ...step, status: 'pending' as StepStatus };
  });

  const completedCount = resolved.filter((s) => s.status === 'completed').length;
  const current = resolved.find((s) => s.status === 'current');

  return {
    steps: resolved,
    currentStepId: current?.id ?? null,
    completedCount,
    totalSteps: steps.length,
    isComplete: completedCount === steps.length,
  };
}

/** Rotas sempre visíveis na navegação em Modo Fundação. */
const FOUNDATION_CORE_ROUTES = ['/dashboard', '/notificacoes'];

/** Conjunto de rotas visíveis na sidebar quando o Modo Fundação está ativo. */
export function foundationNavRoutes(role: Role): Set<string> {
  return new Set([...FOUNDATION_CORE_ROUTES, ...getFoundationSteps(role).map((s) => s.to)]);
}
