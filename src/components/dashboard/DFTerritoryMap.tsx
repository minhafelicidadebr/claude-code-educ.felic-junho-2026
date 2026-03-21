// ============================================
// DF Territory Map — SVG Bubble Map das RAs do DF
// ============================================

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { MapPin } from 'lucide-react';

interface RAData {
  id: string;
  name: string;
  cx: number;
  cy: number;
  schoolCount: number;
  totalXp: number;
}

const RA_POSITIONS = [
  { id: 'plano-piloto', name: 'Plano Piloto', cx: 300, cy: 200 },
  { id: 'taguatinga', name: 'Taguatinga', cx: 165, cy: 275 },
  { id: 'ceilandia', name: 'Ceilândia', cx: 115, cy: 240 },
  { id: 'samambaia', name: 'Samambaia', cx: 140, cy: 320 },
  { id: 'gama', name: 'Gama', cx: 240, cy: 410 },
  { id: 'sobradinho', name: 'Sobradinho', cx: 340, cy: 100 },
  { id: 'planaltina', name: 'Planaltina', cx: 440, cy: 80 },
  { id: 'brazlandia', name: 'Brazlândia', cx: 80, cy: 140 },
  { id: 'santa-maria', name: 'Santa Maria', cx: 310, cy: 390 },
  { id: 'recanto-emas', name: 'Recanto das Emas', cx: 190, cy: 370 },
  { id: 'aguas-claras', name: 'Águas Claras', cx: 210, cy: 245 },
  { id: 'guara', name: 'Guará', cx: 250, cy: 260 },
  { id: 'lago-sul', name: 'Lago Sul', cx: 360, cy: 250 },
  { id: 'lago-norte', name: 'Lago Norte', cx: 370, cy: 160 },
  { id: 'paranoa', name: 'Paranoá', cx: 440, cy: 200 },
  { id: 'sao-sebastiao', name: 'São Sebastião', cx: 460, cy: 280 },
  { id: 'riacho-fundo', name: 'Riacho Fundo', cx: 230, cy: 320 },
  { id: 'nucleo-bandeirante', name: 'Núcleo Bandeirante', cx: 260, cy: 290 },
  { id: 'candangolandia', name: 'Candangolândia', cx: 285, cy: 300 },
  { id: 'cruzeiro', name: 'Cruzeiro', cx: 280, cy: 235 },
];

interface DFTerritoryMapProps {
  schools: { school_id: string; node_name: string; total_xp: number; ra?: string }[];
}

const getMaturidade = (count: number): { label: string; color: string } => {
  if (count >= 5) return { label: 'Ouro', color: '#EAB308' };
  if (count >= 3) return { label: 'Prata', color: '#94A3B8' };
  if (count >= 1) return { label: 'Bronze', color: '#D97706' };
  return { label: '—', color: '#374151' };
};

const interpolateColor = (count: number): string => {
  if (count === 0) return 'hsl(var(--muted))';
  if (count <= 2) return '#D97706';
  if (count <= 4) return '#0284C7';
  return '#14B8A6';
};

