import React from 'react';
import { motion } from 'framer-motion';
import { Dna, Target, Zap, Sparkles } from 'lucide-react';

/**
 * HoloWellbeingDeck — Projeção holográfica da "Fórmula da Felicidade"
 * (Sonja Lyubomirsky, UC Riverside).
 * Card premium com visualização de dados animada, efeitos de scanline,
 * chromatic noise, halos, partículas e barras/gauge em tempo real.
 */
export const HoloWellbeingDeck: React.FC = () => {
  const rows = [
    {
      icon: Dna,
      label: 'GENÉTICA',
      value: 50,
      description: 'Ponto de ajuste biológico (Fixo)',
      tone: 'primary' as const,
      accent: 'hsl(var(--primary))',
    },
    {
      icon: Target,
      label: 'CIRCUNSTÂNCIAS',
      value: 10,
      description: 'Status, dinheiro, casa.',
      tone: 'warn' as const,
      accent: '#f59e0b',
    },
    {
      icon: Zap,
      label: 'AÇÕES INTENCIONAIS',
      value: 40,
      description:
        'É aqui que o game atua: construção de hábitos cientificamente comprovados que elevam a felicidade aplicados com consciência.',
      tone: 'accent' as const,
      accent: 'hsl(var(--accent))',
      highlight: 'SEU PODER: 40%',
    },
  ];

  return (
    <div className="relative w-full select-none">
      {/* Ambient halos */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,hsl(var(--primary)/0.35),transparent_60%)] blur-2xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_90%,hsl(var(--accent)/0.4),transparent_55%)] blur-3xl" />
      </div>

      {/* Floating particles behind card */}
      <div aria-hidden className="pointer-events-none absolute -inset-6 overflow-hidden">
        {Array.from({ length: 14 }).map((_, i) => {
          const left = (i * 37) % 100;
          const delay = (i * 0.4) % 5;
          return (
            <motion.span
              key={i}
              className="absolute h-1 w-1 rounded-full bg-primary/70 shadow-[0_0_8px_hsl(var(--primary))]"
              style={{ left: `${left}%`, bottom: 0 }}
              animate={{ y: [0, -320], opacity: [0, 1, 0] }}
              transition={{ duration: 6, delay, repeat: Infinity, ease: 'easeOut' }}
            />
          );
        })}
      </div>

      {/* Holo card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative overflow-hidden rounded-[2rem] border border-primary/30 bg-gradient-to-br from-background/70 via-background/40 to-background/70 backdrop-blur-xl shadow-[0_0_80px_-20px_hsl(var(--primary)/0.6)]"
      >
        {/* Scanlines */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-25 mix-blend-screen"
          style={{
            backgroundImage:
              'repeating-linear-gradient(180deg, hsl(var(--primary)/0.18) 0px, hsl(var(--primary)/0.18) 1px, transparent 2px, transparent 4px)',
            animation: 'holoScan 6s linear infinite',
          }}
        />
        {/* Chromatic noise */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-20 mix-blend-overlay"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.1 0 0 0 0 0.85 0 0 0 0 0.78 0 0 0 0.6 0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>\")",
          }}
        />
        {/* Sweeping holo shimmer */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(115deg, transparent 40%, hsl(var(--primary)/0.18) 50%, transparent 60%)',
          }}
          animate={{ x: ['-100%', '100%'] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
        />

        <div className="relative p-6 md:p-8">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <motion.h3
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="text-2xl md:text-3xl font-bold text-foreground drop-shadow-[0_0_12px_hsl(var(--primary)/0.6)]"
              >
                Fórmula da Felicidade
              </motion.h3>
              <p className="text-[11px] md:text-xs font-mono tracking-[0.2em] text-muted-foreground mt-1">
                SONJA LYUBOMIRSKY (UC RIVERSIDE)
              </p>
            </div>
            <motion.div
              animate={{ rotate: [0, 8, -8, 0], scale: [1, 1.05, 1] }}
              transition={{ duration: 5, repeat: Infinity }}
              className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary/30 to-accent/30 border border-primary/40 shadow-[0_0_24px_-4px_hsl(var(--primary))]"
            >
              <Sparkles className="h-6 w-6 text-primary drop-shadow-[0_0_8px_hsl(var(--primary))]" />
            </motion.div>
          </div>

          {/* Rows */}
          <div className="space-y-4">
            {rows.map((row, idx) => {
              const Icon = row.icon;
              return (
                <motion.div
                  key={row.label}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + idx * 0.15, duration: 0.6 }}
                  className="relative rounded-2xl border border-border/40 bg-background/30 backdrop-blur-md p-4 overflow-hidden"
                  style={{ boxShadow: `inset 0 0 24px -8px ${row.accent}55` }}
                >
                  {/* Row scan glow */}
                  <motion.div
                    aria-hidden
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background: `linear-gradient(90deg, transparent, ${row.accent}22, transparent)`,
                    }}
                    animate={{ x: ['-100%', '100%'] }}
                    transition={{ duration: 4 + idx, repeat: Infinity, ease: 'linear' }}
                  />

                  <div className="relative flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Icon
                        className="h-4 w-4"
                        style={{
                          color: row.accent,
                          filter: `drop-shadow(0 0 6px ${row.accent})`,
                        }}
                      />
                      <span
                        className="text-xs md:text-sm font-bold tracking-[0.15em]"
                        style={{ color: row.accent }}
                      >
                        {row.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {row.highlight && (
                        <motion.span
                          animate={{ opacity: [0.7, 1, 0.7] }}
                          transition={{ duration: 2, repeat: Infinity }}
                          className="text-[10px] font-mono px-2 py-0.5 rounded-full border"
                          style={{
                            color: row.accent,
                            borderColor: `${row.accent}66`,
                            background: `${row.accent}15`,
                          }}
                        >
                          {row.highlight}
                        </motion.span>
                      )}
                      <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 + idx * 0.15 }}
                        className="font-mono font-bold text-lg tabular-nums"
                        style={{
                          color: row.accent,
                          textShadow: `0 0 12px ${row.accent}`,
                        }}
                      >
                        {row.value}%
                      </motion.span>
                    </div>
                  </div>

                  {/* Animated progress bar */}
                  <div className="relative h-1.5 rounded-full bg-background/60 overflow-hidden mb-3">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${row.value}%` }}
                      transition={{ delay: 0.4 + idx * 0.15, duration: 1.2, ease: 'easeOut' }}
                      className="absolute inset-y-0 left-0 rounded-full"
                      style={{
                        background: `linear-gradient(90deg, ${row.accent}, ${row.accent}88)`,
                        boxShadow: `0 0 12px ${row.accent}`,
                      }}
                    />
                    <motion.div
                      className="absolute inset-y-0 w-8 bg-white/40 blur-sm"
                      animate={{ x: ['-32px', `${row.value * 3}px`] }}
                      transition={{
                        duration: 2.5,
                        repeat: Infinity,
                        delay: 1 + idx * 0.3,
                        ease: 'easeInOut',
                      }}
                    />
                  </div>

                  <p className="relative text-xs md:text-sm text-muted-foreground leading-relaxed">
                    {row.description}
                  </p>
                </motion.div>
              );
            })}
          </div>

          {/* Footer ticker */}
          <div className="mt-6 flex items-center justify-between text-[10px] font-mono tracking-[0.25em] text-primary/70">
            <motion.span
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="flex items-center gap-1.5"
            >
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_8px_hsl(var(--primary))]" />
              LIVE • HOLO ENGINE
            </motion.span>
            <span>Σ = 100%</span>
          </div>
        </div>

        {/* Corner brackets */}
        {[
          'top-3 left-3 border-l-2 border-t-2',
          'top-3 right-3 border-r-2 border-t-2',
          'bottom-3 left-3 border-l-2 border-b-2',
          'bottom-3 right-3 border-r-2 border-b-2',
        ].map((cls) => (
          <div
            key={cls}
            aria-hidden
            className={`pointer-events-none absolute h-4 w-4 border-primary/70 ${cls}`}
          />
        ))}

        {/* Edge vignette */}
        <div className="pointer-events-none absolute inset-0 rounded-[2rem] shadow-[inset_0_0_80px_-10px_hsl(var(--primary)/0.4)]" />
      </motion.div>

      <style>{`
        @keyframes holoScan {
          0% { background-position-y: 0; }
          100% { background-position-y: 200px; }
        }
      `}</style>
    </div>
  );
};

export default HoloWellbeingDeck;
