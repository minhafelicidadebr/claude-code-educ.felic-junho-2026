import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Phone, MessageCircle, HeartHandshake, Wind } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface AcolhimentoModalProps {
  open: boolean;
  onClose: () => void;
}

const BREATHING_STEPS = [
  { label: 'Inspire...', duration: 4000 },
  { label: 'Segure...', duration: 4000 },
  { label: 'Expire...', duration: 6000 },
];

const AcolhimentoModal: React.FC<AcolhimentoModalProps> = ({ open, onClose }) => {
  const navigate = useNavigate();
  const [showBreathing, setShowBreathing] = useState(false);
  const [breathStep, setBreathStep] = useState(0);
  const [breathCycle, setBreathCycle] = useState(0);

  const startBreathing = () => {
    setShowBreathing(true);
    setBreathStep(0);
    setBreathCycle(0);
    runBreathCycle(0, 0);
  };

  const runBreathCycle = (step: number, cycle: number) => {
    if (cycle >= 3) {
      setShowBreathing(false);
      return;
    }
    setBreathStep(step);
    setBreathCycle(cycle);
    const nextStep = (step + 1) % 3;
    const nextCycle = nextStep === 0 ? cycle + 1 : cycle;
    setTimeout(() => runBreathCycle(nextStep, nextCycle), BREATHING_STEPS[step].duration);
  };

  const options = [
    {
      icon: HeartHandshake,
      title: 'Psicologia Escolar',
      subtitle: 'Falar com profissional da escola',
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-500/15 hover:bg-emerald-500/25',
      borderColor: 'border-emerald-500/30',
      action: () => {
        onClose();
        navigate('/ia-mentora');
      },
    },
    {
      icon: MessageCircle,
      title: 'Falar com a Mentora',
      subtitle: 'Desabafe com nossa IA segura',
      color: 'text-primary',
      bgColor: 'bg-primary/10 hover:bg-primary/20',
      borderColor: 'border-primary/20',
      action: () => {
        onClose();
        navigate('/ia-mentora');
      },
    },
    {
      icon: Phone,
      title: 'Ligar 188 (CVV)',
      subtitle: 'Apoio Emocional 24h (Externo)',
      color: 'text-rose-400',
      bgColor: 'bg-rose-500/15 hover:bg-rose-500/25',
      borderColor: 'border-rose-500/30',
      action: () => window.open('tel:188', '_self'),
    },
  ];

  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm"
        onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ type: 'spring', damping: 25 }}
          className="relative w-full max-w-sm bg-card rounded-3xl border border-border shadow-2xl overflow-hidden"
        >
          {/* Close button */}
          <Button
            variant="ghost"
            size="icon" aria-label="Fechar"
            onClick={onClose}
            className="absolute top-4 right-4 z-10 h-8 w-8 rounded-full"
          >
            <X className="h-4 w-4" />
          </Button>

          <div className="p-6 pt-8">
            {showBreathing ? (
              /* Breathing exercise */
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-8"
              >
                <motion.div
                  animate={{
                    scale: breathStep === 0 ? [1, 1.4] : breathStep === 1 ? 1.4 : [1.4, 1],
                  }}
                  transition={{ duration: BREATHING_STEPS[breathStep].duration / 1000, ease: 'easeInOut' }}
                  className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-primary/30 to-accent/30 border-2 border-primary/40 flex items-center justify-center"
                >
                  <Wind className="h-10 w-10 text-primary" />
                </motion.div>
                <h3 className="text-xl font-bold text-foreground font-display mb-2">
                  {BREATHING_STEPS[breathStep].label}
                </h3>
                <p className="text-sm text-muted-foreground">
                  Ciclo {breathCycle + 1} de 3
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowBreathing(false)}
                  className="mt-6 text-xs"
                >
                  Voltar
                </Button>
              </motion.div>
            ) : (
              /* Main content */
              <>
                {/* Icon */}
                <div className="flex justify-center mb-4">
                  <div className="w-14 h-14 rounded-full bg-emerald-500/20 flex items-center justify-center">
                    <HeartHandshake className="h-7 w-7 text-emerald-400" />
                  </div>
                </div>

                {/* Title */}
                <div className="text-center mb-6">
                  <h2 className="text-xl font-bold text-foreground font-display mb-1">
                    Espaço de Acolhimento
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Você não está sozinho(a). Escolha uma opção segura abaixo para receber apoio.
                  </p>
                </div>

                {/* Options */}
                <div className="space-y-3 mb-6">
                  {options.map((opt, i) => (
                    <motion.button
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      onClick={opt.action}
                      className={cn(
                        'w-full flex items-center gap-4 p-4 rounded-2xl border transition-all duration-200 text-left',
                        opt.bgColor,
                        opt.borderColor
                      )}
                    >
                      <div className={cn('p-2.5 rounded-xl bg-card/50', opt.color)}>
                        <opt.icon className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-bold text-foreground text-sm">{opt.title}</p>
                        <p className="text-xs text-muted-foreground">{opt.subtitle}</p>
                      </div>
                    </motion.button>
                  ))}
                </div>

                {/* Breathing exercise button */}
                <button
                  onClick={startBreathing}
                  className="w-full flex items-center justify-center gap-2 py-3 text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Wind className="h-4 w-4" />
                  Apenas respirar e me acalmar
                </button>
              </>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default AcolhimentoModal;
