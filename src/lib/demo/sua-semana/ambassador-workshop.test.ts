import { describe, expect, it } from 'vitest';
import { createWorkshop, transitionWorkshop } from './ambassador-workshop';

const LEADER = 'LIDER_ESTUDANTIL';
const MENTOR = 'PROFESSOR_MENTOR';
const plan = { type: 'submit_plan', plan: { contribution: 'Dupla testa; turma revisa', format: 'Cartão' } } as const;
const draft = { content: 'Atenção', guide: 'Três passos', challenge: 'Pratique antes da leitura', days: '4', evidence: 'Teste fictício', sources: 'Caderno, v1', accessible: 'Leitura em voz alta' };

function apply(...args: Parameters<typeof transitionWorkshop>) {
  const result = transitionWorkshop(...args);
  if (!result.ok) throw new Error(result.message);
  return result.workshop;
}

describe('oficina S03 → S04', () => {
  it('exige ator, etapa e pacote completos e rejeita reenvio duplicado', () => {
    const initial = createWorkshop();
    expect(transitionWorkshop(initial, MENTOR, plan).ok).toBe(false);
    expect(transitionWorkshop(initial, LEADER, { type: 'submit_package', draft }).ok).toBe(false);
    const pending = apply(initial, LEADER, plan);
    expect(transitionWorkshop(pending, LEADER, { type: 'approve_plan' }).ok).toBe(false);
    const production = apply(pending, MENTOR, { type: 'approve_plan' });
    expect(transitionWorkshop(production, LEADER, { type: 'submit_package', draft: { ...draft, sources: ' ' } }).ok).toBe(false);
    expect(transitionWorkshop(production, LEADER, { type: 'submit_package', draft: { ...draft, days: '8' } }).ok).toBe(false);
    const inReview = apply(production, LEADER, { type: 'submit_package', draft });
    expect(transitionWorkshop(inReview, LEADER, { type: 'submit_package', draft }).ok).toBe(false);
    expect(transitionWorkshop(inReview, LEADER, { type: 'confirm_review', checked: true }).ok).toBe(false);
    expect(transitionWorkshop(inReview, MENTOR, { type: 'confirm_review', checked: false }).ok).toBe(false);
  });

  it('preserva a devolutiva e a revisão original ao concluir a segunda versão', () => {
    const initial = createWorkshop();
    const production = apply(apply(initial, LEADER, plan), MENTOR, { type: 'approve_plan' });
    const first = apply(production, LEADER, { type: 'submit_package', draft });
    const feedback = { keep: 'Prática curta', adjust: 'Detalhe instruções', next: 'Reescreva o guia' };
    const adjustment = apply(first, MENTOR, { type: 'request_adjustment', feedback });
    const second = apply(adjustment, LEADER, { type: 'submit_package', draft: { ...draft, guide: 'Guia revisto' } });
    const reviewed = apply(second, MENTOR, { type: 'confirm_review', checked: true });
    expect(reviewed).toMatchObject({ id: initial.id, status: 'reviewed', revisions: [
      { version: 1, draft, feedback }, { version: 2, draft: { guide: 'Guia revisto' } },
    ] });
    expect(first.revisions[0].feedback).toBeUndefined();
  });
});
