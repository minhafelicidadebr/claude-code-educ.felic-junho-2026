import { useSupabaseAuth } from '@/hooks/useAuth';
import { canPerformAction } from '@/config/routePermissions';

export function useAuthorization() {
  const { user } = useSupabaseAuth();

  const can = (action: string): boolean => {
    if (!user?.role) return false;
    return canPerformAction(user.role, action);
  };

  return {
    can,
    canExport:           can('export_reports'),
    canManageCert:       can('manage_certification'),
    canAwardCert:        can('award_certification'),
    canViewPsychosocial: can('view_psychosocial_risk'),
    canManageSeasons:    can('manage_seasons'),
    canApproveEvidence:  can('approve_evidence'),
    canReviewEmb:        can('review_embaixadoria'),
    canViewAuditLog:     can('access_audit_log'),
  };
}
