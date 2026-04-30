/**
 * AvatarTrio · galeria magistral de mentores (estado da arte)
 * - Retrato em moldura premium (top) + painel de identidade sólido (bottom)
 *   → resolve sobreposição de texto sobre imagem, garantindo AAA no dark mode
 * - MaestrIA central + 2 mentores satélites (vitalidade + propósito)
 * - Auto-play 5s, AnimatePresence cross-fade, pause on hover, dots acessíveis
 * - Respeita prefers-reduced-motion
 */
import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import maestriaImg from '@/assets/maestria-avatar.jpg';
import vitalidadeImg from '@/assets/mentor-vitalidade.jpg';
import propositoImg from '@/assets/mentor-proposito.jpg';

type Mentor = {
  img: string;
  name: string;
  role: string;
  driverFocus: string;
  isMaestria?: boolean;
};

const MENTORS: Mentor[] = [
  {
    img: maestriaImg,
    name: 'MaestrIA',
    role: 'Orquestradora pedagógica',
    driverFocus: 'Conduz você pelos 12 caminhos com ciência e leveza',
    isMaestria: true,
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
    const t = setInterval(() => setActive((i) => (i + 1) % MENTORS.length), 5400);
    return () => clearInterval(t);
  }, [paused, reduce]);

  const m = MENTORS[active];

  return (
    <div
      className="relative w-[320px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Halo gradient externo (dimensão fixa, não escala com conteúdo) */}
      <div
        className="absolute -inset-5 rounded-[2.5rem] opacity-60 blur-2xl pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at center, hsl(45 95% 55% / 0.30), hsl(180 60% 45% / 0.20) 45%, transparent 72%)',
        }}
        aria-hidden
      />

      {/* Card · ALTURA TOTAL FIXA (zero CLS entre trocas) */}
      <div className="relative rounded-3xl overflow-hidden border border-amber-300/30 bg-card shadow-2xl">
        {/* === Retrato · dimensão fixa em px (não aspect-ratio) === */}
        <div className="relative w-full h-[400px] bg-slate-900">
          <AnimatePresence mode="wait">
            <motion.img
              key={active}
              src={m.img}
              alt={`${m.name}, ${m.role}`}
              width={1024}
              height={1280}
              loading="eager"
              className="absolute inset-0 w-full h-full object-cover object-top"
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.05 }}
              animate={reduce ? { opacity: 1 } : { opacity: 1, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
              transition={{ duration: reduce ? 0.2 : 0.95, ease: [0.22, 1, 0.36, 1] }}
            />
          </AnimatePresence>

          {/* Vinheta superior leve só para selo */}
          <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/55 to-transparent pointer-events-none" />

          {/* Selo de papel (sem competir com o rosto) */}
          <div className="absolute top-3 left-3">
            {m.isMaestria ? (
              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-amber-200 bg-amber-500/25 backdrop-blur-md border border-amber-300/50 px-2.5 py-1 rounded-full shadow-lg">
                <Sparkles className="h-3 w-3" />
                MaestrIA
              </span>
            ) : (
              <span className="inline-flex items-center text-[10px] font-semibold uppercase tracking-wider text-white/95 bg-black/45 backdrop-blur-md border border-white/20 px-2.5 py-1 rounded-full">
                Mentor satélite
              </span>
            )}
          </div>

          {/* Indicador "online" */}
          <span
            aria-hidden
            className="absolute top-3 right-3 inline-flex items-center gap-1 text-[10px] font-medium text-white/95 bg-emerald-500/30 backdrop-blur-md border border-emerald-300/40 px-2 py-0.5 rounded-full"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 animate-pulse" />
            online
          </span>
        </div>

        {/* === Painel de identidade · ALTURA FIXA (zero CLS) === */}
        <div className="relative bg-card border-t border-border/60 px-4 py-3.5 h-[96px] overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={`label-${active}`}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.35 }}
              className="absolute inset-0 px-4 py-3.5"
            >
              <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground leading-none font-semibold">
                {m.role}
              </p>
              <h3 className="text-xl font-bold text-foreground leading-tight mt-1">
                {m.name}
              </h3>
              <p className="text-xs text-muted-foreground mt-1.5 leading-snug line-clamp-2">
                {m.driverFocus}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Dots acessíveis */}
      <div
        className="flex items-center justify-center gap-2 mt-3"
        role="tablist"
        aria-label="Escolher mentor"
      >
        {MENTORS.map((mt, i) => (
          <button
            key={i}
            role="tab"
            aria-selected={i === active}
            aria-label={`Ver ${mt.name}`}
            onClick={() => setActive(i)}
            className={`h-1.5 rounded-full transition-all focus:outline-none focus:ring-2 focus:ring-amber-400/60 ${
              i === active
                ? 'w-8 bg-amber-400 shadow-[0_0_8px_hsl(45_95%_55%/0.6)]'
                : 'w-1.5 bg-muted-foreground/40 hover:bg-muted-foreground/70'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
