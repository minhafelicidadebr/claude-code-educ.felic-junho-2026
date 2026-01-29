import React from 'react';
import { Trophy, TrendingUp, Minus, Medal, Crown, Flame, Zap, Users, Globe, School, GraduationCap, Loader2, Calendar } from 'lucide-react';
import { useWeeklyLeaderboard } from '@/hooks/useWeeklyLeaderboard';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { format, startOfWeek, endOfWeek } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const RankBadge = ({ position }: { position: number }) => {
  if (position === 1) return (
    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-yellow-400 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/30">
      <Crown className="h-5 w-5 text-white" />
    </div>
  );
  if (position === 2) return (
    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-gray-300 to-gray-500 flex items-center justify-center">
      <Medal className="h-5 w-5 text-white" />
    </div>
  );
  if (position === 3) return (
    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center">
      <Medal className="h-5 w-5 text-white" />
    </div>
  );
  return (
    <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center text-muted-foreground font-bold">
      {position}
    </div>
  );
};

const AVATAR_EMOJIS: Record<string, string> = {
  'av1': '🦊', 'av2': '🐼', 'av3': '🦁', 'av4': '🐸',
  'av5': '🦉', 'av6': '🐱', 'av7': '🐶', 'av8': '🦄',
};

const getAvatarEmoji = (avatarId: string | null) => {
  if (!avatarId) return '👤';
  return AVATAR_EMOJIS[avatarId] || '👤';
};

interface RankingCardProps {
  rank: number;
  name: string;
  avatarId: string | null;
  xpEarned: number;
  isCurrentUser: boolean;
}

const RankingCard = ({ rank, name, avatarId, xpEarned, isCurrentUser }: RankingCardProps) => (
  <div className={`flex items-center gap-4 p-4 rounded-xl transition-all hover:bg-secondary group
    ${rank <= 3 ? 'bg-card border border-border' : 'hover:bg-card'}
    ${isCurrentUser ? 'ring-2 ring-primary bg-primary/5' : ''}`}
  >
    <RankBadge position={rank} />
    
    <div className="flex-1">
      <div className="flex items-center gap-2">
        <span className="text-xl">{getAvatarEmoji(avatarId)}</span>
        <h3 className={`font-bold group-hover:text-primary transition-colors ${isCurrentUser ? 'text-primary' : 'text-foreground'}`}>
          {name}
          {isCurrentUser && <span className="text-xs ml-2 text-muted-foreground">(você)</span>}
        </h3>
      </div>
    </div>

    <div className="text-right">
      <p className="text-lg font-bold text-xp">{xpEarned.toLocaleString()}</p>
      <p className="text-xs text-muted-foreground">XP</p>
    </div>
  </div>
);

export const Scoreboard = () => {
  const { leaderboard, userRank, loading, error } = useWeeklyLeaderboard();
  const { user } = useSupabaseAuth();
  
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  const weekEnd = endOfWeek(new Date(), { weekStartsOn: 1 });
  const weekRange = `${format(weekStart, 'd', { locale: ptBR })} - ${format(weekEnd, 'd MMM', { locale: ptBR })}`;

  const totalXP = leaderboard.reduce((sum, entry) => sum + entry.xp_earned, 0);
  const activeUsers = leaderboard.length;

  return (
    <div className="space-y-8 animate-fade-in pb-20">
      {/* Header */}
      <div className="relative bg-gradient-to-br from-card to-secondary rounded-3xl p-8 border border-border overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-xp/20 rounded-full blur-[80px] pointer-events-none" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <Trophy className="h-5 w-5 text-xp" />
            <span className="text-xs font-bold text-xp uppercase tracking-widest">Ranking Semanal</span>
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2 font-display">
            Scoreboard
          </h1>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>{weekRange}</span>
          </div>

          <div className="flex items-center gap-4 mt-6 flex-wrap">
            <div className="flex items-center gap-2 px-4 py-2 bg-perma-m/10 rounded-full border border-perma-m/30">
              <Users className="h-5 w-5 text-perma-m" />
              <span className="font-bold text-perma-m">{activeUsers} Ativos</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-xp/10 rounded-full border border-xp/30">
              <Zap className="h-5 w-5 text-xp" />
              <span className="font-bold text-xp">{totalXP.toLocaleString()} XP Total</span>
            </div>
          </div>
        </div>
      </div>

      {/* User Rank Summary */}
      {userRank && (
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-card rounded-xl p-4 border border-border text-center">
            <Globe className="h-5 w-5 text-primary mx-auto mb-2" />
            <p className="text-2xl font-bold text-foreground">{userRank.global_rank}º</p>
            <p className="text-xs text-muted-foreground">Global</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border text-center">
            <School className="h-5 w-5 text-perma-e mx-auto mb-2" />
            <p className="text-2xl font-bold text-foreground">{userRank.school_rank || '-'}º</p>
            <p className="text-xs text-muted-foreground">Escola</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border text-center">
            <GraduationCap className="h-5 w-5 text-perma-r mx-auto mb-2" />
            <p className="text-2xl font-bold text-foreground">{userRank.class_rank || '-'}º</p>
            <p className="text-xs text-muted-foreground">Turma</p>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="bg-destructive/10 border border-destructive/30 rounded-xl p-4 text-center">
          <p className="text-destructive">{error}</p>
        </div>
      )}

      {/* Top 3 Podium */}
      {!loading && leaderboard.length >= 3 && (
        <div className="grid grid-cols-3 gap-4">
          {[1, 0, 2].map((orderIdx) => {
            const entry = leaderboard[orderIdx];
            if (!entry) return null;
            
            const heights = ['h-36', 'h-28', 'h-24'];
            const bgColors = ['bg-xp', 'bg-gray-400', 'bg-orange-500'];
            
            return (
              <div key={entry.user_id} className={`flex flex-col items-center ${orderIdx === 0 ? 'order-first md:order-none' : ''}`}>
                <div className={`w-full ${heights[orderIdx]} bg-gradient-to-t from-card to-secondary rounded-t-2xl border border-b-0 border-border flex flex-col items-center justify-end p-4`}>
                  <div className="text-2xl mb-2">{getAvatarEmoji(entry.avatar_id)}</div>
                  <h3 className="font-bold text-foreground text-center text-sm truncate max-w-full">{entry.name}</h3>
                  <p className="text-xs text-xp font-bold">{entry.xp_earned.toLocaleString()} XP</p>
                </div>
                <div className={`w-full h-8 flex items-center justify-center font-bold text-lg ${bgColors[orderIdx]} text-white`}>
                  {entry.rank}º
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Empty State */}
      {!loading && leaderboard.length === 0 && (
        <div className="bg-card rounded-2xl border border-border p-8 text-center">
          <Trophy className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-bold text-foreground mb-2">Nenhum XP esta semana</h3>
          <p className="text-muted-foreground text-sm">
            Faça check-ins e complete missões para aparecer no ranking!
          </p>
        </div>
      )}

      {/* Full Ranking */}
      {!loading && leaderboard.length > 0 && (
        <div className="bg-card rounded-2xl border border-border overflow-hidden">
          <div className="p-4 border-b border-border">
            <h2 className="font-bold text-foreground flex items-center gap-2">
              <Flame className="h-4 w-4 text-streak" />
              Top 10 da Semana
            </h2>
          </div>
          <div className="divide-y divide-border">
            {leaderboard.map((entry) => (
              <RankingCard 
                key={entry.user_id} 
                rank={entry.rank}
                name={entry.name}
                avatarId={entry.avatar_id}
                xpEarned={entry.xp_earned}
                isCurrentUser={user?.id === entry.user_id}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Scoreboard;
