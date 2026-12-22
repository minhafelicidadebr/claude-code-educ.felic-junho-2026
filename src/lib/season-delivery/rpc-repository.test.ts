import { describe, expect, it } from 'vitest';
import type { DeliveryAction } from './delivery';
import { canSee } from './memory-repository';
import { applyAction, parseScopeId, type DeliveryRecord, type EvidenceStatus } from './persistence';
import type { DeliveryActor } from './repository';
import {
  friendlyRpcError, RPC_ERROR_MESSAGES, RpcSeasonDeliveryRepository, toRpcCall,
  type GatewayError, type GatewayResult, type SeasonDeliveryGateway,
} from './rpc-repository';
import {
  DEMO_ACTORS, DEMO_SEASON_ROW, DEP_DEVOLUTIVA, createDemoRepository, demoDependencies, demoRecords,
} from '@/lib/demo/sua-semana/fixtures';
import { getDemoCatalogStage } from '@/lib/demo/sua-semana/weekly-catalog';

const now = () => new Date('2026-03-11T13:00:00.000Z');
const SEASON = DEMO_SEASON_ROW.id;
const { ESTUDANTE: est, PROFESSOR_MENTOR: prof, GESTOR_ESCOLAR: gestor } = DEMO_ACTORS;
const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

const fail = (message: string, code: string): GatewayResult<never> => ({ data: null, error: { message, code } });
const ok = <T,>(data: T): GatewayResult<T> => ({ data, error: null });

/**
 * Servidor falso que imita o contrato PROPOSTO (RLS + RPCs SECURITY DEFINER):
 * o ator vem da "sessão" (auth.uid()), nunca dos argumentos.
 */
class FakeServer {
  records = new Map(demoRecords().map(r => [r.item.id, clone(r)]));
  deps = new Map(demoDependencies().map(d => [d.id, clone(d)]));
  /** Simula um banco que (por erro de policy) devolve conteúdo à gestão. */
  leakContentToManager = false;

  gatewayFor(actor: DeliveryActor): SeasonDeliveryGateway {
    const visible = (r: DeliveryRecord) => canSee(actor, r) || (this.leakContentToManager && actor.role === 'GESTOR_ESCOLAR');
    const run = (id: string, expected: EvidenceStatus, action: DeliveryAction, allowed: boolean): GatewayResult<unknown> => {
      const r = this.records.get(id);
      if (!r || !canSee(actor, r) || !allowed) return fail('not_found_or_out_of_scope', '42501');
      if (r.item.status !== expected) return fail('stale_state', '40001');
      const pending = action.type === 'iniciar_leitura' && r.item.depends_on && !this.deps.get(r.item.depends_on)?.resolved;
      if (pending) return fail('dependency_pending', '55000');
      const res = applyAction(r, action, actor, now(), {
        dependencies: [...this.deps.values()],
        rubricCriteria: getDemoCatalogStage(parseScopeId(r.item.scope_id).stageId)?.rubric ?? [],
      });
      if (!res.ok) return action.type === 'aceitar' ? fail('rubric_incomplete_or_below_min', '22023') : fail('invalid_transition', '22023');
      this.records.set(id, clone(res.record));
      return ok(res.record.item);
    };
    return {
      listRecords: async seasonId => ok([...this.records.values()].filter(r => r.item.season_id === seasonId && visible(r)).map(clone)),
      getRecord: async id => {
        const r = this.records.get(id);
        return ok(r && visible(r) ? clone(r) : null);
      },
      listDependencies: async seasonId => ok([...this.deps.values()]
        .filter(d => d.seasonId === seasonId && d.schoolId === actor.schoolId)
        .map(({ schoolId: _s, seasonId: _se, ...d }) => d)),
      studentAction: async a => {
        const action: DeliveryAction = a.p_action === 'start' ? { type: 'iniciar_leitura' }
          : a.p_action === 'submit' ? { type: 'enviar' } : { type: 'salvar_rascunho', text: a.p_text ?? '' };
        return run(a.p_evidence_id, a.p_expected_status, action, actor.role === 'ESTUDANTE');
      },
      review: async a => {
        const action: DeliveryAction = a.p_decision === 'in_review' ? { type: 'iniciar_revisao' }
          : a.p_decision === 'needs_revision' ? { type: 'pedir_ajuste', feedback: a.p_notes ?? '' }
          : { type: 'aceitar', rubric: a.p_rubric ?? {} };
        return run(a.p_evidence_id, a.p_expected_status, action, actor.role === 'PROFESSOR_MENTOR');
      },
      authorizeDependency: async id => {
        const d = this.deps.get(id);
        if (!d || d.schoolId !== actor.schoolId || d.owner !== actor.role) return fail('not_found_or_out_of_scope', '42501');
        if (d.resolved) return fail('already_resolved', '55000');
        d.resolved = true;
        const { schoolId: _s, seasonId: _se, ...value } = d;
        return ok(value);
      },
    };
  }
}

