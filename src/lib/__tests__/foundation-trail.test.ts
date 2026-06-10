/**
 * Testes do Modo Fundação (Fluxo 1 · tempo até o primeiro valor).
 * O trilho é a aposta de ativação do v5.0: cada papel vê a sequência certa,
 * o progresso reflete dados reais e ninguém é trancado (anti-dark-pattern C3).
 */
import { describe, it, expect } from 'vitest';
import { Role } from '@/lib/types';
import {
  getFoundationSteps,
  resolveTrailProgress,
  foundationNavRoutes,
  type FoundationProgressInput,
} from '@/lib/foundation-trail';

const noProgress: FoundationProgressInput = {
  hasCheckin: false,
  hasDiagnostic: false,
  hasCopsoqResponses: false,
  visitedSteps: [],
};

describe('getFoundationSteps — trilhas por papel (regra R4)', () => {
  it('gestor: check-in → diagnóstico → COPSOQ → NR-1', () => {
    expect(getFoundationSteps(Role.GESTOR_ESCOLAR).map((s) => s.id)).toEqual([
      'checkin', 'diagnostico', 'copsoq', 'nr1',
    ]);
  });

  it('admin de rede segue a trilha do gestor', () => {
    expect(getFoundationSteps(Role.ADMIN_REDE).map((s) => s.id)).toEqual([
      'checkin', 'diagnostico', 'copsoq', 'nr1',
    ]);
  });

  it('professor: check-in → diagnóstico → WWP → NR-1', () => {
    expect(getFoundationSteps(Role.PROFESSOR_MENTOR).map((s) => s.id)).toEqual([
      'checkin', 'diagnostico', 'wwp', 'nr1',
    ]);
  });

  it('estudante/família: trilha mínima sem módulos corporativos', () => {
    expect(getFoundationSteps(Role.ESTUDANTE).map((s) => s.id)).toEqual(['checkin', 'diagnostico']);
    expect(getFoundationSteps(Role.FAMILIA).map((s) => s.id)).toEqual(['checkin', 'diagnostico']);
  });

  it('toda etapa cita base científica (regra C2)', () => {
    for (const step of getFoundationSteps(Role.GESTOR_ESCOLAR)) {
      expect(step.science.length).toBeGreaterThan(10);
      expect(step.science).toMatch(/\[.+\]/); // citação entre colchetes
    }
  });
});

describe('resolveTrailProgress', () => {
  const gestorSteps = getFoundationSteps(Role.GESTOR_ESCOLAR);

  it('sem progresso: passo 1 é o atual, demais pendentes', () => {
    const trail = resolveTrailProgress(gestorSteps, noProgress);
    expect(trail.steps.map((s) => s.status)).toEqual(['current', 'pending', 'pending', 'pending']);
    expect(trail.currentStepId).toBe('checkin');
    expect(trail.completedCount).toBe(0);
    expect(trail.isComplete).toBe(false);
  });

  it('progresso parcial: concluídos marcados, atual é o primeiro incompleto', () => {
    const trail = resolveTrailProgress(gestorSteps, {
      ...noProgress,
      hasCheckin: true,
      hasDiagnostic: true,
    });
    expect(trail.steps.map((s) => s.status)).toEqual(['completed', 'completed', 'current', 'pending']);
    expect(trail.currentStepId).toBe('copsoq');
    expect(trail.completedCount).toBe(2);
  });

  it('passos informativos (nr1) concluem por visita', () => {
    const trail = resolveTrailProgress(gestorSteps, {
      hasCheckin: true,
      hasDiagnostic: true,
      hasCopsoqResponses: true,
      visitedSteps: ['nr1'],
    });
    expect(trail.isComplete).toBe(true);
    expect(trail.currentStepId).toBeNull();
    expect(trail.completedCount).toBe(4);
  });

  it('progresso fora de ordem não quebra: atual é sempre o 1º incompleto', () => {
    const trail = resolveTrailProgress(gestorSteps, {
      ...noProgress,
      hasDiagnostic: true, // pulou o check-in
    });
    expect(trail.steps.map((s) => s.status)).toEqual(['current', 'completed', 'pending', 'pending']);
    expect(trail.currentStepId).toBe('checkin');
  });
});

describe('foundationNavRoutes — navegação do Modo Fundação', () => {
  it('gestor vê dashboard, notificações e as 4 rotas do trilho', () => {
    const routes = foundationNavRoutes(Role.GESTOR_ESCOLAR);
    expect(routes).toEqual(
      new Set(['/dashboard', '/notificacoes', '/checkin', '/diagnosticos', '/gestao-psicossocial', '/nr1-compliance']),
    );
  });

  it('estudante vê apenas o essencial + trilha mínima', () => {
    const routes = foundationNavRoutes(Role.ESTUDANTE);
    expect(routes).toEqual(new Set(['/dashboard', '/notificacoes', '/checkin', '/diagnosticos']));
  });
});
