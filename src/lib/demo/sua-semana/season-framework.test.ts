import { describe, expect, it } from 'vitest';
import { SEASON_STAGE_IDS } from '@/lib/season-calendar';
import guideRoles from '../../../../supabase/functions/season-guide/role-guides.json';
import { FRAMEWORK_ROLES, FRAMEWORK_VERSION, getFrameworkJourney } from './season-framework';
import { DEMO_WEEKLY_CATALOG } from './weekly-catalog';

describe('cobertura do framework da temporada', () => {
  it('alinha os oito perfis do Guia e cobre todas as 96 contribuições', () => {
    const roles = FRAMEWORK_ROLES.map(role => role.key);
    expect(roles).toHaveLength(8);
    expect([...roles].sort()).toEqual(Object.keys(guideRoles).sort());
    expect(FRAMEWORK_VERSION).toBe(DEMO_WEEKLY_CATALOG.source.version);

    for (const role of roles) {
      const journey = getFrameworkJourney(role);
      expect(journey.map(stage => stage.id)).toEqual(SEASON_STAGE_IDS);
      expect(journey.map(stage => stage.milestone)).toEqual(SEASON_STAGE_IDS.map((_, index) => `E${String(index).padStart(2, '0')}`));
      for (const stage of journey) {
        for (const field of [stage.title, stage.phase, stage.objective, stage.deliverable, stage.action]) {
          expect(field?.trim()).toBeTruthy();
        }
      }
    }
  });

  it('marca somente as seis combinações operáveis e recusa uma chave desconhecida', () => {
    const executable = FRAMEWORK_ROLES.flatMap(({ key }) => getFrameworkJourney(key)
      .filter(stage => stage.hasDemoActivity)
      .map(stage => `${key}:${stage.id}`));
    expect(executable.sort()).toEqual([
      'ESTUDANTE:S01', 'ESTUDANTE:S02', 'GESTOR_ESCOLAR:S01', 'GESTOR_ESCOLAR:S02', 'PROFESSOR_MENTOR:S01', 'PROFESSOR_MENTOR:S02',
    ]);
    expect(getFrameworkJourney('desconhecido')).toEqual([]);
  });
});
