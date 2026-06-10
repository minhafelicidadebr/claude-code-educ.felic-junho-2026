/**
 * Testes da política de acesso a diagnósticos — Liga das Turmas × Liga das Gestões.
 *
 * O COPSOQ II é instrumento OCUPACIONAL: aplicá-lo a estudantes (menores) é
 * eticamente indefensável e contamina a evidência NR-1 da escola.
 *
 * Bug real encontrado em 2026-06-10: copsoq-ii-short e copsoq-ii-medium
 * existiam em diagnostics-data SEM regra de acesso, e o fallback permissivo
 * (survey desconhecido → allow) deixava estudantes abrirem o instrumento.
 * Corrigido: regras explícitas + fail-closed para a liga das turmas.
 */
import { describe, it, expect } from 'vitest';
import {
  SURVEY_ACCESS_RULES,
  canAccessSurvey,
  filterSurveysForRole,
  getRoleLeague,
  canShowAggregated,
  getBlockedReason,
} from '@/lib/diagnostic-access';
import { SURVEYS_DATA } from '@/lib/diagnostics-data';
import { COPSOQ_SURVEY } from '@/lib/copsoq-data';
import { Role } from '@/lib/types';

const MINOR_AND_FAMILY_ROLES = [Role.ESTUDANTE, Role.LIDER_ESTUDANTIL, Role.FAMILIA];
const OCCUPATIONAL_ROLES = [Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE, Role.FUNCIONARIO];

describe('[INVARIANTE NORMATIVO] COPSOQ é ocupacional — nunca para estudantes/famílias', () => {
  const COPSOQ_IDS = ['copsoq-iii', 'copsoq-ii-short', 'copsoq-ii-medium'];

  it('nenhuma variante COPSOQ é acessível por estudante, líder estudantil ou família', () => {
    for (const surveyId of COPSOQ_IDS) {
      for (const role of MINOR_AND_FAMILY_ROLES) {
        expect(
          canAccessSurvey(role, surveyId),
          `${role} consegue acessar ${surveyId} — instrumento ocupacional vazou para menor/família`,
        ).toBe(false);
      }
    }
  });

  it('variante COPSOQ futura SEM regra cadastrada também é bloqueada para turmas (defesa em profundidade)', () => {
    // O fallback antigo era permissivo — este teste congela o fail-closed.
    for (const role of MINOR_AND_FAMILY_ROLES) {
      expect(canAccessSurvey(role, 'copsoq-iv-hipotetico')).toBe(false);
    }
  });

  it('papéis ocupacionais acessam todas as variantes COPSOQ', () => {
    for (const surveyId of COPSOQ_IDS) {
      for (const role of OCCUPATIONAL_ROLES) {
        expect(canAccessSurvey(role, surveyId), `${role} bloqueado em ${surveyId}`).toBe(true);
      }
    }
  });

  it('bloqueio de COPSOQ vem com explicação humana (qualquer variante)', () => {
    for (const surveyId of COPSOQ_IDS) {
      const reason = getBlockedReason(Role.ESTUDANTE, surveyId);
      expect(reason, `${surveyId} bloqueado sem explicação`).toBeTruthy();
      expect(reason).toContain('ocupacional');
    }
  });
});

describe('[INVARIANTE DE CI] todo survey do app tem regra explícita de acesso', () => {
  it('SURVEYS_DATA + COPSOQ_SURVEY ⊆ SURVEY_ACCESS_RULES — cadastrar regra é obrigação', () => {
    // Este invariante teria capturado o bug: copsoq-ii-short/medium sem regra.
    // Survey novo sem regra de acesso = CI vermelho, não fail-open silencioso.
    const appSurveyIds = [...SURVEYS_DATA.map((s: { id: string }) => s.id), COPSOQ_SURVEY.id];
    for (const id of appSurveyIds) {
      expect(
        SURVEY_ACCESS_RULES[id],
        `Survey "${id}" existe no app mas não tem regra em SURVEY_ACCESS_RULES`,
      ).toBeDefined();
    }
  });

  it('toda regra tem minNForAggregation ≥ 5 (anonimização LGPD)', () => {
    for (const [id, rule] of Object.entries(SURVEY_ACCESS_RULES)) {
      expect(rule.minNForAggregation, `${id} com N mínimo abaixo do piso LGPD`).toBeGreaterThanOrEqual(5);
    }
  });

  it('allowedRoles e blockedRoles são disjuntos (regra nunca se contradiz)', () => {
    for (const [id, rule] of Object.entries(SURVEY_ACCESS_RULES)) {
      const overlap = rule.allowedRoles.filter((r) => rule.blockedRoles.includes(r));
      expect(overlap, `${id}: papéis simultaneamente permitidos e bloqueados: ${overlap}`).toEqual([]);
    }
  });

  it('surveyId da regra coincide com a chave do mapa', () => {
    for (const [key, rule] of Object.entries(SURVEY_ACCESS_RULES)) {
      expect(rule.surveyId).toBe(key);
    }
  });
});

