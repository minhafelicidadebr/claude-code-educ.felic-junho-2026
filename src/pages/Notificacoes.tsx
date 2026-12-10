import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNotifications } from '@/hooks/useNotifications';
import { useNavigate } from 'react-router-dom';
import {
  Bell, CheckCheck, Filter, Search, Trash2, ChevronRight,
  Trophy, Zap, Flame, Target, BookOpen, BarChart3, Users,
  Info, AlertTriangle, Sparkles, Clock, X, ArrowLeft,
  BellOff, Settings
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { format, formatDistanceToNow, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

// ─── Notification type config ───
const TYPE_CONFIG: Record<string, { icon: React.ReactNode; color: string; bg: string; border: string }> = {
  SUCCESS: { icon: <Trophy className="h-4 w-4" />, color: 'text-perma-m', bg: 'bg-perma-m/10', border: 'border-perma-m/20' },
  INFO: { icon: <Info className="h-4 w-4" />, color: 'text-primary', bg: 'bg-primary/10', border: 'border-primary/20' },
  WARNING: { icon: <AlertTriangle className="h-4 w-4" />, color: 'text-perma-e', bg: 'bg-perma-e/10', border: 'border-perma-e/20' },
  MENTOR: { icon: <Sparkles className="h-4 w-4" />, color: 'text-accent', bg: 'bg-accent/10', border: 'border-accent/20' },
};

// ─── Notification Card ───
const NotificationCard = ({ notification, onRead, onNavigate }: {
  notification: ReturnType<typeof useNotifications>['notifications'][number];
  onRead: (id: string) => void;
  onNavigate: (path: string) => void;
}) => {
  const config = TYPE_CONFIG[notification.type] || TYPE_CONFIG.INFO;
  const isUnread = !notification.read;
  const timeAgo = formatDistanceToNow(parseISO(notification.created_at), { addSuffix: true, locale: ptBR });

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20, height: 0 }}
      layout
      className={`relative flex items-start gap-3 p-4 rounded-xl border transition-all cursor-pointer group
        ${isUnread
          ? `${config.bg} ${config.border} hover:shadow-md`
          : 'bg-card border-border hover:bg-secondary/50 opacity-70'
        }`}
      onClick={() => {
        if (isUnread) onRead(notification.id);
        if (notification.link_to) onNavigate(notification.link_to);
      }}
    >
      {/* Unread indicator */}
      {isUnread && (
        <div className="absolute top-4 left-1 w-2 h-2 rounded-full bg-primary animate-pulse" />
      )}

      {/* Icon */}
      <div className={`flex-shrink-0 p-2 rounded-lg ${config.bg} ${config.color} mt-0.5`}>
        {config.icon}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <h3 className={`text-sm font-bold truncate ${isUnread ? 'text-foreground' : 'text-muted-foreground'}`}>
            {notification.title}
          </h3>
          <span className="text-[10px] text-muted-foreground whitespace-nowrap flex-shrink-0">
            {timeAgo}
          </span>
        </div>
        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2 leading-relaxed">
          {notification.message}
        </p>
        {notification.link_to && (
          <div className="flex items-center gap-1 mt-2 text-[10px] font-bold text-primary opacity-0 group-hover:opacity-100 transition-opacity">
            Ver mais <ChevronRight className="h-3 w-3" />
          </div>
        )}
      </div>
    </motion.div>
  );
};

// ─── Filter Tabs ───
type FilterType = 'ALL' | 'SUCCESS' | 'INFO' | 'WARNING' | 'MENTOR';

