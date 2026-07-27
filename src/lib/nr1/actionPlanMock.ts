/**
 * Mock estruturado do Plano de Ação NR-1 (Fase C.1).
 *
 * Por que mock primeiro:
 *  - Validamos UX e fluxos (kanban, owner, status, evidência) sem migração
 *  - Schema só nasce após confirmar campos com gestores reais
 *  - Persistência local (localStorage) opcional para demo, sem expor dados sensíveis
 *
 * Quando promovermos a tabelas (Fase C.3), este shape vira a base do schema:
 *   nr1_action_plans (id, school_id, title, owner_id, status, due_at, ...)
 *   nr1_action_evidences (id, action_id, kind, url, validated_by, validated_at)
 */

export type ActionStatus = 'backlog' | 'planejada' | 'em_andamento' | 'evidenciada' | 'concluida' | 'blocked' | 'cancelled';
export type ActionPriority = 'P1' | 'P2' | 'P3';
export type EvidenceKind = 'documento' | 'foto' | 'ata' | 'metrica' | 'observacao_humana';

export interface ActionEvidence {
  id: string;
  kind: EvidenceKind;
  description: string;
  attachedAt: string;
  validatedByRole?: string; // ex: "SESMT", "Psicóloga organizacional"
}

export interface NR1ActionItem {
  id: string;
  title: string;
  description: string;
  driverId: number;
  driverName: string;
  copsoqSubscale: string;
  ownerRole: string;       // não exibe nome — apenas papel funcional
  ownerScope: string;      // ex: "EMEF Acolher · 6º ano"
  status: ActionStatus;
  priority: ActionPriority;
  dueAt: string;           // ISO
  expectedEvidence: string;
  requiresHumanValidation: boolean;
  validationRole?: string; // quem deve assinar
  evidences: ActionEvidence[];
  sourceRecommendationId?: string; // rastreabilidade até o motor
  createdAt: string;
}

export const ACTION_STATUS_META: Record<ActionStatus, { label: string; color: string; description: string }> = {
  backlog: {
    label: 'Backlog',
    color: 'bg-muted/50 text-muted-foreground border-border',
    description: 'Recomendada pelo motor, ainda não priorizada.',
  },
  planejada: {
    label: 'Planejada',
    color: 'bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30',
    description: 'Owner definido, prazo acordado.',
  },
  em_andamento: {
    label: 'Em andamento',
    color: 'bg-violet-500/15 text-violet-600 dark:text-violet-400 border-violet-500/30',
    description: 'Execução em curso.',
  },
  evidenciada: {
    label: 'Aguarda validação',
    color: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
    description: 'Evidência anexada, esperando revisão humana.',
  },
  concluida: {
    label: 'Concluída',
    color: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    description: 'Validada por papel habilitado.',
  },
  blocked: {
    label: 'Bloqueada',
    color: 'bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30',
    description: 'Execução impedida por dependência externa — motivo registrado na ação.',
  },
  cancelled: {
    label: 'Cancelada',
    color: 'bg-muted text-muted-foreground border-border',
    description: 'Não será mais executada — motivo registrado, histórico preservado.',
  },
};

export const PRIORITY_META: Record<ActionPriority, { label: string; weight: number }> = {
  P1: { label: 'Crítica · 30 dias', weight: 3 },
  P2: { label: 'Alta · 60 dias', weight: 2 },
  P3: { label: 'Média · 90 dias', weight: 1 },
};

const now = Date.now();
const inDays = (n: number) => new Date(now + n * 86_400_000).toISOString();

