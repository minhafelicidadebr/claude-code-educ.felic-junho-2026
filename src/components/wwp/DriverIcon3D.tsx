/**
 * DriverIcon3D · "moeda 3D" reutilizável.
 * Camadas: sombra projetada → orbe vidro com gradient radial → ícone Lucide elevado.
 */
import * as Lucide from 'lucide-react';
import type { IconRegistry } from '@/lib/icon-registry';
import { motion } from 'framer-motion';

const SIZES = {
  sm: { box: 'h-10 w-10', icon: 'h-4 w-4' },
  md: { box: 'h-14 w-14', icon: 'h-6 w-6' },
  lg: { box: 'h-20 w-20', icon: 'h-9 w-9' },
};

type Tone = 'teal' | 'amber' | 'rose' | 'emerald' | 'lime' | 'fuchsia' | 'violet' | 'sky' | 'indigo' | 'orange' | 'pink' | 'yellow' | 'primary';

const TONE_HUES: Record<Tone, [number, number, number]> = {
  teal: [180, 65, 50],
  amber: [40, 95, 55],
  rose: [350, 80, 58],
  emerald: [155, 65, 45],
  lime: [85, 70, 50],
  fuchsia: [300, 75, 60],
  violet: [265, 75, 60],
  sky: [200, 85, 55],
  indigo: [240, 70, 60],
  orange: [25, 90, 58],
  pink: [330, 80, 65],
  yellow: [50, 95, 55],
  primary: [180, 65, 50],
};

export function DriverIcon3D({
  iconName,
  tone = 'primary',
  size = 'md',
  hover = true,
}: {
  iconName: string;
  tone?: Tone;
  size?: keyof typeof SIZES;
  hover?: boolean;
}) {
  const Icon = (Lucide as unknown as IconRegistry)[iconName] ?? Lucide.Sparkles;
  const s = SIZES[size];
  const [h, sat, l] = TONE_HUES[tone];
  const color1 = `hsl(${h} ${sat}% ${l}%)`;
  const color2 = `hsl(${h} ${sat}% ${Math.max(l - 18, 20)}%)`;
  const highlight = `hsl(${h} ${sat}% ${Math.min(l + 22, 92)}%)`;

  return (
    <motion.div
      className={`relative ${s.box}`}
      whileHover={hover ? { rotate: [0, -6, 6, 0], scale: 1.06 } : undefined}
      transition={{ duration: 0.55 }}
      style={{ filter: `drop-shadow(0 8px 16px ${color2}55)` }}
    >
      {/* Sombra projetada base */}
      <div
        className="absolute inset-x-2 bottom-0 h-2 rounded-full blur-md opacity-60"
        style={{ background: color2 }}
      />
      {/* Orbe vidro */}
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background: `radial-gradient(circle at 30% 25%, ${highlight} 0%, ${color1} 45%, ${color2} 100%)`,
          boxShadow: `inset 0 -6px 12px ${color2}aa, inset 0 4px 8px ${highlight}cc`,
        }}
      />
      {/* Brilho especular */}
      <div
        className="absolute top-1 left-1.5 right-3 h-1/3 rounded-full opacity-60"
        style={{
          background: `linear-gradient(180deg, hsl(0 0% 100% / 0.6) 0%, transparent 100%)`,
        }}
      />
      {/* Ícone elevado */}
      <div className="absolute inset-0 flex items-center justify-center">
        <Icon className={`${s.icon} text-white drop-shadow-md`} strokeWidth={2.2} />
      </div>
    </motion.div>
  );
}

/** Mapeia driver gradient → tone do orbe */
export function toneFromDriverGradient(gradient: string): Tone {
  if (gradient.includes('teal')) return 'teal';
  if (gradient.includes('amber')) return 'amber';
  if (gradient.includes('rose')) return 'rose';
  if (gradient.includes('emerald')) return 'emerald';
  if (gradient.includes('lime')) return 'lime';
  if (gradient.includes('fuchsia')) return 'fuchsia';
  if (gradient.includes('violet')) return 'violet';
  if (gradient.includes('sky')) return 'sky';
  if (gradient.includes('indigo')) return 'indigo';
  if (gradient.includes('orange')) return 'orange';
  if (gradient.includes('pink')) return 'pink';
  if (gradient.includes('yellow')) return 'yellow';
  return 'primary';
}
