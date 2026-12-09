import { describe, expect, it } from 'vitest';
import type { DeliveryState } from './delivery';
import { applyAction, toEvidenceStatus, toUiDelivery, toUiState, type DeliveryRecord } from './persistence';
import {
  DEMO_ACTORS, DEMO_CLASS_A, DEMO_SCHOOL_A, DEMO_SEASON_ROW, DEP_DEVOLUTIVA,
  createDemoRepository, demoRecords,
} from '@/lib/demo/sua-semana/fixtures';
import type { DeliveryActor } from './repository';

const now = () => new Date('2026-03-11T13:00:00.000Z');
const SEASON = DEMO_SEASON_ROW.id;
const { ESTUDANTE: est, PROFESSOR_MENTOR: prof, GESTOR_ESCOLAR: gestor } = DEMO_ACTORS;

describe('mapeamento UI ↔ evidence_items', () => {
  it('ida e volta preserva todos os estados da UI', () => {
    const states: DeliveryState[] = ['disponivel', 'em_leitura', 'rascunho', 'enviada', 'em_revisao', 'ajuste_solicitado', 'aceita'];
    for (const s of states) {
      const notes = s === 'em_leitura' || s === 'disponivel' ? null : 'texto';
      expect(toUiState(toEvidenceStatus(s), notes)).toBe(s);
    }
  });

  it('applyAction grava revisão append-only só para decisões do professor', () => {
    const record = demoRecords().find(r => r.item.id === 'demo-E01-estB')!; // in_review
    const r = applyAction(record, { type: 'pedir_ajuste', feedback: 'Dê um exemplo.' }, { role: 'PROFESSOR_MENTOR', userId: prof.userId }, now());
    if (!r.ok) throw new Error(r.reason);
    expect(r.record.item.status).toBe('needs_revision');
    expect(r.record.item.id).toBe('demo-E01-estB');
    expect(r.review).toMatchObject({ decision: 'needs_revision', notes: 'Dê um exemplo.', reviewer_id: prof.userId });
    expect(r.record.reviews).toHaveLength(record.reviews.length + 1);
    expect(toUiDelivery(r.record)).toMatchObject({ state: 'ajuste_solicitado', feedback: 'Dê um exemplo.' });

    const draft = applyAction(r.record, { type: 'salvar_rascunho', text: 'Novo texto' }, { role: 'ESTUDANTE', userId: 'u-sint-estB' }, now());
    if (!draft.ok) throw new Error(draft.reason);
    expect(draft.review).toBeNull();
    expect(draft.record.reviews).toHaveLength(r.record.reviews.length);
  });
});

describe('adaptador em memória — mesmo ID, histórico e persistência', () => {
  it('ciclo completo mantém o ID e o histórico sobrevive a uma "recarga" (nova leitura)', async () => {
    const repo = createDemoRepository(now);
    const id = 'demo-E01-estA';
    for (const a of [{ type: 'iniciar_leitura' }, { type: 'salvar_rascunho', text: 'Pacto.' }, { type: 'enviar' }] as const) {
      expect((await repo.apply(est, id, a)).ok).toBe(true);
    }
    expect((await repo.apply(prof, id, { type: 'iniciar_revisao' })).ok).toBe(true);
    expect((await repo.apply(prof, id, { type: 'pedir_ajuste', feedback: 'Inclua um exemplo.' })).ok).toBe(true);
    expect((await repo.apply(est, id, { type: 'salvar_rascunho', text: 'Pacto. Exemplo: o pátio.' })).ok).toBe(true);
    expect((await repo.apply(est, id, { type: 'enviar' })).ok).toBe(true);
    expect((await repo.apply(prof, id, { type: 'iniciar_revisao' })).ok).toBe(true);
    expect((await repo.apply(prof, id, { type: 'aceitar', rubric: { pacto: 2, observacao: 2 } })).ok).toBe(true);

    // "Recarregar": nova leitura do mesmo repositório pelos três perfis.
    const asStudent = (await repo.list(est, SEASON)).find(d => d.id === id)!;
    const asTeacher = (await repo.list(prof, SEASON)).find(d => d.id === id)!;
    const asManager = (await repo.list(gestor, SEASON)).find(d => d.id === id)!;
    expect([asStudent.state, asTeacher.state, asManager.state]).toEqual(['aceita', 'aceita', 'aceita']);
    expect(asTeacher.history.map(h => h.to)).toEqual(['em_revisao', 'ajuste_solicitado', 'em_revisao', 'aceita']);
    expect(asStudent.rubric).toEqual({ pacto: 2, observacao: 2 });
  });

  it('regra de transição é a mesma: recusas atravessam o adaptador', async () => {
    const repo = createDemoRepository(now);
    expect(await repo.apply(est, 'demo-E01-estA', { type: 'aceitar', rubric: {} })).toMatchObject({ ok: false });
    expect(await repo.apply(prof, 'demo-E01-estB', { type: 'aceitar', rubric: { pacto: 1, observacao: 3 } }))
      .toMatchObject({ ok: false, reason: expect.stringContaining('Peça ajuste') });
  });
});

