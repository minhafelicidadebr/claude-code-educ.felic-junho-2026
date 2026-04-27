/**
 * EvolutionSparkline — minimal SVG sparkline for tracking score over time.
 * Highlights latest point. Empty-state aware. Tokens HSL.
 */
import React, { useMemo } from 'react';

interface Point {
  date: string;
  value: number;
}

interface EvolutionSparklineProps {
  points: Point[];
  max?: number;
  colorToken?: string;
  width?: number;
  height?: number;
  className?: string;
  ariaLabel?: string;
}

export const EvolutionSparkline: React.FC<EvolutionSparklineProps> = ({
  points,
  max = 5,
  colorToken = 'primary',
  width = 240,
  height = 56,
  className,
  ariaLabel,
}) => {
  const padding = 4;
  const w = width - padding * 2;
  const h = height - padding * 2;

  const path = useMemo(() => {
    if (points.length === 0) return '';
    if (points.length === 1) {
      const x = padding + w / 2;
      const y = padding + h - (points[0].value / max) * h;
      return `M ${x} ${y} L ${x} ${y}`;
    }
    return points
      .map((p, i) => {
        const x = padding + (i / (points.length - 1)) * w;
        const y = padding + h - (Math.max(0, Math.min(max, p.value)) / max) * h;
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`;
      })
      .join(' ');
  }, [points, max, w, h]);

  if (points.length === 0) {
    return (
      <div
        className={`flex items-center justify-center text-[10px] text-muted-foreground italic ${className ?? ''}`}
        style={{ width, height }}
      >
        Sem histórico ainda
      </div>
    );
  }

  const last = points[points.length - 1];
  const lastX = padding + ((points.length - 1) / Math.max(1, points.length - 1)) * w;
  const lastY = padding + h - (last.value / max) * h;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      role="img"
      aria-label={
        ariaLabel ??
        `Evolução: ${points.length} ponto(s), último valor ${last.value.toFixed(1)} de ${max}`
      }
    >
      <defs>
        <linearGradient id={`spark-${colorToken}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={`hsl(var(--${colorToken}) / 0.35)`} />
          <stop offset="100%" stopColor={`hsl(var(--${colorToken}) / 0)`} />
        </linearGradient>
      </defs>
      {/* Area fill */}
      {points.length > 1 && (
        <path
          d={`${path} L ${padding + w} ${padding + h} L ${padding} ${padding + h} Z`}
          fill={`url(#spark-${colorToken})`}
        />
      )}
      {/* Line */}
      <path
        d={path}
        fill="none"
        stroke={`hsl(var(--${colorToken}))`}
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Last point highlight */}
      <circle
        cx={lastX}
        cy={lastY}
        r={3}
        fill={`hsl(var(--${colorToken}))`}
        stroke="hsl(var(--background))"
        strokeWidth={1.25}
      />
    </svg>
  );
};

export default EvolutionSparkline;
