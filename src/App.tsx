import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { GamificationProvider } from "@/contexts/GamificationContext";
import { AppShell } from "@/components/layout/AppShell";

// Pages
import Login from "@/pages/Login";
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
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

// Protected Route Wrapper
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <AppShell>{children}</AppShell>;
};

// Public Route (redirect if logged in)
const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      
      {/* Protected Routes */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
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
      <Route path="/turma" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/ia-mentora" element={<ProtectedRoute><IAMentora /></ProtectedRoute>} />
      <Route path="/perfil" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      
      {/* Catch All */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <GamificationProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </TooltipProvider>
      </GamificationProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
