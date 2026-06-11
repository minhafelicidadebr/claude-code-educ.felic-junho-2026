import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';

/** Contrato local do retorno Json da RPC get_org_dashboard. */
export interface OrgDashboardData {
  total_schools: number;
  total_users: number;
  total_xp: number;
  avg_mood_7d: number | null;
  cert_summary: Record<string, number> | null;
}

interface OrgInfo {
  id: string;
  name: string;
  slug: string;
  subdomain: string | null;
  type: string;
  logo_url: string | null;
  primary_color: string | null;
  accent_color: string | null;
}

export function useOrganization() {
  const { user } = useSupabaseAuth();

  const { data: membership } = useQuery({
    queryKey: ['org-membership', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      const { data } = await supabase
        .from('org_members')
        .select('org_id, role, organizations(id, name, slug, subdomain, type, logo_url, primary_color, accent_color)')
        .eq('user_id', user.id)
        .maybeSingle();
      return data;
    },
    enabled: !!user?.id,
    staleTime: 10 * 60 * 1000,
  });

  const org = (membership?.organizations as unknown as OrgInfo | null) ?? null;
  const orgRole = membership?.role ?? null;
  const isOrgAdmin = orgRole === 'org_admin';

  const { data: dashboard, isLoading: dashLoading } = useQuery({
    queryKey: ['org-dashboard', org?.id],
    queryFn: async () => {
      if (!org?.id) return null;
      const { data } = await supabase.rpc('get_org_dashboard', { p_org_id: org.id });
      // RPC retorna Json — estreitamento para o contrato local na fronteira.
      return (data as unknown as OrgDashboardData | null) ?? null;
    },
    enabled: !!org?.id,
    staleTime: 5 * 60 * 1000,
  });

  const { data: schools = [] } = useQuery({
    queryKey: ['org-schools', org?.id],
    queryFn: async () => {
      if (!org?.id) return [];
      const { data } = await supabase
        .from('school_nodes')
        .select('school_id, node_name, node_motto, certification_level, total_xp, city, state, ra_code')
        .eq('org_id', org.id)
        .order('node_name');
      return data || [];
    },
    enabled: !!org?.id,
  });

  return {
    org, orgRole, isOrgAdmin, dashboard, dashLoading, schools,
    hasOrg: !!org,
  };
}
