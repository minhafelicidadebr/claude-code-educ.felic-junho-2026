// ============================================
// DEMONSTRAÇÃO — dados 100% sintéticos para S01 e S02.
// Conteúdo derivado de 02_Caderno_da_Temporada (S01, S02, §2, §5) e
// 13_Contrato_da_Temporada.json (status: proposta_nao_implantada).
// Nenhuma pessoa, escola ou resposta real. Não persistir; não enviar à rede.
// ============================================

import { buildWeeklyCalendar, type SeasonCalendar, type SeasonStageId } from '@/lib/season-calendar';
import type { SeasonRow } from '@/lib/season-state';
import type { Delivery, Dependency, DemoRole } from '@/lib/season-delivery/delivery';
import { SEASON_DELIVERY_SCOPE, type DeliveryRecord, type EvidenceItemRow, type EvidenceReviewRow } from '@/lib/season-delivery/persistence';
import { MemorySeasonDeliveryRepository, type DependencyRecord } from '@/lib/season-delivery/memory-repository';
import type { DeliveryActor } from '@/lib/season-delivery/repository';
import { getDemoCatalogStage } from './weekly-catalog';

export const DEMO_TIMEZONE = 'America/Sao_Paulo';
/** P0 começa seg. 02/03/2026; S01 = 09–13/03; S02 = 16–20/03 (seg–sex). */
export const DEMO_CALENDAR: SeasonCalendar = buildWeeklyCalendar('2026-03-02', DEMO_TIMEZONE);

export const DEMO_SEASON_ROW: SeasonRow = {
  id: 'demo-temporada-sintetica',
  name: 'Temporada de demonstração',
  description: 'Dados sintéticos — nada é salvo',
  phase: 'mensurar',
  chapter_number: 1,
  chapter_title: null,
  antagonist: null,
  start_date: '2026-03-02',
  end_date: '2026-05-22',
  is_active: true,
};

export const DEMO_CLASS_LABEL = 'Turma 7A (sintética)';
export const DEMO_STUDENT_SELF = 'Estudante A (você, sintético)';

/** Instantes pré-definidos em horário de Brasília (UTC−3). */
export const DEMO_MOMENTS: readonly { key: string; label: string; iso: string; paused?: boolean }[] = [
  { key: 's01-qua', label: 'S01 · qua 11/03 10:00', iso: '2026-03-11T10:00:00-03:00' },
  { key: 's01-dom', label: 'Dom 15/03 23:59 (intervalo)', iso: '2026-03-15T23:59:00-03:00' },
  { key: 's02-seg', label: 'S02 · seg 16/03 00:05', iso: '2026-03-16T00:05:00-03:00' },
  { key: 's02-qua', label: 'S02 · qua 18/03 10:00', iso: '2026-03-18T10:00:00-03:00' },
  { key: 's02-pausa', label: 'S02 · qui 19/03 (pausa da escola)', iso: '2026-03-19T10:00:00-03:00', paused: true },
];

/** Mudança de prazo registrada pela escola (02 §1: preservar motivo e histórico). */
export interface DeadlineChange {
  stageId: SeasonStageId;
  newEndDate: string;
  reason: string;
  changedBy: string;
}

/** Simulação: S02 remarcada para seg. 23/03 por conselho de classe (sintético). */
export const DEMO_DEADLINE_CHANGE: DeadlineChange = {
  stageId: 'S02',
  newEndDate: '2026-03-23',
  reason: 'conselho de classe na sexta (sintético)',
  changedBy: 'Gestão escolar',
};

export const DEP_DEVOLUTIVA = 'dep-devolutiva-s02';

export function initialDependencies(): Dependency[] {
  return [{ id: DEP_DEVOLUTIVA, label: 'Devolutiva agregada autorizada pela gestão', owner: 'GESTOR_ESCOLAR', resolved: false }];
}

const base = (over: Partial<Delivery> & Pick<Delivery, 'id' | 'stageId' | 'deliverableId' | 'title' | 'studentLabel'>): Delivery => ({
  required: true, dependsOn: null, state: 'disponivel', draft: '', feedback: null, rubric: null, history: [], ...over,
});

/** Turma sintética: Estudante A é interativa; B–D têm estados fixos para a vista agregada. */
export function initialDeliveries(): Delivery[] {
  const e01 = { stageId: 'S01' as const, deliverableId: 'E01', title: 'Pacto de participação' };
  const e02 = { stageId: 'S02' as const, deliverableId: 'E02', title: 'Prioridade justificada', dependsOn: DEP_DEVOLUTIVA };
  return [
    base({ id: 'demo-E01-estA', ...e01, studentLabel: DEMO_STUDENT_SELF }),
    base({ id: 'demo-E01-estB', ...e01, studentLabel: 'Estudante B (sintético)', state: 'em_revisao', draft: 'O pacto garante que posso não responder.' }),
    base({ id: 'demo-E01-estC', ...e01, studentLabel: 'Estudante C (sintético)', state: 'aceita', draft: 'Observação descreve; julgamento rotula.', rubric: { pacto: 2, observacao: 3 } }),
    base({ id: 'demo-E01-estD', ...e01, studentLabel: 'Estudante D (sintético)', state: 'rascunho', draft: 'Rascunho em andamento.' }),
    base({ id: 'demo-E02-estA', ...e02, studentLabel: DEMO_STUDENT_SELF }),
    base({ id: 'demo-E02-estB', ...e02, studentLabel: 'Estudante B (sintético)' }),
    base({ id: 'demo-E02-estC', ...e02, studentLabel: 'Estudante C (sintético)' }),
    base({ id: 'demo-E02-estD', ...e02, studentLabel: 'Estudante D (sintético)' }),
  ];
}

