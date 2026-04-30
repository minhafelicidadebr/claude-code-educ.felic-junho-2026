/**
 * MaestroDialog · modal premium + FAB persistente.
 */
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { MaestroChat } from './MaestroChat';
import { MaestroAvatar } from './MaestroAvatar';

export function MaestroDialog({
  open,
  onOpenChange,
  userContext,
  mode = 'default',
}: {
  open: boolean;
  onOpenChange: (b: boolean) => void;
  userContext?: string;
  mode?: 'default' | 'psicossocial' | 'governanca' | 'evidencias';
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl w-[95vw] max-h-[88vh] p-0 overflow-hidden bg-background border-amber-300/30">
        <DialogHeader className="sr-only">
          <DialogTitle>MaestrIA do Bem-Estar</DialogTitle>
        </DialogHeader>
        <div className="h-[80vh]">
          <MaestroChat userContext={userContext} mode={mode} />
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** Floating Action Button persistente */
export function MaestroFAB({ onOpen }: { onOpen: () => void }) {
  const [hovered, setHovered] = useState(false);
  return (
    <motion.button
      initial={{ opacity: 0, scale: 0.8, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay: 0.8, type: 'spring', stiffness: 200 }}
      onClick={onOpen}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="fixed bottom-6 right-6 z-50 group"
      aria-label="Abrir conversa com o MaestrIA do Bem-Estar"
    >
      {/* Halo pulsante */}
      <span
        aria-hidden
        className="absolute inset-0 rounded-full animate-ping opacity-40"
        style={{ background: 'radial-gradient(circle, hsl(45 95% 55% / 0.5), transparent 70%)' }}
      />
      <div className="relative flex items-center gap-3 pl-2 pr-4 py-2 rounded-full shadow-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 transition-all border-2 border-amber-300/50">
        <MaestroAvatar size="sm" pulse online />
        <AnimatePresence>
          {(hovered || true) && (
            <motion.span
              key="label"
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              className="text-sm font-bold text-white whitespace-nowrap flex items-center gap-1.5"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Falar com a MaestrIA
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </motion.button>
  );
}
