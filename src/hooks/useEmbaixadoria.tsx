// ============================================
// HOOK: useEmbaixadoria
// Manages ambassador module assignment and content
// ============================================

import { useState, useEffect, useCallback } from 'react';
import type { PostgrestError } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { useClassTeam } from '@/hooks/useClassTeam';
import { toast } from '@/hooks/use-toast';
import { PERMA_MODULES, getModuleById, getRandomAvailableModule, PermaModule } from '@/lib/embaixadoria-data';

export interface EmbaixadoriaContent {
  id: string;
  team_id: string;
  season_id: string | null;
  module_id: string;
  content_type: string;
  title: string;
  description: string | null;
  content_body: string | null;
  status: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  reviewed_by: string | null;
  reviewed_at: string | null;
  review_notes: string | null;
  published_at: string | null;
  xp_awarded: number;
  views_count: number;
  likes_count: number;
}

export function useEmbaixadoria() {
  const { session } = useSupabaseAuth();
  const { team, activeSeason, refresh: refreshTeam } = useClassTeam();
  const userId = session?.user?.id;

  const [assignedModule, setAssignedModule] = useState<PermaModule | null>(null);
  const [content, setContent] = useState<EmbaixadoriaContent[]>([]);
  const [allPublishedContent, setAllPublishedContent] = useState<EmbaixadoriaContent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAssigning, setIsAssigning] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Fetch assigned module from team
  useEffect(() => {
    if (team?.ambassador_module) {
      setAssignedModule(getModuleById(team.ambassador_module) || null);
    } else {
      setAssignedModule(null);
    }
  }, [team?.ambassador_module]);

  // Fetch team's content
  const fetchContent = useCallback(async () => {
    if (!team?.id) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);

      // Get team's own content - use type assertion for new table
      const { data: teamContent, error } = await supabase
        .from('embaixadoria_content')
        .select('*')
        .eq('team_id', team.id)
        .order('created_at', { ascending: false }) as { data: EmbaixadoriaContent[] | null, error: PostgrestError | null };

      if (error) throw error;
      setContent(teamContent || []);

      // Get all published content from other teams
      const { data: published, error: pubError } = await supabase
        .from('embaixadoria_content')
        .select('*')
        .eq('status', 'published')
        .order('published_at', { ascending: false })
        .limit(50) as { data: EmbaixadoriaContent[] | null, error: PostgrestError | null };

      if (!pubError) {
        setAllPublishedContent(published || []);
      }
    } catch (err) {
      console.error('Error fetching embaixadoria content:', err);
    } finally {
      setIsLoading(false);
    }
  }, [team?.id]);

  useEffect(() => {
    fetchContent();
  }, [fetchContent]);

  // Realtime subscription
  useEffect(() => {
    if (!team?.id) return;

    const channel = supabase
      .channel(`embaixadoria-${team.id}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'embaixadoria_content',
        filter: `team_id=eq.${team.id}`,
      }, () => {
        fetchContent();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [team?.id, fetchContent]);

  // Lottery: Assign a random PERMA+V module to the team
  const runLottery = useCallback(async () => {
    if (!team?.id || team.ambassador_module) return;

    try {
      setIsAssigning(true);

      // Get modules already assigned to other teams in same school
      const { data: schoolTeams } = await supabase
        .from('class_teams')
        .select('ambassador_module')
        .eq('school_id', team.school_id)
        .not('ambassador_module', 'is', null);

      const usedModules = (schoolTeams || [])
        .map(t => t.ambassador_module)
        .filter(Boolean) as string[];

      const selectedModule = getRandomAvailableModule(usedModules);

      if (!selectedModule) {
        // All modules taken - assign random
        const random = PERMA_MODULES[Math.floor(Math.random() * PERMA_MODULES.length)];
        await supabase
          .from('class_teams')
          .update({ ambassador_module: random.id })
          .eq('id', team.id);

        setAssignedModule(random);
        toast({
          title: `🎲 Embaixadoria Sorteada!`,
          description: `Sua turma é embaixadora do módulo ${random.letter} - ${random.name}!`,
        });
      } else {
        await supabase
          .from('class_teams')
          .update({ ambassador_module: selectedModule.id })
          .eq('id', team.id);

        setAssignedModule(selectedModule);
        toast({
          title: `🎲 Embaixadoria Sorteada!`,
          description: `Sua turma é embaixadora do módulo ${selectedModule.letter} - ${selectedModule.name}!`,
        });
      }

      refreshTeam();
    } catch (err) {
      console.error('Error running lottery:', err);
      toast({ title: 'Erro', description: 'Não foi possível realizar o sorteio.', variant: 'destructive' });
    } finally {
      setIsAssigning(false);
    }
  }, [team, refreshTeam]);

  // Create new content
  const createContent = useCallback(async (
    contentType: string,
    title: string,
    description?: string
  ) => {
    if (!team?.id || !userId || !assignedModule) return null;

    try {
      setIsSaving(true);

      const { data, error } = await supabase
        .from('embaixadoria_content')
        .insert({
          team_id: team.id,
          season_id: activeSeason?.id || null,
          module_id: assignedModule.id,
          content_type: contentType,
          title,
          description: description || null,
          created_by: userId,
          status: 'draft',
        })
        .select()
        .single() as { data: EmbaixadoriaContent | null, error: PostgrestError | null };

      if (error) throw error;

      toast({ title: '📝 Rascunho Criado!', description: 'Comece a produzir seu conteúdo.' });
      fetchContent();
      return data;
    } catch (err) {
      console.error('Error creating content:', err);
      toast({ title: 'Erro', description: 'Não foi possível criar o conteúdo.', variant: 'destructive' });
      return null;
    } finally {
      setIsSaving(false);
    }
  }, [team?.id, userId, assignedModule, activeSeason?.id, fetchContent]);

  // Update content
  const updateContent = useCallback(async (
    contentId: string,
    updates: Partial<Pick<EmbaixadoriaContent, 'title' | 'description' | 'content_body' | 'status'>>
  ) => {
    try {
      setIsSaving(true);

      const { error } = await supabase
        .from('embaixadoria_content')
        .update(updates)
        .eq('id', contentId);

      if (error) throw error;

      toast({ title: '✅ Salvo!', description: 'Alterações salvas com sucesso.' });
      fetchContent();
    } catch (err) {
      console.error('Error updating content:', err);
      toast({ title: 'Erro', description: 'Não foi possível salvar.', variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  }, [fetchContent]);

  // Submit for review
  const submitForReview = useCallback(async (contentId: string) => {
    try {
      setIsSaving(true);

      const { error } = await supabase
        .from('embaixadoria_content')
        .update({ status: 'submitted' })
        .eq('id', contentId);

      if (error) throw error;

      toast({ title: '📤 Enviado para Revisão!', description: 'Aguarde a aprovação do mentor.' });
      fetchContent();
    } catch (err) {
      console.error('Error submitting:', err);
      toast({ title: 'Erro', description: 'Não foi possível enviar.', variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  }, [fetchContent]);

  // Approve content (mentor)
  const approveContent = useCallback(async (contentId: string, xpAmount: number) => {
    if (!userId) return;

    try {
      setIsSaving(true);

      const { error } = await supabase
        .from('embaixadoria_content')
        .update({
          status: 'published',
          reviewed_by: userId,
          reviewed_at: new Date().toISOString(),
          published_at: new Date().toISOString(),
          xp_awarded: xpAmount,
        })
        .eq('id', contentId);

      if (error) throw error;

      toast({ title: '✅ Publicado!', description: `Conteúdo aprovado! +${xpAmount} XP para a turma.` });
      fetchContent();
    } catch (err) {
      console.error('Error approving:', err);
      toast({ title: 'Erro', description: 'Não foi possível aprovar.', variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  }, [userId, fetchContent]);

  // Stats
  const stats = {
    drafts: content.filter(c => c.status === 'draft').length,
    submitted: content.filter(c => c.status === 'submitted').length,
    published: content.filter(c => c.status === 'published').length,
    totalXp: content.reduce((sum, c) => sum + (c.xp_awarded || 0), 0),
  };

  return {
    assignedModule,
    content,
    allPublishedContent,
    stats,
    isLoading,
    isAssigning,
    isSaving,
    runLottery,
    createContent,
    updateContent,
    submitForReview,
    approveContent,
    refresh: fetchContent,
  };
}
