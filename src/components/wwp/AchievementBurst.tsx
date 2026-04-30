/**
 * AchievementBurst · celebração ao concluir dinâmica
 * Confete leve via partículas SVG + tipografia em escala
 * Princípio: feedback positivo imediato consolida hábito (Skinner / variable rewards).
 */
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Coins } from 'lucide-react';

const PARTICLES = Array.from({ length: 14 }, (_, i) => i);

export function AchievementBurst({
  show,
  ift,
  message,
  onDone,
}: {
  show: boolean;
  ift: number;
  message: string;
  onDone?: () => void;
}) {
  return (
    <AnimatePresence onExitComplete={onDone}>
      {show && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-center justify-center pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Glow */}
          <motion.div
            className="absolute w-[400px] h-[400px] rounded-full bg-amber-400/20 blur-3xl"
            initial={{ scale: 0 }}
            animate={{ scale: [0, 1.4, 1] }}
            transition={{ duration: 0.9 }}
          />
          {/* Particles */}
          {PARTICLES.map((i) => {
            const angle = (i / PARTICLES.length) * Math.PI * 2;
            const radius = 160 + Math.random() * 60;
            return (
              <motion.div
                key={i}
                className="absolute w-2.5 h-2.5 rounded-full"
                style={{
                  background: i % 3 === 0 ? 'hsl(var(--primary))' : i % 3 === 1 ? '#f59e0b' : '#10b981',
                }}
                initial={{ x: 0, y: 0, opacity: 1, scale: 0 }}
                animate={{
                  x: Math.cos(angle) * radius,
                  y: Math.sin(angle) * radius,
                  opacity: 0,
                  scale: [0, 1.2, 0.5],
                }}
                transition={{ duration: 1.1, ease: 'easeOut' }}
              />
            );
          })}
          {/* Card */}
          <motion.div
            initial={{ scale: 0.5, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 220, damping: 18 }}
            className="relative bg-card border border-amber-500/40 rounded-3xl px-8 py-6 shadow-2xl shadow-amber-500/20 text-center"
          >
            <motion.div
              className="flex items-center justify-center gap-2 mb-2"
              animate={{ rotate: [0, -5, 5, 0] }}
              transition={{ duration: 0.6 }}
            >
              <Sparkles className="h-7 w-7 text-amber-500" />
            </motion.div>
            <div className="flex items-center justify-center gap-2 text-3xl font-bold text-foreground">
              <Coins className="h-7 w-7 text-amber-500" />
              <motion.span
                initial={{ scale: 0.5 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.15, type: 'spring', stiffness: 300 }}
              >
                +{ift} IFT
              </motion.span>
            </div>
            <p className="text-sm text-muted-foreground mt-2 max-w-[260px] mx-auto">{message}</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
