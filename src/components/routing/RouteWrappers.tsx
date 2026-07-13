import { Suspense } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useSupabaseAuth } from "@/hooks/useAuth";
import { AppShell } from "@/components/layout/AppShell";
import { EducationalLoader } from "@/components/layout/EducationalLoader";
import { AccessDenied } from "@/components/auth/AccessDenied";
import { Loader2 } from "lucide-react";
import { Role } from "@/lib/types";
import { supabase } from "@/integrations/supabase/client";

export const getAuthenticatedHome = (user: ReturnType<typeof useSupabaseAuth>["user"]) => {
  if (!user) return "/auth";
  if (user.role === Role.ADMIN_REDE) return "/admin/usuarios";
  if (!user.hasCompletedOnboarding) return "/onboarding";
  return "/dashboard";
};

export const LoadingScreen = () => (
  <div className="min-h-screen bg-background flex items-center justify-center">
    <div className="flex flex-col items-center gap-4">
      <Loader2 className="h-12 w-12 text-primary animate-spin" />
      <p className="text-muted-foreground">Carregando Game da Felicidade...</p>
    </div>
  </div>
);

export const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isLoading } = useSupabaseAuth();
  const location = useLocation();
  
  if (isLoading) return <LoadingScreen />;
  if (!user) return <Navigate to="/auth" state={{ from: location }} replace />;
  if (user.role !== Role.ADMIN_REDE && !user.hasCompletedOnboarding && location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />;
  }

  return <AppShell>{children}</AppShell>;
};

export const GuardedRoute = ({
  children,
  allowedRoles,
}: {
  children: React.ReactNode;
  allowedRoles: Role[];
}) => {
  const { user, isLoading } = useSupabaseAuth();
  const location = useLocation();

  if (isLoading) return <LoadingScreen />;
  if (!user) return <Navigate to="/auth" state={{ from: location }} replace />;
  if (user.role !== Role.ADMIN_REDE && !user.hasCompletedOnboarding && location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />;
  }

  const hasAccess = allowedRoles.length === 0 || allowedRoles.includes(user.role);

  if (!hasAccess) {
    supabase.from('audit_log').insert({
      user_id: user.id,
      action: 'access_denied',
      resource: location.pathname,
      metadata: {
        required_roles: allowedRoles,
        user_role: user.role,
        attempted_at: new Date().toISOString(),
      },
    }).then(() => {});

    return (
      <AppShell>
        <AccessDenied attemptedPath={location.pathname} requiredRoles={allowedRoles} />
      </AppShell>
    );
  }

  return <AppShell>{children}</AppShell>;
};

export const OnboardingRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isLoading } = useSupabaseAuth();
  if (isLoading) return <LoadingScreen />;
  if (!user) return <Navigate to="/auth" replace />;
  if (user.role === Role.ADMIN_REDE || user.hasCompletedOnboarding) return <Navigate to={getAuthenticatedHome(user)} replace />;
  return <>{children}</>;
};

export const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isLoading } = useSupabaseAuth();
  if (isLoading) return <LoadingScreen />;
  if (user) return <Navigate to={getAuthenticatedHome(user)} replace />;
  return <>{children}</>;
};

export const LazyRoute = ({ children }: { children: React.ReactNode }) => (
  <Suspense fallback={<EducationalLoader />}>{children}</Suspense>
);