/** O repositório usado pela tela: um por sessão (ator). */
function rpcRepos(server = new FakeServer()) {
  return {
    server,
    as: (actor: DeliveryActor) => ({ actor, repo: new RpcSeasonDeliveryRepository(server.gatewayFor(actor)) }),
  };
}

const CYCLE: [DeliveryActor, DeliveryAction][] = [
  [est, { type: 'iniciar_leitura' }],
  [est, { type: 'salvar_rascunho', text: 'Pacto.' }],
  [est, { type: 'enviar' }],
  [prof, { type: 'iniciar_revisao' }],
  [prof, { type: 'pedir_ajuste', feedback: '  Inclua um exemplo.  ' }],
  [est, { type: 'salvar_rascunho', text: 'Pacto. Exemplo: o pátio.' }],
  [est, { type: 'enviar' }],
  [prof, { type: 'iniciar_revisao' }],
  [prof, { type: 'aceitar', rubric: { pacto: 2, observacao: 2 } }],
];

describe('toRpcCall — ação da UI → RPC proposto', () => {
  it('mapeia as seis ações e apara o retorno do professor', () => {
    expect(toRpcCall({ type: 'iniciar_leitura' })).toEqual({ kind: 'student', action: 'start', text: null });
    expect(toRpcCall({ type: 'salvar_rascunho', text: 'x' })).toEqual({ kind: 'student', action: 'save_draft', text: 'x' });
    expect(toRpcCall({ type: 'enviar' })).toEqual({ kind: 'student', action: 'submit', text: null });
    expect(toRpcCall({ type: 'iniciar_revisao' })).toMatchObject({ kind: 'review', decision: 'in_review' });
    expect(toRpcCall({ type: 'pedir_ajuste', feedback: ' a ' })).toMatchObject({ decision: 'needs_revision', notes: 'a' });
    expect(toRpcCall({ type: 'aceitar', rubric: { k: 3 } })).toMatchObject({ decision: 'approved', rubric: { k: 3 } });
  });
});

