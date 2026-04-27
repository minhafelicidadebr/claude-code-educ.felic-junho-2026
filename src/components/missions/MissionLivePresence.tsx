// ============================================
// COMPONENT: MissionLivePresence (Sprint 3)
// Avatares pulsantes mostrando quem está co-participando agora.
// ============================================

import React from 'react';
import { Users, Radio } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMissionPresence } from '@/hooks/useMissionPresence';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface MissionLivePresenceProps {
  missionId: string;
  className?: string;
}

export const MissionLivePresence: React.FC<MissionLivePresenceProps> = ({
  missionId,
  className,
}) => {
  const { presence, liveCount } = useMissionPresence(missionId);

  if (liveCount === 0) return null;

  return (
    <div
      className={cn(
        'flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5',
        className
      )}
      aria-live="polite"
    >
      <motion.div
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ repeat: Infinity, duration: 1.6 }}
        className="text-primary"
      >
        <Radio className="h-3.5 w-3.5" />
      </motion.div>
      <div className="flex -space-x-1.5">
        <AnimatePresence>
          {presence.slice(0, 5).map((p) => (
            <motion.div
              key={p.user_id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              className={cn(
                'h-5 w-5 rounded-full border-2 border-background ring-1 ring-primary/30 flex items-center justify-center text-[9px] font-bold',
                p.status === 'contributing'
                  ? 'bg-gradient-to-br from-primary to-accent text-primary-foreground'
                  : 'bg-muted text-muted-foreground'
              )}
              title={`${p.status === 'contributing' ? 'Contribuindo' : 'Acompanhando'}`}
            >
              <Users className="h-2.5 w-2.5" />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <Badge variant="secondary" className="text-[10px] h-5 px-1.5">
        {liveCount} ao vivo
      </Badge>
    </div>
  );
};
