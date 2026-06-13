// ============================================
// RECOMMENDATION ENGINE — Context-aware suggestions
// JSON_12: DATA_MOAT_PERSONALIZATION_AND_UNICORN_READINESS
// ============================================

export interface RecommendationContext {
  streak: number;
  totalXp: number;
  lastCheckInMood?: number;
  lastCheckInEnergy?: number;
  completedMissions: number;
  diagnosticScores?: Record<string, number>;
  daysSinceLastDiagnostic?: number;
  hasCompletedOnboarding: boolean;
  role: string;
  timeOfDay: 'morning' | 'afternoon' | 'evening';
}

export interface Recommendation {
  id: string;
  type: 'action' | 'practice' | 'diagnostic' | 'mission' | 'ai_tool' | 'social';
  title: string;
  description: string;
  priority: number; // 1-10
  route: string;
  icon: string;
  permaFactor?: string;
  reasoning: string;
}

// hour injetável: sem isso, o teste só cobre o ramo da hora atual e a cobertura
// passa/falha conforme a hora em que o CI roda (flakiness temporal).
function getTimeOfDay(hour: number = new Date().getHours()): 'morning' | 'afternoon' | 'evening' {
  if (hour < 12) return 'morning';
  if (hour < 18) return 'afternoon';
  return 'evening';
}

export function generateRecommendations(ctx: RecommendationContext): Recommendation[] {
  const recs: Recommendation[] = [];

  // ── Streak-based ──
  if (ctx.streak === 0) {
    recs.push({
      id: 'start_streak',
      type: 'action',
      title: 'Comece sua sequência!',
      description: 'Faça um check-in diário para começar a construir seu hábito de bem-estar.',
      priority: 10,
      route: '/checkin',
      icon: '🔥',
      reasoning: 'Streak zerada - ação mais impactante para reengajamento',
    });
  } else if (ctx.streak >= 7) {
    recs.push({
      id: 'streak_celebration',
      type: 'social',
      title: `${ctx.streak} dias seguidos! 🎉`,
      description: 'Compartilhe sua conquista e inspire outros na rede.',
      priority: 6,
      route: '/perfil',
      icon: '🏆',
      reasoning: 'Streak alta - reforçar comportamento via reconhecimento social',
    });
  }

  // ── Mood-based ──
  if (ctx.lastCheckInMood && ctx.lastCheckInMood <= 2) {
    recs.push({
      id: 'low_mood_support',
      type: 'practice',
      title: 'Práticas de acolhimento',
      description: 'Exercícios gentis para cuidar do seu bem-estar emocional.',
      priority: 9,
      route: '/praticas',
      icon: '💛',
      permaFactor: 'P',
      reasoning: 'Humor baixo detectado - oferecer suporte emocional',
    });
    recs.push({
      id: 'ai_emotion_coach',
      type: 'ai_tool',
      title: 'Conversar com a Alegria',
      description: 'A IA mentora pode te ajudar a explorar como está se sentindo.',
      priority: 8,
      route: '/ia-mentora',
      icon: '🤖',
      permaFactor: 'E',
      reasoning: 'Humor baixo - sugerir suporte via IA com sensibilidade',
    });
  }

  // ── Diagnostic-based ──
  if (!ctx.diagnosticScores || Object.keys(ctx.diagnosticScores).length === 0) {
    recs.push({
      id: 'first_diagnostic',
      type: 'diagnostic',
      title: 'Descubra seu perfil PERMA+V',
      description: 'O diagnóstico revela seus pontos fortes e áreas de crescimento.',
      priority: 8,
      route: '/diagnosticos',
      icon: '📊',
      reasoning: 'Sem diagnóstico - fundamental para personalização',
    });
  } else if (ctx.daysSinceLastDiagnostic && ctx.daysSinceLastDiagnostic > 30) {
    recs.push({
      id: 'rediagnostic',
      type: 'diagnostic',
      title: 'Hora de reavaliar seu bem-estar',
      description: 'Já se passaram mais de 30 dias. Veja como você evoluiu!',
      priority: 7,
      route: '/diagnosticos',
      icon: '📈',
      reasoning: 'Diagnóstico desatualizado - dados para evolução longitudinal',
    });
  }

  // ── PERMA weakness targeting ──
  if (ctx.diagnosticScores) {
    const weakest = Object.entries(ctx.diagnosticScores)
      .sort(([, a], [, b]) => a - b)[0];
    if (weakest && weakest[1] < 60) {
      const factorNames: Record<string, string> = {
        P: 'Emoções Positivas', E: 'Engajamento', R: 'Relacionamentos',
        M: 'Significado', A: 'Realização', V: 'Vitalidade',
      };
      recs.push({
        id: `strengthen_${weakest[0]}`,
        type: 'practice',
        title: `Fortalecer: ${factorNames[weakest[0]] || weakest[0]}`,
        description: `Sua dimensão mais fraca. Práticas focadas podem fazer grande diferença.`,
        priority: 7,
        route: '/praticas',
        icon: '🎯',
        permaFactor: weakest[0],
        reasoning: `Dimensão ${weakest[0]} com score ${weakest[1]} - personalizar intervenção`,
      });
    }
  }

  // ── Mission suggestions ──
  if (ctx.completedMissions < 3) {
    recs.push({
      id: 'explore_missions',
      type: 'mission',
      title: 'Explore missões de bem-estar',
      description: 'Missões diárias e semanais para ganhar XP e crescer.',
      priority: 6,
      route: '/missoes',
      icon: '🗡️',
      reasoning: 'Poucas missões completadas - engajar no loop principal',
    });
  }

  // Sort by priority descending
  return recs.sort((a, b) => b.priority - a.priority).slice(0, 5);
}

export { getTimeOfDay };
