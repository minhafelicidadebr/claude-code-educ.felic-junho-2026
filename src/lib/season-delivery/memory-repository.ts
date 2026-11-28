// ============================================
// Adaptador em memória do SeasonDeliveryRepository.
// Reproduz as regras de visibilidade PROPOSTAS no parecer (estudante: próprias;
// professor: turmas em que é mentor, mesma escola; gestão: mesma escola sem
// conteúdo). Serve à demonstração e aos testes — não substitui RLS.
// ============================================

import type { SeasonStageId } from '@/lib/season-calendar';
import type { Delivery, DeliveryAction, Dependency, RubricCriterion } from './delivery';
import { applyAction, parseScopeId, toUiDelivery, type DeliveryRecord } from './persistence';
import type { DeliveryActor, RepoResult, SeasonDeliveryRepository } from './repository';

export interface DependencyRecord extends Dependency {
  schoolId: string;
  seasonId: string;
}

export interface MemoryRepositoryOptions {
  records: DeliveryRecord[];
  dependencies?: DependencyRecord[];
  now?: () => Date;
  rubricFor?: (stageId: SeasonStageId) => RubricCriterion[];
}

const NOT_FOUND = 'Entrega não encontrada ou fora do seu escopo.';
const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

export function canSee(actor: DeliveryActor, record: DeliveryRecord): boolean {
  const { item } = record;
  if (item.school_id !== actor.schoolId) return false;
  switch (actor.role) {
    case 'ESTUDANTE': return item.user_id === actor.userId;
    case 'PROFESSOR_MENTOR': return actor.classTeamIds.includes(item.class_team_id);
    case 'GESTOR_ESCOLAR': return true;
  }
}

/** Gestão acompanha estado, não conteúdo. */
function redactForManager(d: Delivery): Delivery {
  return { ...d, draft: '', feedback: null, rubric: null, history: [] };
}

export class MemorySeasonDeliveryRepository implements SeasonDeliveryRepository {
  private records: Map<string, DeliveryRecord>;
  private dependencies: Map<string, DependencyRecord>;
  private now: () => Date;
  private rubricFor: (stageId: SeasonStageId) => RubricCriterion[];

  constructor(options: MemoryRepositoryOptions) {
    this.records = new Map(options.records.map(r => [r.item.id, clone(r)]));
    this.dependencies = new Map((options.dependencies ?? []).map(d => [d.id, clone(d)]));
    this.now = options.now ?? (() => new Date());
    this.rubricFor = options.rubricFor ?? (() => []);
  }

  /** Para a demo: trocar o relógio sem recriar o repositório. */
  setClock(now: () => Date) {
    this.now = now;
  }

  async list(actor: DeliveryActor, seasonId: string): Promise<Delivery[]> {
    return [...this.records.values()]
      .filter(r => r.item.season_id === seasonId && canSee(actor, r))
      .map(r => {
        const d = toUiDelivery(clone(r));
        return actor.role === 'GESTOR_ESCOLAR' ? redactForManager(d) : d;
      });
  }

  async apply(actor: DeliveryActor, deliveryId: string, action: DeliveryAction): Promise<RepoResult<Delivery>> {
    const record = this.records.get(deliveryId);
    if (!record || !canSee(actor, record)) return { ok: false, reason: NOT_FOUND };
    const deps = [...this.dependencies.values()].filter(d => d.schoolId === record.item.school_id);
    const result = applyAction(record, action, actor, this.now(), {
      dependencies: deps,
      rubricCriteria: this.rubricFor(parseScopeId(record.item.scope_id).stageId),
    });
    if (!result.ok) return result;
    this.records.set(deliveryId, clone(result.record));
    return { ok: true, value: toUiDelivery(clone(result.record)) };
  }

  async listDependencies(actor: DeliveryActor, seasonId: string): Promise<Dependency[]> {
    return [...this.dependencies.values()]
      .filter(d => d.seasonId === seasonId && d.schoolId === actor.schoolId)
      .map(({ schoolId: _s, seasonId: _se, ...d }) => clone(d));
  }

  async resolveDependency(actor: DeliveryActor, dependencyId: string): Promise<RepoResult<Dependency>> {
    const dep = this.dependencies.get(dependencyId);
    if (!dep || dep.schoolId !== actor.schoolId) return { ok: false, reason: 'Dependência não encontrada ou fora do seu escopo.' };
    if (dep.owner !== actor.role) return { ok: false, reason: 'Este perfil não resolve esta dependência.' };
    const next = { ...dep, resolved: true };
    this.dependencies.set(dependencyId, next);
    const { schoolId: _s, seasonId: _se, ...value } = next;
    return { ok: true, value };
  }
}
