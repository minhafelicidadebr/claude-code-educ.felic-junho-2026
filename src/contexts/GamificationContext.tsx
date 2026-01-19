import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { GamificationStats, CheckInEntry, DiagnosticResult } from '../lib/types';
import { calculateLevel, LEVELS } from '../lib/gamification-data';
import { useToast } from '@/hooks/use-toast';

type WellbeingState = 'THRIVING' | 'STABLE' | 'AT_RISK_ANXIETY' | 'AT_RISK_BURNOUT';

interface GamificationContextType {
  stats: GamificationStats;
  diagnosticResults: DiagnosticResult[];
  currentLevel: ReturnType<typeof calculateLevel>['current'];
  levelProgress: number;
  xpToNextLevel: number;
  wellbeingState: WellbeingState;
  addXp: (amount: number, source: string) => void;
  completeMission: (missionId: string, xpReward: number) => void;
  addBadge: (badgeId: string) => void;
  recordCheckIn: (entry: CheckInEntry) => void;
  saveDiagnosticResult: (result: DiagnosticResult) => void;
  incrementStreak: () => void;
  resetStreak: () => void;
}

const GamificationContext = createContext<GamificationContextType | undefined>(undefined);

const INITIAL_STATS: GamificationStats = {
  xp: 450,
  streak: 3,
  completedMissions: [],
  badges: ['b1'],
  checkInHistory: [],
  coins: 150,
};

export const GamificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [stats, setStats] = useState<GamificationStats>(() => {
    const stored = localStorage.getItem('gamification_stats');
    return stored ? JSON.parse(stored) : INITIAL_STATS;
  });

  const [diagnosticResults, setDiagnosticResults] = useState<DiagnosticResult[]>(() => {
    const stored = localStorage.getItem('diagnostic_results');
    return stored ? JSON.parse(stored) : [];
  });
  
  const { toast } = useToast();

  useEffect(() => {
    localStorage.setItem('gamification_stats', JSON.stringify(stats));
  }, [stats]);

  useEffect(() => {
    localStorage.setItem('diagnostic_results', JSON.stringify(diagnosticResults));
  }, [diagnosticResults]);

  const levelInfo = calculateLevel(stats.xp);
  const currentLevel = levelInfo.current;
  const levelProgress = levelInfo.progress;
  const xpToNextLevel = levelInfo.toNext;

  // Determine wellbeing state based on recent check-ins
  const wellbeingState: WellbeingState = React.useMemo(() => {
    const recentCheckIns = stats.checkInHistory.slice(-7);
    if (recentCheckIns.length === 0) return 'STABLE';
    
    const avgMood = recentCheckIns.reduce((sum, c) => sum + c.mood, 0) / recentCheckIns.length;
    const avgEnergy = recentCheckIns.reduce((sum, c) => sum + c.energy, 0) / recentCheckIns.length;
    
    if (avgMood >= 4 && avgEnergy >= 4) return 'THRIVING';
    if (avgMood <= 2 && avgEnergy >= 3) return 'AT_RISK_ANXIETY';
    if (avgMood <= 2 && avgEnergy <= 2) return 'AT_RISK_BURNOUT';
    return 'STABLE';
  }, [stats.checkInHistory]);

  const addXp = (amount: number, source: string) => {
    const oldLevel = calculateLevel(stats.xp).current.level;
    
    setStats(prev => {
      const newXp = prev.xp + amount;
      const newLevel = calculateLevel(newXp).current.level;
      
      if (newLevel > oldLevel) {
        toast({
          title: "🎉 Level Up!",
          description: `Você alcançou o nível ${newLevel}: ${LEVELS[newLevel - 1]?.title}`,
        });
      }
      
      return { ...prev, xp: newXp };
    });

    toast({
      title: `+${amount} XP`,
      description: source,
    });
  };

  const completeMission = (missionId: string, xpReward: number) => {
    if (stats.completedMissions.includes(missionId)) return;
    
    setStats(prev => ({
      ...prev,
      completedMissions: [...prev.completedMissions, missionId],
    }));
    
    addXp(xpReward, 'Missão Completada');
  };

  const addBadge = (badgeId: string) => {
    if (stats.badges.includes(badgeId)) return;
    
    setStats(prev => ({
      ...prev,
      badges: [...prev.badges, badgeId],
    }));

    toast({
      title: "🏆 Nova Conquista!",
      description: "Você desbloqueou um novo badge!",
    });
  };

  const recordCheckIn = (entry: CheckInEntry) => {
    setStats(prev => ({
      ...prev,
      checkInHistory: [...prev.checkInHistory, entry],
    }));
    addXp(25, 'Check-in Diário');
    incrementStreak();
  };

  const saveDiagnosticResult = (result: DiagnosticResult) => {
    setDiagnosticResults(prev => [...prev, result]);
    toast({
      title: "📊 Diagnóstico Salvo!",
      description: "Seu resultado foi registrado com sucesso.",
    });
  };

  const incrementStreak = () => {
    setStats(prev => ({ ...prev, streak: prev.streak + 1 }));
  };

  const resetStreak = () => {
    setStats(prev => ({ ...prev, streak: 0 }));
  };

  return (
    <GamificationContext.Provider value={{
      stats,
      diagnosticResults,
      currentLevel,
      levelProgress,
      xpToNextLevel,
      wellbeingState,
      addXp,
      completeMission,
      addBadge,
      recordCheckIn,
      saveDiagnosticResult,
      incrementStreak,
      resetStreak,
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
