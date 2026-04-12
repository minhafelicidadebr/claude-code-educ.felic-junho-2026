import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';

type MemoryType = 'factual' | 'emotional' | 'preference' | 'goal' | 'achievement' | 'risk';

interface AlegriaMemory {
  id: string;
  memory_type: MemoryType;
  content: string;
  salience_score: number;
  source_session_id: string | null;
  last_referenced: string;
  created_at: string;
}

export const useAlegriaMemory = () => {
  const { user } = useSupabaseAuth();
  const [memories, setMemories] = useState<AlegriaMemory[]>([]);
  const [loading, setLoading] = useState(false);

  const loadTopMemories = useCallback(async (limit = 5) => {
    if (!user) return [];
    setLoading(true);

    const { data, error } = await supabase
      .from('alegria_memory')
      .select('*')
      .eq('user_id', user.id)
      .order('salience_score', { ascending: false })
      .limit(limit);

    setLoading(false);

    if (!error && data) {
      setMemories(data as AlegriaMemory[]);
      return data as AlegriaMemory[];
    }
    return [];
  }, [user]);

  const addMemory = useCallback(async (
    type: MemoryType,
    content: string,
    sessionId?: string,
    salience = 0.8
  ) => {
    if (!user) return null;

    const { data, error } = await supabase
      .from('alegria_memory')
      .insert({
        user_id: user.id,
        memory_type: type,
        content: content.slice(0, 500),
        salience_score: salience,
        source_session_id: sessionId || null,
      })
      .select()
      .single();

    if (!error && data) {
      setMemories(prev => [data as AlegriaMemory, ...prev].slice(0, 10));
    }
    return data;
  }, [user]);

  const decayMemories = useCallback(async () => {
    if (!user || memories.length === 0) return;

    // Decay unreferenced memories by 5%
    const staleMemories = memories.filter(m => {
      const daysSinceRef = (Date.now() - new Date(m.last_referenced).getTime()) / 86400000;
      return daysSinceRef > 1;
    });

    for (const mem of staleMemories) {
      const newScore = Math.max(0.1, mem.salience_score * 0.95);
      await supabase
        .from('alegria_memory')
        .update({ salience_score: newScore })
        .eq('id', mem.id);
    }
  }, [user, memories]);

  const getContextInjection = useCallback((): string => {
    if (memories.length === 0) return '';
    
    const relevant = memories
      .filter(m => m.salience_score >= 0.2)
      .slice(0, 5)
      .map(m => `[${m.memory_type}] ${m.content}`)
      .join('\n');

    return relevant
      ? `Memórias relevantes do usuário (use naturalmente, não liste mecanicamente):\n${relevant}`
      : '';
  }, [memories]);

  useEffect(() => {
    if (user) loadTopMemories();
  }, [user]);

  return {
    memories,
    loading,
    loadTopMemories,
    addMemory,
    decayMemories,
    getContextInjection,
  };
};