export const SELF_DELIVERY_IDS = new Set(['demo-E01-estA', 'demo-E02-estA']);

// ── Semente do repositório em memória (mesmo conteúdo, no formato persistido) ──

export const DEMO_SCHOOL_A = 'escola-sintetica-a';
export const DEMO_SCHOOL_B = 'escola-sintetica-b';
export const DEMO_CLASS_A = 'turma-sintetica-7a';
export const DEMO_CLASS_B = 'turma-sintetica-8b';

export const DEMO_ACTORS: Record<DemoRole, DeliveryActor> = {
  ESTUDANTE: { userId: 'u-sint-estA', role: 'ESTUDANTE', schoolId: DEMO_SCHOOL_A, classTeamIds: [DEMO_CLASS_A] },
  PROFESSOR_MENTOR: { userId: 'u-sint-prof7a', role: 'PROFESSOR_MENTOR', schoolId: DEMO_SCHOOL_A, classTeamIds: [DEMO_CLASS_A] },
  GESTOR_ESCOLAR: { userId: 'u-sint-gestorA', role: 'GESTOR_ESCOLAR', schoolId: DEMO_SCHOOL_A, classTeamIds: [] },
};

const STUDENT_USER: Record<string, string> = { estA: 'u-sint-estA', estB: 'u-sint-estB', estC: 'u-sint-estC', estD: 'u-sint-estD' };
const SEED_AT = '2026-03-10T12:00:00.000Z';

const UI_SEED_STATUS: Record<string, EvidenceItemRow['status']> = {
  disponivel: 'available', rascunho: 'draft', em_revisao: 'in_review', aceita: 'approved',
};

/** Linhas persistidas equivalentes a initialDeliveries(), mais uma entrega da escola B (isolamento). */
export function demoRecords(): DeliveryRecord[] {
  const fromUi = initialDeliveries().map((d): DeliveryRecord => {
    const suffix = d.id.split('-').pop()!;
    const reviews: EvidenceReviewRow[] = [];
    if (d.state === 'em_revisao' || d.state === 'aceita') {
      reviews.push({ id: `${d.id}-r1`, evidence_id: d.id, reviewer_id: DEMO_ACTORS.PROFESSOR_MENTOR.userId, decision: 'in_review', notes: null, rubric_snapshot: null, decided_at: SEED_AT });
    }
    if (d.state === 'aceita') {
      reviews.push({ id: `${d.id}-r2`, evidence_id: d.id, reviewer_id: DEMO_ACTORS.PROFESSOR_MENTOR.userId, decision: 'approved', notes: null, rubric_snapshot: d.rubric, decided_at: SEED_AT });
    }
    return {
      studentLabel: d.studentLabel,
      reviews,
      item: {
        id: d.id, user_id: STUDENT_USER[suffix], school_id: DEMO_SCHOOL_A, class_team_id: DEMO_CLASS_A,
        season_id: DEMO_SEASON_ROW.id, scope_type: SEASON_DELIVERY_SCOPE, scope_id: `${d.stageId}:${d.deliverableId}`,
        title: d.title, notes: d.draft || null, status: UI_SEED_STATUS[d.state], required: d.required,
        depends_on: d.dependsOn, submitted_at: ['em_revisao', 'aceita'].includes(d.state) ? SEED_AT : null,
      },
    };
  });
  const otherSchool: DeliveryRecord = {
    studentLabel: 'Estudante X (escola B, sintético)',
    reviews: [],
    item: {
      id: 'demo-E01-escolaB-estX', user_id: 'u-sint-estX', school_id: DEMO_SCHOOL_B, class_team_id: DEMO_CLASS_B,
      season_id: DEMO_SEASON_ROW.id, scope_type: SEASON_DELIVERY_SCOPE, scope_id: 'S01:E01',
      title: 'Pacto de participação', notes: 'Texto sintético da escola B.', status: 'submitted', required: true,
      depends_on: null, submitted_at: SEED_AT,
    },
  };
  return [...fromUi, otherSchool];
}

export function demoDependencies(): DependencyRecord[] {
  return initialDependencies().map(d => ({ ...d, schoolId: DEMO_SCHOOL_A, seasonId: DEMO_SEASON_ROW.id }));
}

export function createDemoRepository(now: () => Date): MemorySeasonDeliveryRepository {
  return new MemorySeasonDeliveryRepository({
    records: demoRecords(),
    dependencies: demoDependencies(),
    now,
    rubricFor: stage => getDemoCatalogStage(stage)?.rubric ?? [],
  });
}


