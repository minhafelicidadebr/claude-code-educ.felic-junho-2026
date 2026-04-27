/**
 * RadarPremium — Apple-Health-style radar chart for multi-dimensional scores.
 *
 * Design intent (Tree-of-Thoughts synthesis):
 *  - Branch A "Editorial clarity": single-color polygon, generous negative space,
 *    legible angular labels, subtle grid (1px @ border token).
 *  - Branch B "Data storytelling": animated polygon reveal (300ms),
 *    optional benchmark overlay (dashed) and per-vertex value chips.
 *  - Chosen synthesis: A + optional benchmark from B (toggle), reduced-motion safe.
 *
 * Accessibility: WCAG 2.1 AA — `role="img"` with computed `aria-label`,
 * keyboard focus on each vertex (tabindex), respects prefers-reduced-motion.
 * All colors via HSL semantic tokens.
 */
import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion, safeTransition } from '@/hooks/useReducedMotion';

export interface RadarDatum {
  /** Short label rendered at the vertex (max ~10 chars). */
  label: string;
  /** Full label for a11y. */
  fullLabel?: string;
  /** Value 0..max. */
  value: number;
  /** Optional benchmark value (0..max) for comparison. */
  benchmark?: number;
}

interface RadarPremiumProps {
  data: RadarDatum[];
  /** Maximum scale (default 5). */
  max?: number;
  /** Number of concentric grid rings. */
  rings?: number;
  /** Polygon fill token (HSL var name without `var()` wrapper, e.g. 'primary'). */
  colorToken?: string;
  /** Optional benchmark polygon color token. */
  benchmarkToken?: string;
  /** Optional center caption (e.g. overall score). */
  centerLabel?: string;
  centerSubLabel?: string;
  /** Show value chip near each vertex. */
  showVertexValues?: boolean;
  /** Render size (px). The viewBox is fixed; CSS scales. */
  size?: number;
  className?: string;
  ariaLabel?: string;
}

const VIEWBOX = 320;
const CENTER = VIEWBOX / 2;
const RADIUS = 120;

const polarToCartesian = (angle: number, radius: number) => ({
  x: CENTER + radius * Math.cos(angle),
  y: CENTER + radius * Math.sin(angle),
});

