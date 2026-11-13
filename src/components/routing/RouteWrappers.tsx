import { Suspense, useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useSupabaseAuth } from "@/hooks/useAuth";
import { AppShell } from "@/components/layout/AppShell";
import { EducationalLoader } from "@/components/layout/EducationalLoader";
import { AccessDenied } from "@/components/auth/AccessDenied";
import { AccountAccessState } from "@/components/auth/AccountAccessState";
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
  <div role="status" aria-live="polite" className="min-h-screen bg-background flex items-center justify-center">
    <div className="flex flex-col items-center gap-4">
      <Loader2 aria-hidden="true" className="h-12 w-12 text-primary animate-spin motion-reduce:animate-none" />
      <p className="text-muted-foreground">Carregando Game da Felicidade...</p>
    </div>
  </div>
);

export const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, session, accessIssue, isLoading } = useSupabaseAuth();
  const location = useLocation();

  if (isLoading) return <LoadingScreen />;
  if (accessIssue || (session && !user)) return <AccountAccessState />;
  if (!user) return <Navigate to="/auth" state={{ from: location }} replace />;
  if (user.role !== Role.ADMIN_REDE && !user.hasCompletedOnboarding && location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />;
  }

  return <AppShell>{children}</AppShell>;
};

/**
 * GuardedRoute — Gate 0.9 (Onda 1, R1 da matriz de requisitos).
 *
 * IMPORTANTE: isto é uma verificação de EXPERIÊNCIA DE NAVEGAÇÃO no
 * cliente, não uma verificação de autorização de dados. Esconder um
 * botão/rota aqui evita fricção de UX e reduz a superfície de acesso
 * acidental, mas NUNCA substitui a autorização real, que precisa
 * existir no servidor (RLS policies, `SECURITY DEFINER` functions com
 * checagem de `auth.uid()`/`school_id`, etc.).
 *
 * Um usuário que contorne esta camada (DevTools, chamada direta de
 * API/RPC, requisição autenticada de outro cliente) e ainda assim
 * conseguir ler/escrever dados fora do seu escopo é uma falha de RLS,
 * não uma falha deste componente — e essa falha só pode ser detectada
 * e corrigida com testes adversariais contra um Postgres real (ver
 * `docs/engineering/local-homologation-procedure.md` e
 * `scripts/security-tests/`). Nenhuma das políticas RLS reais foi
 * testada nesta sessão porque a homologação local está adiada por
 * memória insuficiente — ver relatório do Gate 0.9.
 */
export const GuardedRoute = ({
  children,
  allowedRoles,
}: {
  children: React.ReactNode;
  allowedRoles: Role[];
}) => {
  const { user, session, accessIssue, isLoading } = useSupabaseAuth();
  const location = useLocation();

  const hasAccess = !!user && allowedRoles.includes(user.role);
  useEffect(() => {
    if (!isLoading && !accessIssue && user && !hasAccess) {
      void supabase.from('audit_log').insert({
        user_id: user.id,
        action: 'access_denied',
        resource: location.pathname,
        metadata: { required_roles: allowedRoles, user_role: user.role },
      }).then(() => {}, () => {});
    }
  }, [isLoading, accessIssue, user, hasAccess, location.pathname, allowedRoles]);

  if (isLoading) return <LoadingScreen />;
  if (accessIssue || (session && !user)) return <AccountAccessState />;
  if (!user) return <Navigate to="/auth" state={{ from: location }} replace />;
  if (user.role !== Role.ADMIN_REDE && !user.hasCompletedOnboarding && location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />;
  }


  if (!hasAccess) {
    return (
      <AppShell>
        <AccessDenied attemptedPath={location.pathname} requiredRoles={allowedRoles} />
      </AppShell>
    );
  }

  return <AppShell>{children}</AppShell>;
};

export const OnboardingRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, session, accessIssue, isLoading } = useSupabaseAuth();
  if (isLoading) return <LoadingScreen />;
  if (accessIssue || (session && !user)) return <AccountAccessState />;
  if (!user) return <Navigate to="/auth" replace />;
  if (user.role === Role.ADMIN_REDE || user.hasCompletedOnboarding) return <Navigate to={getAuthenticatedHome(user)} replace />;
  return <>{children}</>;
};

export const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, session, accessIssue, isLoading } = useSupabaseAuth();
  if (isLoading) return <LoadingScreen />;
  if (accessIssue || (session && !user)) return <AccountAccessState />;
  if (user) return <Navigate to={getAuthenticatedHome(user)} replace />;
  return <>{children}</>;
};

export const LazyRoute = ({ children }: { children: React.ReactNode }) => (
  <Suspense fallback={<EducationalLoader />}>{children}</Suspense>
);
