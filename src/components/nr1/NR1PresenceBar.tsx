/**
 * NR1PresenceBar — avatares empilhados de gestores ativos no board agora.
 * Lê do useNR1ActionPlanPresence; mostra "Você" + colegas; tooltip com role.
 */
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Radio } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import type { PresentEditor } from '@/hooks/useNR1ActionPlanPresence';

interface Props {
  editors: PresentEditor[];
  isMe: (id: string) => boolean;
}

const PALETTE = [
  'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/40',
  'bg-sky-500/20 text-sky-700 dark:text-sky-300 border-sky-500/40',
  'bg-violet-500/20 text-violet-700 dark:text-violet-300 border-violet-500/40',
  'bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/40',
  'bg-rose-500/20 text-rose-700 dark:text-rose-300 border-rose-500/40',
];

function colorFor(id: string): string {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return PALETTE[h % PALETTE.length];
}

export function NR1PresenceBar({ editors, isMe }: Props) {
  if (editors.length === 0) return null;
  const visible = editors.slice(0, 5);
  const overflow = editors.length - visible.length;
  const others = editors.length - (editors.some((e) => isMe(e.userId)) ? 1 : 0);

  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/[0.06] px-3 py-2">
      <div className="relative flex items-center">
        <Radio className="h-3.5 w-3.5 text-emerald-500" />
        <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
      </div>
      <span className="text-[11px] font-semibold text-foreground">
        {others === 0 ? 'Apenas você está editando' : `${others} colega${others > 1 ? 's' : ''} junto${others > 1 ? 's' : ''} agora`}
      </span>
      <div className="flex -space-x-1.5 ml-1">
        <TooltipProvider delayDuration={200}>
          <AnimatePresence>
            {visible.map((ed) => (
              <motion.div
                key={ed.userId}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              >
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div
                      className={`h-6 w-6 rounded-full border-2 border-background flex items-center justify-center text-[9px] font-bold ${colorFor(ed.userId)} ${
                        isMe(ed.userId) ? 'ring-2 ring-emerald-500' : ''
                      }`}
                    >
                      {ed.initials}
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">
                    <span className="text-[11px]">
                      {isMe(ed.userId) ? 'Você' : ed.role} · ativo
                    </span>
                  </TooltipContent>
                </Tooltip>
              </motion.div>
            ))}
          </AnimatePresence>
        </TooltipProvider>
        {overflow > 0 && (
          <div className="h-6 w-6 rounded-full border-2 border-background bg-muted flex items-center justify-center text-[9px] font-bold text-muted-foreground">
            +{overflow}
          </div>
        )}
      </div>
      <Badge variant="outline" className="text-[9px] ml-auto border-emerald-500/30 text-emerald-700 dark:text-emerald-400">
        <Users className="h-2.5 w-2.5 mr-1" /> sync ao vivo
      </Badge>
    </div>
  );
}
