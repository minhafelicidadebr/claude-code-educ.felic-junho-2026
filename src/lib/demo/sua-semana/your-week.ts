// ============================================
// DEMONSTRAÇÃO — seletor "Sua semana" por perfil.
// Etapa vem de deriveSeasonView (mesma fonte do banner e do capítulo).
// Execução = entregas ACEITAS / total OBRIGATÓRIO; não é tempo decorrido.
// ============================================

import { SEASON_STAGE_IDS, STAGE_CHAPTERS, type SeasonCalendar, type SeasonStageId, type StageWindow } from '@/lib/season-calendar';
import type { SeasonView } from '@/lib/season-state';
import type { Delivery, Dependency, DeliveryState, DemoRole } from '@/lib/season-delivery/delivery';
import { SELF_DELIVERY_IDS, type DeadlineChange } from './fixtures';
import { getDemoCatalogStage, type RoleTask, type StageContent } from './weekly-catalog';

export interface Due {
  /** Instante limite (fim do último dia letivo da etapa, 17h local). */
  iso: string;
  label: string;
  overdue: boolean;
}

export interface Execution {
  accepted: number;
  required: number;
}

/** Aviso da semana: diz o que mudou e qual ação está disponível. */
export interface WeekAlert {
  id: 'paused' | 'deadline_changed' | 'adjustment' | 'waiting' | 'impediment' | 'review_queue' | 'overdue';
  tone: 'info' | 'warning';
  title: string;
  detail: string;
  /** Ação disponível no próprio cartão (abre a atividade da etapa). */
  action: { label: string; target: 'activity' } | null;
}

export interface StageStrip {
  previous: StageWindow | null;
  current: StageWindow;
  next: StageWindow | null;
  /** Cronograma completo, aberto sob demanda. */
  schedule: (StageWindow & { preview: { title: string; action: string } | null })[];
}

export type YourWeek =
  | { kind: 'no_season'; reason: SeasonView['kind'] }
  | { kind: 'outside'; message: string }
  | { kind: 'no_task'; stage: SeasonStageId; message: string }
  | {
      kind: 'ready';
      role: DemoRole;
      stage: SeasonStageId;
      inInterval: boolean;
      /** Temporada pausada pela escola: prazos suspensos, pendências visíveis. */
      paused: boolean;
      /** Semana pedagógica (1–10), distinta de etapa e capítulo. null em P0/R0. */
      pedagogicalWeek: number | null;
      /** Capítulos narrativos da etapa (proposta DM01). */
      chapters: readonly number[];
      strip: StageStrip;
      alerts: WeekAlert[];
      nextStageStartsOn: string | null;
      content: StageContent;
      task: RoleTask;
      window: { startDate: string; endDate: string };
      due: Due;
      /** Prazo remarcado pela escola (com o anterior e o motivo), ou null. */
      deadlineChange: { previousLabel: string; reason: string; changedBy: string } | null;
      /** Entregas da etapa vigente visíveis para o perfil. */
      deliveries: Delivery[];
      /** Entregas de etapas anteriores ainda não aceitas (continuam visíveis). */
      pendingPrevious: Delivery[];
      dependencies: Dependency[];
      execution: Execution | null;
      /** Contagem por estado (vista agregada da gestão). */
      byState: Partial<Record<DeliveryState, number>> | null;
    };

const WEEKDAY = ['dom.', 'seg.', 'ter.', 'qua.', 'qui.', 'sex.', 'sáb.'];

