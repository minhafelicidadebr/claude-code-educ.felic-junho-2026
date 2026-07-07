import { useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Json } from '@/integrations/supabase/types';

/**
 * Analytics para páginas públicas (landing, /radar quando existir).
 * Diferente de useProductAnalytics (que exige user?.id e escreve em
 * activation_events sob RLS authenticated-only), este hook funciona para
 * visitante anônimo: grava em landing_events, que aceita INSERT de anon.
 *
 * anon_id é um UUID gerado no cliente e persistido em localStorage —
 * identifica sessão de navegador, nunca pessoa.
 */
const ANON_ID_KEY = 'florescer_anon_id';
const FIRED = new Set<string>();

function getAnonId(): string {
  try {
    let id = localStorage.getItem(ANON_ID_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(ANON_ID_KEY, id);
    }
    return id;
  } catch {
    // localStorage indisponível (modo privado restritivo) — usa um id
    // efêmero só para esta chamada, não persiste entre eventos.
    return crypto.randomUUID();
  }
}

export function useLandingAnalytics(page: string) {
  const trackEvent = useCallback(
    async (eventType: string, metadata?: Record<string, unknown>) => {
      const anonId = getAnonId();
      const key = `${anonId}:${page}:${eventType}:${JSON.stringify(metadata ?? {})}`;
      if (FIRED.has(key)) return;
      FIRED.add(key);

      try {
        await supabase.from('landing_events').insert({
          anon_id: anonId,
          page,
          event_type: eventType,
          metadata: (metadata ?? {}) as Json,
        });
      } catch {
        FIRED.delete(key);
      }
    },
    [page],
  );

  return { trackEvent };
}