describe('adaptador RPC — mesmo contrato do adaptador em memória', () => {
  it('ciclo completo produz o mesmo estado e histórico nos dois adaptadores', async () => {
    const id = 'demo-E01-estA';
    const memory = createDemoRepository(now);
    const { as } = rpcRepos();
    for (const [actor, action] of CYCLE) {
      const m = await memory.apply(actor, id, action);
      const r = await as(actor).repo.apply(actor, id, action);
      expect(r).toEqual(m);
    }
    for (const actor of [est, prof, gestor]) {
      expect(await as(actor).repo.list(actor, SEASON)).toEqual(await memory.list(actor, SEASON));
    }
  });

  it('envia o estado lido como p_expected_status e traduz conflito (stale_state)', async () => {
    const { server, as } = rpcRepos();
    const gw = server.gatewayFor(est);
    const seen: string[] = [];
    const racing: SeasonDeliveryGateway = {
      ...gw,
      studentAction: async a => {
        seen.push(a.p_expected_status);
        // Outra aba avançou a entrega entre a leitura e a escrita.
        await as(est).repo.apply(est, a.p_evidence_id, { type: 'iniciar_leitura' });
        return gw.studentAction(a);
      },
    };
    const res = await new RpcSeasonDeliveryRepository(racing).apply(est, 'demo-E01-estA', { type: 'iniciar_leitura' });
    expect(seen).toEqual(['available']);
    expect(res).toEqual({ ok: false, reason: RPC_ERROR_MESSAGES.stale_state });
  });

  it('fora do escopo: outra escola e perfil errado recebem a mesma recusa genérica', async () => {
    const { as } = rpcRepos();
    const NOT_FOUND = RPC_ERROR_MESSAGES.not_found_or_out_of_scope;
    expect(await as(prof).repo.apply(prof, 'demo-E01-escolaB-estX', { type: 'iniciar_revisao' })).toEqual({ ok: false, reason: NOT_FOUND });
    expect(await as(est).repo.apply(est, 'demo-E01-escolaB-estX', { type: 'iniciar_leitura' })).toEqual({ ok: false, reason: NOT_FOUND });
    // Professor tentando agir como estudante na própria turma.
    expect(await as(prof).repo.apply(prof, 'demo-E01-estA', { type: 'iniciar_leitura' })).toEqual({ ok: false, reason: NOT_FOUND });
    expect((await as(gestor).repo.list(gestor, SEASON)).some(d => d.id === 'demo-E01-escolaB-estX')).toBe(false);
  });

  it('gestão nunca recebe conteúdo, mesmo se o banco devolver', async () => {
    const { server, as } = rpcRepos();
    server.leakContentToManager = true;
    const list = await as(gestor).repo.list(gestor, SEASON);
    expect(list.length).toBeGreaterThan(0);
    for (const d of list) expect({ draft: d.draft, feedback: d.feedback, rubric: d.rubric, history: d.history }).toEqual({ draft: '', feedback: null, rubric: null, history: [] });
  });

  it('dependência: bloqueia início, só a gestão autoriza, repetição é recusada', async () => {
    const { server, as } = rpcRepos();
    const blocked = [...server.records.values()].find(r => r.item.depends_on === DEP_DEVOLUTIVA && r.item.user_id === est.userId && r.item.status === 'available');
    expect(blocked).toBeDefined();
    expect(await as(est).repo.apply(est, blocked!.item.id, { type: 'iniciar_leitura' }))
      .toEqual({ ok: false, reason: RPC_ERROR_MESSAGES.dependency_pending });
    expect(await as(prof).repo.resolveDependency(prof, DEP_DEVOLUTIVA))
      .toEqual({ ok: false, reason: 'Dependência não encontrada ou fora do seu escopo.' });
    expect(await as(gestor).repo.resolveDependency(gestor, DEP_DEVOLUTIVA)).toMatchObject({ ok: true, value: { id: DEP_DEVOLUTIVA, resolved: true } });
    expect(await as(gestor).repo.resolveDependency(gestor, DEP_DEVOLUTIVA)).toEqual({ ok: false, reason: RPC_ERROR_MESSAGES.already_resolved });
    expect((await as(est).repo.listDependencies(est, SEASON)).find(d => d.id === DEP_DEVOLUTIVA)?.resolved).toBe(true);
  });

  it('erro de leitura vira mensagem amigável (list lança, apply devolve recusa)', async () => {
    const broken: SeasonDeliveryGateway = {
      ...new FakeServer().gatewayFor(est),
      listRecords: async () => fail('permission denied for table evidence_items', '42501'),
      getRecord: async () => fail('connection reset', 'XX000'),
    };
    const repo = new RpcSeasonDeliveryRepository(broken);
    await expect(repo.list(est, SEASON)).rejects.toThrow(RPC_ERROR_MESSAGES.not_found_or_out_of_scope);
    const res = await repo.apply(est, 'demo-E01-estA', { type: 'enviar' });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.reason).not.toContain('connection');
  });
});

describe('friendlyRpcError', () => {
  it('nunca repassa texto cru do banco', () => {
    const raw: GatewayError = { message: 'duplicate key value violates unique constraint "x"', code: '23505' };
    expect(friendlyRpcError(raw)).toBe('Não foi possível concluir agora. Tente novamente em instantes.');
    expect(friendlyRpcError({ message: 'season_inactive', code: '55000' })).toBe(RPC_ERROR_MESSAGES.season_inactive);
    expect(friendlyRpcError({ message: 'algo', code: '40001' })).toBe(RPC_ERROR_MESSAGES.stale_state);
    expect(friendlyRpcError(null)).toMatch(/Tente novamente/);
  });
});
