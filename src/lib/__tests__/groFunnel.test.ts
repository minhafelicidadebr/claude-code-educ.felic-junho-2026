/**
 * Testes do funil GRO + INTEGRIDADE da taxonomia de eventos/funis.
 *
 * O teste de integridade é novo no repo e vale para TODOS os funis: todo evento
 * citado por um funil precisa existir em ANALYTICS_EVENTS (referência quebrada =
 * funil que nunca mede nada). Mesmo padrão dos mapas COPSOQ/driver.
 */
import { describe, it, expect } from 'vitest';
import { GRO_STEP_EVENT, groMilestoneEvents } from '@/lib/analytics/groFunnel';
import { ANALYTICS_EVENTS } from '@/lib/analytics/events';
import { FUNNELS } from '@/lib/analytics/funnelDefinitions';
import { computeGroRoadmap, type GroRoadmapInput } from '@/lib/nr1/gro-roadmap';

const STEP_IDS = ['org', 'campaign', 'listen', 'risk', 'actions', 'document'];

const empty: GroRoadmapInput = {
  hasOrg: false, campaignCount: 0, responsesMeetK: false,
  riskComputed: false, actionsDefined: 0, documentsGenerated: 0,
};
const full: GroRoadmapInput = {
  hasOrg: true, campaignCount: 1, responsesMeetK: true,
  riskComputed: true, actionsDefined: 2, documentsGenerated: 1,
};

describe('GRO_STEP_EVENT — mapeamento completo', () => {
  it('todo passo do roteiro tem evento de marco', () => {
    for (const id of STEP_IDS) {
      expect(GRO_STEP_EVENT[id], `passo "${id}" sem evento`).toBeTruthy();
    }
  });

  it('todo evento de marco existe na taxonomia ANALYTICS_EVENTS', () => {
    const valid = new Set(Object.values(ANALYTICS_EVENTS));
    for (const [id, ev] of Object.entries(GRO_STEP_EVENT)) {
      expect(valid.has(ev as never), `evento "${ev}" (${id}) fora da taxonomia`).toBe(true);
    }
  });
});

describe('groMilestoneEvents — só passos concluídos', () => {
  it('estado vazio → nenhum marco', () => {
    expect(groMilestoneEvents(computeGroRoadmap(empty))).toEqual([]);
  });

  it('ciclo completo → 6 marcos, na ordem dos passos', () => {
    const events = groMilestoneEvents(computeGroRoadmap(full));
    expect(events).toHaveLength(6);
    expect(events[0]).toBe(ANALYTICS_EVENTS.GRO_ORG_READY);
    expect(events[5]).toBe(ANALYTICS_EVENTS.GRO_DOCUMENT_GENERATED);
  });

  it('estado parcial → só os marcos dos passos done', () => {
    const events = groMilestoneEvents(computeGroRoadmap({ ...empty, hasOrg: true, campaignCount: 1 }));
    expect(events).toEqual([ANALYTICS_EVENTS.GRO_ORG_READY, ANALYTICS_EVENTS.GRO_CAMPAIGN_CREATED]);
  });
});

describe('[INTEGRIDADE] todo funil referencia eventos existentes', () => {
  const valid = new Set(Object.values(ANALYTICS_EVENTS));

  it('nenhum funil cita evento fora da taxonomia (referência quebrada = funil cego)', () => {
    for (const funnel of FUNNELS) {
      for (const step of funnel.steps) {
        expect(
          valid.has(step.event as never),
          `Funil "${funnel.id}" cita evento inexistente "${step.event}" no passo "${step.label}"`,
        ).toBe(true);
      }
    }
  });

  it('ids de funil são únicos e têm ao menos um passo', () => {
    const ids = FUNNELS.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const f of FUNNELS) {
      expect(f.steps.length, `Funil "${f.id}" sem passos`).toBeGreaterThan(0);
    }
  });

  it('o funil gro_cycle existe e tem os 6 marcos na ordem do ciclo', () => {
    const gro = FUNNELS.find((f) => f.id === 'gro_cycle');
    expect(gro).toBeDefined();
    expect(gro!.steps.map((s) => s.event)).toEqual([
      ANALYTICS_EVENTS.GRO_ORG_READY,
      ANALYTICS_EVENTS.GRO_CAMPAIGN_CREATED,
      ANALYTICS_EVENTS.GRO_LISTENING_K5,
      ANALYTICS_EVENTS.GRO_RISK_MAPPED,
      ANALYTICS_EVENTS.GRO_ACTION_DEFINED,
      ANALYTICS_EVENTS.GRO_DOCUMENT_GENERATED,
    ]);
  });
});
