// ============================================
// HOOK: useCollectiveMissions
// Gerencia missões coletivas da turma
// ============================================

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { useClassTeam } from '@/hooks/useClassTeam';
import { toast } from '@/hooks/use-toast';
import { SEASON_CHAPTERS } from '@/lib/season-data';

export interface CollectiveMission {
  id: string;
  team_id: string;
  season_id: string | null;
  mission_id: string;
  title: string | null;
  description: string | null;
  chapter_number: number | null;
  status: string;
  xp_reward: number | null;
  xp_earned: number;
  required_participants: number | null;
  evidence_url: string | null;
  evidence_notes: string | null;
  submitted_at: string | null;
  submitted_by: string | null;
  validated_by: string | null;
  validated_at: string | null;
  validation_notes: string | null;
  completed_at: string | null;
  created_at: string;
}

export type MissionStatus = 'active' | 'submitted' | 'validated' | 'completed' | 'rejected';

// Predefined collective missions per chapter
export const COLLECTIVE_MISSION_TEMPLATES = SEASON_CHAPTERS.map((ch) => ({
  chapter: ch.number,
  phase: ch.phase,
  missions: [
    {
      id: `cm-${ch.number}-1`,
      title: ch.missionHint.split('.')[0] || ch.missionHint,
      description: ch.missionHint,
      xpReward: 150 + ch.number * 25,
      requiredParticipants: 3,
    },
    {
      id: `cm-${ch.number}-2`,
      title: `Desafio Coletivo: ${ch.title}`,
      description: `Trabalhe em equipe para superar "${ch.antagonist}" neste capítulo.`,
      xpReward: 200 + ch.number * 30,
      requiredParticipants: 5,
    },
  ],
}));

export function useCollectiveMissions() {
  const { session } = useSupabaseAuth();
  const { team, activeSeason } = useClassTeam();
  const userId = session?.user?.id;

  const [missions, setMissions] = useState<CollectiveMission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchMissions = useCallback(async () => {
    if (!team?.id) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('collective_missions')
        .select('*')
        .eq('team_id', team.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setMissions((data || []) as CollectiveMission[]);
    } catch (err) {
      console.error('Error fetching collective missions:', err);
    } finally {
      setIsLoading(false);
    }
  }, [team?.id]);

  useEffect(() => {
    fetchMissions();
  }, [fetchMissions]);

  // Realtime subscription
  useEffect(() => {
    if (!team?.id) return;

    const channel = supabase
      .channel(`collective-missions-${team.id}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'collective_missions',
        filter: `team_id=eq.${team.id}`,
      }, () => {
        fetchMissions();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [team?.id, fetchMissions]);

  // Activate a mission from template
  const activateMission = useCallback(async (templateId: string) => {
    if (!team?.id || !userId) return;

    const allTemplates = COLLECTIVE_MISSION_TEMPLATES.flatMap(ct => ct.missions);
    const template = allTemplates.find(m => m.id === templateId);
    if (!template) return;

    try {
      const { error } = await supabase
        .from('collective_missions')
        .insert({
          team_id: team.id,
          season_id: activeSeason?.id || null,
          mission_id: template.id,
          title: template.title,
          description: template.description,
          xp_reward: template.xpReward,
          required_participants: template.requiredParticipants,
          status: 'active',
        });

      if (error) throw error;
      toast({ title: '🎯 Missão Ativada!', description: template.title });
      fetchMissions();
    } catch (err) {
      console.error('Error activating mission:', err);
      toast({ title: 'Erro', description: 'Não foi possível ativar a missão.', variant: 'destructive' });
    }
  }, [team?.id, userId, activeSeason?.id, fetchMissions]);

  // Submit evidence for a mission
  const submitEvidence = useCallback(async (
    missionId: string,
    evidenceNotes: string,
    evidenceUrl?: string
  ) => {
    if (!userId) return;

    try {
      setIsSubmitting(true);
      const { error } = await supabase
        .from('collective_missions')
        .update({
          status: 'submitted',
          evidence_notes: evidenceNotes,
          evidence_url: evidenceUrl || null,
          submitted_at: new Date().toISOString(),
          submitted_by: userId,
        })
        .eq('id', missionId);

      if (error) throw error;
      toast({ title: '📤 Evidência Enviada!', description: 'Aguardando validação do mentor.' });
      fetchMissions();
    } catch (err) {
      console.error('Error submitting evidence:', err);
      toast({ title: 'Erro', description: 'Não foi possível enviar a evidência.', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  }, [userId, fetchMissions]);

  // Validate mission (mentor only)
  const validateMission = useCallback(async (
    missionId: string,
    approved: boolean,
    notes?: string
  ) => {
    if (!userId) return;

    const mission = missions.find(m => m.id === missionId);
    if (!mission) return;

    try {
      setIsSubmitting(true);
      const updateData: Record<string, unknown> = {
        validated_by: userId,
        validated_at: new Date().toISOString(),
        validation_notes: notes || null,
        status: approved ? 'completed' : 'rejected',
      };

      if (approved) {
        updateData.completed_at = new Date().toISOString();
        updateData.xp_earned = mission.xp_reward || 100;
      }

      const { error } = await supabase
        .from('collective_missions')
        .update(updateData)
        .eq('id', missionId);

      if (error) throw error;

      // If approved, add XP to team
      if (approved && mission.team_id) {
        await supabase
          .from('class_teams')
          .update({ 
            collective_xp: (missions.find(m => m.id === missionId)?.xp_reward || 100)
          })
          .eq('id', mission.team_id);
      }

      toast({
        title: approved ? '✅ Missão Validada!' : '❌ Missão Devolvida',
        description: approved 
          ? `+${mission.xp_reward} XP para a turma!` 
          : 'A turma pode reenviar com ajustes.',
      });
      fetchMissions();
    } catch (err) {
      console.error('Error validating mission:', err);
      toast({ title: 'Erro', description: 'Não foi possível validar.', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  }, [userId, missions, fetchMissions]);

  // Stats
  const stats = {
    total: missions.length,
    active: missions.filter(m => m.status === 'active').length,
    submitted: missions.filter(m => m.status === 'submitted').length,
    completed: missions.filter(m => m.status === 'completed').length,
    rejected: missions.filter(m => m.status === 'rejected').length,
    totalXpEarned: missions.reduce((sum, m) => sum + (m.xp_earned || 0), 0),
  };

  return {
    missions,
    stats,
    isLoading,
    isSubmitting,
    activateMission,
    submitEvidence,
    validateMission,
    refresh: fetchMissions,
  };
}
