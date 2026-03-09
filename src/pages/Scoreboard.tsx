import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trophy, Medal, Crown, Flame, Zap, Users, Globe, School, GraduationCap,
  Loader2, Calendar, TrendingUp, Sparkles, ChevronUp, ChevronDown, Minus,
  Award, Star, Target, BarChart3
} from 'lucide-react';
import { useWeeklyLeaderboard } from '@/hooks/useWeeklyLeaderboard';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { format, startOfWeek, endOfWeek } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, Cell } from 'recharts';

// ============================================
// AVATAR SYSTEM
// ============================================
const AVATAR_EMOJIS: Record<string, string> = {
  'av1': '🦊', 'av2': '🐼', 'av3': '🦁', 'av4': '🐸',
  'av5': '🦉', 'av6': '🐱', 'av7': '🐶', 'av8': '🦄',
};
const getAvatarEmoji = (avatarId: string | null) => avatarId ? (AVATAR_EMOJIS[avatarId] || '👤') : '👤';

// ============================================
// ANIMATED PODIUM - Top 3
// ============================================
const AnimatedPodium: React.FC<{ top3: any[]; currentUserId?: string }> = ({ top3, currentUserId }) => {
  if (top3.length < 3) return null;

  const podiumOrder = [1, 0, 2]; // silver, gold, bronze visual order
  const heights = [160, 200, 130];
  const delays = [0.3, 0.1, 0.5];
  const gradients = [
    'from-gray-300 via-gray-200 to-gray-400',
    'from-amber-300 via-yellow-200 to-amber-500',
    'from-orange-400 via-orange-300 to-orange-500',
  ];
  const glows = [
    'shadow-gray-400/30',
    'shadow-amber-400/40',
    'shadow-orange-400/30',
  ];
  const crownIcons = [Medal, Crown, Medal];
  const badgeColors = ['bg-gray-400', 'bg-amber-400', 'bg-orange-500'];

  return (
    <div className="flex items-end justify-center gap-3 md:gap-6 py-4 px-2">
      {podiumOrder.map((orderIdx, visualIdx) => {
        const entry = top3[orderIdx];
        if (!entry) return null;
        const isCurrentUser = currentUserId === entry.user_id;
        const CrownIcon = crownIcons[orderIdx];

        return (
          <motion.div
            key={entry.user_id}
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: delays[orderIdx], type: 'spring', stiffness: 100, damping: 12 }}
            className={cn(
              "flex flex-col items-center flex-1 max-w-[140px]",
              isCurrentUser && "relative"
            )}
          >
            {/* You indicator */}
            {isCurrentUser && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.8 }}
                className="absolute -top-3 z-20"
              >
                <Badge className="bg-primary text-primary-foreground text-[10px] px-2 py-0.5 shadow-lg">
                  Você!
                </Badge>
              </motion.div>
            )}

            {/* Avatar + Crown */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: delays[orderIdx] + 0.2, type: 'spring' }}
              className="relative mb-2"
            >
              {orderIdx === 0 && (
                <motion.div
                  animate={{ y: [0, -4, 0], rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 3, repeat: Infinity }}
                  className="absolute -top-5 left-1/2 -translate-x-1/2"
                >
                  <Crown className="h-6 w-6 text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]" />
                </motion.div>
              )}
              <div className={cn(
                "w-16 h-16 md:w-20 md:h-20 rounded-2xl flex items-center justify-center text-3xl md:text-4xl",
                `bg-gradient-to-br ${gradients[orderIdx]} shadow-lg ${glows[orderIdx]}`,
                isCurrentUser && "ring-2 ring-primary ring-offset-2 ring-offset-background"
              )}>
                {getAvatarEmoji(entry.avatar_id)}
              </div>
            </motion.div>

            {/* Name */}
            <p className={cn(
              "font-bold text-sm text-center truncate w-full",
              isCurrentUser ? "text-primary" : "text-foreground"
            )}>
              {entry.name?.split(' ')[0]}
            </p>

            {/* XP */}
            <div className="flex items-center gap-1 mt-1">
              <Zap className="h-3 w-3 text-xp" />
              <span className="text-xs font-bold text-xp">{entry.xp_earned.toLocaleString()}</span>
            </div>

            {/* Podium Column */}
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: heights[orderIdx] }}
              transition={{ delay: delays[orderIdx] + 0.3, duration: 0.6, ease: 'easeOut' }}
              className={cn(
                "w-full rounded-t-2xl mt-3 flex flex-col items-center justify-start pt-4",
                `bg-gradient-to-t ${gradients[orderIdx]}`,
                `shadow-xl ${glows[orderIdx]}`
              )}
              style={{ minHeight: 0, overflow: 'hidden' }}
            >
              <div className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center",
                badgeColors[orderIdx]
              )}>
                <CrownIcon className="h-5 w-5 text-white" />
              </div>
              <span className="text-2xl font-black text-white mt-2 drop-shadow-md">
                {entry.rank}º
              </span>
            </motion.div>
          </motion.div>
        );
      })}
    </div>
  );
};

