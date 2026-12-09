import React from 'react';
import { motion } from 'framer-motion';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { useActiveSeason } from '@/hooks/useActiveSeason';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { RequirePermission } from '@/components/auth/RequirePermission';
import { toast } from 'sonner';
import {
  Award, Shield, Trophy, CheckCircle2, Circle,
  Users, BookOpen, Heart, Zap, Target,
  Lock, Sparkles, Globe, Megaphone
} from 'lucide-react';
import { untypedDb } from '@/integrations/supabase/untyped';

// ─── Types ───
interface CertCriterion {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  check: (stats: SchoolStats) => boolean;
}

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

interface SchoolStats {
  totalXp: number;
  totalMembers: number;
  totalTeams: number;
  avgMood: number;
  totalMissions: number;
  totalPractices: number;
  diagnosticsComplete: number;
  teacherDiagRate: number;
  certLevel: string;
  odsValidated: number;
  odsDistinct: number;
  embaixadoriaActive: boolean;
}

// ─── Certification Levels ───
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
      { id: 'b1', label: '70%+ estudantes diagnosticados', description: 'PERMA+V ou FIB aplicado', icon: <BookOpen className="h-4 w-4" />, check: s => s.diagnosticsComplete >= 70 },
      { id: 'b2', label: '60%+ docentes diagnosticados', description: 'COPSOQ ou PERMA aplicado', icon: <Users className="h-4 w-4" />, check: s => s.teacherDiagRate >= 60 },
      { id: 'b3', label: 'Embaixadoria ativa', description: '1+ módulo aprovado nesta temporada', icon: <Megaphone className="h-4 w-4" />, check: s => s.embaixadoriaActive },
      { id: 'b4', label: '1+ projeto ODS validado', description: 'Projeto com status validated', icon: <Globe className="h-4 w-4" />, check: s => s.odsValidated >= 1 },
      { id: 'b5', label: '500+ XP coletivo', description: 'Engajamento basal atingido', icon: <Zap className="h-4 w-4" />, check: s => s.totalXp >= 500 },
    ],
  },
  {
    id: 'prata',
    label: 'Prata – Nó Resiliente',
    icon: <Shield className="h-8 w-8" />,
    color: 'text-gray-300',
    bgColor: 'bg-gray-400/10',
    borderColor: 'border-gray-400/30',
    minXp: 2000,
    criteria: [
      { id: 's1', label: '80%+ estudantes e docentes diagnosticados', description: 'Baseline ampliado nos dois grupos', icon: <BookOpen className="h-4 w-4" />, check: s => s.diagnosticsComplete >= 80 && s.teacherDiagRate >= 80 },
      { id: 's2', label: '2+ projetos ODS validados', description: 'Ampliação do impacto territorial', icon: <Globe className="h-4 w-4" />, check: s => s.odsValidated >= 2 },
      { id: 's3', label: '2+ ODS distintos cobertos', description: 'Diversidade de objetivos globais', icon: <Target className="h-4 w-4" />, check: s => s.odsDistinct >= 2 },
      { id: 's4', label: '2000+ XP coletivo', description: 'Engajamento sustentado', icon: <Zap className="h-4 w-4" />, check: s => s.totalXp >= 2000 },
      { id: 's5', label: 'Média bem-estar ≥ 3.5', description: 'Clima escolar positivo consolidado', icon: <Heart className="h-4 w-4" />, check: s => s.avgMood >= 3.5 },
    ],
  },
  {
    id: 'ouro',
    label: 'Ouro – Nó Florescente',
    icon: <Trophy className="h-8 w-8" />,
    color: 'text-yellow-400',
    bgColor: 'bg-yellow-400/10',
    borderColor: 'border-yellow-400/30',
    minXp: 5000,
    criteria: [
      { id: 'g1', label: '3+ projetos ODS validados', description: 'Impacto amplo e documentado', icon: <Globe className="h-4 w-4" />, check: s => s.odsValidated >= 3 },
      { id: 'g2', label: '3+ ODS distintos cobertos', description: 'Diversidade máxima de impacto', icon: <Target className="h-4 w-4" />, check: s => s.odsDistinct >= 3 },
      { id: 'g3', label: '5000+ XP coletivo', description: 'Escola referência de engajamento', icon: <Zap className="h-4 w-4" />, check: s => s.totalXp >= 5000 },
      { id: 'g4', label: 'Média bem-estar ≥ 4.0', description: 'Florescimento coletivo consolidado', icon: <Heart className="h-4 w-4" />, check: s => s.avgMood >= 4.0 },
      { id: 'g5', label: '50+ práticas concluídas', description: 'Cultura de bem-estar na rotina', icon: <BookOpen className="h-4 w-4" />, check: s => s.totalPractices >= 50 },
    ],
  },
];

