/**
 * Avatar AlegrIA · Hero visual da mentora (componente reutilizável)
 * - Anéis pulsantes denotam "online/listening"
 * - 3 tamanhos: sm | md | lg
 */
import { motion } from 'framer-motion';
import alegriaImg from '@/assets/alegria-avatar.jpg';

const SIZES = {
  sm: { box: 'h-10 w-10', ring: 'h-12 w-12', dot: 'h-2.5 w-2.5' },
  md: { box: 'h-16 w-16', ring: 'h-20 w-20', dot: 'h-3 w-3' },
  lg: { box: 'h-24 w-24', ring: 'h-28 w-28', dot: 'h-3.5 w-3.5' },
} as const;

export function AlegrIAAvatar({
  size = 'md',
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
            className={`absolute rounded-full bg-primary/20 ${s.ring}`}
            animate={{ scale: [1, 1.3, 1], opacity: [0.6, 0, 0.6] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeOut' }}
          />
          <motion.span
            aria-hidden
            className={`absolute rounded-full bg-primary/15 ${s.ring}`}
            animate={{ scale: [1, 1.5, 1], opacity: [0.4, 0, 0.4] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeOut', delay: 0.6 }}
          />
        </>
      )}
      <div className={`relative ${s.box} rounded-full overflow-hidden ring-2 ring-primary/40 shadow-md`}>
        <img
          src={alegriaImg}
          alt="AlegrIA, mentora pedagógica"
          className="w-full h-full object-cover"
          loading="lazy"
          width={1024}
          height={1024}
        />
      </div>
      {online && (
        <span className={`absolute bottom-0 right-0 ${s.dot} rounded-full bg-emerald-500 ring-2 ring-background`} />
      )}
    </div>
  );
}
