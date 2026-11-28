import { describe, expect, it } from 'vitest';
import { deriveSeasonView } from '@/lib/season-state';
import { availableActions, transition, type Delivery } from '@/lib/season-delivery/delivery';
import {
  DEMO_CALENDAR, DEMO_SEASON_ROW, DEP_DEVOLUTIVA,
  initialDeliveries, initialDependencies,
} from './fixtures';
import { RUBRIC_S01, RUBRIC_S02 } from './weekly-catalog';
import { deriveYourWeek } from './your-week';

const at = (iso: string) => new Date(`${iso}-03:00`);
const now = at('2026-03-11T10:00:00');
const byId = (id: string) => initialDeliveries().find(d => d.id === id)!;

function run(d: Delivery, steps: Parameters<typeof transition>[1][], actor: Parameters<typeof transition>[2], opts = {}) {
  return steps.reduce((acc, step) => {
    const r = transition(acc, step, actor, now, opts);
    if (!r.ok) throw new Error(r.reason);
    return r.delivery;
  }, d);
}

describe('entrega compartilhada — regra única de transição', () => {
  it('estudante lê, rascunha e envia; professor pede ajuste; estudante reenvia; professor aceita', () => {
    let d = run(byId('demo-E01-estA'), [{ type: 'iniciar_leitura' }, { type: 'salvar_rascunho', text: 'O pacto garante voluntariedade.' }, { type: 'enviar' }], 'ESTUDANTE');
    expect(d.state).toBe('enviada');
    d = run(d, [{ type: 'iniciar_revisao' }, { type: 'pedir_ajuste', feedback: 'Dê um exemplo de observação.' }], 'PROFESSOR_MENTOR');
    expect(d).toMatchObject({ state: 'ajuste_solicitado', feedback: 'Dê um exemplo de observação.' });
    d = run(d, [{ type: 'salvar_rascunho', text: 'Observação: a sala estava barulhenta.' }, { type: 'enviar' }], 'ESTUDANTE');
    d = run(d, [{ type: 'iniciar_revisao' }, { type: 'aceitar', rubric: { pacto: 2, observacao: 3 } }], 'PROFESSOR_MENTOR', { rubricCriteria: RUBRIC_S01 });
    expect(d.state).toBe('aceita');
    expect(d.id).toBe('demo-E01-estA');
    expect(d.history.map(h => `${h.by}:${h.to}`)).toEqual([
      'ESTUDANTE:em_leitura', 'ESTUDANTE:rascunho', 'ESTUDANTE:enviada',
      'PROFESSOR_MENTOR:em_revisao', 'PROFESSOR_MENTOR:ajuste_solicitado',
      'ESTUDANTE:rascunho', 'ESTUDANTE:enviada',
      'PROFESSOR_MENTOR:em_revisao', 'PROFESSOR_MENTOR:aceita',
    ]);
  });

  it('perfil errado, estado errado e campos vazios são recusados', () => {
    const d = byId('demo-E01-estA');
    expect(transition(d, { type: 'aceitar', rubric: {} }, 'ESTUDANTE', now)).toMatchObject({ ok: false });
    expect(transition(d, { type: 'enviar' }, 'ESTUDANTE', now)).toMatchObject({ ok: false });
    expect(transition(d, { type: 'iniciar_revisao' }, 'GESTOR_ESCOLAR', now)).toMatchObject({ ok: false });
    const review = byId('demo-E01-estB');
    expect(transition(review, { type: 'pedir_ajuste', feedback: '  ' }, 'PROFESSOR_MENTOR', now)).toMatchObject({ ok: false });
  });

  it('aceite exige todos os critérios e nível mínimo 2', () => {
    const review = byId('demo-E01-estB');
    expect(transition(review, { type: 'aceitar', rubric: { pacto: 2 } }, 'PROFESSOR_MENTOR', now, { rubricCriteria: RUBRIC_S01 }))
      .toMatchObject({ ok: false, reason: expect.stringContaining('Avalie todos') });
    expect(transition(review, { type: 'aceitar', rubric: { pacto: 1, observacao: 3 } }, 'PROFESSOR_MENTOR', now, { rubricCriteria: RUBRIC_S01 }))
      .toMatchObject({ ok: false, reason: expect.stringContaining('Peça ajuste') });
  });

  it('E02 fica bloqueada até a gestão autorizar a devolutiva', () => {
    const e02 = byId('demo-E02-estA');
    const deps = initialDependencies();
    expect(availableActions(e02, 'ESTUDANTE', deps)).toEqual([]);
    expect(transition(e02, { type: 'iniciar_leitura' }, 'ESTUDANTE', now, { dependencies: deps }))
      .toMatchObject({ ok: false, reason: expect.stringContaining('Devolutiva') });
    const resolved = deps.map(d => (d.id === DEP_DEVOLUTIVA ? { ...d, resolved: true } : d));
    expect(availableActions(e02, 'ESTUDANTE', resolved)).toEqual(['iniciar_leitura']);
  });

  it('rubrica de S02 tem os três critérios do exemplo', () => {
    expect(RUBRIC_S02.map(c => c.key)).toEqual(['dado', 'acao', 'cuidado']);
  });
});

