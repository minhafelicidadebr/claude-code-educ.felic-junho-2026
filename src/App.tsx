import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";

import { AuthProvider as SupabaseAuthProvider } from "@/hooks/useAuth";
import { GamificationProvider } from "@/contexts/GamificationContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { ProductModeProvider } from "@/contexts/ProductModeContext";
import { OfflineBanner } from "@/components/layout/OfflineBanner";
import { ProductModeBadge } from "@/components/layout/ProductModeBadge";
import AppRoutes from "@/components/routing/AppRoutes";

const queryClient = new QueryClient();

const AppWithGamification = () => (
  <GamificationProvider>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <OfflineBanner />
        <ProductModeBadge />
        <AppRoutes />
      </BrowserRouter>
    </TooltipProvider>
  </GamificationProvider>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ProductModeProvider>
      <ThemeProvider>
        <SupabaseAuthProvider>
          <AppWithGamification />
        </SupabaseAuthProvider>
      </ThemeProvider>
    </ProductModeProvider>
  </QueryClientProvider>
);

export default App;
