/**
 * Centro de Comando da Gestão — lógica pura (super-prompt v8 educ.felic).
 *
 * O Dashboard padrão é da Liga das Turmas (gamificação: streak, IFT, VIA).
 * A Liga das Gestões (gestor, professor, admin, funcionário) precisa de um
 * centro próprio que promove as 3 ferramentas OCUPACIONAIS: COPSOQ II por
 * convite, formação Playbook Oxford e NR-1.
 *
 * Invariantes (amparados no Manual NCOPSII e contrato NR-1):
 *  [NCOPSII-01] O formulário COPSOQ NUNCA é renderizado/linkado pelo dashboard.
 *               A pesquisa só existe por convite individual anônimo.
 *  [NCOPSII-02] Nenhuma adesão/resultado agregado é exibido com k < 5.
 *  [NR1-LANG]   Linguagem de apoio à gestão — nunca "certificação garantida".
 */

import { Role } from '@/lib/types';
import { getRoleLeague } from '@/lib/diagnostic-access';

/** O centro só aparece para a Liga das Gestões e com a flag ligada. */
export function gestaoCenterVisible(role: Role | null | undefined, flagEnabled: boolean): boolean {
  if (!flagEnabled || !role) return false;
  return getRoleLeague(role) === 'gestoes';
}

export type CampaignState = 'none' | 'draft' | 'active';

export interface CampaignLike {
  title: string;
  status: 'draft' | 'active' | 'closed';
  target_adherence_pct: number;
}

export interface CopsoqPillar {
  state: CampaignState;
  campaignTitle: string | null;
  targetAdherencePct: number | null;
}

/** Resume as campanhas para o pilar Mensurar — prioriza a ativa, depois rascunho. */
export function summarizeCampaigns(campaigns: ReadonlyArray<CampaignLike>): CopsoqPillar {
  const active = campaigns.find((c) => c.status === 'active');
  if (active) {
    return { state: 'active', campaignTitle: active.title, targetAdherencePct: active.target_adherence_pct };
  }
  const draft = campaigns.find((c) => c.status === 'draft');
  if (draft) {
    return { state: 'draft', campaignTitle: draft.title, targetAdherencePct: draft.target_adherence_pct };
  }
  return { state: 'none', campaignTitle: null, targetAdherencePct: null };
}

export const K_ANONYMITY_MIN = 5;

export interface AdhesionDisplay {
  /** true → pode mostrar o número; false → exibir mensagem de k-anonimato. */
  visible: boolean;
  pct: number | null;
  respondents: number;
}

/**
 * [NCOPSII-02] Adesão só é exibível com k >= 5 respondentes.
 * Abaixo disso, o número é suprimido (proteção de anonimato), não zerado.
 */
export function adhesionDisplay(
  respondents: number | null | undefined,
  headcount: number | null | undefined,
): AdhesionDisplay {
  const n = respondents ?? 0;
  if (n < K_ANONYMITY_MIN || !headcount || headcount <= 0) {
    return { visible: false, pct: null, respondents: n };
  }
  return { visible: true, pct: Math.min(100, Math.round((n / headcount) * 100)), respondents: n };
}

export type ReadinessBand = 'sem_dados' | 'inicial' | 'em_construcao' | 'consolidando' | 'defensavel';

export interface ComplianceReadiness {
  band: ReadinessBand;
  label: string;
  /** defensabilidade = elo mais fraco (min dos motores de medição). */
  defensability: number;
  globalScore: number;
}

/**
 * Banda de prontidão NR-1 pela DEFENSABILIDADE (elo mais fraco), não pela média —
 * uma média alta com um motor zerado não é defensável em fiscalização.
 */
export function complianceReadiness(
  globalScore: number,
  defensability: number,
  hasData: boolean,
): ComplianceReadiness {
  if (!hasData) {
    return { band: 'sem_dados', label: 'Sem dados — comece um ciclo COPSOQ', defensability, globalScore };
  }
  let band: ReadinessBand;
  let label: string;
  if (defensability < 20) { band = 'inicial'; label = 'Inicial — fundação a construir'; }
  else if (defensability < 50) { band = 'em_construcao'; label = 'Em construção'; }
  else if (defensability < 75) { band = 'consolidando'; label = 'Consolidando evidências'; }
  else { band = 'defensavel'; label = 'Prontidão defensável (apoio à gestão)'; }
  return { band, label, defensability, globalScore };
}