const FilterTabs = ({ active, onChange, counts }: {
  active: FilterType;
  onChange: (f: FilterType) => void;
  counts: Record<FilterType, number>;
}) => {
  const tabs: { key: FilterType; label: string; icon: React.ReactNode }[] = [
    { key: 'ALL', label: 'Todas', icon: <Bell className="h-3.5 w-3.5" /> },
    { key: 'SUCCESS', label: 'Conquistas', icon: <Trophy className="h-3.5 w-3.5" /> },
    { key: 'INFO', label: 'Informações', icon: <Info className="h-3.5 w-3.5" /> },
    { key: 'WARNING', label: 'Alertas', icon: <AlertTriangle className="h-3.5 w-3.5" /> },
    { key: 'MENTOR', label: 'Mentora', icon: <Sparkles className="h-3.5 w-3.5" /> },
  ];

  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          onClick={() => onChange(tab.key)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap border ${
            active === tab.key
              ? 'bg-primary/20 text-primary border-primary/30'
              : 'bg-card text-muted-foreground border-border hover:border-muted-foreground/50'
          }`}
        >
          {tab.icon}
          {tab.label}
          {counts[tab.key] > 0 && (
            <span className="text-[9px] bg-primary/20 text-primary px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
              {counts[tab.key]}
            </span>
          )}
        </button>
      ))}
    </div>
  );
};

// ─── Main Page ───
const NotificationsPage = () => {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<FilterType>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredNotifications = useMemo(() => {
    let result = notifications;

    if (filter !== 'ALL') {
      result = result.filter(n => n.type === filter);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(n =>
        n.title.toLowerCase().includes(q) || n.message.toLowerCase().includes(q)
      );
    }

    return result;
  }, [notifications, filter, searchQuery]);

  const counts: Record<FilterType, number> = useMemo(() => ({
    ALL: notifications.filter(n => !n.read).length,
    SUCCESS: notifications.filter(n => !n.read && n.type === 'SUCCESS').length,
    INFO: notifications.filter(n => !n.read && n.type === 'INFO').length,
    WARNING: notifications.filter(n => !n.read && n.type === 'WARNING').length,
    MENTOR: notifications.filter(n => !n.read && n.type === 'MENTOR').length,
  }), [notifications]);

  // Group by date
  const grouped = useMemo(() => {
    const groups: Record<string, typeof notifications> = {};
    filteredNotifications.forEach(n => {
      const date = format(parseISO(n.created_at), 'yyyy-MM-dd');
      const label = format(parseISO(n.created_at), "d 'de' MMMM", { locale: ptBR });
      if (!groups[label]) groups[label] = [];
      groups[label].push(n);
    });
    return groups;
  }, [filteredNotifications]);

  return (
    <div className="space-y-6 animate-fade-in pb-20">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-gradient-to-br from-card to-secondary rounded-3xl p-6 md:p-8 border border-border overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Bell className="h-5 w-5 text-primary" />
              <span className="text-xs font-bold text-primary uppercase tracking-widest">Central de Notificações</span>
            </div>
            <h1 className="text-3xl font-bold text-foreground font-display">
              Notificações
            </h1>
            <p className="text-muted-foreground mt-1">
              {unreadCount > 0 ? `${unreadCount} não lida${unreadCount > 1 ? 's' : ''}` : 'Tudo em dia! ✨'}
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={markAllAsRead}
                className="gap-2"
              >
                <CheckCheck className="h-4 w-4" />
                Marcar todas como lidas
              </Button>
            )}
          </div>
        </div>
      </motion.div>

      {/* Search + Filters */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input aria-label="Buscar notificações"
            placeholder="Buscar notificações..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-card border-border"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <FilterTabs active={filter} onChange={setFilter} counts={counts} />
      </div>

      {/* Notifications List */}
      {Object.keys(grouped).length > 0 ? (
        <div className="space-y-6">
          {Object.entries(grouped).map(([date, notifs]) => (
            <div key={date}>
              <div className="flex items-center gap-2 mb-3 px-1">
                <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{date}</span>
                <div className="flex-1 h-px bg-border" />
              </div>
              <div className="space-y-2">
                <AnimatePresence>
                  {notifs.map((notification) => (
                    <NotificationCard
                      key={notification.id}
                      notification={notification}
                      onRead={markAsRead}
                      onNavigate={(path) => navigate(path)}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-16"
        >
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-secondary flex items-center justify-center">
            <BellOff className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-bold text-foreground mb-2">
            {searchQuery ? 'Nenhum resultado' : 'Sem notificações'}
          </h3>
          <p className="text-muted-foreground text-sm">
            {searchQuery ? 'Tente outro termo de busca.' : 'Quando algo acontecer, você verá aqui.'}
          </p>
        </motion.div>
      )}
    </div>
  );
};

export default NotificationsPage;
