/**
 * BentoStat — Apple-Health-like stat tile.
 * Variants for hero numbers, deltas, and sparkline-bearing tiles.
 * Composable inside the Diagnostics bento grid.
 */
import React from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion, safeTransition } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/utils';

interface BentoStatProps {
  label: string;
  value: React.ReactNode;
  /** Optional small leading icon. */
  icon?: React.ReactNode;
  /** Token for accent color (e.g. 'primary' | 'perma-p'). */
  accentToken?: string;
  /** Subtitle / unit text. */
  sublabel?: string;
  /** Trend delta vs previous (positive renders up arrow). */
  delta?: { value: number; label?: string; positiveIsGood?: boolean };
  /** Optional bottom slot — e.g. <EvolutionSparkline />. */
  footer?: React.ReactNode;
  /** Visual emphasis size: 'sm' | 'md' | 'lg' (default md). */
  size?: 'sm' | 'md' | 'lg';
  /** When true, fills the cell with a subtle gradient using accentToken. */
  gradientSurface?: boolean;
  className?: string;
  onClick?: () => void;
  ariaLabel?: string;
}

export const BentoStat: React.FC<BentoStatProps> = ({
  label,
  value,
  icon,
  accentToken = 'primary',
  sublabel,
  delta,
  footer,
  size = 'md',
  gradientSurface = false,
  className,
  onClick,
  ariaLabel,
}) => {
  const reduced = useReducedMotion();
  const valueClasses = {
    sm: 'text-2xl',
    md: 'text-3xl md:text-4xl',
    lg: 'text-4xl md:text-5xl',
  }[size];

  const isInteractive = !!onClick;
  // Mesmo conjunto de props nos dois casos; `type`/`onClick` só valem quando é botão.
  const Component = (isInteractive ? motion.button : motion.div) as typeof motion.button;
  const positiveIsGood = delta?.positiveIsGood ?? true;
  const deltaUp = (delta?.value ?? 0) > 0;
  const deltaIsGood = positiveIsGood ? deltaUp : !deltaUp;

  return (
    <Component
      type={isInteractive ? 'button' : undefined}
      onClick={onClick}
      whileHover={isInteractive && !reduced ? { y: -2 } : undefined}
      whileTap={isInteractive && !reduced ? { scale: 0.98 } : undefined}
      transition={safeTransition(reduced, { duration: 0.2 })}
      aria-label={ariaLabel}
      className={cn(
        'relative rounded-3xl border border-border bg-card p-5 md:p-6 text-left overflow-hidden',
        'transition-shadow duration-200',
        isInteractive && 'hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60',
        className
      )}
      style={
        gradientSurface
          ? {
              background: `radial-gradient(120% 80% at 0% 0%, hsl(var(--${accentToken}) / 0.18), transparent 60%), hsl(var(--card))`,
            }
          : undefined
      }
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground">
          {icon && (
            <span
              className="inline-flex items-center justify-center h-6 w-6 rounded-lg"
              style={{
                backgroundColor: `hsl(var(--${accentToken}) / 0.14)`,
                color: `hsl(var(--${accentToken}))`,
              }}
            >
              {icon}
            </span>
          )}
          <span>{label}</span>
        </div>
        {delta != null && (
          <span
            className="text-[11px] font-semibold tabular-nums px-2 py-0.5 rounded-full"
            style={{
              color: deltaIsGood ? `hsl(var(--perma-m))` : `hsl(var(--destructive))`,
              backgroundColor: deltaIsGood
                ? `hsl(var(--perma-m) / 0.12)`
                : `hsl(var(--destructive) / 0.12)`,
            }}
          >
            {deltaUp ? '↑' : '↓'} {Math.abs(delta.value).toFixed(1)}
            {delta.label && <span className="ml-1 opacity-70">{delta.label}</span>}
          </span>
        )}
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <span
          className={cn('font-bold leading-none tabular-nums', valueClasses)}
          style={{ color: `hsl(var(--foreground))` }}
        >
          {value}
        </span>
        {sublabel && (
          <span className="text-sm text-muted-foreground font-medium">{sublabel}</span>
        )}
      </div>

      {footer && <div className="mt-4">{footer}</div>}
    </Component>
  );
};

export default BentoStat;
