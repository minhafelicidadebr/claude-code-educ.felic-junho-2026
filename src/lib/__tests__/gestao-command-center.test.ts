/**
 * Testes do Centro de Comando da Gestão (lógica pura).
 * Congela os invariantes NCOPSII e a banda de prontidão por defensabilidade.
 */
import { describe, it, expect } from 'vitest';
import {
  gestaoCenterVisible,
  summarizeCampaigns,
  adhesionDisplay,
  complianceReadiness,
  K_ANONYMITY_MIN,
  type CampaignLike,
} from '@/lib/gestao-command-center';
import { Role } from '@/lib/types';

describe('gestaoCenterVisible — só Liga das Gestões com flag', () => {
  it('papéis da gestão veem o centro quando a flag está ligada', () => {
    for (const r of [Role.GESTOR_ESCOLAR, Role.PROFESSOR_MENTOR, Role.ADMIN_REDE, Role.FUNCIONARIO]) {
      expect(gestaoCenterVisible(r, true), `${r} deveria ver`).toBe(true);
    }
  });

  it('papéis das turmas NUNCA veem o centro (gamificação é deles)', () => {
    for (const r of [Role.ESTUDANTE, Role.LIDER_ESTUDANTIL, Role.FAMILIA]) {
      expect(gestaoCenterVisible(r, true), `${r} não deveria ver`).toBe(false);
    }
  });

  it('flag desligada esconde de todos (rollback sem deploy — C7)', () => {
    expect(gestaoCenterVisible(Role.GESTOR_ESCOLAR, false)).toBe(false);
  });

  it('role nulo não quebra', () => {
    expect(gestaoCenterVisible(null, true)).toBe(false);
    expect(gestaoCenterVisible(undefined, true)).toBe(false);
  });
});

describe('summarizeCampaigns — prioriza ativa, depois rascunho', () => {
  const draft: CampaignLike = { title: 'Rascunho', status: 'draft', target_adherence_pct: 60 };
  const active: CampaignLike = { title: 'Clima 2026', status: 'active', target_adherence_pct: 70 };
  const closed: CampaignLike = { title: 'Antiga', status: 'closed', target_adherence_pct: 50 };

  it('campanha ativa vence rascunho e fechada', () => {
    const r = summarizeCampaigns([closed, draft, active]);
    expect(r.state).toBe('active');
    expect(r.campaignTitle).toBe('Clima 2026');
    expect(r.targetAdherencePct).toBe(70);
  });

  it('sem ativa, mostra rascunho', () => {
    expect(summarizeCampaigns([draft, closed]).state).toBe('draft');
  });

  it('sem nenhuma relevante → none', () => {
    expect(summarizeCampaigns([closed]).state).toBe('none');
    expect(summarizeCampaigns([]).state).toBe('none');
  });
});

describe('[NCOPSII-02] adhesionDisplay — k >= 5 obrigatório', () => {
  it('abaixo de 5 respondentes suprime o número (anonimato)', () => {
    for (let n = 0; n < K_ANONYMITY_MIN; n++) {
      const d = adhesionDisplay(n, 100);
      expect(d.visible, `n=${n} não pode mostrar`).toBe(false);
      expect(d.pct).toBeNull();
    }
  });

  it('5+ respondentes com headcount → mostra %', () => {
    const d = adhesionDisplay(50, 100);
    expect(d.visible).toBe(true);
    expect(d.pct).toBe(50);
  });

  it('% nunca passa de 100 (respostas > headcount)', () => {
    expect(adhesionDisplay(120, 100).pct).toBe(100);
  });

  it('sem headcount não calcula % (evita divisão inválida)', () => {
    expect(adhesionDisplay(50, null).visible).toBe(false);
    expect(adhesionDisplay(50, 0).visible).toBe(false);
  });

  it('respondents nulo é tratado como 0', () => {
    expect(adhesionDisplay(null, 100).respondents).toBe(0);
  });
});

describe('complianceReadiness — banda pela DEFENSABILIDADE (elo mais fraco)', () => {
  it('sem dados → sem_dados, independente do score', () => {
    expect(complianceReadiness(0, 0, false).band).toBe('sem_dados');
    expect(complianceReadiness(80, 80, false).band).toBe('sem_dados');
  });

  it('média alta mas defensabilidade baixa → banda baixa (não engana)', () => {
    // globalScore 80 mas um motor zerado puxa a defensabilidade para 10
    const r = complianceReadiness(80, 10, true);
    expect(r.band).toBe('inicial');
  });

  it('bandas pelos limiares de defensabilidade', () => {
    expect(complianceReadiness(50, 19, true).band).toBe('inicial');
    expect(complianceReadiness(50, 20, true).band).toBe('em_construcao');
    expect(complianceReadiness(50, 49, true).band).toBe('em_construcao');
    expect(complianceReadiness(50, 50, true).band).toBe('consolidando');
    expect(complianceReadiness(50, 74, true).band).toBe('consolidando');
    expect(complianceReadiness(80, 75, true).band).toBe('defensavel');
  });

  it('label de defensável mantém linguagem de apoio (não certificação)', () => {
    expect(complianceReadiness(90, 90, true).label).toContain('apoio à gestão');
  });
});
