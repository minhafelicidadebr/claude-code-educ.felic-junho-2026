/**
 * BenchmarkBar — horizontal bar with score, optional benchmark marker and zone bands.
 * Apple-Health-like clean bar with tabular numerics, tokens HSL.
 */
import React from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion, safeTransition } from '@/hooks/useReducedMotion';

interface Zone {
  /** Upper bound of zone (exclusive of next). 0..max. */
  to: number;
  /** Token for fill color, e.g. 'destructive' | 'perma-p'. */
  token: string;
}

interface BenchmarkBarProps {
  label: string;
  value: number;
  max?: number;
  benchmark?: number;
  benchmarkLabel?: string;
  /** Optional zones rendered as faint banded background. */
  zones?: Zone[];
  /** Color of the value bar. Falls back to zone color or 'primary'. */
  colorToken?: string;
  /** Optional small icon. */
  icon?: React.ReactNode;
  /** Optional badge text (e.g. classification). */
  badge?: { text: string; token: string };
  className?: string;
}

export const BenchmarkBar: React.FC<BenchmarkBarProps> = ({
  label,
  value,
  max = 5,
  benchmark,
  benchmarkLabel = 'Benchmark',
  zones,
  colorToken,
  icon,
  badge,
  className,
}) => {
  const reduced = useReducedMotion();
  const clamped = Math.max(0, Math.min(max, value));
  const pct = (clamped / max) * 100;
  const benchPct = benchmark != null ? (Math.max(0, Math.min(max, benchmark)) / max) * 100 : null;

  // Resolve color from zones if not explicit
  let resolvedColor = colorToken ?? 'primary';
  if (!colorToken && zones) {
    for (const z of zones) {
      if (clamped <= z.to) {
        resolvedColor = z.token;
        break;
      }
    }
  }

  return (
    <div className={className}>
      <div className="flex items-center justify-between mb-2 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {icon && <span className="text-muted-foreground shrink-0">{icon}</span>}
          <span className="text-sm font-medium text-foreground truncate">{label}</span>
          {badge && (
            <span
              className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shrink-0"
              style={{
                backgroundColor: `hsl(var(--${badge.token}) / 0.18)`,
                color: `hsl(var(--${badge.token}))`,
              }}
            >
              {badge.text}
            </span>
          )}
        </div>
        <span className="text-sm font-bold text-foreground tabular-nums shrink-0">
          {clamped.toFixed(1)}
          <span className="text-muted-foreground font-medium">/{max}</span>
        </span>
      </div>

      <div className="relative h-3 rounded-full bg-muted/40 overflow-hidden">
        {/* Zones background */}
        {zones && (
          <div className="absolute inset-0 flex">
            {zones.map((z, i) => {
              const prev = i === 0 ? 0 : zones[i - 1].to;
              const widthPct = ((z.to - prev) / max) * 100;
              return (
                <div
                  key={i}
                  style={{
                    width: `${widthPct}%`,
                    backgroundColor: `hsl(var(--${z.token}) / 0.08)`,
                  }}
                />
              );
            })}
          </div>
        )}

        {/* Value bar */}
        <motion.div
          className="absolute top-0 left-0 h-full rounded-full"
          style={{ backgroundColor: `hsl(var(--${resolvedColor}))` }}
          initial={reduced ? false : { width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={safeTransition(reduced, { duration: 0.7, ease: [0.22, 1, 0.36, 1] })}
        />

        {/* Benchmark marker */}
        {benchPct != null && (
          <div
            className="absolute top-1/2 -translate-y-1/2 h-5 w-0.5 bg-foreground/70"
            style={{ left: `${benchPct}%` }}
            aria-label={`${benchmarkLabel}: ${benchmark!.toFixed(1)}`}
            title={`${benchmarkLabel}: ${benchmark!.toFixed(1)}`}
          />
        )}
      </div>
    </div>
  );
};

export default BenchmarkBar;
