import React, { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { GamificationStats, CheckInEntry, DiagnosticResult } from '../lib/types';
import { calculateLevel, LEVELS, BADGES } from '../lib/gamification-data';
import { useToast } from '@/hooks/use-toast';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { useGamificationDb, FullGamificationData } from '@/hooks/useGamificationDb';
import { useRealtimeGamification } from '@/hooks/useRealtimeGamification';
import type { Database } from '@/integrations/supabase/types';

type WellbeingState = 'THRIVING' | 'STABLE' | 'AT_RISK_ANXIETY' | 'AT_RISK_BURNOUT';
type DbCheckIn = Database['public']['Tables']['check_ins']['Row'];

interface GamificationContextType {
  stats: GamificationStats;
  diagnosticResults: DiagnosticResult[];
  currentLevel: ReturnType<typeof calculateLevel>['current'];
  levelProgress: number;
  xpToNextLevel: number;
  wellbeingState: WellbeingState;
  isLoading: boolean;
  addXp: (amount: number, source: string) => Promise<void>;
  completeMission: (missionId: string, xpReward: number) => Promise<void>;
  addBadge: (badgeId: string) => Promise<void>;
  recordCheckIn: (entry: CheckInEntry) => Promise<void>;
  saveDiagnosticResult: (result: DiagnosticResult) => Promise<void>;
  refreshData: () => Promise<void>;
}

const GamificationContext = createContext<GamificationContextType | undefined>(undefined);

const INITIAL_STATS: GamificationStats = {
  xp: 0,
  streak: 0,
  completedMissions: [],
  badges: [],
  checkInHistory: [],
  coins: 0,
};

// Convert DB check-in to frontend format
const mapDbCheckInToEntry = (checkIn: DbCheckIn): CheckInEntry => ({
  date: checkIn.check_in_date,
  mood: checkIn.mood,
  energy: checkIn.energy,
  note: checkIn.note || undefined
});

// Convert DB diagnostic to frontend format
const mapDbDiagnosticToResult = (dbResult: Database['public']['Tables']['diagnostic_results']['Row']): DiagnosticResult => ({
  id: dbResult.id,
  surveyId: dbResult.survey_id,
  date: dbResult.completed_at,
  scores: dbResult.scores as Record<'P' | 'E' | 'R' | 'M' | 'A' | 'V', number>,
  overallScore: Number(dbResult.overall_score),
  answers: dbResult.answers as Record<string, number>,
  timeSpent: dbResult.time_spent || 0
});

export const GamificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { session } = useSupabaseAuth();
  const userId = session?.user?.id;
  
  const [stats, setStats] = useState<GamificationStats>(INITIAL_STATS);
  const [diagnosticResults, setDiagnosticResults] = useState<DiagnosticResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const { toast } = useToast();
  const db = useGamificationDb();

  // Load data from Supabase when user logs in
  const loadGamificationData = useCallback(async () => {
    if (!userId) {
      setStats(INITIAL_STATS);
      setDiagnosticResults([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const data = await db.fetchGamificationData(userId);
      
      setStats({
        xp: data.stats?.xp || 0,
        streak: data.stats?.streak || 0,
        coins: data.stats?.coins || 0,
        completedMissions: data.completedMissions,
        badges: data.badges,
        checkInHistory: data.checkInHistory.map(mapDbCheckInToEntry)
      });

      setDiagnosticResults(data.diagnosticResults.map(mapDbDiagnosticToResult));
    } catch (error) {
      console.error('Error loading gamification data:', error);
    } finally {
      setIsLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  useEffect(() => {
    loadGamificationData();
  }, [loadGamificationData]);

  // Realtime handlers
  const handleRealtimeStatsChange = useCallback((newStats: Database['public']['Tables']['gamification_stats']['Row']) => {
    const oldLevel = calculateLevel(stats.xp).current.level;
    const newLevel = calculateLevel(newStats.xp).current.level;
    
    setStats(prev => ({
      ...prev,
      xp: newStats.xp,
      streak: newStats.streak,
      coins: newStats.coins,
    }));

    // Level up notification
    if (newLevel > oldLevel) {
      toast({
        title: "🎉 Level Up!",
        description: `Você alcançou o nível ${newLevel}: ${LEVELS[newLevel - 1]?.title}`,
      });
    }
  }, [stats.xp, toast]);

  const handleRealtimeBadgeEarned = useCallback((badge: Database['public']['Tables']['badges_earned']['Row']) => {
    if (!stats.badges.includes(badge.badge_id)) {
      setStats(prev => ({
        ...prev,
        badges: [...prev.badges, badge.badge_id],
      }));

      const badgeInfo = BADGES.find(b => b.id === badge.badge_id);
      toast({
        title: "🏆 Nova Conquista!",
        description: badgeInfo?.name || "Você desbloqueou um novo badge!",
      });
    }
  }, [stats.badges, toast]);

  const handleRealtimeXpChange = useCallback((xpEntry: Database['public']['Tables']['xp_history']['Row']) => {
    // XP already updated via stats change, but we can show a toast for visibility
    if (xpEntry.amount > 0) {
      toast({
        title: `+${xpEntry.amount} XP`,
        description: xpEntry.description || xpEntry.source,
      });
    }
  }, [toast]);

  const handleRealtimeNotification = useCallback((notification: Database['public']['Tables']['notifications']['Row']) => {
    toast({
      title: notification.title,
      description: notification.message,
      variant: notification.type === 'WARNING' ? 'destructive' : 'default',
    });
  }, [toast]);

  // Subscribe to realtime updates
  useRealtimeGamification({
    userId,
    onStatsChange: handleRealtimeStatsChange,
    onBadgeEarned: handleRealtimeBadgeEarned,
    onXpChange: handleRealtimeXpChange,
    onNotification: handleRealtimeNotification,
  });

  const levelInfo = calculateLevel(stats.xp);
  const currentLevel = levelInfo.current;
  const levelProgress = levelInfo.progress;
  const xpToNextLevel = levelInfo.toNext;

  // Determine wellbeing state based on recent check-ins
  const wellbeingState: WellbeingState = React.useMemo(() => {
    const recentCheckIns = stats.checkInHistory.slice(0, 7);
    if (recentCheckIns.length === 0) return 'STABLE';
    
    const avgMood = recentCheckIns.reduce((sum, c) => sum + c.mood, 0) / recentCheckIns.length;
    const avgEnergy = recentCheckIns.reduce((sum, c) => sum + c.energy, 0) / recentCheckIns.length;
    
    if (avgMood >= 4 && avgEnergy >= 4) return 'THRIVING';
    if (avgMood <= 2 && avgEnergy >= 3) return 'AT_RISK_ANXIETY';
    if (avgMood <= 2 && avgEnergy <= 2) return 'AT_RISK_BURNOUT';
    return 'STABLE';
  }, [stats.checkInHistory]);

  const addXp = async (amount: number, source: string) => {
    if (!userId) return;

    const oldLevel = calculateLevel(stats.xp).current.level;
    
    const { error } = await db.addXp(userId, amount, source);
    
    if (error) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Não foi possível adicionar XP.",
      });
      return;
    }

    // Optimistically update UI
    const newXp = stats.xp + amount;
    const newLevel = calculateLevel(newXp).current.level;
    
    setStats(prev => ({ ...prev, xp: newXp, coins: Math.floor(newXp / 100) }));

    if (newLevel > oldLevel) {
      toast({
        title: "🎉 Level Up!",
        description: `Você alcançou o nível ${newLevel}: ${LEVELS[newLevel - 1]?.title}`,
      });
    }

    toast({
      title: `+${amount} XP`,
      description: source,
    });
  };

  const completeMission = async (missionId: string, xpReward: number) => {
    if (!userId) return;
    if (stats.completedMissions.includes(missionId)) return;
    
    const { error, alreadyCompleted } = await db.completeMission(userId, missionId, xpReward);
    
    if (alreadyCompleted) return;
    
    if (error) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Não foi possível completar a missão.",
      });
      return;
    }

    // Optimistically update UI
    setStats(prev => ({
      ...prev,
      completedMissions: [...prev.completedMissions, missionId],
      xp: prev.xp + xpReward,
      coins: Math.floor((prev.xp + xpReward) / 100)
    }));

    toast({
      title: "🎯 Missão Completada!",
      description: `+${xpReward} XP`,
    });
  };

  const addBadge = async (badgeId: string) => {
    if (!userId) return;
    if (stats.badges.includes(badgeId)) return;
    
    const { error, alreadyEarned } = await db.addBadge(userId, badgeId);
    
    if (alreadyEarned) return;
    
    if (error) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Não foi possível adicionar o badge.",
      });
      return;
    }

    // Optimistically update UI
    setStats(prev => ({
      ...prev,
      badges: [...prev.badges, badgeId],
    }));

    toast({
      title: "🏆 Nova Conquista!",
      description: "Você desbloqueou um novo badge!",
    });
  };

  const recordCheckIn = async (entry: CheckInEntry) => {
    if (!userId) return;
    
    const { error, alreadyCheckedIn } = await db.recordCheckIn(
      userId,
      entry.mood,
      entry.energy,
      entry.note
    );
    
    if (alreadyCheckedIn) {
      toast({
        title: "📝 Check-in já realizado",
        description: "Você já fez seu check-in hoje!",
      });
      return;
    }
    
    if (error) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Não foi possível registrar o check-in.",
      });
      return;
    }

    // Refresh data to get updated streak from trigger
    await loadGamificationData();

    toast({
      title: "✨ Check-in Registrado!",
      description: "Seu bem-estar foi salvo com sucesso.",
    });
  };

  const saveDiagnosticResult = async (result: DiagnosticResult) => {
    if (!userId) return;
    
    const { error } = await db.saveDiagnosticResult(userId, result);
    
    if (error) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Não foi possível salvar o diagnóstico.",
      });
      return;
    }

    // Optimistically update UI
    setDiagnosticResults(prev => [result, ...prev]);
    
    toast({
      title: "📊 Diagnóstico Salvo!",
      description: "Seu resultado foi registrado com sucesso. +100 XP!",
    });

    // Refresh to get updated XP
    await loadGamificationData();
  };

  const refreshData = async () => {
    await loadGamificationData();
  };

  return (
    <GamificationContext.Provider value={{
      stats,
      diagnosticResults,
      currentLevel,
      levelProgress,
      xpToNextLevel,
      wellbeingState,
      isLoading,
      addXp,
      completeMission,
      addBadge,
      recordCheckIn,
      saveDiagnosticResult,
      refreshData,
    }}>
      {children}
    </GamificationContext.Provider>
  );
};

export const useGamification = () => {
  const context = useContext(GamificationContext);
  if (context === undefined) {
    throw new Error('useGamification must be used within a GamificationProvider');
  }
  return context;
};
