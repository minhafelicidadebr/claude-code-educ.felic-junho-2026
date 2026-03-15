import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";

import { AuthProvider as SupabaseAuthProvider, useSupabaseAuth } from "@/hooks/useAuth";
import { GamificationProvider } from "@/contexts/GamificationContext";
import { AppShell } from "@/components/layout/AppShell";
import { Loader2 } from "lucide-react";

// Pages
import Landing from "@/pages/Landing";
import Auth from "@/pages/Auth";
import Dashboard from "@/pages/Dashboard";
import Missions from "@/pages/Missions";
import Profile from "@/pages/Profile";
import Scoreboard from "@/pages/Scoreboard";
import Ferramentas from "@/pages/Ferramentas";
import Diagnosticos from "@/pages/Diagnosticos";
import Academia from "@/pages/Academia";
import IAMentora from "@/pages/IAMentora";
import Loja from "@/pages/Loja";
import CheckIn from "@/pages/CheckIn";
import Onboarding from "@/pages/Onboarding";
import NotFound from "@/pages/NotFound";
import PsychosocialDashboard from "@/pages/PsychosocialDashboard";
import BemEstarTV from "@/pages/BemEstarTV";
import MinhaTurma from "@/pages/MinhaTurma";
import Praticas from "@/pages/Praticas";
import DashboardMultiNivel from "@/pages/DashboardMultiNivel";
import AdminHealth from "@/pages/AdminHealth";
import AdminUsers from "@/pages/AdminUsers";
import MissoesColetivas from "@/pages/MissoesColetivas";
import Embaixadoria from "@/pages/Embaixadoria";
import Notificacoes from "@/pages/Notificacoes";
import ProjetosODS from "@/pages/ProjetosODS";
import VitrinePraticas from "@/pages/VitrinePraticas";
import EventosComunidade from "@/pages/EventosComunidade";
import EscolaDePais from "@/pages/EscolaDePais";
import MapaTerritorial from "@/pages/MapaTerritorial";
import LoopSemanal from "@/pages/LoopSemanal";
import AdminSeasons from "@/pages/AdminSeasons";
import Certificacao from "@/pages/Certificacao";
import Relatorios from "@/pages/Relatorios";
import SemanaTematica from "@/pages/SemanaTematica";
import DevolutivasIA from "@/pages/DevolutivasIA";
import CirculosRestaurativos from "@/pages/CirculosRestaurativos";
import Reciclo from "@/pages/Reciclo";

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

// Protected Route Wrapper
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isLoading } = useSupabaseAuth();
  const location = useLocation();
  
  if (isLoading) return <LoadingScreen />;
  if (!user) return <Navigate to="/auth" state={{ from: location }} replace />;
  if (!user.hasCompletedOnboarding && location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />;
  }

  return <AppShell>{children}</AppShell>;
};

// Onboarding Route
const OnboardingRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isLoading } = useSupabaseAuth();
  if (isLoading) return <LoadingScreen />;
  if (!user) return <Navigate to="/auth" replace />;
  if (user.hasCompletedOnboarding) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
};

