/**
 * useAnonymousAnalytics — grava eventos de páginas públicas (visitante sem login).
 *
 * Diferente de `useProductAnalytics` (que retorna cedo se `!user?.id`),
 * este hook usa um `anon_id` UUID persistido em `localStorage` — identifica
 * navegador, nunca pessoa.
 *
 * Escreve em `landing_events` (INSERT liberado para role anon). Erros são
 * absorvidos silenciosamente para não quebrar o funil.
 */
import { useCallback, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';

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
    return crypto.randomUUID();
  }
}

function readUTM(): Record<string, string> {
  try {
    const p = new URLSearchParams(window.location.search);
    const utm: Record<string, string> = {};
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'ref'].forEach((k) => {
      const v = p.get(k);
      if (v) utm[k] = v;
    });
    return utm;
  } catch {
    return {};
  }
}

export function useAnonymousAnalytics(page: string) {
  const anonId = useMemo(() => getAnonId(), []);
  const utm = useMemo(() => readUTM(), []);

  const trackEvent = useCallback(
    async (eventType: string, metadata?: Record<string, unknown>, opts?: { dedupe?: boolean }) => {
      const dedupe = opts?.dedupe ?? true;
      const key = `${anonId}:${page}:${eventType}`;
      if (dedupe) {
        if (FIRED.has(key)) return;
        FIRED.add(key);
      }
      try {
        await (supabase as any).from('landing_events').insert({
          anon_id: anonId,
          page,
          event_type: eventType,
          metadata: { ...(metadata ?? {}), utm },
        });
      } catch {
        FIRED.delete(key);
      }
    },
    [anonId, page, utm],
  );

  return { trackEvent, anonId, utm };
}
