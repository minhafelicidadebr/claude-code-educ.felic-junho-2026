import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  WifiOff, RefreshCw, ChevronDown, ChevronUp,
  CheckCircle, AlertTriangle, Clock, Database
} from 'lucide-react';
import { useOfflineStatus } from '@/hooks/useOfflineStatus';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export const SyncStatusPanel: React.FC = () => {
  const { isOnline, pendingCount, isSyncing, syncPending, retryFailed, syncStats } = useOfflineStatus();
  const [expanded, setExpanded] = useState(false);

  // Only show when there's something to show
  if (isOnline && pendingCount === 0 && syncStats.failed === 0 && syncStats.incidents.length === 0) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-4 mt-2 mb-1"
    >
      <div className={cn(
        "rounded-xl border overflow-hidden transition-colors",
        !isOnline
          ? "bg-amber-500/5 border-amber-500/20"
          : syncStats.failed > 0
            ? "bg-destructive/5 border-destructive/20"
            : "bg-primary/5 border-primary/20"
      )}>
        {/* Header */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full flex items-center justify-between px-4 py-2.5 text-xs"
        >
          <div className="flex items-center gap-2">
            {!isOnline ? (
              <WifiOff className="h-3.5 w-3.5 text-amber-400" />
            ) : isSyncing ? (
              <RefreshCw className="h-3.5 w-3.5 text-primary animate-spin" />
            ) : syncStats.failed > 0 ? (
              <AlertTriangle className="h-3.5 w-3.5 text-destructive" />
            ) : (
              <Database className="h-3.5 w-3.5 text-primary" />
            )}

            <span className={cn(
              "font-medium",
              !isOnline ? "text-amber-400" : syncStats.failed > 0 ? "text-destructive" : "text-primary"
            )}>
              {!isOnline
                ? 'Modo Offline'
                : isSyncing
                  ? 'Sincronizando...'
                  : syncStats.failed > 0
                    ? `${syncStats.failed} falha${syncStats.failed > 1 ? 's' : ''}`
                    : `${pendingCount} pendente${pendingCount !== 1 ? 's' : ''}`
              }
            </span>
          </div>

          <div className="flex items-center gap-2">
            {pendingCount > 0 && (
              <span className="bg-muted px-2 py-0.5 rounded-full text-[10px] font-mono text-muted-foreground">
                {pendingCount}
              </span>
            )}
            {expanded ? <ChevronUp className="h-3 w-3 text-muted-foreground" /> : <ChevronDown className="h-3 w-3 text-muted-foreground" />}
          </div>
        </button>

        {/* Expanded details */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="border-t border-border/50 overflow-hidden"
            >
              <div className="px-4 py-3 space-y-3">
                {/* Stats grid */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-muted/30 rounded-lg p-2 text-center">
                    <Clock className="h-3 w-3 mx-auto mb-1 text-amber-400" />
                    <p className="text-sm font-bold text-foreground">{syncStats.pending}</p>
                    <p className="text-[9px] text-muted-foreground">Pendentes</p>
                  </div>
                  <div className="bg-muted/30 rounded-lg p-2 text-center">
                    <AlertTriangle className="h-3 w-3 mx-auto mb-1 text-destructive" />
                    <p className="text-sm font-bold text-foreground">{syncStats.failed}</p>
                    <p className="text-[9px] text-muted-foreground">Falhas</p>
                  </div>
                  <div className="bg-muted/30 rounded-lg p-2 text-center">
                    <CheckCircle className="h-3 w-3 mx-auto mb-1 text-primary" />
                    <p className="text-sm font-bold text-foreground">
                      {syncStats.lastSyncAt
                        ? new Date(syncStats.lastSyncAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
                        : '—'
                      }
                    </p>
                    <p className="text-[9px] text-muted-foreground">Último Sync</p>
                  </div>
                </div>

                {/* Incidents */}
                {syncStats.incidents.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Incidentes</p>
                    {syncStats.incidents.slice(0, 3).map(inc => (
                      <div key={inc.id} className="flex items-start gap-2 text-[10px] bg-destructive/5 rounded-lg px-2 py-1.5">
                        <AlertTriangle className="h-3 w-3 text-destructive mt-0.5 shrink-0" />
                        <div>
                          <span className="font-medium text-destructive">{inc.entity_type}</span>
                          <span className="text-muted-foreground ml-1">{inc.error_message.slice(0, 80)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2">
                  {isOnline && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={syncPending}
                      disabled={isSyncing || pendingCount === 0}
                      className="flex-1 h-7 text-xs gap-1"
                    >
                      <RefreshCw className={cn("h-3 w-3", isSyncing && "animate-spin")} />
                      Sincronizar
                    </Button>
                  )}
                  {syncStats.failed > 0 && isOnline && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={retryFailed}
                      disabled={isSyncing}
                      className="flex-1 h-7 text-xs gap-1"
                    >
                      <RefreshCw className="h-3 w-3" />
                      Reprocessar
                    </Button>
                  )}
                </div>

                {!isOnline && (
                  <p className="text-[10px] text-muted-foreground text-center">
                    Suas ações estão salvas localmente e serão sincronizadas automaticamente ao reconectar.
                  </p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
