import { Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";

import { AuthProvider as SupabaseAuthProvider, useSupabaseAuth } from "@/hooks/useAuth";
import { GamificationProvider } from "@/contexts/GamificationContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { AppShell } from "@/components/layout/AppShell";
import { EducationalLoader } from "@/components/layout/EducationalLoader";
import { OfflineBanner } from "@/components/layout/OfflineBanner";
import { Loader2 } from "lucide-react";
import { Role } from "@/lib/types";
import { AccessDenied } from "@/components/auth/AccessDenied";
import { supabase } from "@/integrations/supabase/client";

// Lazy-loaded pages
import {
  Landing, Auth, Dashboard, Missions, Profile, Scoreboard,
  Ferramentas, Diagnosticos, Academia, IAMentora, Loja, CheckIn,
  Onboarding, NotFound, PsychosocialDashboard, BemEstarTV,
  MinhaTurma, Praticas, DashboardMultiNivel, AdminHealth,
  AdminUsers, MissoesColetivas, Embaixadoria, Notificacoes,
  ProjetosODS, VitrinePraticas, EventosComunidade, EscolaDePais,
  MapaTerritorial, LoopSemanal, AdminSeasons, Certificacao,
  Relatorios, SemanaTematica, DevolutivasIA, CirculosRestaurativos,
  Reciclo, Privacidade, BemEstarTrabalho, NR1Compliance,
  AdminBilling, OrgDashboard, SetupEscola, AcceptInvite,
} from "@/lib/lazy-pages";

const queryClient = new QueryClient();

// Loading Screen Component
const LoadingScreen = () => (
  <div className="min-h-screen bg-background flex items-center justify-center">
    <div className="flex flex-col items-center gap-4">
      <Loader2 className="h-12 w-12 text-primary animate-spin" />
      <p className="text-muted-foreground">Carregando Rede do Bem-Estar...</p>
    </div>
  </div>
);

const getAuthenticatedHome = (user: ReturnType<typeof useSupabaseAuth>["user"]) => {
  if (!user) return "/auth";
  if (user.role === Role.ADMIN_REDE) return "/admin/usuarios";
  if (!user.hasCompletedOnboarding) return "/onboarding";
  return "/dashboard";
};

// Protected Route Wrapper
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isLoading } = useSupabaseAuth();
  const location = useLocation();
  
  if (isLoading) return <LoadingScreen />;
  if (!user) return <Navigate to="/auth" state={{ from: location }} replace />;
  if (user.role !== Role.ADMIN_REDE && !user.hasCompletedOnboarding && location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />;
  }

  return <AppShell>{children}</AppShell>;
};

// Guarded Route — role-based access control
const GuardedRoute = ({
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

// Onboarding Route
const OnboardingRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isLoading } = useSupabaseAuth();
  if (isLoading) return <LoadingScreen />;
  if (!user) return <Navigate to="/auth" replace />;
  if (user.role === Role.ADMIN_REDE || user.hasCompletedOnboarding) return <Navigate to={getAuthenticatedHome(user)} replace />;
  return <>{children}</>;
};

// Public Route
const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isLoading } = useSupabaseAuth();
  if (isLoading) return <LoadingScreen />;
  if (user) {
    return <Navigate to={getAuthenticatedHome(user)} replace />;
  }
  return <>{children}</>;
};

