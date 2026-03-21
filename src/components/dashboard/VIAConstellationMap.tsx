// ============================================
// VIA Constellation Map — Galáxia de Forças Coletivas
// ============================================

import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Sparkles } from 'lucide-react';

const VIA_PERMA_MAPPING: Record<string, { pillar: string; color: string }> = {
  gratitude: { pillar: 'P', color: 'hsl(var(--perma-p))' },
  hope: { pillar: 'P', color: 'hsl(var(--perma-p))' },
  humor: { pillar: 'P', color: 'hsl(var(--perma-p))' },
  zest: { pillar: 'P', color: 'hsl(var(--perma-p))' },
  curiosity: { pillar: 'E', color: 'hsl(var(--perma-e))' },
  creativity: { pillar: 'E', color: 'hsl(var(--perma-e))' },
  perseverance: { pillar: 'E', color: 'hsl(var(--perma-e))' },
  love_of_learning: { pillar: 'E', color: 'hsl(var(--perma-e))' },
  love: { pillar: 'R', color: 'hsl(var(--perma-r))' },
  kindness: { pillar: 'R', color: 'hsl(var(--perma-r))' },
  teamwork: { pillar: 'R', color: 'hsl(var(--perma-r))' },
  social_intelligence: { pillar: 'R', color: 'hsl(var(--perma-r))' },
  meaning: { pillar: 'M', color: 'hsl(var(--perma-m))' },
  spirituality: { pillar: 'M', color: 'hsl(var(--perma-m))' },
  leadership: { pillar: 'M', color: 'hsl(var(--perma-m))' },
  fairness: { pillar: 'M', color: 'hsl(var(--perma-m))' },
  bravery: { pillar: 'A', color: 'hsl(var(--perma-a))' },
  honesty: { pillar: 'A', color: 'hsl(var(--perma-a))' },
  prudence: { pillar: 'A', color: 'hsl(var(--perma-a))' },
  self_regulation: { pillar: 'A', color: 'hsl(var(--perma-a))' },
  forgiveness: { pillar: 'V', color: 'hsl(var(--perma-v))' },
  humility: { pillar: 'V', color: 'hsl(var(--perma-v))' },
  judgment: { pillar: 'V', color: 'hsl(var(--perma-v))' },
  perspective: { pillar: 'V', color: 'hsl(var(--perma-v))' },
};

const VIA_LABELS_PT: Record<string, string> = {
  gratitude: 'Gratidão', hope: 'Esperança', humor: 'Humor', zest: 'Vitalidade',
  curiosity: 'Curiosidade', creativity: 'Criatividade', perseverance: 'Perseverança', love_of_learning: 'Amor ao saber',
  love: 'Amor', kindness: 'Bondade', teamwork: 'Trabalho em equipe', social_intelligence: 'Inteligência social',
  meaning: 'Propósito', spirituality: 'Espiritualidade', leadership: 'Liderança', fairness: 'Justiça',
  bravery: 'Coragem', honesty: 'Honestidade', prudence: 'Prudência', self_regulation: 'Autocontrole',
  forgiveness: 'Perdão', humility: 'Humildade', judgment: 'Julgamento', perspective: 'Perspectiva',
};

interface VIAConstellationMapProps {
  strengthsData?: Record<string, number>; // strength_key -> frequency count
  userStrengths?: string[];
  totalStudents?: number;
}

