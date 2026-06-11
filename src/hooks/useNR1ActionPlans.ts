/**
 * useNR1ActionPlans — fonte única de verdade do Plano de Ação NR-1.
 *
 * Estratégia de transição:
 *  - Se a escola já tem ações persistidas → usa dados reais do banco.
 *  - Se ainda não tem → mostra o MOCK estruturado em modo "exemplo" (read-only),
 *    com flag `isMock=true` para a UI sinalizar.
 *  - Mutations (createFromRecommendation, updateStatus, addEvidence) sempre
 *    persistem no banco; após o primeiro insert, isMock vira false naturalmente.
 *
 * RLS já garante isolamento por escola e papel.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import {
  MOCK_NR1_ACTIONS,
  type NR1ActionItem,
  type ActionStatus,
  type ActionPriority,
  type EvidenceKind,
} from '@/lib/nr1/actionPlanMock';
import type { RecommendedAction } from '@/lib/recommendation/nr1PlaybookRecommendationEngine';
import { canTransition } from '@/lib/nr1/actionPlanLifecycle';
import { getDriverById } from '@/lib/driver-copsoq-nr1-map';

interface DbActionRow {
  id: string;
  school_id: string;
  title: string;
  description: string;
  driver_id: number;
  driver_name: string;
  copsoq_subscale: string;
  owner_role: string;
  owner_scope: string;
  status: ActionStatus;
  priority: ActionPriority;
  due_at: string;
  expected_evidence: string;
  requires_human_validation: boolean;
  validation_role: string | null;
  source_recommendation_id: string | null;
  created_at: string;
}

interface DbEvidenceRow {
  id: string;
  action_id: string;
  kind: EvidenceKind;
  description: string;
  validated_by_role: string | null;
  attached_at: string;
}

function rowToItem(row: DbActionRow, evidences: DbEvidenceRow[]): NR1ActionItem {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    driverId: row.driver_id,
    driverName: row.driver_name,
    copsoqSubscale: row.copsoq_subscale,
    ownerRole: row.owner_role,
    ownerScope: row.owner_scope,
    status: row.status,
    priority: row.priority,
    dueAt: row.due_at,
    expectedEvidence: row.expected_evidence,
    requiresHumanValidation: row.requires_human_validation,
    validationRole: row.validation_role ?? undefined,
    evidences: evidences.map((e) => ({
      id: e.id,
      kind: e.kind,
      description: e.description,
      validatedByRole: e.validated_by_role ?? undefined,
      attachedAt: e.attached_at,
    })),
    sourceRecommendationId: row.source_recommendation_id ?? undefined,
    createdAt: row.created_at,
  };
}

interface CreateFromRecommendationInput {
  recommendation: RecommendedAction;
  ownerRole: string;
  ownerScope: string;
  /** dias a partir de hoje */
  dueInDays?: number;
  validationRole?: string;
}

