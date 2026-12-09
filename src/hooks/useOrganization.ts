import { useQuery } from '@tanstack/react-query';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { untypedDb } from '@/integrations/supabase/untyped';

/** Linha de org_members com o join de organizations (tabela fora do types.ts). */
export interface OrgSummary {
  id: string;
  name: string;
  slug: string | null;
  type: string | null;
  logo_url: string | null;
  primary_color: string | null;
  accent_color: string | null;
  /** Não vem no select atual; mantido opcional porque OrgDashboard o lê. */
  subdomain?: string | null;
}

export interface OrgSchool {
  school_id: string;
  node_name: string;
  node_motto: string | null;
  certification_level: string | null;
  total_xp: number | null;
  city: string | null;
  state: string | null;
  ra_code: string | null;
}

interface OrgMembership {
  org_id: string;
  role: string | null;
  organizations: OrgSummary | null;
}

export function useOrganization() {
  const { user } = useSupabaseAuth();

  const { data: membership } = useQuery({
    queryKey: ['org-membership', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      const { data } = await untypedDb
        .from('org_members')
        .select('org_id, role, organizations(id, name, slug, type, logo_url, primary_color, accent_color)')
        .eq('user_id', user.id)
        .maybeSingle();
      return data;
    },
    enabled: !!user?.id,
    staleTime: 10 * 60 * 1000,
  });

  const typed = membership as OrgMembership | null | undefined;
  const org = typed?.organizations || null;
  const orgRole = typed?.role || null;
  const isOrgAdmin = orgRole === 'org_admin';

  const { data: dashboard, isLoading: dashLoading } = useQuery({
    queryKey: ['org-dashboard', org?.id],
    queryFn: async () => {
      if (!org?.id) return null;
      const { data } = await untypedDb.rpc('get_org_dashboard', { p_org_id: org.id });
      return data;
    },
    enabled: !!org?.id,
    staleTime: 5 * 60 * 1000,
  });

  const { data: schools = [] } = useQuery({
    queryKey: ['org-schools', org?.id],
    queryFn: async () => {
      if (!org?.id) return [];
      const { data } = await untypedDb
        .from('school_nodes')
        .select('school_id, node_name, node_motto, certification_level, total_xp, city, state, ra_code')
        .eq('org_id', org.id)
        .order('node_name');
      return (data || []) as OrgSchool[];
    },
    enabled: !!org?.id,
  });

  return {
    org, orgRole, isOrgAdmin, dashboard, dashLoading, schools,
    hasOrg: !!org,
  };
}
