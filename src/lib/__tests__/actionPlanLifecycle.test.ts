/**
 * Testes da máquina de estados do Plano de Ação NR-1 — o ciclo GRO aplicado.
 *
 * Cada teste congela um invariante legal. Estes testes são a diferença entre
 * "quadro kanban com status livre" e "ciclo GRO defensável em fiscalização".
 * [Guia MTE 2026 · NR-1 §1.5 · contrato v7.1 BLOCO 9]
 */
import { describe, it, expect } from 'vitest';
import {
  LEGAL_TRANSITIONS,
  canTransition,
  nextStatuses,
  isTerminal,
  isAuditReady,
  type TransitionContext,
} from '@/lib/nr1/actionPlanLifecycle';
import type { ActionStatus } from '@/lib/nr1/actionPlanMock';

const ALL_STATUSES: ActionStatus[] = ['backlog', 'planejada', 'em_andamento', 'evidenciada', 'concluida'];

const ctx = (over: Partial<TransitionContext> = {}): TransitionContext => ({
  requiresHumanValidation: false,
  ownerRole: 'Coordenação Pedagógica',
  evidences: [],
  ...over,
});

const withValidatedEvidence = (over: Partial<TransitionContext> = {}): TransitionContext =>
  ctx({ evidences: [{ validatedByRole: 'Psicóloga escolar' }], ...over });

describe('[INVARIANTE GRO-SEQUENCE] sem salto de etapas', () => {
  it('backlog NÃO pode pular direto para concluída', () => {
    const v = canTransition('backlog', 'concluida', withValidatedEvidence());
    expect(v.allowed).toBe(false);
    expect(v.invariant).toBe('GRO-SEQUENCE');
  });

  it('backlog NÃO pode pular para evidenciada', () => {
    expect(canTransition('backlog', 'evidenciada', withValidatedEvidence()).allowed).toBe(false);
  });

  it('planejada NÃO pode pular para concluída (precisa executar e evidenciar)', () => {
    expect(canTransition('planejada', 'concluida', withValidatedEvidence()).allowed).toBe(false);
  });

  it('o caminho feliz completo é permitido passo a passo', () => {
    const c = withValidatedEvidence();
    expect(canTransition('backlog', 'planejada', c).allowed).toBe(true);
    expect(canTransition('planejada', 'em_andamento', c).allowed).toBe(true);
    expect(canTransition('em_andamento', 'evidenciada', c).allowed).toBe(true);
    expect(canTransition('evidenciada', 'concluida', c).allowed).toBe(true);
  });

  it('transição para o mesmo estado é no-op recusado', () => {
    const v = canTransition('planejada', 'planejada', ctx());
    expect(v.allowed).toBe(false);
    expect(v.invariant).toBe('GRO-NOOP');
  });
});

describe('[INVARIANTE NR1-002] responsável obrigatório para avançar', () => {
  it('sem ownerRole, não sai do backlog', () => {
    const v = canTransition('backlog', 'planejada', ctx({ ownerRole: '' }));
    expect(v.allowed).toBe(false);
    expect(v.invariant).toBe('NR1-002');
  });

  it('ownerRole só com espaços é tratado como vazio', () => {
    expect(canTransition('backlog', 'planejada', ctx({ ownerRole: '   ' })).allowed).toBe(false);
  });

  it('com ownerRole definido, a transição passa', () => {
    expect(canTransition('backlog', 'planejada', ctx({ ownerRole: 'RH' })).allowed).toBe(true);
  });
});

describe('[INVARIANTE GRO-EVIDENCE] evidenciar exige evidência', () => {
  it('em_andamento → evidenciada sem evidência é bloqueado', () => {
    const v = canTransition('em_andamento', 'evidenciada', ctx({ evidences: [] }));
    expect(v.allowed).toBe(false);
    expect(v.invariant).toBe('GRO-EVIDENCE');
  });

  it('com ao menos uma evidência, evidenciar passa', () => {
    const v = canTransition('em_andamento', 'evidenciada', ctx({ evidences: [{}] }));
    expect(v.allowed).toBe(true);
  });
});

