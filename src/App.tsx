import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";

import { AuthProvider as SupabaseAuthProvider } from "@/hooks/useAuth";
import { GamificationProvider } from "@/contexts/GamificationContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { OfflineBanner } from "@/components/layout/OfflineBanner";
import AppRoutes from "@/components/routing/AppRoutes";

const queryClient = new QueryClient();

const AppWithGamification = () => (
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
