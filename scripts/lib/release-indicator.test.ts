import { describe, it, expect } from 'vitest';
import {
  evaluateRelease, classifyGate, GATE_CATALOG,
  type GateResult,
} from './release-indicator';

const g = (name: string, kind: GateResult['kind'], outcome: GateResult['outcome']): GateResult => ({ name, kind, outcome });

describe('release gate RED impede promoção', () => {
  it('gate crítico falhando → RED e não promovível', () => {
    const v = evaluateRelease([g('typecheck', 'critical', 'fail')]);
    expect(v.state).toBe('RED');
    expect(v.promotable).toBe(false);
    expect(v.reasons[0]).toContain('typecheck');
  });

  it('gate crítico PULADO também é RED — pular é o mesmo que não ter', () => {
    // DEC-015: o typecheck "passava" sem verificar nada. Um gate pulado
    // não pode ser tratado como sucesso.
    const v = evaluateRelease([g('check-rls', 'critical', 'skipped')]);
    expect(v.state).toBe('RED');
    expect(v.promotable).toBe(false);
    expect(v.reasons[0]).toContain('não executado');
  });

  it('um crítico vermelho vence qualquer quantidade de verdes', () => {
    const v = evaluateRelease([
      g('typecheck', 'critical', 'pass'),
      g('build', 'critical', 'pass'),
      g('check-rls', 'critical', 'fail'),
      g('check-any', 'regression', 'pass'),
    ]);
    expect(v.state).toBe('RED');
  });
});

describe('regressão degrada mas não bloqueia', () => {
  it('gate de regressão falhando → YELLOW, ainda promovível', () => {
    const v = evaluateRelease([
      g('typecheck', 'critical', 'pass'),
      g('check-any', 'regression', 'fail'),
    ]);
    expect(v.state).toBe('YELLOW');
    expect(v.promotable).toBe(true);
  });

  it('regressão não verificada também é YELLOW', () => {
    const v = evaluateRelease([g('check-hex', 'regression', 'skipped')]);
    expect(v.state).toBe('YELLOW');
  });
});

describe('dívida histórica não bloqueia indevidamente', () => {
  it('gate informativo falhando não muda o estado', () => {
    const v = evaluateRelease([
      g('typecheck', 'critical', 'pass'),
      g('lint', 'informative', 'fail'),
    ]);
    expect(v.state).toBe('GREEN');
    expect(v.promotable).toBe(true);
    expect(v.reasons).toHaveLength(0);
  });
});

describe('estado é derivado, nunca escolhido', () => {
  it('tudo passando → GREEN', () => {
    const v = evaluateRelease([
      g('typecheck', 'critical', 'pass'),
      g('check-rls', 'critical', 'pass'),
      g('check-any', 'regression', 'pass'),
    ]);
    expect(v.state).toBe('GREEN');
    expect(v.reasons).toHaveLength(0);
  });

  it('sem gates → GREEN (vacuamente), mas o CI nunca chama assim', () => {
    expect(evaluateRelease([]).state).toBe('GREEN');
  });

  it('toda razão de não-GREEN é explicada', () => {
    const v = evaluateRelease([
      g('build', 'critical', 'fail'),
      g('check-any', 'regression', 'fail'),
    ]);
    expect(v.reasons.length).toBe(2);
    for (const r of v.reasons) expect(r.length).toBeGreaterThan(0);
  });
});

describe('classificação dos gates', () => {
  it('segurança, billing e integridade são críticos', () => {
    for (const name of ['typecheck', 'check-rls', 'check-claims', 'check-migration-parity', 'build', 'test', 'check-typecheck-gate']) {
      expect(classifyGate(name)).toBe('critical');
    }
  });

  it('ratchets de dívida são de regressão', () => {
    expect(classifyGate('check-any')).toBe('regression');
    expect(classifyGate('check-hex')).toBe('regression');
  });

  it('lint é regressão desde que chegou a 0 erro (não pode voltar a crescer)', () => {
    expect(classifyGate('lint')).toBe('regression');
  });

  it('gate desconhecido cai em crítico — fail-closed', () => {
    expect(classifyGate('gate-que-alguem-adicionou-sem-classificar')).toBe('critical');
  });

  it('o catálogo cobre os gates realmente existentes no package.json', () => {
    for (const name of ['typecheck', 'check-any', 'check-hex', 'check-rls', 'check-claims', 'check-migration-parity']) {
      expect(GATE_CATALOG[name]).toBeDefined();
    }
  });
});