describe('[INVARIANTE NR1-003] conclusão de ação clínica exige validação humana', () => {
  it('ação que exige validação NÃO conclui sem evidência validada por papel habilitado', () => {
    const v = canTransition('evidenciada', 'concluida', ctx({
      requiresHumanValidation: true,
      evidences: [{ description: 'foto' } as { validatedByRole?: string }],
    }));
    expect(v.allowed).toBe(false);
    expect(v.invariant).toBe('NR1-003');
    expect(v.reason).toContain('revisão humana');
  });

  it('ação que exige validação conclui COM evidência validada', () => {
    const v = canTransition('evidenciada', 'concluida', withValidatedEvidence({ requiresHumanValidation: true }));
    expect(v.allowed).toBe(true);
  });

  it('ação que NÃO exige validação conclui sem validador (não burocratiza o que não precisa)', () => {
    const v = canTransition('evidenciada', 'concluida', ctx({
      requiresHumanValidation: false,
      evidences: [{ description: 'mural pronto' } as { validatedByRole?: string }],
    }));
    expect(v.allowed).toBe(true);
  });

  it('validatedByRole vazio/espaços não conta como validação', () => {
    const v = canTransition('evidenciada', 'concluida', ctx({
      requiresHumanValidation: true,
      evidences: [{ validatedByRole: '  ' }],
    }));
    expect(v.allowed).toBe(false);
  });
});

describe('nextStatuses — só oferece transições que vão passar (UX-004)', () => {
  it('backlog sem owner não oferece nenhuma transição', () => {
    expect(nextStatuses('backlog', ctx({ ownerRole: '' }))).toEqual([]);
  });

  it('em_andamento sem evidência não oferece "evidenciada", mas permite voltar a planejada', () => {
    const opts = nextStatuses('em_andamento', ctx({ evidences: [] }));
    expect(opts).not.toContain('evidenciada');
    expect(opts).toContain('planejada');
  });

  it('evidenciada com validação pendente não oferece "concluída"', () => {
    const opts = nextStatuses('evidenciada', ctx({ requiresHumanValidation: true, evidences: [{}] }));
    expect(opts).not.toContain('concluida');
    expect(opts).toContain('em_andamento');
  });

  it('evidenciada com tudo em ordem oferece "concluída"', () => {
    expect(nextStatuses('evidenciada', withValidatedEvidence({ requiresHumanValidation: true }))).toContain('concluida');
  });
});

describe('integridade do grafo de transições', () => {
  it('todo estado de destino é um ActionStatus válido (sem destino fantasma)', () => {
    for (const [from, targets] of Object.entries(LEGAL_TRANSITIONS)) {
      expect(ALL_STATUSES).toContain(from as ActionStatus);
      for (const to of targets) {
        expect(ALL_STATUSES, `Destino fantasma "${to}" a partir de "${from}"`).toContain(to);
      }
    }
  });

  it('nenhum estado transiciona para si mesmo no grafo', () => {
    for (const [from, targets] of Object.entries(LEGAL_TRANSITIONS)) {
      expect(targets, `"${from}" lista a si mesmo como destino`).not.toContain(from);
    }
  });

  it('concluída só pode ser reaberta para em_andamento (reavaliação)', () => {
    expect(LEGAL_TRANSITIONS.concluida).toEqual(['em_andamento']);
  });
});

describe('isTerminal e isAuditReady', () => {
  it('só "concluída" é terminal', () => {
    for (const s of ALL_STATUSES) {
      expect(isTerminal(s)).toBe(s === 'concluida');
    }
  });

  it('ação não concluída nunca é audit-ready', () => {
    expect(isAuditReady('em_andamento', withValidatedEvidence({ requiresHumanValidation: true }))).toBe(false);
  });

  it('concluída sem validação exigida é audit-ready', () => {
    expect(isAuditReady('concluida', ctx({ requiresHumanValidation: false }))).toBe(true);
  });

  it('concluída que exigia validação só é audit-ready com evidência validada', () => {
    expect(isAuditReady('concluida', ctx({ requiresHumanValidation: true, evidences: [{}] }))).toBe(false);
    expect(isAuditReady('concluida', withValidatedEvidence({ requiresHumanValidation: true }))).toBe(true);
  });
});