export const VIAConstellationMap: React.FC<VIAConstellationMapProps> = ({
  strengthsData = {},
  userStrengths = [],
  totalStudents = 1,
}) => {
  const [hoveredStrength, setHoveredStrength] = useState<string | null>(null);

  const constellationNodes = useMemo(() => {
    const allStrengths = Object.keys(VIA_PERMA_MAPPING);
    const centerX = 250;
    const centerY = 200;

    return allStrengths.map((key, idx) => {
      const angle = (idx / allStrengths.length) * Math.PI * 2 - Math.PI / 2;
      const pillarIdx = ['P', 'E', 'R', 'M', 'A', 'V'].indexOf(VIA_PERMA_MAPPING[key].pillar);
      const ringRadius = 80 + (pillarIdx % 3) * 40;

      const count = strengthsData[key] || 0;
      const pct = totalStudents > 0 ? (count / totalStudents) * 100 : 0;
      const radius = Math.max(6, Math.min(30, 6 + pct * 0.5));

      return {
        key,
        label: VIA_LABELS_PT[key] || key,
        cx: centerX + Math.cos(angle) * ringRadius,
        cy: centerY + Math.sin(angle) * ringRadius,
        radius,
        color: VIA_PERMA_MAPPING[key].color,
        pillar: VIA_PERMA_MAPPING[key].pillar,
        count,
        pct: Math.round(pct),
        isUserStrength: userStrengths.includes(key),
      };
    });
  }, [strengthsData, userStrengths, totalStudents]);

  const hasData = Object.values(strengthsData).some(v => v > 0);

  if (!hasData) {
    return (
      <div className="bg-card rounded-2xl border border-border p-6 text-center">
        <Sparkles className="h-8 w-8 text-primary/40 mx-auto mb-3" />
        <h3 className="font-bold text-foreground text-sm mb-1">Constelação de Forças</h3>
        <p className="text-xs text-muted-foreground">
          Complete o diagnóstico VIA para ver as forças da sua turma.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-2xl border border-border p-4 relative">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-bold text-foreground flex items-center gap-2 text-sm">
          <Sparkles className="h-4 w-4 text-primary" />
          Constelação de Forças VIA
        </h3>
        <div className="flex gap-1.5">
          {['P', 'E', 'R', 'M', 'A', 'V'].map(p => (
            <Badge key={p} variant="outline" className="text-[9px] px-1.5"
              style={{ borderColor: `hsl(var(--perma-${p.toLowerCase()}))`, color: `hsl(var(--perma-${p.toLowerCase()}))` }}>
              {p}
            </Badge>
          ))}
        </div>
      </div>

      <svg viewBox="0 0 500 400" className="w-full h-auto">
        {/* Background glow */}
        <defs>
          <radialGradient id="constellation-glow">
            <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.05" />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="250" cy="200" r="180" fill="url(#constellation-glow)" />

        {/* Connection lines */}
        {constellationNodes.filter(n => n.count > 0).map((node) => (
          <line key={`line-${node.key}`}
            x1="250" y1="200" x2={node.cx} y2={node.cy}
            stroke={node.color} strokeOpacity={0.1} strokeWidth={1}
          />
        ))}

        {/* Nodes */}
        {constellationNodes.map((node) => (
          <g key={node.key}
            onMouseEnter={() => setHoveredStrength(node.key)}
            onMouseLeave={() => setHoveredStrength(null)}
            className="cursor-pointer"
          >
            {/* Glow for user strengths */}
            {node.isUserStrength && (
              <circle cx={node.cx} cy={node.cy} r={node.radius + 6}
                fill="white" fillOpacity={0.15}
              />
            )}

            <motion.circle
              cx={node.cx} cy={node.cy}
              r={node.count > 0 ? node.radius : 4}
              fill={node.color}
              fillOpacity={node.count > 0 ? 0.6 : 0.15}
              stroke={node.color}
              strokeWidth={hoveredStrength === node.key ? 2 : 0.5}
              strokeOpacity={0.8}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: Math.random() * 0.5, type: 'spring' }}
            />

            {/* Label for larger nodes */}
            {node.count > 0 && node.radius > 12 && (
              <text
                x={node.cx} y={node.cy + node.radius + 12}
                textAnchor="middle"
                fill="hsl(var(--muted-foreground))"
                fontSize="8"
              >
                {node.label}
              </text>
            )}
          </g>
        ))}

        {/* Tooltip */}
        {hoveredStrength && (() => {
          const node = constellationNodes.find(n => n.key === hoveredStrength);
          if (!node) return null;
          return (
            <g>
              <rect
                x={Math.min(node.cx - 60, 380)} y={node.cy - 45}
                width="120" height="35" rx="6"
                fill="hsl(var(--card))" stroke="hsl(var(--border))" strokeWidth="1"
              />
              <text x={Math.min(node.cx, 440)} y={node.cy - 30}
                textAnchor="middle" fill="hsl(var(--foreground))" fontSize="9" fontWeight="bold">
                {node.label}
              </text>
              <text x={Math.min(node.cx, 440)} y={node.cy - 18}
                textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="8">
                {node.pct}% da turma · {node.pillar}
              </text>
            </g>
          );
        })()}
      </svg>
    </div>
  );
};
