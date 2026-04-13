import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';

export interface QuestChain {
  id: string;
  title: string;
  description: string;
  perma_factor: string;
  total_steps: number;
  completion_badge_id: string;
  completion_xp_bonus: number;
  unlock_level: number;
  featured: boolean;
}

export interface QuestStep {
  id: string;
  chain_id: string;
  step_number: number;
  title: string;
  description: string;
  xp_reward: number;
  requires_reflection: boolean;
  requires_social: boolean;
  requires_evidence: boolean;
  narrative_reveal: string;
}

export interface UserQuestProgress {
  id: string;
  user_id: string;
  chain_id: string;
  current_step: number;
  completed_steps: number[];
  started_at: string;
  completed_at: string | null;
}

export function useQuestProgress() {
  const { user } = useSupabaseAuth();
  const queryClient = useQueryClient();

  const { data: chains = [] } = useQuery({
    queryKey: ['quest-chains'],
    queryFn: async () => {
      const { data } = await supabase.from('quest_chains').select('*').order('featured', { ascending: false });
      return (data || []) as QuestChain[];
    },
  });

  const { data: steps = [] } = useQuery({
    queryKey: ['quest-steps'],
    queryFn: async () => {
      const { data } = await supabase.from('quest_steps').select('*').order('step_number');
      return (data || []) as QuestStep[];
    },
  });

  const { data: progress = [] } = useQuery({
    queryKey: ['quest-progress', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data } = await supabase.from('user_quest_progress').select('*').eq('user_id', user.id);
      return (data || []) as UserQuestProgress[];
    },
    enabled: !!user,
  });

  const startQuest = useMutation({
    mutationFn: async (chainId: string) => {
      if (!user) throw new Error('Not authenticated');
      const { error } = await supabase.from('user_quest_progress').insert({ user_id: user.id, chain_id: chainId });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['quest-progress'] }),
  });

  const completeStep = useMutation({
    mutationFn: async ({ chainId, stepNumber }: { chainId: string; stepNumber: number }) => {
      if (!user) throw new Error('Not authenticated');
      const current = progress.find(p => p.chain_id === chainId);
      if (!current) throw new Error('Quest not started');
      const completedSteps = [...(current.completed_steps || []), stepNumber];
      const chain = chains.find(c => c.id === chainId);
      const isComplete = chain && completedSteps.length >= chain.total_steps;
      await supabase.from('user_quest_progress')
        .update({ current_step: stepNumber + 1, completed_steps: completedSteps, completed_at: isComplete ? new Date().toISOString() : null })
        .eq('user_id', user.id).eq('chain_id', chainId);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['quest-progress'] }),
  });

  const getChainProgress = (chainId: string) => progress.find(p => p.chain_id === chainId);
  const getChainSteps = (chainId: string) => steps.filter(s => s.chain_id === chainId);

  return { chains, steps, progress, startQuest, completeStep, getChainProgress, getChainSteps };
}
