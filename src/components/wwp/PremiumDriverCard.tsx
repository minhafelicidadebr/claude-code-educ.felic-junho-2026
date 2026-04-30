/**
 * PremiumDriverCard · card 3D para cada um dos 12 caminhos.
 * - Tilt 3D real via framer-motion useMotionValue
 * - Orbe DriverIcon3D
 * - Mini-gauge circular SVG
 * - Selo lacrado D{n}
 */
import { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { DriverIcon3D, toneFromDriverGradient } from './DriverIcon3D';
import type { WWPDriver } from '@/lib/wwp/drivers';
import { DRIVER_STATS } from '@/lib/wwp/playbook-stats';

function MiniGauge({ value, color }: { value: number; color: string }) {
  const r = 14;
  const c = 2 * Math.PI * r;
  const off = c * (1 - value / 100);
  return (
    <svg viewBox="0 0 36 36" className="w-9 h-9 -rotate-90">
      <circle cx="18" cy="18" r={r} stroke="hsl(var(--muted))" strokeWidth="3" fill="none" />
      <motion.circle
        cx="18" cy="18" r={r}
        stroke={color} strokeWidth="3" fill="none"
        strokeLinecap="round"
        strokeDasharray={c}
        initial={{ strokeDashoffset: c }}
        animate={{ strokeDashoffset: off }}
        transition={{ duration: 1.2, ease: 'easeOut' }}
      />
    </svg>
  );
}

export function PremiumDriverCard({
  driver,
  index,
  mastery = 0,
  onOpen,
}: {
  driver: WWPDriver;
  index: number;
  mastery?: number;
  onOpen: () => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [6, -6]), { stiffness: 220, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-8, 8]), { stiffness: 220, damping: 18 });

  function handleMove(e: React.MouseEvent) {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  }
  function handleLeave() { mx.set(0); my.set(0); }

  const tone = toneFromDriverGradient(driver.gradient);
  const stat = DRIVER_STATS[driver.slug];
  const accentColor = driver.textAccent.includes('teal') ? 'hsl(180 65% 50%)' :
    driver.textAccent.includes('amber') ? 'hsl(40 95% 55%)' :
    driver.textAccent.includes('rose') ? 'hsl(350 80% 58%)' :
    driver.textAccent.includes('emerald') ? 'hsl(155 65% 45%)' :
    driver.textAccent.includes('lime') ? 'hsl(85 70% 50%)' :
    driver.textAccent.includes('fuchsia') ? 'hsl(300 75% 60%)' :
    driver.textAccent.includes('violet') ? 'hsl(265 75% 60%)' :
    driver.textAccent.includes('sky') ? 'hsl(200 85% 55%)' :
    driver.textAccent.includes('indigo') ? 'hsl(240 70% 60%)' :
    driver.textAccent.includes('orange') ? 'hsl(25 90% 58%)' :
    driver.textAccent.includes('pink') ? 'hsl(330 80% 65%)' :
    'hsl(50 95% 55%)';

  return (
    <motion.button
      ref={ref}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      whileHover={{ y: -6 }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onClick={onOpen}
      style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d', perspective: 1000 }}
      className={`group relative text-left rounded-2xl border ${driver.borderColor} bg-gradient-to-br ${driver.gradient} p-5 hover:shadow-2xl transition-shadow overflow-hidden`}
      aria-label={`Abrir caminho ${driver.shortPt}`}
    >
      {/* Textura sutil */}
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
        aria-hidden
      />

      <div className="relative">
        <div className="flex items-start justify-between mb-3" style={{ transform: 'translateZ(20px)' }}>
          <DriverIcon3D iconName={driver.iconName} tone={tone} size="md" />
          <div className="flex flex-col items-end gap-1">
            <Badge variant="outline" className="text-[9px] bg-card/70 backdrop-blur-sm shadow-sm font-bold tracking-wider">
              CAMINHO {String(index + 1).padStart(2, '0')}
            </Badge>
            <MiniGauge value={mastery} color={accentColor} />
          </div>
        </div>

        <p className={`text-[10px] font-bold uppercase tracking-wider ${driver.textAccent} mb-0.5`}>
          {driver.name.split('·')[0].trim()}
        </p>
        <h3 className="text-base font-bold text-foreground leading-tight">{driver.shortPt}</h3>
        <p className="text-[11px] text-muted-foreground mt-2 line-clamp-2 min-h-[28px]">
          {driver.taglinePt}
        </p>

        {/* Stat ciência */}
        {stat && (
          <div className="mt-3 flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-card/60 border border-border/40">
            <span className={`text-base font-bold ${driver.textAccent}`}>{stat.number}</span>
            <span className="text-[10px] text-muted-foreground leading-tight line-clamp-2">
              {stat.headline}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/40">
          <span className="text-[10px] text-muted-foreground">9 jornadas · IA mentora</span>
          <ArrowRight className={`h-4 w-4 ${driver.textAccent} group-hover:translate-x-1 transition-transform`} />
        </div>
      </div>
    </motion.button>
  );
}
