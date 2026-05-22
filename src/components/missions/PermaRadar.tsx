import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { PERMA_CONFIG } from '@/lib/gamification-data';
import { Sparkles } from 'lucide-react';

interface PermaRadarProps {
  breakdown: Record<string, number>;
  onPillarClick?: (key: string) => void;
}

const KEYS = ['P', 'E', 'R', 'M', 'A', 'V'] as const;

/** Hexagonal radar in SVG — accessible, responsive, click-to-filter. */
export const PermaRadar: React.FC<PermaRadarProps> = ({ breakdown, onPillarClick }) => {
  const max = Math.max(3, ...KEYS.map((k) => breakdown[k] || 0));

  const points = useMemo(() => {
    return KEYS.map((k, i) => {
      const angle = (Math.PI * 2 * i) / 6 - Math.PI / 2;
      const value = (breakdown[k] || 0) / max;
      const r = 40 * value;
      return {
        key: k,
        x: 50 + Math.cos(angle) * r,
        y: 50 + Math.sin(angle) * r,
        labelX: 50 + Math.cos(angle) * 48,
        labelY: 50 + Math.sin(angle) * 48,
        value: breakdown[k] || 0,
      };
    });
  }, [breakdown, max]);

  const polygon = points.map((p) => `${p.x},${p.y}`).join(' ');

  // Weakest pillar insight
  const weakest = useMemo(() => {
    let min = Infinity;
    let key: string = 'M';
    KEYS.forEach((k) => {
      const v = breakdown[k] || 0;
      if (v < min) {
        min = v;
        key = k;
      }
    });
    return PERMA_CONFIG[key];
  }, [breakdown]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-[1fr,auto] gap-4 items-center">
      <div className="relative aspect-square max-w-[280px] mx-auto w-full">
        <svg viewBox="0 0 100 100" className="w-full h-full" role="img" aria-label="Radar PERMA+V">
          {/* Concentric rings */}
          {[1, 0.75, 0.5, 0.25].map((s) => (
            <polygon
              key={s}
              points={KEYS.map((_, i) => {
                const a = (Math.PI * 2 * i) / 6 - Math.PI / 2;
                return `${50 + Math.cos(a) * 40 * s},${50 + Math.sin(a) * 40 * s}`;
              }).join(' ')}
              fill="none"
              stroke="hsl(var(--border))"
              strokeWidth="0.3"
            />
          ))}
          {/* Axes */}
          {KEYS.map((_, i) => {
            const a = (Math.PI * 2 * i) / 6 - Math.PI / 2;
            return (
              <line
                key={i}
                x1="50" y1="50"
                x2={50 + Math.cos(a) * 40} y2={50 + Math.sin(a) * 40}
                stroke="hsl(var(--border))"
                strokeWidth="0.3"
              />
            );
          })}

          {/* Filled shape */}
          <motion.polygon
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            style={{ transformOrigin: '50px 50px' }}
            points={polygon}
            fill="hsl(var(--primary) / 0.25)"
            stroke="hsl(var(--primary))"
            strokeWidth="0.6"
          />

          {/* Vertex dots */}
          {points.map((p) => (
            <circle key={p.key} cx={p.x} cy={p.y} r="1.4" fill="hsl(var(--primary))" />
          ))}

          {/* Labels */}
          {points.map((p) => {
            const cfg = PERMA_CONFIG[p.key];
            return (
              <g
                key={`l-${p.key}`}
                onClick={() => onPillarClick?.(p.key)}
                style={{ cursor: onPillarClick ? 'pointer' : undefined }}
              >
                <text
                  x={p.labelX} y={p.labelY}
                  textAnchor="middle" dominantBaseline="middle"
                  className={`fill-current ${cfg.color}`}
                  style={{ fontSize: 5, fontWeight: 800 }}
                >
                  {p.key}
                </text>
                <text
                  x={p.labelX} y={p.labelY + 5}
                  textAnchor="middle" dominantBaseline="middle"
                  fill="hsl(var(--muted-foreground))"
                  style={{ fontSize: 2.6 }}
                >
                  {p.value}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="space-y-3 min-w-0">
        <div className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5" /> Insight adaptativo
        </div>
        <div className="rounded-xl border border-border bg-secondary/30 p-3">
          <div className="text-xs text-muted-foreground mb-1">Pilar para fortalecer:</div>
          <div className={`text-sm font-bold ${weakest.color}`}>{weakest.label}</div>
          <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
            Foque hoje em uma missão deste pilar para equilibrar seu florescimento PERMA+V.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {KEYS.map((k) => {
            const cfg = PERMA_CONFIG[k];
            return (
              <button
                key={k}
                onClick={() => onPillarClick?.(k)}
                aria-label={`Filtrar por ${cfg.label}`}
                className={`min-h-9 rounded-lg ${cfg.bgColor} ${cfg.color} text-[10px] font-bold transition-transform hover:scale-105`}
              >
                {k} · {breakdown[k] || 0}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default PermaRadar;
