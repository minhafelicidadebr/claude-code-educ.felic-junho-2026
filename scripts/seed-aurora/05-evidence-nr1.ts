/**
 * Bloco D — Fase 5: evidence engine (práticas docentes) + inventário NR-1.
 *
 * "honestidade estatística vende": das 18 práticas, só 7 têm medição
 * pré/pós concluída, com tamanhos de efeito entre d=0,15 e d=0,6 — e UMA
 * delas com efeito nulo de propósito. Do inventário de 9 riscos, só 1
 * segue "não tratado" (backlog) até o fim do ano — os outros 8 avançam,
 * refletindo "de 4 riscos não tratados para 1" da narrativa.
 */
import type { AdminClient } from './supabase-admin';
import { makeRng } from './rng';
import type { OrgPeopleResult } from './01-org-people';
import type { Database, Json } from '../../src/integrations/supabase/types';

type EvidenceInsert = Database['public']['Tables']['evidence_items']['Insert'];
type Nr1PlanInsert = Database['public']['Tables']['nr1_action_plans']['Insert'];
type Nr1EvidenceInsert = Database['public']['Tables']['nr1_action_evidences']['Insert'];

const PRACTICE_TITLES = [
  'Roda de gratidão de 90 segundos antes da prova',
  'Círculo restaurativo semanal 8ªB',
  'Pausa de respiração 4-4-6 no intervalo',
  'Mural de reconhecimento entre turmas',
  'Check-in emocional no início da aula de EF',
  'Mentoria entre pares no 9º ano',
  'Diário de bordo socioemocional semanal',
  'Roda de conversa sobre ansiedade pré-ENEM',
  'Combinados de turma revisados a cada bimestre',
  'Pausa ativa entre aulas duplas',
  'Escuta ativa estruturada na coordenação',
  'Projeto de gratidão com as famílias',
  'Sessão de alongamento coletivo matinal',
  'Rodízio de liderança em atividades de turma',
  'Feedback apreciativo entre professores',
  'Momento de silêncio consciente pós-recreio',
  'Mapa de forças de caráter da turma',
  'Ritual de encerramento semanal em círculo',
];

const SCHOOL_SCOPE = 'school';