describe('fallback para survey desconhecido (fail-closed para vulneráveis)', () => {
  it('liga das turmas bloqueada, liga das gestões liberada', () => {
    for (const role of MINOR_AND_FAMILY_ROLES) {
      expect(canAccessSurvey(role, 'survey-novo-sem-regra')).toBe(false);
    }
    for (const role of OCCUPATIONAL_ROLES) {
      expect(canAccessSurvey(role, 'survey-novo-sem-regra')).toBe(true);
    }
  });
});

describe('filterSurveysForRole', () => {
  it('estudante vê perma-pro e fib-corp, nunca COPSOQ', () => {
    const all = ['perma-pro', 'fib-corp', 'copsoq-iii', 'copsoq-ii-short', 'copsoq-ii-medium'];
    const visible = filterSurveysForRole(Role.ESTUDANTE, all);
    expect(visible).toEqual(['perma-pro', 'fib-corp']);
  });

  it('professor vê COPSOQ e perma-pro, não fib-corp (instrumento de estudantes/famílias)', () => {
    const all = ['perma-pro', 'fib-corp', 'copsoq-iii'];
    const visible = filterSurveysForRole(Role.PROFESSOR_MENTOR, all);
    expect(visible).toContain('copsoq-iii');
    expect(visible).toContain('perma-pro');
    expect(visible).not.toContain('fib-corp');
  });

  it('família vê apenas o que lhe é destinado', () => {
    const all = ['perma-pro', 'fib-corp', 'familia-bem-estar', 'copsoq-iii'];
    const visible = filterSurveysForRole(Role.FAMILIA, all);
    expect(visible).toEqual(['fib-corp', 'familia-bem-estar']);
  });
});

describe('getRoleLeague', () => {
  it('estudantes, líderes e famílias → turmas; staff → gestões', () => {
    for (const role of MINOR_AND_FAMILY_ROLES) expect(getRoleLeague(role)).toBe('turmas');
    for (const role of OCCUPATIONAL_ROLES) expect(getRoleLeague(role)).toBe('gestoes');
  });

  it('parceiro (sem liga própria) cai em turmas — o default mais restritivo', () => {
    expect(getRoleLeague(Role.PARCEIRO)).toBe('turmas');
  });
});

describe('canShowAggregated — piso de anonimização', () => {
  it('N=4 bloqueia, N=5 libera (boundary exato do piso LGPD)', () => {
    expect(canShowAggregated('copsoq-iii', 4)).toBe(false);
    expect(canShowAggregated('copsoq-iii', 5)).toBe(true);
  });

  it('familia-bem-estar (individualOnly) exige N=10', () => {
    expect(canShowAggregated('familia-bem-estar', 9)).toBe(false);
    expect(canShowAggregated('familia-bem-estar', 10)).toBe(true);
  });

  it('survey desconhecido usa piso 5 (nunca zero)', () => {
    expect(canShowAggregated('survey-fantasma', 4)).toBe(false);
    expect(canShowAggregated('survey-fantasma', 5)).toBe(true);
  });
});

describe('getBlockedReason', () => {
  it('acesso permitido → null (sem mensagem fantasma)', () => {
    expect(getBlockedReason(Role.PROFESSOR_MENTOR, 'copsoq-iii')).toBeNull();
  });

  it('todo bloqueio tem mensagem específica ou genérica, nunca vazia', () => {
    expect(getBlockedReason(Role.ESTUDANTE, 'familia-bem-estar')).toContain('famílias');
    expect(getBlockedReason(Role.PROFESSOR_MENTOR, 'fib-corp')).toContain('estudantes');
    expect(getBlockedReason(Role.ESTUDANTE, 'survey-sem-regra')!.length).toBeGreaterThan(10);
  });
});