// Wrap content with Suspense
const LazyRoute = ({ children }: { children: React.ReactNode }) => (
  <Suspense fallback={<EducationalLoader />}>{children}</Suspense>
);

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<LazyRoute><Landing /></LazyRoute>} />
      <Route path="/auth" element={<LazyRoute><PublicRoute><Auth /></PublicRoute></LazyRoute>} />
      <Route path="/login" element={<Navigate to="/auth" replace />} />
      <Route path="/onboarding" element={<LazyRoute><OnboardingRoute><Onboarding /></OnboardingRoute></LazyRoute>} />
      <Route path="/privacidade" element={<LazyRoute><Privacidade /></LazyRoute>} />
      
      {/* Protected Routes */}
      <Route path="/dashboard" element={<LazyRoute><ProtectedRoute><Dashboard /></ProtectedRoute></LazyRoute>} />
      <Route path="/missoes" element={<LazyRoute><ProtectedRoute><Missions /></ProtectedRoute></LazyRoute>} />
      <Route path="/scoreboard" element={<LazyRoute><ProtectedRoute><Scoreboard /></ProtectedRoute></LazyRoute>} />
      <Route path="/loja" element={<LazyRoute><ProtectedRoute><Loja /></ProtectedRoute></LazyRoute>} />
      <Route path="/checkin" element={<LazyRoute><ProtectedRoute><CheckIn /></ProtectedRoute></LazyRoute>} />
      <Route path="/ferramentas" element={<LazyRoute><ProtectedRoute><Ferramentas /></ProtectedRoute></LazyRoute>} />
      <Route path="/ferramentas/:id" element={<LazyRoute><ProtectedRoute><Ferramentas /></ProtectedRoute></LazyRoute>} />
      <Route path="/diagnosticos" element={<LazyRoute><ProtectedRoute><Diagnosticos /></ProtectedRoute></LazyRoute>} />
      <Route path="/diagnosticos/:id" element={<LazyRoute><ProtectedRoute><Diagnosticos /></ProtectedRoute></LazyRoute>} />
      <Route path="/educar" element={<LazyRoute><ProtectedRoute><Academia /></ProtectedRoute></LazyRoute>} />
      <Route path="/academia" element={<LazyRoute><ProtectedRoute><Academia /></ProtectedRoute></LazyRoute>} />
      <Route path="/academia/:courseId" element={<LazyRoute><ProtectedRoute><Academia /></ProtectedRoute></LazyRoute>} />
      <Route path="/academia/:courseId/:moduleId" element={<LazyRoute><ProtectedRoute><Academia /></ProtectedRoute></LazyRoute>} />
      <Route path="/turma" element={<LazyRoute><ProtectedRoute><MinhaTurma /></ProtectedRoute></LazyRoute>} />
      <Route path="/missoes-coletivas" element={<LazyRoute><ProtectedRoute><MissoesColetivas /></ProtectedRoute></LazyRoute>} />
      <Route path="/embaixadoria" element={<LazyRoute><ProtectedRoute><Embaixadoria /></ProtectedRoute></LazyRoute>} />
      <Route path="/praticas" element={<LazyRoute><ProtectedRoute><Praticas /></ProtectedRoute></LazyRoute>} />
      <Route path="/painel-impacto" element={<LazyRoute><GuardedRoute allowedRoles={[Role.GESTOR_ESCOLAR, Role.ADMIN_REDE, Role.PROFESSOR_MENTOR, Role.ESTUDANTE, Role.LIDER_ESTUDANTIL]}><DashboardMultiNivel /></GuardedRoute></LazyRoute>} />
      <Route path="/ia-mentora" element={<LazyRoute><ProtectedRoute><IAMentora /></ProtectedRoute></LazyRoute>} />
      <Route path="/perfil" element={<LazyRoute><ProtectedRoute><Profile /></ProtectedRoute></LazyRoute>} />
      <Route path="/gestao-psicossocial" element={<LazyRoute><GuardedRoute allowedRoles={[Role.GESTOR_ESCOLAR, Role.ADMIN_REDE, Role.PROFESSOR_MENTOR]}><PsychosocialDashboard /></GuardedRoute></LazyRoute>} />
      <Route path="/bemestartv" element={<LazyRoute><ProtectedRoute><BemEstarTV /></ProtectedRoute></LazyRoute>} />
      <Route path="/admin/saude" element={<LazyRoute><GuardedRoute allowedRoles={[Role.ADMIN_REDE]}><AdminHealth /></GuardedRoute></LazyRoute>} />
      <Route path="/admin/usuarios" element={<LazyRoute><GuardedRoute allowedRoles={[Role.ADMIN_REDE, Role.GESTOR_ESCOLAR]}><AdminUsers /></GuardedRoute></LazyRoute>} />
      <Route path="/notificacoes" element={<LazyRoute><ProtectedRoute><Notificacoes /></ProtectedRoute></LazyRoute>} />
      <Route path="/projetos-ods" element={<LazyRoute><ProtectedRoute><ProjetosODS /></ProtectedRoute></LazyRoute>} />
      <Route path="/vitrine" element={<LazyRoute><ProtectedRoute><VitrinePraticas /></ProtectedRoute></LazyRoute>} />
      <Route path="/eventos" element={<LazyRoute><ProtectedRoute><EventosComunidade /></ProtectedRoute></LazyRoute>} />
      <Route path="/familia" element={<LazyRoute><ProtectedRoute><EscolaDePais /></ProtectedRoute></LazyRoute>} />
      <Route path="/mapa-territorial" element={<LazyRoute><GuardedRoute allowedRoles={[Role.GESTOR_ESCOLAR, Role.ADMIN_REDE]}><MapaTerritorial /></GuardedRoute></LazyRoute>} />
      <Route path="/loop-semanal" element={<LazyRoute><ProtectedRoute><LoopSemanal /></ProtectedRoute></LazyRoute>} />
      <Route path="/admin/temporadas" element={<LazyRoute><GuardedRoute allowedRoles={[Role.ADMIN_REDE]}><AdminSeasons /></GuardedRoute></LazyRoute>} />
      <Route path="/certificacao" element={<LazyRoute><GuardedRoute allowedRoles={[Role.GESTOR_ESCOLAR, Role.ADMIN_REDE]}><Certificacao /></GuardedRoute></LazyRoute>} />
      <Route path="/relatorios" element={<LazyRoute><GuardedRoute allowedRoles={[Role.GESTOR_ESCOLAR, Role.ADMIN_REDE, Role.PROFESSOR_MENTOR]}><Relatorios /></GuardedRoute></LazyRoute>} />
      <Route path="/semana-tematica" element={<LazyRoute><ProtectedRoute><SemanaTematica /></ProtectedRoute></LazyRoute>} />
      <Route path="/devolutivas" element={<LazyRoute><GuardedRoute allowedRoles={[Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE]}><DevolutivasIA /></GuardedRoute></LazyRoute>} />
      <Route path="/circulos-restaurativos" element={<LazyRoute><ProtectedRoute><CirculosRestaurativos /></ProtectedRoute></LazyRoute>} />
      <Route path="/reciclo" element={<LazyRoute><GuardedRoute allowedRoles={[Role.ADMIN_REDE]}><Reciclo /></GuardedRoute></LazyRoute>} />
      
      {/* Corporativo — NR-1 + Bem-Estar no Trabalho */}
      <Route path="/bem-estar-trabalho" element={<LazyRoute><GuardedRoute allowedRoles={[Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE]}><BemEstarTrabalho /></GuardedRoute></LazyRoute>} />
      <Route path="/nr1-compliance" element={<LazyRoute><GuardedRoute allowedRoles={[Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.ADMIN_REDE]}><NR1Compliance /></GuardedRoute></LazyRoute>} />
      
      <Route path="*" element={<LazyRoute><NotFound /></LazyRoute>} />
    </Routes>
  );
};

const AppWithGamification = () => {
  return (
    <GamificationProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <OfflineBanner />
          <AppRoutes />
        </BrowserRouter>
      </TooltipProvider>
    </GamificationProvider>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <SupabaseAuthProvider>
        <AppWithGamification />
      </SupabaseAuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