export async function seedEvidenceAndNR1(
  admin: AdminClient,
  org: OrgPeopleResult,
): Promise<{ practiceCount: number; measuredCount: number; nr1PlanCount: number; nr1EvidenceCount: number }> {
  const rng = makeRng('evidence-nr1');
  const authors = org.staff.filter((s) => s.role === 'PROFESSOR_MENTOR');

  // ── 18 práticas docentes, 7 com pré/pós medido ──
  const measuredIndices = new Set(rng.shuffle([...Array(PRACTICE_TITLES.length).keys()]).slice(0, 7));
  const nullEffectIndex = rng.pick([...measuredIndices]); // 1 das 7 tem efeito nulo

  const evidenceRows: EvidenceInsert[] = [];
  PRACTICE_TITLES.forEach((title, i) => {
    const author = authors[i % authors.length];
    const isMeasured = measuredIndices.has(i);
    const effectSize = !isMeasured
      ? null
      : i === nullEffectIndex
        ? Math.round(rng.float(-0.05, 0.05) * 100) / 100 // efeito nulo de propósito
        : Math.round(rng.float(0.15, 0.6) * 100) / 100;

    evidenceRows.push({
      user_id: author.userId,
      school_id: org.schoolId,
      scope_type: 'practice',
      scope_id: `practice-${i + 1}`,
      evidence_type: isMeasured ? 'pre_post_measurement' : 'implementation_log',
      title,
      notes: isMeasured
        ? `Medição pré/pós concluída. Tamanho de efeito (Cohen's d) = ${effectSize}.`
        : 'Prática registrada; medição pré/pós não realizada nesta rodada.',
      checklist_json: (isMeasured
        ? [
            { label: 'Linha de base coletada', checked: true },
            { label: 'Intervenção aplicada', checked: true },
            { label: 'Medição pós concluída', checked: true },
            { label: 'Effect size calculado', checked: true, value: effectSize },
          ]
        : [
            { label: 'Prática documentada', checked: true },
            { label: 'Medição pré/pós', checked: false },
          ]) as Json,
      status: 'approved',
      submitted_at: '2026-03-15T12:00:00.000Z',
    });
  });
  await admin.from('evidence_items').insert(evidenceRows);

  // ── Inventário NR-1: 9 riscos psicossociais ──
  const RISKS = [
    { title: 'Sobrecarga de trabalho docente', driverId: 1, subscale: 'demands', priority: 'P1' as const },
    { title: 'Falta de clareza de papéis na coordenação', driverId: 2, subscale: 'influence', priority: 'P2' as const },
    { title: 'Conflitos interpessoais entre docentes', driverId: 3, subscale: 'community', priority: 'P1' as const },
    { title: 'Falta de reconhecimento da liderança', driverId: 4, subscale: 'leadership', priority: 'P2' as const },
    { title: 'Insegurança quanto ao futuro no emprego', driverId: 5, subscale: 'insecurity', priority: 'P3' as const },
    { title: 'Ausência de canal de escuta estruturado', driverId: 6, subscale: 'community', priority: 'P1' as const },
    { title: 'Jornada de trabalho excessiva em época de provas', driverId: 7, subscale: 'demands', priority: 'P1' as const },
    { title: 'Falta de apoio em afastamentos por saúde mental', driverId: 8, subscale: 'health', priority: 'P2' as const },
    { title: 'Falta de formação em segurança psicológica', driverId: 9, subscale: 'leadership', priority: 'P3' as const },
  ];

  const diretora = org.staff.find((s) => s.role === 'GESTOR_ESCOLAR')!;
  // Só 1 dos 9 riscos segue "não tratado" (backlog) até o fim do ano —
  // reflete "de 4 riscos não tratados para 1" da narrativa (Bloco D).
  const statusByIndex = ['concluida', 'concluida', 'evidenciada', 'evidenciada', 'em_andamento', 'em_andamento', 'planejada', 'evidenciada', 'backlog'] as const;

  const nr1PlanRows = RISKS.map((risk, i) => ({
    school_id: org.schoolId,
    driver_id: risk.driverId,
    driver_name: risk.title,
    copsoq_subscale: risk.subscale,
    title: `Plano de ação — ${risk.title}`,
    description: `Ação corretiva para o risco psicossocial "${risk.title}", identificado no inventário GRO do Colégio Aurora.`,
    priority: risk.priority,
    status: statusByIndex[i],
    owner_role: 'GESTOR_ESCOLAR',
    owner_scope: SCHOOL_SCOPE,
    due_at: '2026-06-30T23:59:59.000Z',
    expected_evidence: 'Ata de reunião + registro fotográfico da ação implementada',
    requires_human_validation: true,
    validation_role: 'GESTOR_ESCOLAR',
    created_by: diretora.userId,
  }));

  const { data: insertedPlans } = await admin.from('nr1_action_plans').insert(nr1PlanRows).select('id, status');

  // ── 2 evidências por ação já iniciada (backlog não tem evidência ainda) ──
  const evidenceKinds = ['documento', 'ata', 'foto', 'metrica', 'observacao_humana'] as const;
  const nr1EvidenceRows: Nr1EvidenceInsert[] = [];
  for (const plan of insertedPlans ?? []) {
    if (plan.status === 'backlog') continue;
    for (let i = 0; i < 2; i++) {
      nr1EvidenceRows.push({
        action_id: plan.id,
        kind: rng.pick(evidenceKinds),
        description: i === 0 ? 'Evidência de execução da ação.' : 'Evidência de validação/fechamento da ação.',
        attached_by: diretora.userId,
        validated_by_role: 'GESTOR_ESCOLAR',
      });
    }
  }
  if (nr1EvidenceRows.length > 0) {
    await admin.from('nr1_action_evidences').insert(nr1EvidenceRows);
  }

  return {
    practiceCount: PRACTICE_TITLES.length,
    measuredCount: measuredIndices.size,
    nr1PlanCount: nr1PlanRows.length,
    nr1EvidenceCount: nr1EvidenceRows.length,
  };
}

export const __internals = { PRACTICE_TITLES };