export const MOCK_NR1_ACTIONS: NR1ActionItem[] = [
  {
    id: 'plan-001',
    title: 'Pacto de pausas e desconexão pós-expediente',
    description:
      'Definir, em reunião pedagógica, janela de silêncio digital (sem mensagens de trabalho) das 19h às 7h e 1 pausa ativa de 5 min a cada 90 min.',
    driverId: 5,
    driverName: 'Energia & Recuperação',
    copsoqSubscale: 'work_pace',
    ownerRole: 'Coordenação Pedagógica',
    ownerScope: 'Unidade · todos os turnos',
    status: 'planejada',
    priority: 'P1',
    dueAt: inDays(20),
    expectedEvidence: 'Ata da reunião + comunicado oficial publicado.',
    requiresHumanValidation: false,
    evidences: [],
    sourceRecommendationId: 'act:work_pace',
    createdAt: inDays(-3),
  },
  {
    id: 'plan-002',
    title: 'Roda de escuta sobre carga emocional docente',
    description:
      'Conduzir roda mensal (45 min) com mediação de psicóloga escolar, registrando temas recorrentes sem identificar pessoas.',
    driverId: 3,
    driverName: 'Estresse & Carga',
    copsoqSubscale: 'burnout',
    ownerRole: 'Direção + Psicóloga escolar',
    ownerScope: 'Corpo docente',
    status: 'em_andamento',
    priority: 'P1',
    dueAt: inDays(12),
    expectedEvidence: 'Memória da roda + temas agregados (sem nomes).',
    requiresHumanValidation: true,
    validationRole: 'Psicóloga escolar / SESMT',
    evidences: [
      {
        id: 'ev-001',
        kind: 'ata',
        description: 'Memória da 1ª roda (12 participantes).',
        attachedAt: inDays(-7),
        validatedByRole: 'Psicóloga escolar',
      },
    ],
    sourceRecommendationId: 'act:burnout',
    createdAt: inDays(-15),
  },
  {
    id: 'plan-003',
    title: 'Treinamento de feedback construtivo para lideranças',
    description:
      'Workshop de 4h com gestores sobre feedback NVC + scripts de reconhecimento semanal.',
    driverId: 1,
    driverName: 'Gestão & Liderança',
    copsoqSubscale: 'quality_of_leadership',
    ownerRole: 'RH + Diretor',
    ownerScope: 'Líderes diretos',
    status: 'evidenciada',
    priority: 'P2',
    dueAt: inDays(-2),
    expectedEvidence: 'Lista de presença + avaliação de reação (NPS interno).',
    requiresHumanValidation: true,
    validationRole: 'RH responsável',
    evidences: [
      {
        id: 'ev-002',
        kind: 'documento',
        description: 'Lista de presença assinada (8/8 líderes).',
        attachedAt: inDays(-1),
      },
      {
        id: 'ev-003',
        kind: 'metrica',
        description: 'NPS workshop = 84 (n=8).',
        attachedAt: inDays(-1),
      },
    ],
    sourceRecommendationId: 'act:quality_of_leadership',
    createdAt: inDays(-30),
  },
  {
    id: 'plan-004',
    title: 'Revisão de critérios de reconhecimento',
    description:
      'Atualizar política para incluir reconhecimento não-financeiro mensal e critérios transparentes.',
    driverId: 11,
    driverName: 'Apreciação & Reconhecimento',
    copsoqSubscale: 'recognition',
    ownerRole: 'RH',
    ownerScope: 'Toda a unidade',
    status: 'backlog',
    priority: 'P2',
    dueAt: inDays(60),
    expectedEvidence: 'Documento de política revisada + comunicação interna.',
    requiresHumanValidation: false,
    evidences: [],
    sourceRecommendationId: 'act:recognition',
    createdAt: inDays(-1),
  },
  {
    id: 'plan-005',
    title: 'Plano individual de retorno (escuta clínica)',
    description:
      'Para profissionais com sinais agudos identificados pelo COPSOQ II, oferecer escuta com profissional habilitado externo conveniado.',
    driverId: 4,
    driverName: 'Suporte',
    copsoqSubscale: 'stress_symptoms',
    ownerRole: 'Médico do trabalho',
    ownerScope: 'Casos sinalizados (sigilo absoluto)',
    status: 'planejada',
    priority: 'P1',
    dueAt: inDays(15),
    expectedEvidence: 'Confirmação de convênio + protocolo de encaminhamento (sem identificadores).',
    requiresHumanValidation: true,
    validationRole: 'Médico do trabalho + SESMT',
    evidences: [],
    sourceRecommendationId: 'act:stress_symptoms',
    createdAt: inDays(-2),
  },
  {
    id: 'plan-006',
    title: 'Mural de propósito da escola',
    description:
      'Co-criação de mural visível com missão ressignificada pelos próprios profissionais (oficina de 2h).',
    driverId: 10,
    driverName: 'Propósito',
    copsoqSubscale: 'meaning_of_work',
    ownerRole: 'Coordenação + voluntários',
    ownerScope: 'Sala dos professores',
    status: 'concluida',
    priority: 'P3',
    dueAt: inDays(-15),
    expectedEvidence: 'Foto do mural + ata da oficina.',
    requiresHumanValidation: false,
    evidences: [
      {
        id: 'ev-004',
        kind: 'foto',
        description: 'Foto do mural finalizado.',
        attachedAt: inDays(-12),
      },
      {
        id: 'ev-005',
        kind: 'ata',
        description: 'Ata da oficina (14 participantes).',
        attachedAt: inDays(-12),
      },
    ],
    sourceRecommendationId: 'act:meaning_of_work',
    createdAt: inDays(-45),
  },
];

const OPEN_STATUSES: ActionStatus[] = ['backlog', 'planejada', 'em_andamento', 'evidenciada', 'blocked'];
const CLOSED_STATUSES: ActionStatus[] = ['concluida', 'cancelled'];

export function summarizeActionPlan(items: NR1ActionItem[]) {
  const byStatus = items.reduce<Record<ActionStatus, number>>(
    (acc, it) => {
      acc[it.status] = (acc[it.status] ?? 0) + 1;
      return acc;
    },
    { backlog: 0, planejada: 0, em_andamento: 0, evidenciada: 0, concluida: 0, blocked: 0, cancelled: 0 },
  );
  const total = items.length || 1;
  const completion = Math.round((byStatus.concluida / total) * 100);
  const evidenceCoverage = Math.round(
    (items.filter((i) => i.evidences.length > 0).length / total) * 100,
  );
  // Canceladas não contam como atrasadas — não vão mais acontecer.
  const overdue = items.filter(
    (i) => i.status !== 'concluida' && i.status !== 'cancelled' && new Date(i.dueAt).getTime() < Date.now(),
  ).length;
  const open = items.filter((i) => OPEN_STATUSES.includes(i.status)).length;
  return { byStatus, completion, evidenceCoverage, overdue, open, total: items.length };
}

export function isOpenActionStatus(status: ActionStatus): boolean {
  return OPEN_STATUSES.includes(status);
}
export function isClosedActionStatus(status: ActionStatus): boolean {
  return CLOSED_STATUSES.includes(status);
}
