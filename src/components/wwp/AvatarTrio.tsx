/**
 * AvatarTrio · Carrossel cinematográfico do hero.
 * Maestro central + 2 satélites (vitalidade + propósito).
 * Auto-play 5s, AnimatePresence cross-fade, pause on hover, dots.
 * Respeita prefers-reduced-motion.
 */
import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { MaestroAvatar } from './MaestroAvatar';
import maestroImg from '@/assets/maestro-avatar.jpg';
import vitalidadeImg from '@/assets/mentor-vitalidade.jpg';
import propositoImg from '@/assets/mentor-proposito.jpg';

type Mentor = {
  img: string;
  name: string;
  role: string;
  driverFocus: string;
  isMaestro?: boolean;
};

const MENTORS: Mentor[] = [
  {
    img: maestroImg,
    name: 'Maestro',
    role: 'Orquestrador do ecossistema',
    driverFocus: 'Conduz você por todos os 12 caminhos',
    isMaestro: true,
  },
  {
    img: vitalidadeImg,
    name: 'Aurora',
    role: 'Mentora de Vitalidade',
    driverFocus: 'Energia, recuperação e pertencimento',
  },
  {
    img: propositoImg,
    name: 'Heitor',
    role: 'Mentor de Propósito',
    driverFocus: 'Sentido, realização e aprendizagem',
  },
];

export function AvatarTrio() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (paused || reduce) return;
    const t = setInterval(() => setActive((i) => (i + 1) % MENTORS.length), 5200);
    return () => clearInterval(t);
  }, [paused, reduce]);

  const m = MENTORS[active];

  return (
    <div
      className="relative w-full max-w-[360px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Halo gradient */}
      <div
        className="absolute -inset-4 rounded-[2.5rem] opacity-60 blur-2xl pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at center, hsl(45 95% 55% / 0.35), hsl(180 60% 45% / 0.2) 40%, transparent 70%)',
        }}
        aria-hidden
      />

      <div className="relative rounded-3xl overflow-hidden border border-amber-300/30 bg-card/40 backdrop-blur-sm shadow-2xl">
        <div className="relative aspect-square">
          <AnimatePresence mode="wait">
            <motion.img
              key={active}
              src={m.img}
              alt={`${m.name}, ${m.role}`}
              width={1024}
              height={1024}
              loading="eager"
              className="absolute inset-0 w-full h-full object-cover"
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.04 }}
              animate={reduce ? { opacity: 1 } : { opacity: 1, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
              transition={{ duration: reduce ? 0.2 : 0.9, ease: [0.22, 1, 0.36, 1] }}
            />
          </AnimatePresence>

          {/* Vinheta inferior + texto */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-5 pt-16">
            <div className="flex items-center gap-2 mb-1">
              {m.isMaestro && (
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-amber-300 bg-amber-500/20 border border-amber-300/40 px-2 py-0.5 rounded-full">
                  ✦ MaestrIA
                </span>
              )}
              <span className="text-[10px] text-white/70">{m.role}</span>
            </div>
            <h3 className="text-2xl font-bold text-white leading-tight">{m.name}</h3>
            <p className="text-xs text-white/80 mt-1">{m.driverFocus}</p>
          </div>

          {/* Selo MaestrIA flutuante */}
          {m.isMaestro && (
            <div className="absolute top-4 right-4">
              <MaestroAvatar size="sm" pulse online />
            </div>
          )}
        </div>
      </div>

      {/* Dots */}
      <div className="flex items-center justify-center gap-2 mt-3" role="tablist" aria-label="Mentores">
        {MENTORS.map((mt, i) => (
          <button
            key={i}
            role="tab"
            aria-selected={i === active}
            aria-label={`Ver ${mt.name}`}
            onClick={() => setActive(i)}
            className={`h-1.5 rounded-full transition-all ${
              i === active ? 'w-8 bg-amber-400' : 'w-1.5 bg-muted-foreground/40 hover:bg-muted-foreground/70'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
