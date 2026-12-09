import { describe, expect, it } from 'vitest';
import type { Delivery, DeliveryState, Dependency } from './delivery';
import { countStates, deriveProfilePanel } from './next-action';

const d = (id: string, state: DeliveryState, extra: Partial<Delivery> = {}): Delivery => ({
  id, stageId: 'S01' as Delivery['stageId'], deliverableId: id, title: `Entrega ${id}`, studentLabel: 'Estudante A',
  required: true, dependsOn: null, state, draft: state === 'disponivel' ? '' : 'texto', feedback: null, rubric: null, history: [],
  ...extra,
});
const dep = (id: string, owner: Dependency['owner'], resolved = false): Dependency => ({ id, label: `Liberar ${id}`, owner, resolved });

describe('próxima ação do estudante', () => {
  it('prioriza ajuste solicitado e mostra o retorno do mentor', () => {
    const p = deriveProfilePanel('ESTUDANTE', [d('E02', 'rascunho'), d('E01', 'ajuste_solicitado', { feedback: 'Cite uma fonte.' })], []);
    expect(p.next).toMatchObject({ kind: 'ajustar_entrega', deliveryId: 'E01', detail: 'Cite uma fonte.' });
  });

  it('segue rascunho, depois leitura, depois nova entrega obrigatória antes de opcional', () => {
    expect(deriveProfilePanel('ESTUDANTE', [d('E01', 'em_leitura'), d('E02', 'rascunho')], []).next.kind).toBe('continuar_rascunho');
    expect(deriveProfilePanel('ESTUDANTE', [d('E01', 'em_leitura')], []).next.kind).toBe('continuar_leitura');
    const p = deriveProfilePanel('ESTUDANTE', [d('E01', 'disponivel', { required: false }), d('E02', 'disponivel')], []);
    expect(p.next).toMatchObject({ kind: 'iniciar_entrega', deliveryId: 'E02' });
  });

  it('não oferece entrega bloqueada por dependência e explica o motivo', () => {
    const p = deriveProfilePanel('ESTUDANTE', [d('E01', 'disponivel', { dependsOn: 'D1' })], [dep('D1', 'GESTOR_ESCOLAR')]);
    expect(p.next).toMatchObject({ kind: 'aguardar_dependencia', dependencyId: 'D1', detail: 'Aguardando: Liberar D1.' });
  });

  it('libera a entrega quando a dependência é resolvida', () => {
    const p = deriveProfilePanel('ESTUDANTE', [d('E01', 'disponivel', { dependsOn: 'D1' })], [dep('D1', 'GESTOR_ESCOLAR', true)]);
    expect(p.next.kind).toBe('iniciar_entrega');
  });

  it('distingue aguardando revisão de tudo concluído', () => {
    expect(deriveProfilePanel('ESTUDANTE', [d('E01', 'enviada')], []).next.kind).toBe('aguardar_revisao');
    expect(deriveProfilePanel('ESTUDANTE', [d('E01', 'aceita')], []).next.kind).toBe('nada_pendente');
    expect(deriveProfilePanel('ESTUDANTE', [], []).next.kind).toBe('nada_pendente');
  });
});

describe('próxima ação do mentor', () => {
  it('conclui revisão aberta antes de abrir outra', () => {
    const p = deriveProfilePanel('PROFESSOR_MENTOR', [d('E01', 'enviada'), d('E02', 'em_revisao')], []);
    expect(p.next).toMatchObject({ kind: 'continuar_revisao', deliveryId: 'E02' });
  });

  it('aponta a próxima entrega enviada e conta a fila', () => {
    const p = deriveProfilePanel('PROFESSOR_MENTOR', [d('E02', 'enviada'), d('E01', 'enviada')], []);
    expect(p.next).toMatchObject({ kind: 'revisar_entrega', deliveryId: 'E01', detail: '2 entregas aguardam revisão.' });
  });

  it('sem fila, acompanha a turma ou declara turma em dia', () => {
    expect(deriveProfilePanel('PROFESSOR_MENTOR', [d('E01', 'rascunho')], []).next.kind).toBe('acompanhar_escola');
    expect(deriveProfilePanel('PROFESSOR_MENTOR', [d('E01', 'aceita')], []).next.kind).toBe('nada_pendente');
  });
});

describe('próxima ação da gestão', () => {
  it('libera a dependência que é dela e conta quem espera', () => {
    const ds = [d('E01', 'disponivel', { dependsOn: 'D1' }), d('E02', 'disponivel', { dependsOn: 'D1' })];
    const p = deriveProfilePanel('GESTOR_ESCOLAR', ds, [dep('D0', 'PROFESSOR_MENTOR'), dep('D1', 'GESTOR_ESCOLAR')]);
    expect(p.next).toMatchObject({ kind: 'resolver_dependencia', dependencyId: 'D1', detail: '2 entregas aguardam esta liberação.' });
  });

  it('não expõe conteúdo: só contagens e progresso', () => {
    const p = deriveProfilePanel('GESTOR_ESCOLAR', [d('E01', 'enviada'), d('E02', 'aceita'), d('E03', 'aceita', { required: false })], []);
    expect(p.next).toMatchObject({ kind: 'acompanhar_escola', detail: '1 entrega aguarda os mentores.' });
    expect(JSON.stringify(p.next)).not.toContain('texto');
    expect(p.requiredProgress).toBe(0.5);
    expect(p.counts.aceita).toBe(2);
  });
});

it('countStates zera estados ausentes', () => {
  const c = countStates([d('E01', 'rascunho')]);
  expect(c.rascunho).toBe(1);
  expect(c.aceita).toBe(0);
});