export function useNR1ActionPlans(schoolId: string | null | undefined) {
  const [items, setItems] = useState<NR1ActionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isMock, setIsMock] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let alive = true;
    if (!schoolId) {
      setItems(MOCK_NR1_ACTIONS);
      setIsMock(true);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    (async () => {
      const { data: actions, error: aErr } = await supabase
        .from('nr1_action_plans')
        .select('*')
        .eq('school_id', schoolId)
        .order('created_at', { ascending: false });
      if (!alive) return;
      if (aErr) {
        setError(aErr.message);
        setItems(MOCK_NR1_ACTIONS);
        setIsMock(true);
        setLoading(false);
        return;
      }
      const rows = (actions ?? []) as DbActionRow[];
      if (rows.length === 0) {
        setItems(MOCK_NR1_ACTIONS);
        setIsMock(true);
        setLoading(false);
        return;
      }
      const ids = rows.map((r) => r.id);
      const { data: evs } = await supabase
        .from('nr1_action_evidences')
        .select('*')
        .in('action_id', ids);
      if (!alive) return;
      const byAction = new Map<string, DbEvidenceRow[]>();
      for (const e of (evs ?? []) as DbEvidenceRow[]) {
        const arr = byAction.get(e.action_id) ?? [];
        arr.push(e);
        byAction.set(e.action_id, arr);
      }
      setItems(rows.map((r) => rowToItem(r, byAction.get(r.id) ?? [])));
      setIsMock(false);
      setLoading(false);
    })();
    return () => {
      alive = false;
    };
  }, [schoolId, reloadTick]);

  const refresh = useCallback(() => setReloadTick((t) => t + 1), []);

  const createFromRecommendation = useCallback(
    async (input: CreateFromRecommendationInput) => {
      if (!schoolId) throw new Error('escola não definida');
      const { recommendation: r, ownerRole, ownerScope, dueInDays = 30, validationRole } = input;
      const dueAt = new Date(Date.now() + dueInDays * 86_400_000).toISOString();
      const priority: ActionPriority =
        r.priority >= 70 ? 'P1' : r.priority >= 40 ? 'P2' : 'P3';
      const { data, error: insErr } = await supabase
        .from('nr1_action_plans')
        .insert({
          school_id: schoolId,
          title: r.title,
          description: r.description,
          driver_id: r.driverId,
          // Nome resolvido pelo catálogo canônico (semântica A) — antes gravava ''.
          driver_name: getDriverById(r.driverId)?.name ?? `Driver ${r.driverId}`,
          copsoq_subscale: r.subscale,
          owner_role: ownerRole,
          owner_scope: ownerScope,
          status: 'planejada' as ActionStatus,
          priority,
          due_at: dueAt,
          expected_evidence: r.expectedEvidence,
          requires_human_validation: r.requiresHumanValidation,
          validation_role: validationRole ?? null,
          source_recommendation_id: r.id,
        })
        .select()
        .single();
      if (insErr) throw insErr;
      refresh();
      return data?.id as string | undefined;
    },
    [schoolId, refresh],
  );

  const updateStatus = useCallback(
    async (id: string, status: ActionStatus) => {
      if (isMock) throw new Error('Modo exemplo: crie a primeira ação real para habilitar edições.');
      // Guarda de ciclo de vida NR-1: a transição precisa ser legal ANTES de persistir.
      // Sem isto, uma ação clínica poderia ir de backlog a concluída sem evidência
      // nem validação humana (violação NR1-003).
      const item = items.find((i) => i.id === id);
      if (!item) throw new Error('Ação não encontrada para atualizar.');
      const verdict = canTransition(item.status, status, {
        requiresHumanValidation: item.requiresHumanValidation,
        ownerRole: item.ownerRole,
        evidences: item.evidences,
      });
      if (!verdict.allowed) {
        throw new Error(verdict.reason ?? 'Transição de status não permitida.');
      }
      const { error: uErr } = await supabase
        .from('nr1_action_plans')
        .update({ status })
        .eq('id', id);
      if (uErr) throw uErr;
      refresh();
    },
    [isMock, items, refresh],
  );

  const addEvidence = useCallback(
    async (
      actionId: string,
      payload: { kind: EvidenceKind; description: string; validatedByRole?: string },
    ) => {
      if (isMock) throw new Error('Modo exemplo: crie a primeira ação real para habilitar evidências.');
      const { error: eErr } = await supabase.from('nr1_action_evidences').insert({
        action_id: actionId,
        kind: payload.kind,
        description: payload.description,
        validated_by_role: payload.validatedByRole ?? null,
      });
      if (eErr) throw eErr;
      refresh();
    },
    [isMock, refresh],
  );

  return useMemo(
    () => ({
      items,
      loading,
      error,
      isMock,
      refresh,
      createFromRecommendation,
      updateStatus,
      addEvidence,
    }),
    [items, loading, error, isMock, refresh, createFromRecommendation, updateStatus, addEvidence],
  );
}