// ============================================
// RANK CARD - List Items
// ============================================
const RankCard: React.FC<{
  rank: number; name: string; avatarId: string | null;
  xpEarned: number; isCurrentUser: boolean; index: number;
}> = ({ rank, name, avatarId, xpEarned, isCurrentUser, index }) => (
  <motion.div
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ delay: index * 0.04 }}
    className={cn(
      "flex items-center gap-4 p-4 rounded-xl transition-all group hover:bg-secondary/80",
      isCurrentUser && "bg-primary/5 ring-1 ring-primary/30"
    )}
  >
    <div className={cn(
      "h-10 w-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0",
      rank <= 3 ? "bg-gradient-to-br from-amber-400 to-amber-600 text-white" : "bg-secondary text-muted-foreground"
    )}>
      {rank}
    </div>

    <div className="flex items-center gap-3 flex-1 min-w-0">
      <span className="text-2xl shrink-0">{getAvatarEmoji(avatarId)}</span>
      <div className="min-w-0">
        <p className={cn(
          "font-bold truncate",
          isCurrentUser ? "text-primary" : "text-foreground group-hover:text-primary"
        )}>
          {name}
          {isCurrentUser && <span className="text-xs ml-1.5 text-muted-foreground font-normal">(você)</span>}
        </p>
      </div>
    </div>

    <div className="text-right shrink-0">
      <p className="text-lg font-bold text-xp">{xpEarned.toLocaleString()}</p>
      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">XP</p>
    </div>
  </motion.div>
);