export const RadarPremium: React.FC<RadarPremiumProps> = ({
  data,
  max = 5,
  rings = 4,
  colorToken = 'primary',
  benchmarkToken = 'muted-foreground',
  centerLabel,
  centerSubLabel,
  showVertexValues = true,
  size = 320,
  className,
  ariaLabel,
}) => {
  const reduced = useReducedMotion();
  const n = data.length;

  const angles = useMemo(
    () => data.map((_, i) => (-Math.PI / 2) + (i * (2 * Math.PI)) / n),
    [data, n]
  );

  const polygonPoints = useMemo(() => {
    return data
      .map((d, i) => {
        const r = (Math.max(0, Math.min(max, d.value)) / max) * RADIUS;
        const { x, y } = polarToCartesian(angles[i], r);
        return `${x.toFixed(2)},${y.toFixed(2)}`;
      })
      .join(' ');
  }, [data, angles, max]);

  const benchmarkPoints = useMemo(() => {
    if (!data.some((d) => d.benchmark != null)) return null;
    return data
      .map((d, i) => {
        const v = d.benchmark ?? 0;
        const r = (Math.max(0, Math.min(max, v)) / max) * RADIUS;
        const { x, y } = polarToCartesian(angles[i], r);
        return `${x.toFixed(2)},${y.toFixed(2)}`;
      })
      .join(' ');
  }, [data, angles, max]);

  const computedAria =
    ariaLabel ??
    `Gráfico radar com ${n} dimensões: ${data
      .map((d) => `${d.fullLabel ?? d.label} ${d.value.toFixed(1)} de ${max}`)
      .join('; ')}`;

  return (
    <div className={className} style={{ width: size, maxWidth: '100%' }}>
      <svg
        viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`}
        role="img"
        aria-label={computedAria}
        className="w-full h-auto"
      >
        <defs>
          <radialGradient id="radar-fill-grad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={`hsl(var(--${colorToken}) / 0.55)`} />
            <stop offset="100%" stopColor={`hsl(var(--${colorToken}) / 0.15)`} />
          </radialGradient>
        </defs>

        {/* Concentric rings */}
        {Array.from({ length: rings }).map((_, i) => {
          const r = RADIUS * ((i + 1) / rings);
          return (
            <circle
              key={`ring-${i}`}
              cx={CENTER}
              cy={CENTER}
              r={r}
              fill="none"
              stroke="hsl(var(--border))"
              strokeWidth={i === rings - 1 ? 1.25 : 0.75}
              strokeOpacity={0.6}
            />
          );
        })}

        {/* Spokes */}
        {angles.map((a, i) => {
          const { x, y } = polarToCartesian(a, RADIUS);
          return (
            <line
              key={`spoke-${i}`}
              x1={CENTER}
              y1={CENTER}
              x2={x}
              y2={y}
              stroke="hsl(var(--border))"
              strokeOpacity={0.45}
              strokeWidth={0.75}
            />
          );
        })}

        {/* Benchmark polygon (dashed) */}
        {benchmarkPoints && (
          <polygon
            points={benchmarkPoints}
            fill="none"
            stroke={`hsl(var(--${benchmarkToken}))`}
            strokeOpacity={0.55}
            strokeDasharray="4 4"
            strokeWidth={1.25}
          />
        )}

        {/* Score polygon */}
        <motion.polygon
          points={polygonPoints}
          fill="url(#radar-fill-grad)"
          stroke={`hsl(var(--${colorToken}))`}
          strokeWidth={2}
          strokeLinejoin="round"
          initial={reduced ? false : { scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={safeTransition(reduced, { duration: 0.45, ease: [0.22, 1, 0.36, 1] })}
          style={{ transformOrigin: `${CENTER}px ${CENTER}px` }}
        />

        {/* Vertex dots + value chips */}
        {data.map((d, i) => {
          const r = (Math.max(0, Math.min(max, d.value)) / max) * RADIUS;
          const dot = polarToCartesian(angles[i], r);
          const labelPos = polarToCartesian(angles[i], RADIUS + 22);
          const chipPos = polarToCartesian(angles[i], RADIUS + 42);
          return (
            <g key={`vertex-${i}`} tabIndex={0} aria-label={`${d.fullLabel ?? d.label}: ${d.value.toFixed(1)}`}>
              <circle
                cx={dot.x}
                cy={dot.y}
                r={3.5}
                fill={`hsl(var(--${colorToken}))`}
                stroke="hsl(var(--background))"
                strokeWidth={1.5}
              />
              <text
                x={labelPos.x}
                y={labelPos.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="hsl(var(--foreground))"
                fontSize={11}
                fontWeight={600}
                style={{ letterSpacing: 0.2 }}
              >
                {d.label}
              </text>
              {showVertexValues && (
                <text
                  x={chipPos.x}
                  y={chipPos.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="hsl(var(--muted-foreground))"
                  fontSize={10}
                  fontWeight={500}
                >
                  {d.value.toFixed(1)}
                </text>
              )}
            </g>
          );
        })}

        {/* Center label */}
        {centerLabel && (
          <g>
            <text
              x={CENTER}
              y={CENTER - 4}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="hsl(var(--foreground))"
              fontSize={28}
              fontWeight={700}
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {centerLabel}
            </text>
            {centerSubLabel && (
              <text
                x={CENTER}
                y={CENTER + 16}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="hsl(var(--muted-foreground))"
                fontSize={10}
                fontWeight={600}
                style={{ letterSpacing: 1.5, textTransform: 'uppercase' }}
              >
                {centerSubLabel}
              </text>
            )}
          </g>
        )}
      </svg>
    </div>
  );
};

export default RadarPremium;
