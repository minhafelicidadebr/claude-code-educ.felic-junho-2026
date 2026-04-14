// ============================================
// BENCHMARK MODEL — Anonymized comparative insights
// JSON_12: DATA_MOAT_PERSONALIZATION_AND_UNICORN_READINESS
// ============================================

export interface SchoolBenchmark {
  schoolId: string;
  schoolName: string;
  permaAvg: Record<string, number>;
  engagementRate: number;
  streakAvg: number;
  diagnosticCoverage: number;
  missionCompletionRate: number;
  certificationLevel?: string;
}

export interface NetworkBenchmark {
  totalSchools: number;
  totalUsers: number;
  permaNetworkAvg: Record<string, number>;
  engagementRateAvg: number;
  topPerformers: Array<{ schoolId: string; score: number }>;
  riskSchools: Array<{ schoolId: string; score: number; reason: string }>;
}

export interface CompositeWellbeingIndex {
  score: number; // 0-100
  trend: 'improving' | 'stable' | 'declining';
  components: {
    permaScore: number;
    engagementScore: number;
    socialScore: number;
    growthScore: number;
  };
  percentile: number; // vs network
}

/**
 * Compute a Composite Wellbeing Index (CWI) from individual data.
 * Weights: PERMA 40%, Engagement 25%, Social 20%, Growth 15%
 */
export function computeWellbeingIndex(data: {
  permaAvg: number; // 0-100
  streakDays: number;
  missionsCompleted: number;
  giftsGiven: number;
  badgesEarned: number;
  academyProgress: number; // 0-100
}): Omit<CompositeWellbeingIndex, 'percentile' | 'trend'> {
  const engagementScore = Math.min(100,
    (Math.min(data.streakDays, 30) / 30) * 50 +
    (Math.min(data.missionsCompleted, 20) / 20) * 50
  );

  const socialScore = Math.min(100,
    (Math.min(data.giftsGiven, 10) / 10) * 50 +
    (Math.min(data.badgesEarned, 15) / 15) * 50
  );

  const growthScore = Math.min(100, data.academyProgress);

  const score = Math.round(
    data.permaAvg * 0.4 +
    engagementScore * 0.25 +
    socialScore * 0.2 +
    growthScore * 0.15
  );

  return {
    score,
    components: {
      permaScore: Math.round(data.permaAvg),
      engagementScore: Math.round(engagementScore),
      socialScore: Math.round(socialScore),
      growthScore: Math.round(growthScore),
    },
  };
}

/**
 * Anonymized aggregate comparison (school vs network).
 */
export function compareToNetwork(
  schoolScore: number,
  networkScores: number[]
): { percentile: number; trend: string } {
  if (networkScores.length === 0) return { percentile: 50, trend: 'stable' };

  const sorted = [...networkScores].sort((a, b) => a - b);
  const belowCount = sorted.filter(s => s < schoolScore).length;
  const percentile = Math.round((belowCount / sorted.length) * 100);

  return { percentile, trend: percentile > 60 ? 'improving' : percentile < 40 ? 'declining' : 'stable' };
}
