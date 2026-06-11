/**
 * useNR1ActionPlanPresence — Fase F: colaboração em tempo real no Plano de Ação NR-1.
 *
 * Combina:
 *  - Supabase Realtime *presence* → quem está vendo o board agora (avatares vivos)
 *  - postgres_changes nas tabelas nr1_action_plans e nr1_action_evidences →
 *    dispara onRemoteChange() para o consumer (que faz refresh sem recarregar).
 *
 * Privacidade: trafega apenas userId + initials + role (nunca PII de respondente).
 */
import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';

export interface PresentEditor {
  userId: string;
  initials: string;
  role: string;
  joinedAt: string;
}

interface Options {
  schoolId: string | null | undefined;
  onRemoteChange?: () => void;
  enabled?: boolean;
}

function deriveInitials(name?: string | null, email?: string | null): string {
  const src = (name?.trim() || email?.split('@')[0] || '?').trim();
  const parts = src.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return src.slice(0, 2).toUpperCase();
}

export function useNR1ActionPlanPresence({ schoolId, onRemoteChange, enabled = true }: Options) {
  const { user } = useSupabaseAuth();
  const [editors, setEditors] = useState<PresentEditor[]>([]);
  const onChangeRef = useRef(onRemoteChange);
  onChangeRef.current = onRemoteChange;

  useEffect(() => {
    if (!enabled || !schoolId || !user?.id) return;

    const channelName = `nr1_action_plans:${schoolId}`;
    // Shape parcial do auth user — só os campos de exibição que a presença usa.
    const u = user as {
      id: string;
      email?: string;
      role?: string;
      user_metadata?: { full_name?: string };
    };
    const me: PresentEditor = {
      userId: u.id,
      initials: deriveInitials(u.user_metadata?.full_name, u.email),
      role: u.role ?? 'gestor',
      joinedAt: new Date().toISOString(),
    };

    const channel = supabase.channel(channelName, {
      config: { presence: { key: user.id } },
    });

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState<PresentEditor>();
        const flat: PresentEditor[] = [];
        for (const key of Object.keys(state)) {
          const arr = state[key];
          if (arr?.[0]) flat.push(arr[0] as PresentEditor);
        }
        setEditors(flat);
      })
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'nr1_action_plans', filter: `school_id=eq.${schoolId}` },
        () => onChangeRef.current?.(),
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'nr1_action_evidences' },
        () => onChangeRef.current?.(),
      )
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track(me);
        }
      });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [schoolId, user?.id, enabled]);

  return { editors, isMe: (id: string) => id === user?.id };
}