export const DFTerritoryMap: React.FC<DFTerritoryMapProps> = ({ schools }) => {
  const [hoveredRA, setHoveredRA] = useState<string | null>(null);

  // Map schools to RAs (simplified: distribute evenly for demo)
  const raData: RAData[] = RA_POSITIONS.map((ra, idx) => {
    const raSchools = schools.filter(s =>
      s.node_name?.toLowerCase().includes(ra.name.toLowerCase().split(' ')[0]) ||
      (idx < schools.length && !schools[idx]?.ra)
    );
    const count = Math.min(raSchools.length, Math.ceil(schools.length / RA_POSITIONS.length) + (idx < schools.length % RA_POSITIONS.length ? 1 : 0));
    return {
      ...ra,
      schoolCount: idx < schools.length ? Math.max(count, idx === 0 ? schools.length : 0) : 0,
      totalXp: raSchools.reduce((sum, s) => sum + (s.total_xp || 0), 0),
    };
  });

  // Simplify: just distribute schools count across visible RAs
  const totalSchools = schools.length;
  const activeRAs = raData.map((ra, idx) => ({
    ...ra,
    schoolCount: idx < totalSchools ? 1 : 0,
  }));

  return (
    <div className="bg-card rounded-2xl border border-border p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-foreground flex items-center gap-2 text-sm">
          <MapPin className="h-4 w-4 text-primary" />
          Mapa Territorial — Distrito Federal
        </h3>
        <div className="flex gap-2">
          {[
            { label: 'Bronze', color: '#D97706' },
            { label: 'Prata', color: '#94A3B8' },
            { label: 'Ouro', color: '#14B8A6' },
          ].map(l => (
            <div key={l.label} className="flex items-center gap-1">
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: l.color }} />
              <span className="text-[9px] text-muted-foreground">{l.label}</span>
            </div>
          ))}
        </div>
      </div>

      <svg viewBox="0 0 560 480" className="w-full h-auto">
        {/* DF outline (simplified) */}
        <path
          d="M80 60 L480 60 L520 200 L480 400 L300 460 L100 400 L60 200 Z"
          fill="hsl(var(--secondary))"
          stroke="hsl(var(--border))"
          strokeWidth="1.5"
          opacity="0.5"
        />

        {/* RA bubbles */}
        {activeRAs.map((ra, idx) => {
          const radius = ra.schoolCount > 0 ? Math.max(10, Math.min(30, 10 + ra.schoolCount * 5)) : 6;
          const color = interpolateColor(ra.schoolCount);
          const isHovered = hoveredRA === ra.id;

          return (
            <g key={ra.id}
              onMouseEnter={() => setHoveredRA(ra.id)}
              onMouseLeave={() => setHoveredRA(null)}
              className="cursor-pointer"
            >
              {/* Pulse animation for active RAs */}
              {ra.schoolCount > 0 && (
                <motion.circle
                  cx={ra.cx} cy={ra.cy} r={radius + 4}
                  fill={color} fillOpacity={0.15}
                  animate={{ r: [radius + 4, radius + 10, radius + 4] }}
                  transition={{ duration: 3, repeat: Infinity, delay: idx * 0.2 }}
                />
              )}

              <motion.circle
                cx={ra.cx} cy={ra.cy}
                r={radius}
                fill={color}
                fillOpacity={ra.schoolCount > 0 ? 0.7 : 0.2}
                stroke={isHovered ? 'hsl(var(--foreground))' : color}
                strokeWidth={isHovered ? 2 : 1}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: idx * 0.05, type: 'spring' }}
              />

              {/* Label */}
              {ra.schoolCount > 0 && (
                <text
                  x={ra.cx} y={ra.cy + radius + 14}
                  textAnchor="middle"
                  fill="hsl(var(--muted-foreground))"
                  fontSize="8"
                  fontWeight="500"
                >
                  {ra.name.length > 12 ? ra.name.substring(0, 10) + '…' : ra.name}
                </text>
              )}

              {/* Count label inside circle */}
              {ra.schoolCount > 0 && radius >= 14 && (
                <text
                  x={ra.cx} y={ra.cy + 3}
                  textAnchor="middle"
                  fill="white"
                  fontSize="9"
                  fontWeight="bold"
                >
                  {ra.schoolCount}
                </text>
              )}
            </g>
          );
        })}

        {/* Tooltip */}
        {hoveredRA && (() => {
          const ra = activeRAs.find(r => r.id === hoveredRA);
          if (!ra) return null;
          const mat = getMaturidade(ra.schoolCount);
          const tx = Math.min(Math.max(ra.cx - 70, 10), 420);
          const ty = ra.cy - 55;

          return (
            <g>
              <rect x={tx} y={ty} width="140" height="42" rx="8"
                fill="hsl(var(--popover))" stroke="hsl(var(--border))" strokeWidth="1"
              />
              <text x={tx + 70} y={ty + 15} textAnchor="middle"
                fill="hsl(var(--foreground))" fontSize="10" fontWeight="bold">
                {ra.name}
              </text>
              <text x={tx + 70} y={ty + 28} textAnchor="middle"
                fill="hsl(var(--muted-foreground))" fontSize="8">
                {ra.schoolCount} escola{ra.schoolCount !== 1 ? 's' : ''} · Maturidade: {mat.label}
              </text>
            </g>
          );
        })()}
      </svg>

      <p className="text-[10px] text-muted-foreground text-center mt-2">
        {totalSchools} escola{totalSchools !== 1 ? 's' : ''} participando na rede
      </p>
    </div>
  );
};
