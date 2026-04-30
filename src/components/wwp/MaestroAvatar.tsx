/**
 * MaestroAvatar · Hero do orquestrador (3 anéis pulsantes + halo dourado)
 */
import { motion } from 'framer-motion';
import maestroImg from '@/assets/maestria-avatar.jpg';

const SIZES = {
  sm: { box: 'h-12 w-12', ring: 'h-14 w-14', dot: 'h-2.5 w-2.5' },
  md: { box: 'h-20 w-20', ring: 'h-24 w-24', dot: 'h-3 w-3' },
  lg: { box: 'h-28 w-28', ring: 'h-32 w-32', dot: 'h-3.5 w-3.5' },
  xl: { box: 'h-40 w-40', ring: 'h-44 w-44', dot: 'h-4 w-4' },
} as const;

export function MaestroAvatar({
  size = 'lg',
  pulse = true,
  online = true,
}: {
  size?: keyof typeof SIZES;
  pulse?: boolean;
  online?: boolean;
}) {
  const s = SIZES[size];
  return (
    <div className="relative inline-flex items-center justify-center">
      {pulse && (
        <>
          <motion.span
            aria-hidden
            className={`absolute rounded-full bg-amber-400/25 ${s.ring}`}
            animate={{ scale: [1, 1.35, 1], opacity: [0.7, 0, 0.7] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeOut' }}
          />
          <motion.span
            aria-hidden
            className={`absolute rounded-full bg-primary/20 ${s.ring}`}
            animate={{ scale: [1, 1.55, 1], opacity: [0.5, 0, 0.5] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeOut', delay: 0.5 }}
          />
          <motion.span
            aria-hidden
            className={`absolute rounded-full bg-amber-300/15 ${s.ring}`}
            animate={{ scale: [1, 1.75, 1], opacity: [0.35, 0, 0.35] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeOut', delay: 1.0 }}
          />
        </>
      )}
      <div
        className={`relative ${s.box} rounded-full overflow-hidden shadow-xl`}
        style={{
          boxShadow:
            '0 0 0 3px hsl(45 95% 55% / 0.45), 0 0 0 5px hsl(180 60% 45% / 0.25), 0 18px 45px -10px hsl(180 50% 25% / 0.55)',
        }}
      >
        <img
          src={maestroImg}
          alt="MaestrIA do Bem-Estar — mentora pedagógica"
          className="w-full h-full object-cover"
          loading="lazy"
          width={1024}
          height={1024}
        />
      </div>
      {online && (
        <span className={`absolute bottom-1 right-1 ${s.dot} rounded-full bg-emerald-500 ring-2 ring-background`} />
      )}
    </div>
  );
}
