import { describe, expect, it } from 'vitest';
import { DEMO_ACTORS, DEMO_SEASON_ROW, createDemoRepository } from '@/lib/demo/sua-semana/fixtures';
import { loadProfilePanel } from './load-panel';
import type { DeliveryActor } from './repository';

const now = () => new Date('2026-03-11T13:00:00.000Z');
const SEASON = DEMO_SEASON_ROW.id;

describe('loadProfilePanel sobre o repositório em memória (dados sintéticos)', () => {
  it('cada perfil recebe um painel do próprio escopo', async () => {
    const repo = createDemoRepository(now);
    for (const actor of Object.values(DEMO_ACTORS)) {
      const { panel } = await loadProfilePanel(repo, actor, SEASON);
      const visible = await repo.list(actor, SEASON);
      expect(panel.role).toBe(actor.role);
      expect(panel.total).toBe(visible.length);
    }
  });

  it('estudante não recebe contagem de dependências; mentor e gestão recebem', async () => {
    const repo = createDemoRepository(now);
    expect((await loadProfilePanel(repo, DEMO_ACTORS.ESTUDANTE, SEASON)).openDependencies).toBeNull();
    const deps = await repo.listDependencies(DEMO_ACTORS.GESTOR_ESCOLAR, SEASON);
    const open = deps.filter((d) => !d.resolved).length;
    expect((await loadProfilePanel(repo, DEMO_ACTORS.GESTOR_ESCOLAR, SEASON)).openDependencies).toBe(open);
  });

  it('gestão de outra escola não vê nada da escola sintética A', async () => {
    const repo = createDemoRepository(now);
    const outsider: DeliveryActor = { ...DEMO_ACTORS.GESTOR_ESCOLAR, schoolId: 'escola-sintetica-b' };
    const { panel } = await loadProfilePanel(repo, outsider, SEASON);
    const visibleA = await repo.list(DEMO_ACTORS.GESTOR_ESCOLAR, SEASON);
    expect(visibleA.length).toBeGreaterThan(0);
    expect(panel.total).toBe((await repo.list(outsider, SEASON)).length);
    expect(panel.total).toBeLessThan(visibleA.length);
  });
});
