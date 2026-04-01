import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';

export function useOrganization() {
  const { user } = useSupabaseAuth();

  const { data: membership } = useQuery({
    queryKey: ['org-membership', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      const { data } = await supabase
        .from('org_members' as any)
        .select('org_id, role, organizations(id, name, slug, type, logo_url, primary_color, accent_color)')
        .eq('user_id', user.id)
        .maybeSingle();
      return data;
    },
    enabled: !!user?.id,
    staleTime: 10 * 60 * 1000,
  });

  const org = (membership as any)?.organizations || null;
  const orgRole = (membership as any)?.role || null;
  const isOrgAdmin = orgRole === 'org_admin';

  const { data: dashboard, isLoading: dashLoading } = useQuery({
    queryKey: ['org-dashboard', org?.id],
    queryFn: async () => {
      if (!org?.id) return null;
      const { data } = await (supabase as any).rpc('get_org_dashboard', { p_org_id: org.id });
      return data;
    },
    enabled: !!org?.id,
    staleTime: 5 * 60 * 1000,
  });

  const { data: schools = [] } = useQuery({
    queryKey: ['org-schools', org?.id],
    queryFn: async () => {
      if (!org?.id) return [];
      const { data } = await supabase
        .from('school_nodes' as any)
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
