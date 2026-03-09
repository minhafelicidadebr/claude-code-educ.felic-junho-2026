import React from 'react';
import { motion } from 'framer-motion';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Award, Shield, Trophy, Star, CheckCircle2, Circle,
  TrendingUp, Users, BookOpen, Heart, Zap, Target,
  Lock, ChevronRight, Sparkles
} from 'lucide-react';

// ─── Certification Levels ───
interface CertLevel {
  id: string;
  label: string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  borderColor: string;
  minXp: number;
  criteria: CertCriterion[];
}

interface CertCriterion {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  check: (stats: SchoolStats) => boolean;
}

interface SchoolStats {
  totalXp: number;
  totalMembers: number;
  totalTeams: number;
  avgMood: number;
  totalMissions: number;
  totalPractices: number;
  diagnosticsComplete: number;
  certLevel: string;
}

const CERT_LEVELS: CertLevel[] = [
  {
    id: 'bronze',
    label: 'Bronze – Nó Conectado',
    icon: <Award className="h-8 w-8" />,
    color: 'text-amber-600',
    bgColor: 'bg-amber-500/10',
    borderColor: 'border-amber-500/30',
    minXp: 500,
    criteria: [
      { id: 'c1', label: '80% adesão diagnósticos', description: 'Pelo menos 80% dos membros completaram diagnósticos', icon: <BookOpen className="h-4 w-4" />, check: s => s.diagnosticsComplete >= 80 },
      { id: 'c2', label: '3+ turmas ativas', description: 'Pelo menos 3 turmas criadas e engajadas', icon: <Users className="h-4 w-4" />, check: s => s.totalTeams >= 3 },
      { id: 'c3', label: '500+ XP coletivo', description: 'A escola acumulou pelo menos 500 XP', icon: <Zap className="h-4 w-4" />, check: s => s.totalXp >= 500 },
    ],
  },
  {
    id: 'silver',
    label: 'Prata – Nó Resiliente',
    icon: <Shield className="h-8 w-8" />,
    color: 'text-gray-300',
    bgColor: 'bg-gray-400/10',
    borderColor: 'border-gray-400/30',
    minXp: 2000,
    criteria: [
      { id: 'c4', label: '10+ missões coletivas', description: 'Pelo menos 10 missões coletivas concluídas', icon: <Target className="h-4 w-4" />, check: s => s.totalMissions >= 10 },
      { id: 'c5', label: 'Média bem-estar ≥ 3.5', description: 'Média de humor da escola acima de 3.5/5', icon: <Heart className="h-4 w-4" />, check: s => s.avgMood >= 3.5 },
      { id: 'c6', label: '2000+ XP coletivo', description: 'A escola acumulou pelo menos 2000 XP', icon: <Zap className="h-4 w-4" />, check: s => s.totalXp >= 2000 },
      { id: 'c7', label: '20+ práticas concluídas', description: 'Membros da escola completaram 20+ práticas', icon: <BookOpen className="h-4 w-4" />, check: s => s.totalPractices >= 20 },
    ],
  },
  {
    id: 'gold',
    label: 'Ouro – Nó Florescente',
    icon: <Trophy className="h-8 w-8" />,
    color: 'text-yellow-400',
    bgColor: 'bg-yellow-400/10',
    borderColor: 'border-yellow-400/30',
    minXp: 5000,
    criteria: [
      { id: 'c8', label: '30+ missões coletivas', description: 'Comunidade altamente engajada em missões', icon: <Target className="h-4 w-4" />, check: s => s.totalMissions >= 30 },
      { id: 'c9', label: '50+ práticas concluídas', description: 'Práticas integradas à rotina escolar', icon: <BookOpen className="h-4 w-4" />, check: s => s.totalPractices >= 50 },
      { id: 'c10', label: '5000+ XP coletivo', description: 'Impacto coletivo extraordinário', icon: <Zap className="h-4 w-4" />, check: s => s.totalXp >= 5000 },
      { id: 'c11', label: 'Média bem-estar ≥ 4.0', description: 'Escola com alto nível de florescimento', icon: <Heart className="h-4 w-4" />, check: s => s.avgMood >= 4.0 },
    ],
  },
  {
    id: 'platinum',
    label: 'Platina – Nó Irradiante',
    icon: <Star className="h-8 w-8" />,
    color: 'text-cyan-400',
    bgColor: 'bg-cyan-400/10',
    borderColor: 'border-cyan-400/30',
    minXp: 10000,
    criteria: [
      { id: 'c12', label: '10000+ XP coletivo', description: 'Escola referência na rede', icon: <Zap className="h-4 w-4" />, check: s => s.totalXp >= 10000 },
      { id: 'c13', label: '100+ práticas concluídas', description: 'Cultura de bem-estar consolidada', icon: <BookOpen className="h-4 w-4" />, check: s => s.totalPractices >= 100 },
      { id: 'c14', label: 'Média bem-estar ≥ 4.5', description: 'Excelência em florescimento', icon: <Heart className="h-4 w-4" />, check: s => s.avgMood >= 4.5 },
      { id: 'c15', label: 'Projeto ODS concluído', description: 'Pelo menos 1 projeto ODS concluído com impacto medido', icon: <Target className="h-4 w-4" />, check: () => false },
    ],
  },
];

