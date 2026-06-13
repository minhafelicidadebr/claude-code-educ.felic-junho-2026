/**
 * Roteiro de Execução GRO — lógica pura (inspirado no roadmap operacional do
 * app-lente01, adaptado às 4 lentes e ao schema real do educ.felic).
 *
 * Traduz o estado de dados reais em um roteiro acionável: onde a escola está
 * no ciclo NR-1 e qual a PRÓXIMA ação. Espelha o fluxo do Manual NCOPSII:
 * organização → campanha → escuta anônima (k≥5) → riscos → ações → documento.
 *
 * Invariantes:
 *  [NCOPSII-01] A pesquisa nunca é acessível pelo roteiro — só por convite
 *               individual. O passo de escuta promove o ENVIO de convites.
 *  [NCOPSII-02] O passo de riscos fica BLOQUEADO até k≥5 (resultados não
 *               liberados sem o mínimo de anonimato).
 *  Conservador: um passo só é "done" com sinal real — na dúvida, fica pendente
 *  (nunca marca concluído sem evidência).
 */

export type GroLens = 'mensurar' | 'entender' | 'transformar' | 'governar';
export type GroStepStatus = 'done' | 'current' | 'pending' | 'blocked';

export interface GroRoadmapInput {
  hasOrg: boolean;
  campaignCount: number;
  responsesMeetK: boolean;   // k≥5 atingido (resultados liberados)
  riskComputed: boolean;     // motores GRO com dado real
  actionsDefined: number;    // ações reais (não o mock de exemplo)
  documentsGenerated: number;
}

export interface GroStep {
  n: number;
  id: string;
  title: string;
  hint: string;
  route: string;
  lens: GroLens;
  status: GroStepStatus;
  /** Invariante/guard exibido na UI quando relevante. */
  guard?: string;
}

interface StepDef {
  id: string;
  title: string;
  hint: string;
  route: string;
  lens: GroLens;
  done: (i: GroRoadmapInput) => boolean;
  /** Pré-condição: se falhar, o passo fica 'blocked' (não acionável ainda). */
  blockedUnless?: (i: GroRoadmapInput) => boolean;
  guard?: string;
}

const STEP_DEFS: StepDef[] = [
  {
    id: 'org',
    title: 'Organização ativa',
    hint: 'Configure a escola/rede — base de todo o ciclo GRO.',
    route: '/setup/escola',
    lens: 'mensurar',
    done: (i) => i.hasOrg,
  },
  {
    id: 'campaign',
    title: 'Campanha COPSOQ II',
    hint: 'Crie a triagem psicossocial (versão validada PT). Os convites são individuais e anônimos.',
    route: '/nr1-compliance',
    lens: 'mensurar',
    done: (i) => i.campaignCount > 0,
    blockedUnless: (i) => i.hasOrg,
    guard: 'A pesquisa nunca é acessível por aqui — apenas por convite individual (Manual COPSOQ).',
  },
  {
    id: 'listen',
    title: 'Escuta com k ≥ 5',
    hint: 'Acompanhe a adesão. Resultados agregados só aparecem com 5+ respostas.',
    route: '/nr1-compliance',
    lens: 'mensurar',
    done: (i) => i.responsesMeetK,
    blockedUnless: (i) => i.campaignCount > 0,
    guard: 'Anonimato protegido: abaixo de 5 respostas nada é exibido.',
  },
  {
    id: 'risk',
    title: 'Riscos mapeados',
    hint: 'Matriz por dimensão (severidade × probabilidade) a partir dos 5 motores GRO.',
    route: '/nr1-compliance',
    lens: 'entender',
    done: (i) => i.riskComputed,
    blockedUnless: (i) => i.responsesMeetK,
  },
  {
    id: 'actions',
    title: 'Plano de ação',
    hint: 'Medidas coletivas de prevenção, com responsável e prazo — sujeitas à validação humana.',
    route: '/nr1-compliance',
    lens: 'transformar',
    done: (i) => i.actionsDefined > 0,
    blockedUnless: (i) => i.riskComputed,
  },
  {
    id: 'document',
    title: 'Evidências & documento',
    hint: 'Gere o relatório de apoio auditável (DRPS / Plano de Ação) — apoio à gestão, não certificação.',
    route: '/relatorios',
    lens: 'governar',
    done: (i) => i.documentsGenerated > 0,
    blockedUnless: (i) => i.actionsDefined > 0,
  },
];

/**
 * Computa o roteiro: 'done' por predicado; passos com pré-condição falha ficam
 * 'blocked'; o PRIMEIRO passo não-concluído e não-bloqueado vira 'current';
 * os demais ficam 'pending'.
 */
export function computeGroRoadmap(input: GroRoadmapInput): GroStep[] {
  let currentAssigned = false;
  return STEP_DEFS.map((def, idx) => {
    const done = def.done(input);
    const blocked = !done && def.blockedUnless ? !def.blockedUnless(input) : false;

    let status: GroStepStatus;
    if (done) {
      status = 'done';
    } else if (blocked) {
      status = 'blocked';
    } else if (!currentAssigned) {
      status = 'current';
      currentAssigned = true;
    } else {
      status = 'pending';
    }

    return {
      n: idx + 1,
      id: def.id,
      title: def.title,
      hint: def.hint,
      route: def.route,
      lens: def.lens,
      status,
      guard: def.guard,
    };
  });
}

export function roadmapProgress(steps: ReadonlyArray<GroStep>): { done: number; total: number; pct: number } {
  const done = steps.filter((s) => s.status === 'done').length;
  const total = steps.length;
  return { done, total, pct: total === 0 ? 0 : Math.round((done / total) * 100) };
}

/** O passo acionável agora (ou null se o ciclo está completo). */
export function currentStep(steps: ReadonlyArray<GroStep>): GroStep | null {
  return steps.find((s) => s.status === 'current') ?? null;
}
