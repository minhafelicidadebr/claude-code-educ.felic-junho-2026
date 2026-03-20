import { WifiOff, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useOfflineStatus } from '@/hooks/useOfflineStatus';

export const OfflineBanner = () => {
  const { isOnline, pendingCount, isSyncing } = useOfflineStatus();

  return (
    <AnimatePresence>
      {!isOnline && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-amber-500/10 border-b border-amber-500/20 overflow-hidden"
        >
          <div className="flex items-center justify-center gap-2 px-4 py-2 text-xs text-amber-400">
            <WifiOff className="h-3.5 w-3.5" />
            <span>Sem conexão. Suas ações serão sincronizadas quando a internet voltar.</span>
            {pendingCount > 0 && (
              <span className="bg-amber-500/20 px-2 py-0.5 rounded-full font-medium">
                {pendingCount} pendente{pendingCount > 1 ? 's' : ''}
              </span>
            )}
            {isSyncing && <RefreshCw className="h-3 w-3 animate-spin" />}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
