/** Incremento 5 — faixa de etapas, avisos da semana, pausa e conteúdo de ajuda (dados sintéticos). */
import { describe, expect, it } from 'vitest';
import { deriveSeasonView } from '@/lib/season-state';
import contract from '../../../../docs/game-felicidade/execucao-2026-09-18/13_Contrato_da_Temporada.json';
import { DEMO_CALENDAR, DEMO_DEADLINE_CHANGE, DEMO_SEASON_ROW, initialDeliveries, initialDependencies } from './fixtures';
import { DEMO_WEEKLY_CATALOG, type RoleTask } from './weekly-catalog';
import { deriveAlerts, deriveYourWeek } from './your-week';
import type { Delivery } from '@/lib/season-delivery/delivery';

const at = (iso: string) => new Date(`${iso}-03:00`);
type Role = Parameters<typeof deriveYourWeek>[0]['role'];
const DEMO_ROLES = ['ESTUDANTE', 'PROFESSOR_MENTOR', 'GESTOR_ESCOLAR'] as const;
const ROLE_TASKS = Object.values(DEMO_WEEKLY_CATALOG.stages).flatMap<RoleTask>(stage => Object.values(stage.roles));

function week(role: Role, iso: string, opts: { paused?: boolean; deliveries?: Delivery[] } = {}) {
  const calendar = opts.paused ? { ...DEMO_CALENDAR, paused: true } : DEMO_CALENDAR;
  const view = deriveSeasonView({ isLoading: false, error: null, rows: [DEMO_SEASON_ROW], calendar, now: at(iso) });
  return deriveYourWeek({ role, view, calendar, deliveries: opts.deliveries ?? initialDeliveries(), dependencies: initialDependencies(), now: at(iso) });
}
function ready(w: ReturnType<typeof week>) {
  if (w.kind !== 'ready') throw new Error(w.kind);
  return w;
}
const DUE_PASSED = { iso: '', label: '', overdue: true };

describe('catálogo semanal em rascunho', () => {
  it('preserva a versão e os textos de referência para os três perfis em S01 e S02', () => {
    expect(DEMO_WEEKLY_CATALOG.source).toMatchObject({ version: contract.document_version, status: contract.status });
    for (const [stage, entry] of Object.entries(DEMO_WEEKLY_CATALOG.stages)) {
      const source = contract.weeks.find(item => item.id === stage);
      expect(entry.content).toMatchObject({ stageId: stage, title: source?.title, deliverableId: source?.deliverable_id });
      expect(entry.contract).toEqual({ objective: source?.objective, acceptance: source?.acceptance });
      for (const role of DEMO_ROLES) {
        expect(entry.roles[role]).toMatchObject({ role, stageId: stage, contractAction: source?.actions[role] });
      }
    }
  });

  it('atribui identificadores estáveis às missões de cada perfil e etapa', () => {
    for (const [stage, entry] of Object.entries(DEMO_WEEKLY_CATALOG.stages)) {
      for (const [role, task] of Object.entries(entry.roles) as [string, RoleTask][]) {
        const ids = task.missions?.map(mission => mission.id) ?? [];
        expect(ids.every(Boolean), `${stage}/${role} deve ter IDs de missão`).toBe(true);
        expect(new Set(ids).size, `${stage}/${role} não deve repetir IDs`).toBe(ids.length);
      }
    }
    expect(DEMO_WEEKLY_CATALOG.stages.S01.roles.PROFESSOR_MENTOR.missions?.[1].id)
      .toBe(DEMO_WEEKLY_CATALOG.stages.S02.roles.PROFESSOR_MENTOR.missions?.[1].id);
  });

  it.each(DEMO_ROLES)('%s muda de tarefa na virada em Brasília', role => {
    const before = ready(week(role, '2026-03-15T23:59:59'));
    const after = ready(week(role, '2026-03-16T00:00:00'));
    expect(before.task).toBe(DEMO_WEEKLY_CATALOG.stages.S01.roles[role]);
    expect(after.task).toBe(DEMO_WEEKLY_CATALOG.stages.S02.roles[role]);
    expect(after.due.iso).toBe('2026-03-20T17:00:00-03:00');
  });
});

describe('faixa de etapas e rótulos distintos', () => {
  it('S02 mostra anterior S01, atual S02 e próxima S03, com cronograma completo', () => {
    const w = ready(week('ESTUDANTE', '2026-03-18T10:00:00'));
    expect([w.strip.previous?.stageId, w.strip.current.stageId, w.strip.next?.stageId]).toEqual(['S01', 'S02', 'S03']);
    expect(w.strip.schedule.map(s => s.stageId)).toEqual(DEMO_CALENDAR.windows.map(s => s.stageId));
  });
  it('semana pedagógica, etapa e capítulo são valores separados', () => {
    const w = ready(week('ESTUDANTE', '2026-03-18T10:00:00'));
    expect(w).toMatchObject({ stage: 'S02', pedagogicalWeek: 2, chapters: [2] });
  });
});