describe('adaptador em memória — visibilidade proposta no parecer', () => {
  it('estudante vê só as próprias; não age sobre a de colega', async () => {
    const repo = createDemoRepository(now);
    expect((await repo.list(est, SEASON)).map(d => d.id).sort()).toEqual(['demo-E01-estA', 'demo-E02-estA']);
    expect(await repo.apply(est, 'demo-E01-estD', { type: 'enviar' })).toEqual({ ok: false, reason: 'Entrega não encontrada ou fora do seu escopo.' });
  });

  it('professor vê só a turma em que é mentor; não revisa outra escola', async () => {
    const repo = createDemoRepository(now);
    const ids = (await repo.list(prof, SEASON)).map(d => d.id);
    expect(ids).toHaveLength(8);
    expect(ids).not.toContain('demo-E01-escolaB-estX');
    expect(await repo.apply(prof, 'demo-E01-escolaB-estX', { type: 'iniciar_revisao' })).toMatchObject({ ok: false });
    const otherClass: DeliveryActor = { ...prof, classTeamIds: ['turma-sem-vinculo'] };
    expect(await repo.list(otherClass, SEASON)).toEqual([]);
  });

  it('gestão vê a própria escola sem conteúdo e não revisa', async () => {
    const repo = createDemoRepository(now);
    const list = await repo.list(gestor, SEASON);
    expect(list.map(d => d.id)).not.toContain('demo-E01-escolaB-estX');
    expect(list.every(d => d.draft === '' && d.feedback === null && d.rubric === null && d.history.length === 0)).toBe(true);
    expect(await repo.apply(gestor, 'demo-E01-estB', { type: 'aceitar', rubric: { pacto: 3, observacao: 3 } })).toMatchObject({ ok: false });
    const otherManager: DeliveryActor = { ...gestor, schoolId: 'escola-sintetica-b' };
    expect((await repo.list(otherManager, SEASON)).map(d => d.id)).toEqual(['demo-E01-escolaB-estX']);
  });

  it('dependência: só a gestão da mesma escola resolve; libera a E02', async () => {
    const repo = createDemoRepository(now);
    expect(await repo.resolveDependency(prof, DEP_DEVOLUTIVA)).toMatchObject({ ok: false });
    expect(await repo.resolveDependency({ ...gestor, schoolId: 'escola-sintetica-b' }, DEP_DEVOLUTIVA)).toMatchObject({ ok: false });
    expect(await repo.apply(est, 'demo-E02-estA', { type: 'iniciar_leitura' })).toMatchObject({ ok: false });
    expect(await repo.resolveDependency(gestor, DEP_DEVOLUTIVA)).toMatchObject({ ok: true, value: { resolved: true } });
    expect(await repo.apply(est, 'demo-E02-estA', { type: 'iniciar_leitura' })).toMatchObject({ ok: true });
  });

  it('saídas são cópias: mutar o retorno não altera o armazenamento', async () => {
    const repo = createDemoRepository(now);
    const [first] = await repo.list(est, SEASON);
    first.state = 'aceita';
    const again = (await repo.list(est, SEASON)).find(d => d.id === first.id)!;
    expect(again.state).not.toBe('aceita');
  });

  it('semente respeita escola e turma sintéticas', () => {
    const recs: DeliveryRecord[] = demoRecords();
    expect(recs.filter(r => r.item.school_id === DEMO_SCHOOL_A).every(r => r.item.class_team_id === DEMO_CLASS_A)).toBe(true);
    expect(new Set(recs.map(r => r.item.id)).size).toBe(recs.length);
  });
});
