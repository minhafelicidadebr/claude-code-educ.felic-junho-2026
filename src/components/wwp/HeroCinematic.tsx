/**
 * HeroCinematic · recepção magistral nível pós-doc em design
 *
 * Princípios aplicados (Tognazzini · Norman · Krug · WCAG 2.2 AAA):
 *  1. Hierarquia tipográfica clara (1 H1 dominante, escalas modulares)
 *  2. Painel de leitura sólido garantindo contraste AAA em LIGHT e DARK
 *  3. Aurora confinada à coluna do retrato (não compete com texto)
 *  4. Reserva de espaço fixa para o trio (zero CLS · Cumulative Layout Shift)
 *  5. Cor como camada semântica, não decorativa (tokens HSL)
 *  6. prefers-reduced-motion + foco visível + aria-* completos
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
      className="relative overflow-hidden rounded-3xl border border-border bg-background shadow-xl"
      aria-labelledby="hero-h1"
    >
      {/* === Camada 0 · base sólida (garante contraste mesmo se aurora falhar) === */}
      <div className="absolute inset-0 bg-card" aria-hidden />

      {/* === Camada 1 · Aurora CONFINADA à direita (não sangra o texto) === */}
      <div
        className="absolute inset-y-0 right-0 w-full lg:w-[58%] pointer-events-none"
        aria-hidden
      >
        <div className="absolute inset-0 aurora-bg opacity-90" />
        {/* Fade-out lateral suave em direção ao texto */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, hsl(var(--card)) 0%, hsl(var(--card) / 0.85) 18%, transparent 55%)',
          }}
        />
      </div>

      {/* === Camada 2 · Partículas (apenas sobre a aurora) === */}
      {!reduce && (
        <div
          className="absolute inset-y-0 right-0 w-full lg:w-[58%] overflow-hidden pointer-events-none"
          aria-hidden
        >
          {Array.from({ length: 10 }).map((_, i) => (
            <motion.span
              key={i}
              className="absolute rounded-full"
              style={{
                width: 4 + (i % 4) * 2,
                height: 4 + (i % 4) * 2,
                left: `${30 + ((i * 71) % 65)}%`,
                top: `${(i * 41) % 100}%`,
                background:
                  i % 2 === 0
                    ? 'radial-gradient(circle, hsl(45 95% 65% / 0.85), transparent 70%)'
                    : 'radial-gradient(circle, hsl(180 65% 60% / 0.75), transparent 70%)',
                mixBlendMode: 'screen',
              }}
              animate={{ y: [0, -28, 0], opacity: [0.25, 0.85, 0.25] }}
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

      {/* === Camada 3 · CONTEÚDO === */}
      <div className="relative z-10 grid lg:grid-cols-[minmax(0,1fr)_360px] gap-8 lg:gap-12 p-6 md:p-10 items-center">
        {/* COLUNA TEXTO — painel de leitura sólido (resolve contraste) */}
        <div className="relative max-w-2xl">
          {/* Painel de leitura: garante AAA mesmo se aurora vazar */}
          <div
            className="absolute -inset-x-4 -inset-y-3 lg:-inset-x-6 lg:-inset-y-4 rounded-2xl bg-card/80 backdrop-blur-md -z-10 lg:hidden"
            aria-hidden
          />

          {/* Eyebrow autoridade */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-wrap items-center gap-2 mb-4"
          >
            <Badge className="bg-amber-500/15 text-amber-800 dark:text-amber-200 border border-amber-500/50 text-[10px] px-2.5 py-1 font-semibold">
              <ShieldCheck className="inline h-3 w-3 mr-1" />
              Oxford Wellbeing Research × Indeed
            </Badge>
            <span className="text-[10px] text-muted-foreground font-medium">
              25M+ trabalhadores · 15 países · evidência peer-reviewed
            </span>
          </motion.div>

          {/* H1 dominante — sólido + acento gradiente compacto */}
          <motion.h1
            id="hero-h1"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-[1.05] tracking-tight"
          >
            Florescer{' '}
            <span
              className="bg-clip-text text-transparent inline-block"
              style={{
                backgroundImage:
                  'linear-gradient(120deg, hsl(180 70% 38%) 0%, hsl(170 75% 35%) 45%, hsl(35 95% 48%) 100%)',
                WebkitTextStroke: '0.5px transparent',
              }}
            >
              no Trabalho
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15 }}
            className="text-base md:text-lg text-foreground/80 mt-3 max-w-xl leading-relaxed"
          >
            12 caminhos baseados em ciência que transformam pessoas e organizações.
          </motion.p>

          {/* Quote manifesto rotativo · placa sólida com contraste AAA */}
          <div className="mt-5 inline-flex items-center min-h-[36px] max-w-full">
            <motion.div
              key={quoteIdx}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/40 dark:bg-amber-400/10 dark:border-amber-300/30"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-600 dark:text-amber-300 shrink-0" />
              <p className="text-sm italic font-semibold text-amber-900 dark:text-amber-100 leading-none">
                {QUOTES[quoteIdx]}
              </p>
            </motion.div>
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
              className="bg-gradient-to-r from-primary to-teal-700 hover:from-teal-700 hover:to-primary text-primary-foreground shadow-lg shadow-primary/30 h-12 px-5 group font-semibold"
            >
              <Play className="h-4 w-4 mr-2 group-hover:scale-110 transition" />
              Conhecer o Método
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={onOpenMaestro}
              className="border-2 border-amber-500/70 hover:border-amber-500 bg-card hover:bg-amber-500/10 text-foreground h-12 px-5 group font-semibold"
            >
              <Sparkles className="h-4 w-4 mr-2 text-amber-600 dark:text-amber-300 group-hover:rotate-12 transition" />
              Falar com a MaestrIA
            </Button>
            <div className="flex items-center gap-2 px-4 h-12 rounded-md border border-amber-500/40 bg-amber-500/10">
              <Coins className="h-4 w-4 text-amber-600 dark:text-amber-300" />
              <div className="leading-tight">
                <p className="text-[10px] text-muted-foreground font-medium">Sua carteira</p>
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
            className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-7 pt-5 border-t border-border"
          >
            {PLAYBOOK_TOP_STATS.map((s) => (
              <div key={s.label} className="text-left">
                <p className="text-xl md:text-2xl font-bold text-foreground leading-tight">
                  {s.number}
                </p>
                <p className="text-[10px] text-muted-foreground leading-tight mt-0.5 font-medium">
                  {s.label}
                </p>
              </div>
            ))}
          </motion.div>
        </div>

        {/* COLUNA RETRATO — dimensão fixa = zero CLS */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="hidden lg:flex justify-center items-center w-[340px]"
          style={{ minHeight: 520 }}
        >
          <AvatarTrio />
        </motion.div>
      </div>
    </section>
  );
}
