import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { BottomNav } from './BottomNav';
import { AppFooter } from './AppFooter';
import { AccessibilityProvider } from '@/contexts/AccessibilityContext';
import { AccessibilityPanel } from '@/components/accessibility/AccessibilityPanel';
import { DemoRoleBanner } from './DemoRoleBanner';
import { Accessibility } from 'lucide-react';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const [a11yOpen, setA11yOpen] = useState(false);

  return (
    <AccessibilityProvider>
      <div className="min-h-screen flex flex-col text-foreground bg-background">
        {/* Skip to content link */}
        <a href="#main-content" className="skip-link">
          Pular para o conteúdo principal
        </a>

        <div className="flex flex-1">
          <Sidebar />
          <div className="flex-1 flex flex-col md:pl-64 transition-all duration-200">
            <Topbar />
            <DemoRoleBanner />
            <main id="main-content" role="main" className="flex-1 p-4 md:p-6 overflow-x-hidden mb-20 md:mb-0">
              <div className="max-w-7xl mx-auto w-full">
                {children}
              </div>
            </main>
            <div className="hidden md:block">
              <AppFooter />
            </div>
            <BottomNav />
          </div>
        </div>

        {/* Accessibility FAB */}
        <button
          onClick={() => setA11yOpen(true)}
          className="fixed bottom-24 md:bottom-6 right-4 z-40 p-3 rounded-full bg-card border border-border shadow-lg hover:bg-secondary transition-all group"
          aria-label="Abrir configurações de acessibilidade"
          title="Acessibilidade"
        >
          <Accessibility className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
        </button>

        <AccessibilityPanel isOpen={a11yOpen} onClose={() => setA11yOpen(false)} />
      </div>
    </AccessibilityProvider>
  );
};