// ============================================
// WEEKLY DISTRIBUTION CHART
// ============================================
const WeeklyDistributionChart: React.FC<{ leaderboard: any[] }> = ({ leaderboard }) => {
  const chartData = useMemo(() => {
    return leaderboard.slice(0, 10).map((entry, i) => ({
      name: entry.name?.split(' ')[0] || `#${i + 1}`,
      xp: entry.xp_earned,
      rank: entry.rank,
    }));
  }, [leaderboard]);

  const BAR_COLORS = [
    'hsl(var(--primary))', 'hsl(var(--primary) / 0.85)', 'hsl(var(--primary) / 0.7)',
    'hsl(var(--primary) / 0.55)', 'hsl(var(--primary) / 0.45)', 'hsl(var(--primary) / 0.38)',
    'hsl(var(--primary) / 0.3)', 'hsl(var(--primary) / 0.25)', 'hsl(var(--primary) / 0.2)',
    'hsl(var(--primary) / 0.15)',
  ];

  if (chartData.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
    >
      <Card className="border-border bg-card/80 backdrop-blur-sm">
        <CardContent className="p-4 md:p-6">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="h-4 w-4 text-primary" />
            <h3 className="font-bold text-sm text-foreground">Distribuição de XP</h3>
          </div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} barSize={24}>
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                />
                <YAxis hide />
                <Tooltip
                  cursor={{ fill: 'hsl(var(--secondary))' }}
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                  formatter={(value: number) => [`${value.toLocaleString()} XP`, 'XP Semanal']}
                />
                <Bar dataKey="xp" radius={[8, 8, 0, 0]}>
                  {chartData.map((_, idx) => (
                    <Cell key={idx} fill={BAR_COLORS[idx] || BAR_COLORS[9]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

// ============================================
// MAIN SCOREBOARD
// ============================================
export const Scoreboard = () => {
  const { leaderboard, userRank, loading, error } = useWeeklyLeaderboard();
  const { user } = useSupabaseAuth();
  const [scope, setScope] = useState<'global' | 'school' | 'class'>('global');

  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  const weekEnd = endOfWeek(new Date(), { weekStartsOn: 1 });
  const weekRange = `${format(weekStart, 'd', { locale: ptBR })} - ${format(weekEnd, 'd MMM', { locale: ptBR })}`;

  const totalXP = leaderboard.reduce((sum, e) => sum + e.xp_earned, 0);
  const activeUsers = leaderboard.length;

  // For scope filtering (currently leaderboard is global; UI shows tabs for future expansion)
  const filteredLeaderboard = leaderboard;

  return (
    <div className="space-y-6 animate-fade-in pb-20 md:pb-0">
      {/* Hero Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-gradient-to-br from-card via-secondary/50 to-card rounded-3xl p-6 md:p-10 border border-border overflow-hidden"
      >
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-xp/15 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />
        
        {/* Floating trophies */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[Trophy, Star, Award, Flame].map((Icon, i) => (
            <motion.div
              key={i}
              className="absolute opacity-10"
              style={{ left: `${15 + i * 22}%`, top: `${20 + (i % 2) * 40}%` }}
              animate={{ y: [0, -12, 0], rotate: [0, 8, -8, 0] }}
              transition={{ duration: 4 + i, repeat: Infinity, delay: i * 0.7 }}
            >
              <Icon className="h-8 w-8 text-xp" />
            </motion.div>
          ))}
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-3">
            <div className="p-2 bg-xp/20 rounded-lg">
              <Trophy className="h-5 w-5 text-xp" />
            </div>
            <span className="text-xs font-bold text-xp uppercase tracking-widest">Ranking Semanal</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-1 font-display">
            Scoreboard
          </h1>
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <Calendar className="h-4 w-4" />
            <span>{weekRange}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 mt-6">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="flex items-center gap-2 px-4 py-2 bg-perma-m/10 rounded-full border border-perma-m/30"
            >
              <Users className="h-4 w-4 text-perma-m" />
              <span className="font-bold text-sm text-perma-m">{activeUsers} Ativos</span>
            </motion.div>
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="flex items-center gap-2 px-4 py-2 bg-xp/10 rounded-full border border-xp/30"
            >
              <Zap className="h-4 w-4 text-xp" />
              <span className="font-bold text-sm text-xp">{totalXP.toLocaleString()} XP</span>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Scope Tabs */}
      <Tabs value={scope} onValueChange={(v) => setScope(v as any)}>
        <TabsList className="w-full grid grid-cols-3 bg-card/50 border border-border">
          <TabsTrigger value="global" className="gap-1.5 text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <Globe className="h-3.5 w-3.5" /> Global
          </TabsTrigger>
          <TabsTrigger value="school" className="gap-1.5 text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <School className="h-3.5 w-3.5" /> Escola
          </TabsTrigger>
          <TabsTrigger value="class" className="gap-1.5 text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <GraduationCap className="h-3.5 w-3.5" /> Turma
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Personal Rank Card */}
      {userRank && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="bg-gradient-to-r from-primary/5 via-card to-xp/5 border-primary/20 overflow-hidden">
            <CardContent className="p-4 md:p-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-lg shadow-primary/20">
                  <Target className="h-7 w-7 text-primary-foreground" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Sua Posição</p>
                  <div className="flex items-baseline gap-4 mt-1">
                    <div>
                      <span className="text-3xl font-black text-foreground">{userRank.global_rank}º</span>
                      <span className="text-xs text-muted-foreground ml-1">global</span>
                    </div>
                    {userRank.school_rank && (
                      <div>
                        <span className="text-xl font-bold text-perma-e">{userRank.school_rank}º</span>
                        <span className="text-xs text-muted-foreground ml-1">escola</span>
                      </div>
                    )}
                    {userRank.class_rank && (
                      <div>
                        <span className="text-xl font-bold text-perma-r">{userRank.class_rank}º</span>
                        <span className="text-xs text-muted-foreground ml-1">turma</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1 justify-end">
                    <Zap className="h-4 w-4 text-xp fill-xp" />
                    <span className="text-xl font-bold text-xp">{userRank.xp_earned.toLocaleString()}</span>
                  </div>
                  <p className="text-[10px] text-muted-foreground">XP esta semana</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-16">
          <Loader2 className="h-10 w-10 animate-spin text-primary mb-3" />
          <p className="text-sm text-muted-foreground">Carregando ranking...</p>
        </div>
      )}

      {/* Error */}
      {error && (
        <Card className="bg-destructive/5 border-destructive/20 p-6 text-center">
          <p className="text-destructive text-sm">{error}</p>
        </Card>
      )}

      {/* Animated Podium */}
      {!loading && filteredLeaderboard.length >= 3 && (
        <AnimatedPodium top3={filteredLeaderboard.slice(0, 3)} currentUserId={user?.id} />
      )}

      {/* XP Distribution Chart */}
      {!loading && filteredLeaderboard.length > 0 && (
        <WeeklyDistributionChart leaderboard={filteredLeaderboard} />
      )}

      {/* Full Ranking List */}
      {!loading && filteredLeaderboard.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="border-border overflow-hidden">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h2 className="font-bold text-foreground flex items-center gap-2 text-sm">
                <Flame className="h-4 w-4 text-streak" />
                Top {Math.min(filteredLeaderboard.length, 10)} da Semana
              </h2>
              <Badge variant="secondary" className="text-[10px]">
                {filteredLeaderboard.length} participantes
              </Badge>
            </div>
            <div className="divide-y divide-border">
              {filteredLeaderboard.map((entry, idx) => (
                <RankCard
                  key={entry.user_id}
                  rank={entry.rank}
                  name={entry.name}
                  avatarId={entry.avatar_id}
                  xpEarned={entry.xp_earned}
                  isCurrentUser={user?.id === entry.user_id}
                  index={idx}
                />
              ))}
            </div>
          </Card>
        </motion.div>
      )}

      {/* Empty State */}
      {!loading && filteredLeaderboard.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-20"
        >
          <div className="w-20 h-20 mx-auto mb-6 rounded-3xl bg-xp/10 flex items-center justify-center border border-xp/20">
            <Trophy className="h-10 w-10 text-xp/40" />
          </div>
          <h3 className="font-bold text-foreground mb-2 text-lg">Nenhum XP esta semana</h3>
          <p className="text-muted-foreground text-sm max-w-sm mx-auto">
            Faça check-ins, complete missões e pratique ferramentas para aparecer no ranking!
          </p>
        </motion.div>
      )}
    </div>
  );
};

export default Scoreboard;
