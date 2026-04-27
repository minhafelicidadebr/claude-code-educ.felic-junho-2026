/**
 * RadialGauge — semicircular score gauge ("Apple Health activity"-style).
 * Use for overall scores (0..max). Includes color-coded zones based on value.
 * Tokens are HSL semantic; gauge palette opt-in via `palette` prop.
 */
import React from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion, safeTransition } from '@/hooks/useReducedMotion';

interface RadialGaugeProps {
  value: number;
  max?: number;
  label?: string;
  sublabel?: string;
  /** Token name e.g. 'primary' | 'perma-p'. Used as the active arc color. */
  colorToken?: string;
  /** Optional zone thresholds (sorted asc) used to pick the color from `palette`. */
  zones?: number[];
  /** Color tokens parallel to `zones`; final entry covers >= last threshold. */
  palette?: string[];
  size?: number;
  className?: string;
}

const STROKE = 14;

export const RadialGauge: React.FC<RadialGaugeProps> = ({
  value,
  max = 5,
  label,
  sublabel,
  colorToken,
  zones,
  palette,
  size = 220,
  className,
}) => {
  const reduced = useReducedMotion();
  const radius = 80;
  const circumference = Math.PI * radius;
  const clamped = Math.max(0, Math.min(max, value));
  const pct = clamped / max;

  // Choose color by zone if provided
  let activeColor = colorToken ?? 'primary';
  if (zones && palette) {
    let idx = 0;
    for (let i = 0; i < zones.length; i++) if (clamped >= zones[i]) idx = i + 1;
    activeColor = palette[Math.min(idx, palette.length - 1)] ?? activeColor;
  }

  const dash = circumference * pct;

  return (
    <div className={className} style={{ width: size, maxWidth: '100%' }}>
      <svg
        viewBox="0 0 200 120"
        className="w-full h-auto"
        role="img"
        aria-label={`${label ?? 'Pontuação'}: ${clamped.toFixed(1)} de ${max}`}
      >
        {/* Track */}
        <path
          d="M20,100 A80,80 0 0 1 180,100"
          fill="none"
          stroke="hsl(var(--border))"
          strokeWidth={STROKE}
          strokeLinecap="round"
          opacity={0.7}
        />
        {/* Active arc */}
        <motion.path
          d="M20,100 A80,80 0 0 1 180,100"
          fill="none"
          stroke={`hsl(var(--${activeColor}))`}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
          initial={reduced ? false : { strokeDasharray: `0 ${circumference}` }}
          animate={{ strokeDasharray: `${dash} ${circumference}` }}
          transition={safeTransition(reduced, { duration: 0.9, ease: [0.22, 1, 0.36, 1] })}
        />
        {/* Value text */}
        <text
          x={100}
          y={88}
          textAnchor="middle"
          fill="hsl(var(--foreground))"
          fontSize={38}
          fontWeight={700}
          style={{ fontVariantNumeric: 'tabular-nums' }}
        >
          {clamped.toFixed(1)}
        </text>
        <text
          x={100}
          y={108}
          textAnchor="middle"
          fill="hsl(var(--muted-foreground))"
          fontSize={11}
          fontWeight={600}
          style={{ letterSpacing: 1.5, textTransform: 'uppercase' }}
        >
          /{max}
        </text>
      </svg>
      {(label || sublabel) && (
        <div className="text-center mt-2">
          {label && <p className="text-sm font-semibold text-foreground">{label}</p>}
          {sublabel && <p className="text-xs text-muted-foreground">{sublabel}</p>}
        </div>
      )}
    </div>
  );
};

export default RadialGauge;