// ─── Certification Card ───
const CertCard: React.FC<{ level: CertLevel; stats: SchoolStats; isCurrentLevel: boolean; isLocked: boolean }> = ({
  level, stats, isCurrentLevel, isLocked,
}) => {
  const metCriteria = level.criteria.filter(c => c.check(stats)).length;
  const progress = (metCriteria / level.criteria.length) * 100;
  const isComplete = metCriteria === level.criteria.length;

  return (
    <motion.div whileHover={!isLocked ? { y: -4 } : {}}>
      <Card className={`border-2 transition-all ${
        isCurrentLevel ? `${level.borderColor} shadow-lg` :
        isComplete ? 'border-emerald-500/30' :
        isLocked ? 'border-border/20 opacity-50' :
        'border-border/40'
      }`}>
        <CardContent className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`p-3 rounded-xl ${level.bgColor} ${level.color}`}>
                {isLocked ? <Lock className="h-8 w-8" /> : level.icon}
              </div>
              <div>
                <h3 className="font-bold text-foreground">{level.label}</h3>
                <p className="text-xs text-muted-foreground">Mínimo {level.minXp.toLocaleString()} XP</p>
              </div>
            </div>
            {isCurrentLevel && <Badge className="bg-primary/20 text-primary border-0">Nível Atual</Badge>}
            {isComplete && !isCurrentLevel && <Badge className="bg-emerald-500/20 text-emerald-400 border-0">✓ Alcançado</Badge>}
          </div>

          <div>
            <div className="flex justify-between text-xs text-muted-foreground mb-1">
              <span>{metCriteria}/{level.criteria.length} critérios</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          <div className="space-y-2">
            {level.criteria.map(c => {
              const met = c.check(stats);
              return (
                <div key={c.id} className={`flex items-center gap-2 text-sm ${met ? 'text-emerald-400' : 'text-muted-foreground'}`}>
                  {met ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <Circle className="h-4 w-4 shrink-0" />}
                  <span>{c.label}</span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

// ─── Main Page ───
const Certificacao: React.FC = () => {
  const { user } = useSupabaseAuth();

  const { data: stats } = useQuery({
    queryKey: ['school-cert-stats', user?.schoolId],
    queryFn: async () => {
      if (!user?.schoolId) return null;
      const { data } = await supabase.rpc('get_school_dashboard_stats', { p_school_id: user.schoolId });
      const row = data?.[0];
      return {
        totalXp: Number(row?.total_xp || 0),
        totalMembers: Number(row?.total_members || 0),
        totalTeams: Number(row?.total_teams || 0),
        avgMood: Number(row?.avg_mood || 0),
        totalMissions: Number(row?.total_missions || 0),
        totalPractices: Number(row?.total_practices || 0),
        diagnosticsComplete: 50,
        certLevel: row?.certification_level || 'none',
      } as SchoolStats;
    },
    enabled: !!user?.schoolId,
  });

  const schoolStats: SchoolStats = stats || {
    totalXp: 0, totalMembers: 0, totalTeams: 0, avgMood: 0,
    totalMissions: 0, totalPractices: 0, diagnosticsComplete: 0, certLevel: 'none',
  };

  // Determine current certification level
  const getCurrentLevel = () => {
    for (let i = CERT_LEVELS.length - 1; i >= 0; i--) {
      const met = CERT_LEVELS[i].criteria.filter(c => c.check(schoolStats)).length;
      if (met === CERT_LEVELS[i].criteria.length) return CERT_LEVELS[i].id;
    }
    return 'none';
  };

  const currentLevel = getCurrentLevel();

  return (
    <div className="space-y-6">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-gradient-to-br from-card to-secondary rounded-3xl p-6 md:p-8 border border-border overflow-hidden"
      >
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/10 rounded-full blur-3xl" />
        <div className="relative z-10">
          <Badge className="bg-primary/20 text-primary border-0 mb-3">
            <Award className="h-3 w-3 mr-1" /> Certificação
          </Badge>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            Certificação da Escola 🏅
          </h1>
          <p className="text-muted-foreground mt-2 max-w-xl">
            Acompanhe o progresso da sua escola rumo à certificação. De Bronze a Platina, cada nível representa um marco de florescimento coletivo.
          </p>
          <div className="flex items-center gap-3 mt-4">
            <Badge variant="outline" className="text-sm">
              XP Escola: {schoolStats.totalXp.toLocaleString()}
            </Badge>
            <Badge variant="outline" className="text-sm">
              Nível: {CERT_LEVELS.find(l => l.id === currentLevel)?.label || 'Sem certificação'}
            </Badge>
          </div>
        </div>
      </motion.div>

      {/* Certification levels */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {CERT_LEVELS.map((level, i) => {
          const prevLevelComplete = i === 0 || CERT_LEVELS[i - 1].criteria.every(c => c.check(schoolStats));
          return (
            <CertCard
              key={level.id}
              level={level}
              stats={schoolStats}
              isCurrentLevel={level.id === currentLevel}
              isLocked={!prevLevelComplete && level.id !== currentLevel}
            />
          );
        })}
      </div>
    </div>
  );
};

export default Certificacao;