// Public Route
const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isLoading } = useSupabaseAuth();
  if (isLoading) return <LoadingScreen />;
  if (user) {
    if (!user.hasCompletedOnboarding) return <Navigate to="/onboarding" replace />;
    return <Navigate to="/dashboard" replace />;
  }
  return <>{children}</>;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/auth" element={<PublicRoute><Auth /></PublicRoute>} />
      <Route path="/login" element={<Navigate to="/auth" replace />} />
      <Route path="/onboarding" element={<OnboardingRoute><Onboarding /></OnboardingRoute>} />
      
      {/* Protected Routes */}
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/missoes" element={<ProtectedRoute><Missions /></ProtectedRoute>} />
      <Route path="/scoreboard" element={<ProtectedRoute><Scoreboard /></ProtectedRoute>} />
      <Route path="/loja" element={<ProtectedRoute><Loja /></ProtectedRoute>} />
      <Route path="/checkin" element={<ProtectedRoute><CheckIn /></ProtectedRoute>} />
      <Route path="/ferramentas" element={<ProtectedRoute><Ferramentas /></ProtectedRoute>} />
      <Route path="/ferramentas/:id" element={<ProtectedRoute><Ferramentas /></ProtectedRoute>} />
      <Route path="/diagnosticos" element={<ProtectedRoute><Diagnosticos /></ProtectedRoute>} />
      <Route path="/diagnosticos/:id" element={<ProtectedRoute><Diagnosticos /></ProtectedRoute>} />
      <Route path="/educar" element={<ProtectedRoute><Academia /></ProtectedRoute>} />
      <Route path="/academia" element={<ProtectedRoute><Academia /></ProtectedRoute>} />
      <Route path="/academia/:courseId" element={<ProtectedRoute><Academia /></ProtectedRoute>} />
      <Route path="/academia/:courseId/:moduleId" element={<ProtectedRoute><Academia /></ProtectedRoute>} />
      <Route path="/turma" element={<ProtectedRoute><MinhaTurma /></ProtectedRoute>} />
      <Route path="/missoes-coletivas" element={<ProtectedRoute><MissoesColetivas /></ProtectedRoute>} />
      <Route path="/embaixadoria" element={<ProtectedRoute><Embaixadoria /></ProtectedRoute>} />
      <Route path="/praticas" element={<ProtectedRoute><Praticas /></ProtectedRoute>} />
      <Route path="/painel-impacto" element={<ProtectedRoute><DashboardMultiNivel /></ProtectedRoute>} />
      <Route path="/ia-mentora" element={<ProtectedRoute><IAMentora /></ProtectedRoute>} />
      <Route path="/perfil" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      <Route path="/gestao-psicossocial" element={<ProtectedRoute><PsychosocialDashboard /></ProtectedRoute>} />
      <Route path="/bemestartv" element={<ProtectedRoute><BemEstarTV /></ProtectedRoute>} />
      <Route path="/admin/saude" element={<ProtectedRoute><AdminHealth /></ProtectedRoute>} />
      <Route path="/admin/usuarios" element={<ProtectedRoute><AdminUsers /></ProtectedRoute>} />
      <Route path="/notificacoes" element={<ProtectedRoute><Notificacoes /></ProtectedRoute>} />
      <Route path="/projetos-ods" element={<ProtectedRoute><ProjetosODS /></ProtectedRoute>} />
      <Route path="/vitrine" element={<ProtectedRoute><VitrinePraticas /></ProtectedRoute>} />
      <Route path="/eventos" element={<ProtectedRoute><EventosComunidade /></ProtectedRoute>} />
      <Route path="/familia" element={<ProtectedRoute><EscolaDePais /></ProtectedRoute>} />
      <Route path="/mapa-territorial" element={<ProtectedRoute><MapaTerritorial /></ProtectedRoute>} />
      <Route path="/loop-semanal" element={<ProtectedRoute><LoopSemanal /></ProtectedRoute>} />
      <Route path="/admin/temporadas" element={<ProtectedRoute><AdminSeasons /></ProtectedRoute>} />
      <Route path="/certificacao" element={<ProtectedRoute><Certificacao /></ProtectedRoute>} />
      <Route path="/relatorios" element={<ProtectedRoute><Relatorios /></ProtectedRoute>} />
      <Route path="/semana-tematica" element={<ProtectedRoute><SemanaTematica /></ProtectedRoute>} />
      <Route path="/devolutivas" element={<ProtectedRoute><DevolutivasIA /></ProtectedRoute>} />
      <Route path="/circulos-restaurativos" element={<ProtectedRoute><CirculosRestaurativos /></ProtectedRoute>} />
      <Route path="/reciclo" element={<ProtectedRoute><Reciclo /></ProtectedRoute>} />
      
      <Route path="*" element={<NotFound />} />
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
          <AppRoutes />
        </BrowserRouter>
      </TooltipProvider>
    </GamificationProvider>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <SupabaseAuthProvider>
      <AppWithGamification />
    </SupabaseAuthProvider>
  </QueryClientProvider>
);

export default App;