function dueFor(endDate: string, now: Date): Due {
  // 17h em Brasília (UTC−3; sem horário de verão desde 2019).
  const iso = `${endDate}T17:00:00-03:00`;
  const [y, m, d] = endDate.split('-').map(Number);
  const weekday = WEEKDAY[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return {
    iso,
    label: `${weekday} ${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')} às 17h`,
    overdue: now.getTime() > new Date(iso).getTime(),
  };
}

const stageIndex = (s: SeasonStageId) => SEASON_STAGE_IDS.indexOf(s);

function visibleTo(role: DemoRole, d: Delivery): boolean {
  return role === 'ESTUDANTE' ? SELF_DELIVERY_IDS.has(d.id) : true;
}

export function deriveYourWeek(input: {
  role: DemoRole;
  view: SeasonView;
  calendar: SeasonCalendar;
  deliveries: Delivery[];
  dependencies: Dependency[];
  now: Date;
  /** Prazo remarcado pela escola (opcional). Vale só para a etapa indicada. */
  deadlineChange?: DeadlineChange | null;
}): YourWeek {
  const { role, view, calendar, deliveries, dependencies, now, deadlineChange } = input;
  if (view.kind !== 'ready') return { kind: 'no_season', reason: view.kind };
  if (!view.stage) return { kind: 'outside', message: 'Sem calendário operacional: as tarefas da semana não podem ser calculadas.' };
  const { stage, timing } = view;
  if (timing.status === 'not_started' || timing.status === 'ended') {
    return { kind: 'outside', message: timing.status === 'ended' ? 'A temporada terminou.' : 'A temporada ainda não começou.' };
  }

  const catalogStage = getDemoCatalogStage(stage);
  const task = catalogStage?.roles[role];
  const window = calendar.windows.find(w => w.stageId === stage);
  if (!catalogStage || !task || !window) {
    return { kind: 'no_task', stage, message: 'Não há tarefa definida para o seu perfil nesta etapa.' };
  }

  const mine = deliveries.filter(d => visibleTo(role, d));
  const current = mine.filter(d => d.stageId === stage);
  const pendingPrevious = mine.filter(d => stageIndex(d.stageId) < stageIndex(stage) && d.state !== 'aceita');
  const required = current.filter(d => d.required);
  const execution = required.length > 0
    ? { accepted: required.filter(d => d.state === 'aceita').length, required: required.length }
    : null;

  let byState: Partial<Record<DeliveryState, number>> | null = null;
  if (role === 'GESTOR_ESCOLAR') {
    byState = {};
    for (const d of current) byState[d.state] = (byState[d.state] ?? 0) + 1;
  }

  const relevantDeps = dependencies.filter(dep => current.some(d => d.dependsOn === dep.id));
  const paused = timing.status === 'paused';
  const change = deadlineChange && deadlineChange.stageId === stage ? deadlineChange : null;
  const originalDue = dueFor(window.endDate, now);
  const due = change ? dueFor(change.newEndDate, now) : originalDue;
  const changeInfo = change ? { previousLabel: originalDue.label, reason: change.reason, changedBy: change.changedBy } : null;
  const ordered = [...calendar.windows].sort((a, b) => stageIndex(a.stageId) - stageIndex(b.stageId));
  const at = ordered.findIndex(w => w.stageId === stage);
  const strip: StageStrip = {
    previous: at > 0 ? ordered[at - 1] : null,
    current: window,
    next: at >= 0 && at < ordered.length - 1 ? ordered[at + 1] : null,
    schedule: ordered.map(stageWindow => {
      const entry = getDemoCatalogStage(stageWindow.stageId);
      const roleTask = entry?.roles[role];
      return {
        ...stageWindow,
        preview: entry && roleTask ? { title: entry.content.title, action: roleTask.contractAction } : null,
      };
    }),
  };

  return {
    kind: 'ready',
    role,
    stage,
    inInterval: timing.status === 'between',
    paused,
    pedagogicalWeek: /^S\d{2}$/.test(stage) ? Number(stage.slice(1)) : null,
    chapters: STAGE_CHAPTERS[stage],
    strip,
    alerts: deriveAlerts({ role, paused, due, current, pendingPrevious, dependencies: relevantDeps, deadlineChange: changeInfo }),
    nextStageStartsOn: timing.nextStageStartsOn,
    content: catalogStage.content,
    task,
    window: { startDate: window.startDate, endDate: window.endDate },
    due,
    deadlineChange: changeInfo,
    deliveries: current,
    pendingPrevious,
    dependencies: relevantDeps,
    execution,
    byState,
  };
}

const OPEN_ACTIVITY = (label: string): WeekAlert['action'] => ({ label, target: 'activity' });
const OPEN_STATES: DeliveryState[] = ['disponivel', 'em_leitura', 'rascunho', 'ajuste_solicitado'];

/** Avisos derivados do estado (pura). Ordem: pausa, ajuste, espera/impedimento, fila, prazo. */
export function deriveAlerts(input: {
  role: DemoRole;
  paused: boolean;
  due: Due;
  current: Delivery[];
  pendingPrevious: Delivery[];
  dependencies: Dependency[];
  deadlineChange?: { previousLabel: string; reason: string; changedBy: string } | null;
}): WeekAlert[] {
  const { role, paused, due, current, pendingPrevious, dependencies, deadlineChange } = input;
  const alerts: WeekAlert[] = [];
  const blocked = dependencies.filter(d => !d.resolved);

  if (paused) {
    alerts.push({
      id: 'paused', tone: 'info',
      title: 'Temporada pausada pela escola',
      detail: 'Os prazos ficam suspensos até a retomada. Suas pendências continuam aqui e nada do que foi feito se perde.',
      action: null,
    });
  }

  if (deadlineChange && !paused) {
    alerts.push({
      id: 'deadline_changed', tone: 'info',
      title: `Prazo remarcado: agora ${due.label}`,
      detail: `Antes: ${deadlineChange.previousLabel}. Motivo: ${deadlineChange.reason} (${deadlineChange.changedBy}). O objetivo e o critério não mudam.`,
      action: OPEN_ACTIVITY('Abrir a atividade'),
    });
  }

  if (role === 'ESTUDANTE') {
    const adj = [...current, ...pendingPrevious].find(d => d.state === 'ajuste_solicitado');
    if (adj) {
      alerts.push({
        id: 'adjustment', tone: 'warning',
        title: `O professor pediu um ajuste na ${adj.deliverableId}`,
        detail: 'Veja o retorno, ajuste o texto e reenvie a mesma entrega. Você não perde pontos.',
        action: OPEN_ACTIVITY('Ver o retorno'),
      });
    }
    if (blocked.length > 0) {
      alerts.push({
        id: 'waiting', tone: 'info',
        title: `Em espera: ${blocked[0].label.toLowerCase()}`,
        detail: 'Quem resolve: gestão escolar. Enquanto isso, faça a retomada e leia o exemplo.',
        action: OPEN_ACTIVITY('O que fazer enquanto isso'),
      });
    }
  }

  if (role === 'GESTOR_ESCOLAR' && blocked.length > 0) {
    alerts.push({
      id: 'impediment', tone: 'warning',
      title: `Impedimento: ${blocked[0].label.toLowerCase()}`,
      detail: 'Os estudantes não conseguem iniciar a entrega até você resolver.',
      action: OPEN_ACTIVITY('Resolver agora'),
    });
  }

  if (role === 'PROFESSOR_MENTOR') {
    const n = [...pendingPrevious, ...current].filter(d => d.state === 'enviada' || d.state === 'em_revisao').length;
    if (n > 0) {
      alerts.push({
        id: 'review_queue', tone: 'info',
        title: n === 1 ? '1 entrega aguarda sua revisão' : `${n} entregas aguardam sua revisão`,
        detail: 'Inclui pendências de etapas anteriores.',
        action: OPEN_ACTIVITY('Revisar agora'),
      });
    }
  }

  const ownOpen = role === 'ESTUDANTE' && current.some(d => OPEN_STATES.includes(d.state));
  if (!paused && due.overdue && ownOpen) {
    alerts.push({
      id: 'overdue', tone: 'warning',
      title: 'O prazo desta etapa passou',
      detail: 'Combine uma nova data com quem apoia. O objetivo continua o mesmo; não há penalidade.',
      action: OPEN_ACTIVITY('Abrir a atividade'),
    });
  }

  return alerts;
}
