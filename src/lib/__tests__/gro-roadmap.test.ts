/**
 * Testes do Roteiro de Execução GRO (lógica pura).
 * Congela: sequência sem salto, bloqueio por k≥5 [NCOPSII-02], conservadorismo
 * (nunca "done" sem sinal), e a seleção do passo atual.
 */
import { describe, it, expect } from 'vitest';
import {
  computeGroRoadmap,
  roadmapProgress,
  currentStep,
  type GroRoadmapInput,
} from '@/lib/nr1/gro-roadmap';

const empty: GroRoadmapInput = {
  hasOrg: false,
  campaignCount: 0,
  responsesMeetK: false,
  riskComputed: false,
  actionsDefined: 0,
  documentsGenerated: 0,
};

const full: GroRoadmapInput = {
  hasOrg: true,
  campaignCount: 2,
  responsesMeetK: true,
  riskComputed: true,
  actionsDefined: 3,
  documentsGenerated: 1,
};

const byId = (input: GroRoadmapInput) =>
  Object.fromEntries(computeGroRoadmap(input).map((s) => [s.id, s.status]));

describe('estado inicial — só o 1º passo é acionável', () => {
  it('escola sem nada: org=current, resto pending/blocked, nada done', () => {
    const s = byId(empty);
    expect(s.org).toBe('current');
    expect(s.campaign).toBe('blocked'); // depende de hasOrg
    expect(Object.values(s).filter((v) => v === 'done')).toHaveLength(0);
  });

  it('só um passo é "current" por vez', () => {
    const steps = computeGroRoadmap(empty);
    expect(steps.filter((x) => x.status === 'current')).toHaveLength(1);
  });
});

describe('progressão sem salto', () => {
  it('com org, campanha vira o passo atual', () => {
    const s = byId({ ...empty, hasOrg: true });
    expect(s.org).toBe('done');
    expect(s.campaign).toBe('current');
    expect(s.listen).toBe('blocked'); // sem campanha ainda? não — campaign>0 falso → listen depende de campaign
  });

  it('com campanha mas sem k≥5: escuta é o atual, riscos bloqueado', () => {
    const s = byId({ ...empty, hasOrg: true, campaignCount: 1 });
    expect(s.campaign).toBe('done');
    expect(s.listen).toBe('current');
    expect(s.risk).toBe('blocked');
  });
});

describe('[INVARIANTE NCOPSII-02] riscos bloqueados até k≥5', () => {
  it('campanha ativa, respostas insuficientes → risco permanece bloqueado', () => {
    const s = byId({ ...empty, hasOrg: true, campaignCount: 1, responsesMeetK: false });
    expect(s.risk).toBe('blocked');
  });

  it('k≥5 atingido → risco deixa de ser bloqueado e vira o atual', () => {
    const s = byId({ ...empty, hasOrg: true, campaignCount: 1, responsesMeetK: true });
    expect(s.listen).toBe('done');
    expect(s.risk).toBe('current');
  });

  it('o passo de escuta carrega o guard de anonimato', () => {
    const listen = computeGroRoadmap(empty).find((x) => x.id === 'listen')!;
    expect(listen.guard).toContain('5 respostas');
  });
});

describe('[INVARIANTE NCOPSII-01] campanha carrega o guard de convite individual', () => {
  it('passo de campanha avisa que a pesquisa não é acessível pelo painel', () => {
    const campaign = computeGroRoadmap(empty).find((x) => x.id === 'campaign')!;
    expect(campaign.guard).toContain('convite individual');
  });
});

describe('ciclo completo', () => {
  it('tudo feito → todos done, nenhum current', () => {
    const steps = computeGroRoadmap(full);
    expect(steps.every((x) => x.status === 'done')).toBe(true);
    expect(currentStep(steps)).toBeNull();
  });

  it('progress 0% no início, 100% no fim', () => {
    expect(roadmapProgress(computeGroRoadmap(empty)).pct).toBe(0);
    expect(roadmapProgress(computeGroRoadmap(full)).pct).toBe(100);
  });

  it('progress intermediário conta só os done', () => {
    const p = roadmapProgress(computeGroRoadmap({ ...empty, hasOrg: true, campaignCount: 1 }));
    expect(p.done).toBe(2); // org + campaign
    expect(p.total).toBe(6);
    expect(p.pct).toBe(33);
  });
});

describe('conservadorismo — nunca "done" sem sinal real', () => {
  it('documento não fica done só porque ações existem', () => {
    const s = byId({ ...full, documentsGenerated: 0 });
    expect(s.document).toBe('current');
    expect(s.actions).toBe('done');
  });

  it('lentes corretas por passo (mensurar→entender→transformar→governar)', () => {
    const steps = computeGroRoadmap(full);
    expect(steps.find((x) => x.id === 'risk')!.lens).toBe('entender');
    expect(steps.find((x) => x.id === 'actions')!.lens).toBe('transformar');
    expect(steps.find((x) => x.id === 'document')!.lens).toBe('governar');
  });
});
