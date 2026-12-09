import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNotifications } from '@/hooks/useNotifications';
import { useNavigate } from 'react-router-dom';
import {
  Bell, Check, CheckCheck, X, Sparkles, Info, AlertTriangle, Brain,
  Trophy, Zap, ChevronRight, Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const TYPE_CONFIG: Record<string, { icon: React.ReactNode; color: string; bg: string }> = {
  SUCCESS: { icon: <Trophy className="h-4 w-4" />, color: 'text-emerald-400', bg: 'bg-emerald-500/20' },
  INFO: { icon: <Info className="h-4 w-4" />, color: 'text-blue-400', bg: 'bg-blue-500/20' },
  WARNING: { icon: <AlertTriangle className="h-4 w-4" />, color: 'text-amber-400', bg: 'bg-amber-500/20' },
  MENTOR: { icon: <Brain className="h-4 w-4" />, color: 'text-purple-400', bg: 'bg-purple-500/20' },
};

export const NotificationBell: React.FC = () => {
  const { notifications, unreadCount, markAsRead, markAllAsRead, isLoading } = useNotifications();
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const handleNotificationClick = (notification: typeof notifications[0]) => {
    if (!notification.read) markAsRead(notification.id);
    if (notification.link_to) {
      navigate(notification.link_to);
      setIsOpen(false);
    }
  };

  return (
    <div className="relative">
      {/* Bell Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-full text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
        aria-label={`Notificações${unreadCount > 0 ? ` (${unreadCount} novas)` : ''}`}
      >
        <Bell className="h-5 w-5" />

        {/* Unread badge */}
        <AnimatePresence>
          {unreadCount > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="absolute -top-0.5 -right-0.5 flex items-center justify-center min-w-[18px] h-[18px] px-1 bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full border-2 border-background"
            >
              {unreadCount > 99 ? '99+' : unreadCount}
            </motion.span>
          )}
        </AnimatePresence>

        {/* Pulse animation for new notifications */}
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 h-2.5 w-2.5 bg-destructive rounded-full animate-ping opacity-75" />
        )}
      </button>

      {/* Dropdown Panel */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0 z-40"
              aria-hidden="true"
              onClick={() => setIsOpen(false)}
            />

            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 top-full mt-2 w-[380px] max-w-[calc(100vw-2rem)] z-50 bg-card border border-border rounded-2xl shadow-2xl overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b border-border bg-gradient-to-r from-primary/5 to-transparent">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <h3 className="font-bold text-foreground text-sm">Notificações</h3>
                  {unreadCount > 0 && (
                    <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-destructive/10 text-destructive border-destructive/30">
                      {unreadCount} novas
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  {unreadCount > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={markAllAsRead}
                      className="text-[10px] h-7 px-2 gap-1"
                    >
                      <CheckCheck className="h-3 w-3" />
                      Ler todas
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="icon" aria-label="Fechar notificações"
                    onClick={() => setIsOpen(false)}
                    className="h-7 w-7"
                  >
                    <X className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              {/* Notification List */}
              <ScrollArea className="max-h-[420px]">
                {isLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="text-center py-12 px-4">
                    <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center mx-auto mb-3">
                      <Bell className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <p className="text-sm text-muted-foreground font-medium">Nenhuma notificação ainda</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Complete atividades para receber atualizações!
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-border/50">
                    {notifications.map((notification, index) => {
                      const config = TYPE_CONFIG[notification.type] || TYPE_CONFIG.INFO;
                      return (
                        <motion.div
                          key={notification.id}
                          initial={index < 3 ? { opacity: 0, x: -20 } : false}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          onClick={() => handleNotificationClick(notification)}
                          className={cn(
                            "flex items-start gap-3 p-3.5 cursor-pointer transition-all hover:bg-secondary/50",
                            !notification.read && "bg-primary/5 border-l-2 border-l-primary"
                          )}
                        >
                          {/* Icon */}
                          <div className={cn("flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center mt-0.5", config.bg, config.color)}>
                            {config.icon}
                          </div>

                          {/* Content */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <p className={cn(
                                "text-sm leading-tight",
                                !notification.read ? "font-bold text-foreground" : "font-medium text-foreground/80"
                              )}>
                                {notification.title}
                              </p>
                              {!notification.read && (
                                <span className="flex-shrink-0 w-2 h-2 rounded-full bg-primary mt-1.5" />
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2 leading-relaxed">
                              {notification.message}
                            </p>
                            <div className="flex items-center gap-2 mt-1.5">
                              <span className="text-[10px] text-muted-foreground">
                                {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true, locale: ptBR })}
                              </span>
                              {notification.link_to && (
                                <span className="flex items-center gap-0.5 text-[10px] text-primary font-medium">
                                  Ver <ChevronRight className="h-2.5 w-2.5" />
                                </span>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </ScrollArea>

              {/* Footer */}
              {notifications.length > 0 && (
                <div className="p-3 border-t border-border bg-secondary/30">
                  <p className="text-[10px] text-center text-muted-foreground">
                    Mostrando as últimas {notifications.length} notificações
                  </p>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