describe('Sua semana — virada S01→S02 em Brasília', () => {
  const view = (iso: string) => deriveSeasonView({ isLoading: false, error: null, rows: [DEMO_SEASON_ROW], calendar: DEMO_CALENDAR, now: at(iso) });
  const week = (role: Parameters<typeof deriveYourWeek>[0]['role'], iso: string) =>
    deriveYourWeek({ role, view: view(iso), calendar: DEMO_CALENDAR, deliveries: initialDeliveries(), dependencies: initialDependencies(), now: at(iso) });

  it('domingo 23:59 ainda é S01 (intervalo); segunda 00:05 é S02 para os três perfis', () => {
    for (const role of ['ESTUDANTE', 'PROFESSOR_MENTOR', 'GESTOR_ESCOLAR'] as const) {
      expect(week(role, '2026-03-15T23:59:00')).toMatchObject({ kind: 'ready', stage: 'S01', inInterval: true });
      expect(week(role, '2026-03-16T00:05:00')).toMatchObject({ kind: 'ready', stage: 'S02', inInterval: false });
    }
  });

  it('em S02, a entrega de S01 em revisão continua visível como pendência', () => {
    const w = week('PROFESSOR_MENTOR', '2026-03-16T00:05:00');
    if (w.kind !== 'ready') throw new Error('esperado ready');
    expect(w.pendingPrevious.map(d => `${d.id}:${d.state}`)).toEqual(
      expect.arrayContaining(['demo-E01-estB:em_revisao', 'demo-E01-estA:disponivel', 'demo-E01-estD:rascunho']),
    );
    expect(w.pendingPrevious.find(d => d.id === 'demo-E01-estC')).toBeUndefined(); // aceita não é pendência
  });

  it('estudante vê só as próprias entregas; execução = aceitas / obrigatórias', () => {
    const s = week('ESTUDANTE', '2026-03-11T10:00:00');
    const p = week('PROFESSOR_MENTOR', '2026-03-11T10:00:00');
    if (s.kind !== 'ready' || p.kind !== 'ready') throw new Error('esperado ready');
    expect(s.deliveries.map(d => d.id)).toEqual(['demo-E01-estA']);
    expect(s.execution).toEqual({ accepted: 0, required: 1 });
    expect(p.execution).toEqual({ accepted: 1, required: 4 });
  });

  it('gestão vê agregados por estado e a dependência de S02', () => {
    const g = week('GESTOR_ESCOLAR', '2026-03-18T10:00:00');
    if (g.kind !== 'ready') throw new Error('esperado ready');
    expect(g.byState).toEqual({ disponivel: 4 });
    expect(g.dependencies).toEqual([expect.objectContaining({ id: DEP_DEVOLUTIVA, owner: 'GESTOR_ESCOLAR', resolved: false })]);
  });

  it('prazo é o fim do último dia letivo às 17h e sinaliza atraso sem punir', () => {
    const before = week('ESTUDANTE', '2026-03-11T10:00:00');
    if (before.kind !== 'ready') throw new Error('esperado ready');
    expect(before.due).toEqual({ iso: '2026-03-13T17:00:00-03:00', label: 'sex. 13/03 às 17h', overdue: false });
    const interval = week('ESTUDANTE', '2026-03-15T23:59:00');
    if (interval.kind !== 'ready') throw new Error('esperado ready');
    expect(interval.due.overdue).toBe(true);
  });

  it('sem temporada ou fora do período não gera tarefa', () => {
    const none = deriveYourWeek({
      role: 'ESTUDANTE', view: { kind: 'none' }, calendar: DEMO_CALENDAR,
      deliveries: initialDeliveries(), dependencies: initialDependencies(), now,
    });
    expect(none).toEqual({ kind: 'no_season', reason: 'none' });
    expect(week('ESTUDANTE', '2026-02-20T10:00:00')).toMatchObject({ kind: 'outside' });
  });
});
