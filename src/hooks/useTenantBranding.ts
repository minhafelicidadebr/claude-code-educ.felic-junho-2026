import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { BRAND } from "@/lib/brand";

// Onda 16: o domínio canônico de produção é first-party — sem isso, mover o
// app para gamedafelicidade.com.br faria o hook tratá-lo como custom_domain
// de tenant e pular o branding por school_id.
const CANONICAL_HOST = new URL(BRAND.domain).hostname;

function isFirstPartyHost(host: string): boolean {
  return (
    host === CANONICAL_HOST ||
    host.endsWith(`.${CANONICAL_HOST}`) ||
    host.includes("lovable.app") ||
    host.includes("localhost")
  );
}

export interface TenantBranding {
  school_id: string;
  display_name: string;
  logo_url: string | null;
  favicon_url: string | null;
  primary_hsl: string;
  secondary_hsl: string;
  accent_hsl: string;
  background_hsl: string;
  foreground_hsl: string;
  font_display: string | null;
  font_body: string | null;
  custom_domain: string | null;
}

/**
 * useTenantBranding — Sprint 11
 * Aplica CSS variables dinâmicas no :root quando há branding customizado.
 * Resolve por: custom_domain (window.location.hostname) → school_id (param) → null.
 */
export function useTenantBranding(schoolId?: string) {
  const [branding, setBranding] = useState<TenantBranding | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      const host = typeof window !== "undefined" ? window.location.hostname : null;

      let query = supabase.from("tenant_branding").select("*").eq("is_active", true).limit(1);
      if (host && !isFirstPartyHost(host)) {
        query = query.eq("custom_domain", host);
      } else if (schoolId) {
        query = query.eq("school_id", schoolId);
      } else {
        if (!cancelled) {
          setBranding(null);
          setLoading(false);
        }
        return;
      }

      const { data } = await query.maybeSingle();
      if (cancelled) return;

      if (data) {
        setBranding(data as TenantBranding);
        applyBranding(data as TenantBranding);
      } else {
        setBranding(null);
      }
      setLoading(false);
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [schoolId]);

  return { branding, loading };
}

function applyBranding(b: TenantBranding) {
  const root = document.documentElement;
  root.style.setProperty("--primary", b.primary_hsl);
  root.style.setProperty("--secondary", b.secondary_hsl);
  root.style.setProperty("--accent", b.accent_hsl);
  root.style.setProperty("--background", b.background_hsl);
  root.style.setProperty("--foreground", b.foreground_hsl);

  if (b.favicon_url) {
    let link = document.querySelector<HTMLLinkElement>("link[rel='icon']");
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    link.href = b.favicon_url;
  }
}
