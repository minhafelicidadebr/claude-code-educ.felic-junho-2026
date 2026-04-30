/**
 * HeroCinematic · recepção magistral neuromarketing-driven
 * - 3 camadas: aurora gradient + partículas + conteúdo
 * - Eyebrow autoridade + H1 grande + quote rotativa + 3 CTAs
 * - AvatarTrio à direita
 * - prefers-reduced-motion respeitado
 */
import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Play, Sparkles, Coins, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AvatarTrio } from './AvatarTrio';
import { PLAYBOOK_TOP_STATS } from '@/lib/wwp/playbook-stats';
import { useIFTWallet } from '@/hooks/useIFTWallet';

const QUOTES = [
  'Pequenos passos, grandes sistemas.',
  'Bem-estar não é benefício — é infraestrutura.',
  'Ciência aplicada, leveza vivida.',
  'Florescer é uma prática diária.',
];

export function HeroCinematic({
  onOpenDeck,
  onOpenMaestro,
}: {
  onOpenDeck: () => void;
  onOpenMaestro: () => void;
}) {
  const [quoteIdx, setQuoteIdx] = useState(0);
  const reduce = useReducedMotion();
  const { wallet } = useIFTWallet();

  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setQuoteIdx((i) => (i + 1) % QUOTES.length), 4800);
    return () => clearInterval(t);
  }, [reduce]);

  return (
    <section
      className="relative overflow-hidden rounded-3xl border border-border bg-card"
      aria-labelledby="hero-h1"
    >
      {/* Camada 1 — Aurora animada */}
      <div className="absolute inset-0 -z-0 aurora-bg" aria-hidden />

      {/* Camada 2 — Partículas */}
      {!reduce && (
        <div className="absolute inset-0 -z-0 overflow-hidden pointer-events-none" aria-hidden>
          {Array.from({ length: 14 }).map((_, i) => (
            <motion.span
              key={i}
              className="absolute rounded-full"
              style={{
                width: 4 + (i % 4) * 2,
                height: 4 + (i % 4) * 2,
                left: `${(i * 73) % 100}%`,
                top: `${(i * 41) % 100}%`,
                background:
                  i % 2 === 0
                    ? 'radial-gradient(circle, hsl(45 95% 65% / 0.7), transparent 70%)'
                    : 'radial-gradient(circle, hsl(180 65% 60% / 0.6), transparent 70%)',
                mixBlendMode: 'screen',
              }}
              animate={{
                y: [0, -30, 0],
                opacity: [0.3, 0.9, 0.3],
              }}
              transition={{
                duration: 6 + (i % 5),
                repeat: Infinity,
                ease: 'easeInOut',
                delay: i * 0.3,
              }}
            />
          ))}
        </div>
      )}

      {/* Camada 3 — Conteúdo */}
      <div className="relative z-10 grid lg:grid-cols-[1fr_auto] gap-8 p-6 md:p-10 items-center">
        <div className="max-w-2xl">
          {/* Eyebrow autoridade */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-wrap items-center gap-2 mb-4"
          >
            <Badge className="bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/40 text-[10px] px-2.5 py-1">
              <ShieldCheck className="inline h-3 w-3 mr-1" />
              Oxford Wellbeing Research × Indeed
            </Badge>
            <span className="text-[10px] text-muted-foreground">
              25M+ trabalhadores · 15 países · evidência peer-reviewed
            </span>
          </motion.div>

          {/* H1 grande */}
          <motion.h1
            id="hero-h1"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-[1.05] tracking-tight"
          >
            Florescer{' '}
            <span
              className="bg-clip-text text-transparent"
              style={{
                backgroundImage:
                  'linear-gradient(120deg, hsl(180 65% 45%), hsl(45 95% 55%) 60%, hsl(180 65% 45%))',
              }}
            >
              no Trabalho
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15 }}
            className="text-base md:text-lg text-muted-foreground mt-3 max-w-xl"
          >
            12 caminhos baseados em ciência que transformam pessoas e organizações.
          </motion.p>

          {/* Quote manifesto rotativo */}
          <div className="mt-5 h-7 relative overflow-hidden">
            <motion.p
              key={quoteIdx}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.6 }}
              className="text-sm italic font-medium absolute text-amber-700 dark:text-amber-200"
            >
              <span className="text-amber-500 dark:text-amber-300 mr-1">✦</span>
              {QUOTES[quoteIdx]}
            </motion.p>
          </div>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-wrap items-center gap-3 mt-6"
          >
            <Button
              size="lg"
              onClick={onOpenDeck}
              className="bg-gradient-to-r from-primary to-teal-600 hover:from-teal-600 hover:to-primary shadow-lg shadow-primary/20 h-12 px-5 group"
            >
              <Play className="h-4 w-4 mr-2 group-hover:scale-110 transition" />
              Conhecer o Método
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={onOpenMaestro}
              className="border-amber-400/60 hover:border-amber-400 hover:bg-amber-500/10 h-12 px-5 group"
            >
              <Sparkles className="h-4 w-4 mr-2 text-amber-500 group-hover:rotate-12 transition" />
              Falar com a MaestrIA
            </Button>
            <div className="flex items-center gap-2 px-4 h-12 rounded-md border border-amber-500/30 bg-amber-500/5">
              <Coins className="h-4 w-4 text-amber-500" />
              <div className="leading-tight">
                <p className="text-[10px] text-muted-foreground">Sua carteira</p>
                <p className="text-sm font-bold text-foreground">
                  {wallet.balance} IFT · nível {wallet.level}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Strip de stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.45 }}
            className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-7 pt-5 border-t border-border/40"
          >
            {PLAYBOOK_TOP_STATS.map((s) => (
              <div key={s.label} className="text-left">
                <p className="text-xl md:text-2xl font-bold text-foreground leading-tight">{s.number}</p>
                <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">{s.label}</p>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Trio de avatares */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="hidden lg:block"
        >
          <AvatarTrio />
        </motion.div>
      </div>
    </section>
  );
}
