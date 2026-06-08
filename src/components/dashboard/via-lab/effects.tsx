/**
 * Visual effects para o VIALearningLab — inline-MagicUI.
 * Sem dependências externas, respeitam reduced-motion.
 */
import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

// ─── Border Beam (luz girando na borda) ─────────────────────────────
export const BorderBeam: React.FC<{
  size?: number;
  duration?: number;
  colorFrom?: string;
  colorTo?: string;
  className?: string;
}> = ({
  size = 200,
  duration = 14,
  colorFrom = 'hsl(var(--primary))',
  colorTo = 'hsl(var(--accent))',
  className,
}) => (
  <span
    aria-hidden
    style={
      {
        '--size': `${size}px`,
        '--duration': `${duration}s`,
        '--color-from': colorFrom,
        '--color-to': colorTo,
      } as React.CSSProperties
    }
    className={cn(
      'pointer-events-none absolute inset-0 rounded-[inherit] [border:1px_solid_transparent]',
      '![mask-clip:padding-box,border-box] ![mask-composite:intersect]',
      '[mask:linear-gradient(transparent,transparent),linear-gradient(#fff,#fff)]',
      'after:absolute after:aspect-square after:w-[var(--size)] after:animate-[borderbeam_var(--duration)_linear_infinite]',
      'after:[background:linear-gradient(to_left,var(--color-from),var(--color-to),transparent)]',
      'after:[offset-anchor:90%_50%] after:[offset-path:rect(0_auto_auto_0_round_calc(var(--size)*1.5))]',
      className,
    )}
  />
);

// ─── Meteors (chuva de meteoros sutil) ──────────────────────────────
export const Meteors: React.FC<{ number?: number; className?: string }> = ({
  number = 14,
  className,
}) => {
  const [meteors] = useState(() =>
    Array.from({ length: number }, (_, i) => ({
      id: i,
      top: -5 + Math.random() * 4,
      left: Math.random() * 100,
      delay: Math.random() * 1.6,
      duration: 4 + Math.random() * 6,
    })),
  );
  return (
    <div aria-hidden className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}>
      {meteors.map((m) => (
        <span
          key={m.id}
          style={{
            top: `${m.top}%`,
            left: `${m.left}%`,
            animationDelay: `${m.delay}s`,
            animationDuration: `${m.duration}s`,
          }}
          className="absolute h-0.5 w-0.5 rotate-[215deg] rounded-full bg-primary/60 shadow-[0_0_0_1px_rgba(255,255,255,0.1)] animate-[meteor_linear_infinite] before:absolute before:top-1/2 before:h-px before:w-[60px] before:-translate-y-1/2 before:bg-gradient-to-r before:from-primary/70 before:to-transparent before:content-['']"
        />
      ))}
    </div>
  );
};

// ─── Particles (orbe ambiente) ──────────────────────────────────────
export const AmbientGlow: React.FC<{ className?: string }> = ({ className }) => (
  <div aria-hidden className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}>
    <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-primary/20 blur-[100px] animate-[pulse_8s_ease-in-out_infinite]" />
    <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-accent/20 blur-[100px] animate-[pulse_10s_ease-in-out_infinite_2s]" />
    <div className="absolute top-1/2 left-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-perma-m/10 blur-[80px] animate-[pulse_12s_ease-in-out_infinite_4s]" />
  </div>
);

// ─── Aurora text gradient ───────────────────────────────────────────
export const AuroraText: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className,
}) => (
  <span
    className={cn(
      'inline-block bg-clip-text text-transparent',
      'bg-[linear-gradient(110deg,hsl(var(--primary)),45%,hsl(var(--accent)),55%,hsl(var(--perma-m)),hsl(var(--primary)))]',
      'bg-[length:200%_100%] animate-[aurora_6s_linear_infinite]',
      className,
    )}
  >
    {children}
  </span>
);

// ─── Animated counter (sem dependência) ─────────────────────────────
export const Counter: React.FC<{ to: number; suffix?: string; duration?: number }> = ({
  to,
  suffix = '',
  duration = 1200,
}) => {
  const [v, setV] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          const start = performance.now();
          const tick = (t: number) => {
            const p = Math.min(1, (t - start) / duration);
            setV(Math.round(to * (1 - Math.pow(1 - p, 3))));
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
          obs.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [to, duration]);
  return (
    <span ref={ref} className="tabular-nums">
      {v}
      {suffix}
    </span>
  );
};

// ─── Inject keyframes once ──────────────────────────────────────────
let injected = false;
export const ensureViaLabKeyframes = () => {
  if (injected || typeof document === 'undefined') return;
  injected = true;
  const style = document.createElement('style');
  style.setAttribute('data-via-lab', 'true');
  style.textContent = `
@keyframes borderbeam { 100% { offset-distance: 100%; } }
@keyframes meteor {
  0%   { transform: rotate(215deg) translateX(0);   opacity: 1; }
  70%  { opacity: 1; }
  100% { transform: rotate(215deg) translateX(-600px); opacity: 0; }
}
@keyframes aurora { from { background-position: 0% 50%; } to { background-position: 200% 50%; } }
@keyframes shimmer { from { background-position: -200% 0; } to { background-position: 200% 0; } }
@keyframes pulseRing {
  0%   { transform: scale(1);   opacity: 0.55; }
  100% { transform: scale(1.6); opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .animate-\\[borderbeam_var\\(--duration\\)_linear_infinite\\],
  .animate-\\[meteor_linear_infinite\\],
  .animate-\\[aurora_6s_linear_infinite\\] { animation: none !important; }
}
`;
  document.head.appendChild(style);
};
