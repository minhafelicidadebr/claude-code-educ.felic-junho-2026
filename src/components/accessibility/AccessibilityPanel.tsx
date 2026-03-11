import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAccessibility } from '@/contexts/AccessibilityContext';
import { Eye, Type, Zap, Shield, RotateCcw, X, Accessibility } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';

interface AccessibilityPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AccessibilityPanel: React.FC<AccessibilityPanelProps> = ({ isOpen, onClose }) => {
  const { settings, toggleHighContrast, toggleLargeText, toggleReducedMotion, togglePrivacyMode, resetSettings } = useAccessibility();

  const options = [
    { label: 'Alto Contraste', description: 'Aumenta o contraste para melhor legibilidade', icon: Eye, active: settings.highContrast, toggle: toggleHighContrast },
    { label: 'Texto Ampliado', description: 'Aumenta o tamanho base de todos os textos', icon: Type, active: settings.largeText, toggle: toggleLargeText },
    { label: 'Reduzir Animações', description: 'Minimiza efeitos de movimento', icon: Zap, active: settings.reducedMotion, toggle: toggleReducedMotion },
    { label: 'Modo Privacidade', description: 'Oculta dados sensíveis na tela (LGPD)', icon: Shield, active: settings.privacyMode, toggle: togglePrivacyMode },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background/60 backdrop-blur-sm z-50"
            onClick={onClose}
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-80 md:w-96 bg-card border-l border-border z-50 flex flex-col"
          >
            <div className="p-5 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-primary/10">
                  <Accessibility className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="font-bold text-foreground font-display">Acessibilidade</h2>
                  <p className="text-xs text-muted-foreground">Personalize sua experiência</p>
                </div>
              </div>
              <button onClick={onClose} className="p-2 rounded-lg hover:bg-secondary transition-colors" aria-label="Fechar painel de acessibilidade">
                <X className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {options.map((opt) => (
                <button
                  key={opt.label}
                  onClick={opt.toggle}
                  className={cn(
                    "w-full flex items-center gap-4 p-4 rounded-2xl border transition-all text-left",
                    opt.active
                      ? "bg-primary/10 border-primary/30"
                      : "bg-secondary/30 border-border hover:border-muted-foreground/30"
                  )}
                  role="switch"
                  aria-checked={opt.active}
                  aria-label={opt.label}
                >
                  <div className={cn("p-2.5 rounded-xl", opt.active ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground")}>
                    <opt.icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm text-foreground">{opt.label}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{opt.description}</p>
                  </div>
                  <Switch checked={opt.active} onCheckedChange={opt.toggle} aria-hidden="true" tabIndex={-1} />
                </button>
              ))}
            </div>

            <div className="p-5 border-t border-border">
              <Button variant="outline" className="w-full gap-2" onClick={resetSettings}>
                <RotateCcw className="h-4 w-4" />
                Restaurar Padrões
              </Button>
              <p className="text-[10px] text-muted-foreground text-center mt-3">
                Configurações salvas localmente • Conforme LGPD & WCAG 2.1 AA
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
