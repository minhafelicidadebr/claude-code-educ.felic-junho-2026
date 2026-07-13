import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, Sparkles, Heart, Brain, Users, Star } from 'lucide-react';

const MESSAGES = [
  { text: "Carregando sua jornada de bem-estar...", icon: Heart },
  { text: "Preparando seus dados de forma segura...", icon: Brain },
  { text: "Conectando você à Game da Felicidade...", icon: Users },
  { text: "Florescimento em andamento...", icon: Sparkles },
  { text: "Construindo um futuro mais saudável...", icon: Star },
];

export const EducationalLoader = () => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex(prev => (prev + 1) % MESSAGES.length);
    }, 2400);
    return () => clearInterval(timer);
  }, []);

  const current = MESSAGES[index];
  const Icon = current.icon;

  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-6 px-6">
        <div className="relative">
          <Loader2 className="h-10 w-10 text-primary animate-spin" />
          <motion.div
            className="absolute -top-1 -right-1"
            animate={{ scale: [1, 1.3, 1], opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <div className="h-3 w-3 rounded-full bg-primary/40" />
          </motion.div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center gap-2 text-muted-foreground text-sm"
          >
            <Icon className="h-4 w-4 text-primary/60" />
            <span>{current.text}</span>
          </motion.div>
        </AnimatePresence>

        <div className="flex gap-1.5 mt-2">
          {MESSAGES.map((_, i) => (
            <div
              key={i}
              className={`h-1 rounded-full transition-all duration-300 ${
                i === index ? 'w-6 bg-primary' : 'w-1.5 bg-muted-foreground/20'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