// ─── CertCard ───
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
  const { season } = useActiveSeason();

  const { data: stats } = useQuery({
    queryKey: ['school-cert-stats', user?.schoolId, season?.id],
    queryFn: async () => {
      if (!user?.schoolId) return null;

      const [{ data: basicData }, snapResult] = await Promise.all([
        supabase.rpc('get_school_dashboard_stats', { p_school_id: user.schoolId }),
        season?.id
          ? untypedDb.rpc('compute_school_cert_snapshot', {
              p_school_id: user.schoolId,
              p_season_id: season.id,
            })
          : Promise.resolve({ data: null }),
      ]);

      const row = basicData?.[0];
      const snap = ((snapResult as { data?: unknown } | null)?.data || {}) as Record<string, number | undefined>;

      return {
        totalXp: Number(row?.total_xp || 0),
        totalMembers: Number(row?.total_members || 0),
        totalTeams: Number(row?.total_teams || 0),
        avgMood: Number(row?.avg_mood || 0),
        totalMissions: Number(row?.total_missions || 0),
        totalPractices: Number(row?.total_practices || 0),
        diagnosticsComplete: Number(snap.student_diag_rate || 0),
        teacherDiagRate: Number(snap.teacher_diag_rate || 0),
        certLevel: row?.certification_level || 'none',
        odsValidated: Number(snap.ods_validated || 0),
        odsDistinct: Number(snap.ods_distinct || 0),
        embaixadoriaActive: Boolean(snap.embaixadoria_active),
      } as SchoolStats;
    },
    enabled: !!user?.schoolId,
  });

  const schoolStats: SchoolStats = stats || {
    totalXp: 0, totalMembers: 0, totalTeams: 0, avgMood: 0,
    totalMissions: 0, totalPractices: 0, diagnosticsComplete: 0,
    teacherDiagRate: 0, certLevel: 'none', odsValidated: 0,
    odsDistinct: 0, embaixadoriaActive: false,
  };

  const getCurrentLevel = () => {
    for (let i = CERT_LEVELS.length - 1; i >= 0; i--) {
      const met = CERT_LEVELS[i].criteria.filter(c => c.check(schoolStats)).length;
      if (met === CERT_LEVELS[i].criteria.length) return CERT_LEVELS[i].id;
    }
    return 'none';
  };

  const currentLevel = getCurrentLevel();

  const handleAwardCert = async (level: 'bronze' | 'prata' | 'ouro') => {
    if (!user?.schoolId || !season?.id) {
      toast.error('Temporada ativa não encontrada.');
      return;
    }

    const levelDef = CERT_LEVELS.find(l => l.id === level);
    if (!levelDef) return;

    const metCount = levelDef.criteria.filter(c => c.check(schoolStats)).length;
    const score = Math.round((metCount / levelDef.criteria.length) * 100);

    const criteriaSnapshot = Object.fromEntries(
      levelDef.criteria.map(c => [c.id, { label: c.label, met: c.check(schoolStats) }])
    );

    const { error } = await untypedDb.from('certification_awards').insert({
      school_id: user.schoolId,
      season_id: season.id,
      level,
      score,
      criteria_snapshot: criteriaSnapshot,
      metrics_snapshot: {
        totalXp: schoolStats.totalXp,
        avgMood: schoolStats.avgMood,
        diagnosticsComplete: schoolStats.diagnosticsComplete,
        teacherDiagRate: schoolStats.teacherDiagRate,
        odsValidated: schoolStats.odsValidated,
        odsDistinct: schoolStats.odsDistinct,
      },
      awarded_by: user.id,
    });

    if (!error) {
      toast.success(`Selo ${level} emitido com ${score}% dos critérios atingidos!`);
      await supabase.from('school_nodes')
        .update({ certification_level: level })
        .eq('school_id', user.schoolId);
    } else {
      toast.error('Erro ao emitir selo. Tente novamente.');
    }
  };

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
            Acompanhe o progresso da sua escola rumo à certificação. De Bronze a Ouro, cada nível representa um marco de florescimento coletivo.
          </p>
          <div className="flex items-center gap-3 mt-4 flex-wrap">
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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

      {/* Award button */}
      {currentLevel !== 'none' && (
        <RequirePermission action="award_certification">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="border-primary/20">
              <CardContent className="p-5 flex items-center justify-between flex-wrap gap-4">
                <div>
                  <h3 className="font-bold text-foreground flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-primary" /> Emitir Selo Oficial
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Registra o nível <span className="font-medium text-foreground">{currentLevel}</span> com evidências auditáveis para a cerimônia.
                  </p>
                </div>
                <Button
                  onClick={() => handleAwardCert(currentLevel as 'bronze' | 'prata' | 'ouro')}
                  size="sm"
                  className="gap-2"
                >
                  <Award className="h-4 w-4" />
                  Emitir Certificação
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </RequirePermission>
      )}
    </div>
  );
};

export default Certificacao;