describe('avisos da semana', () => {
  it('estudante em S02 vê a espera pela devolutiva com ação disponível', () => {
    const w = ready(week('ESTUDANTE', '2026-03-18T10:00:00'));
    expect(w.alerts.map(a => a.id)).toEqual(['waiting']);
    expect(w.alerts[0].action?.label).toBe('O que fazer enquanto isso');
  });
  it('gestão vê o impedimento como algo que ela resolve', () => {
    const w = ready(week('GESTOR_ESCOLAR', '2026-03-18T10:00:00'));
    expect(w.alerts).toMatchObject([{ id: 'impediment', tone: 'warning', action: { label: 'Resolver agora' } }]);
  });
  it('professor vê a fila, incluindo pendência de etapa anterior', () => {
    const w = ready(week('PROFESSOR_MENTOR', '2026-03-18T10:00:00'));
    expect(w.alerts).toMatchObject([{ id: 'review_queue', title: '1 entrega aguarda sua revisão' }]);
  });
  it('ajuste solicitado aparece para o estudante', () => {
    const ds = initialDeliveries().map(d => (d.id === 'demo-E01-estA' ? { ...d, state: 'ajuste_solicitado' as const, feedback: 'x' } : d));
    const w = ready(week('ESTUDANTE', '2026-03-11T10:00:00', { deliveries: ds }));
    expect(w.alerts[0]).toMatchObject({ id: 'adjustment', title: 'O professor pediu um ajuste na E01' });
  });
  it('prazo vencido só para entrega própria ainda aberta, sem penalidade', () => {
    const open = initialDeliveries().filter(d => d.id === 'demo-E01-estA');
    expect(deriveAlerts({ role: 'ESTUDANTE', paused: false, due: DUE_PASSED, current: open, pendingPrevious: [], dependencies: [] }).map(a => a.id)).toEqual(['overdue']);
    const sent = open.map(d => ({ ...d, state: 'enviada' as const }));
    expect(deriveAlerts({ role: 'ESTUDANTE', paused: false, due: DUE_PASSED, current: sent, pendingPrevious: [], dependencies: [] })).toEqual([]);
  });
});

describe('prazo remarcado pela escola', () => {
  const run = (role: Role, iso: string, change: typeof DEMO_DEADLINE_CHANGE | null) => {
    const view = deriveSeasonView({ isLoading: false, error: null, rows: [DEMO_SEASON_ROW], calendar: DEMO_CALENDAR, now: at(iso) });
    return ready(deriveYourWeek({ role, view, calendar: DEMO_CALENDAR, deliveries: initialDeliveries(), dependencies: initialDependencies(), now: at(iso), deadlineChange: change }));
  };
  it('mostra novo prazo, prazo anterior e motivo, sem mudar o objetivo', () => {
    const w = run('ESTUDANTE', '2026-03-18T10:00:00', DEMO_DEADLINE_CHANGE);
    expect(w.due.label).toBe('seg. 23/03 às 17h');
    expect(w.deadlineChange).toMatchObject({ previousLabel: 'sex. 20/03 às 17h', changedBy: 'Gestão escolar' });
    expect(w.alerts[0]).toMatchObject({ id: 'deadline_changed', title: 'Prazo remarcado: agora seg. 23/03 às 17h' });
    expect(w.alerts[0].detail).toContain('Antes: sex. 20/03 às 17h');
    expect(w.alerts[0].detail).toContain('Motivo: conselho de classe');
  });
  it('mudança de outra etapa não afeta a etapa vigente', () => {
    const w = run('ESTUDANTE', '2026-03-11T10:00:00', DEMO_DEADLINE_CHANGE);
    expect(w.deadlineChange).toBeNull();
    expect(w.alerts.some(a => a.id === 'deadline_changed')).toBe(false);
  });
  it('depois do prazo original e antes do novo, não aparece como atrasado', () => {
    const w = run('ESTUDANTE', '2026-03-21T10:00:00', DEMO_DEADLINE_CHANGE);
    expect(w.due.overdue).toBe(false);
    expect(w.alerts.some(a => a.id === 'overdue')).toBe(false);
  });
});

describe('pausa da escola', () => {
  it('suspende o aviso de prazo e mantém pendências anteriores visíveis', () => {
    const w = ready(week('PROFESSOR_MENTOR', '2026-03-19T10:00:00', { paused: true }));
    expect(w.paused).toBe(true);
    expect(w.alerts[0].id).toBe('paused');
    expect(w.pendingPrevious.map(d => d.id)).toContain('demo-E01-estB');
    const open = initialDeliveries().filter(d => d.id === 'demo-E02-estA');
    expect(deriveAlerts({ role: 'ESTUDANTE', paused: true, due: DUE_PASSED, current: open, pendingPrevious: [], dependencies: [] }).map(a => a.id)).toEqual(['paused']);
  });
});

describe('conteúdo de ajuda e missões', () => {
  it('as seis tarefas têm como fazer, exemplo resolvido completo, avaliação e missão pedagógica', () => {
    for (const t of ROLE_TASKS) {
      const key = `${t.stageId}:${t.role}`;
      expect(t.help?.howTo.length, key).toBeGreaterThan(0);
      expect(t.help?.example, key).toMatchObject({ title: expect.any(String), purpose: expect.any(String), quality: expect.any(String) });
      expect(t.help?.example.steps.length, key).toBeGreaterThan(0);
      expect(t.help?.evaluation.length, key).toBeGreaterThan(0);
      expect(t.missions?.some(m => m.kind === 'pedagogica'), key).toBe(true);
    }
  });
  it('a retomada de S01 só aparece na E02 do estudante', () => {
    expect(ROLE_TASKS.filter(t => t.retrieval).map(t => `${t.stageId}:${t.role}`)).toEqual(['S02:ESTUDANTE']);
  });
});
