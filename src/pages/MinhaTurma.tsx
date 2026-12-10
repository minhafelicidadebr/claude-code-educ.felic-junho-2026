import React from 'react';
import { useClassTeam } from '@/hooks/useClassTeam';
import { useGamification } from '@/contexts/GamificationContext';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { 
  SEASON_CHAPTERS, TEAM_LEVELS, calculateTeamLevel, PHASE_CONFIG 
} from '@/lib/season-data';
import { 
  Users, Zap, Shield, Sparkles, BookOpen, Target,
  ChevronRight, Crown, Star, Activity, TrendingUp,
  Loader2, Network, Award, Swords, Brain, Heart
} from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

// ============================================
// NARRATIVE BANNER - Current Chapter & Phase
// ============================================
const NarrativeBanner: React.FC<{ phase: string; chapterNumber: number }> = ({ phase, chapterNumber }) => {
  const chapter = SEASON_CHAPTERS.find(c => c.number === chapterNumber) || SEASON_CHAPTERS[0];
  const phaseConfig = PHASE_CONFIG[phase] || PHASE_CONFIG.mensurar;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative bg-gradient-to-br from-card via-secondary/50 to-card rounded-3xl p-6 md:p-8 border border-border overflow-hidden"
    >
      {/* Glow effects */}
      <div className="absolute top-0 right-0 w-72 h-72 bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-accent/8 rounded-full blur-[80px] pointer-events-none" />
      
      <div className="relative z-10">
        {/* Phase indicator */}
        <div className="flex items-center gap-3 mb-4">
          <Badge variant="outline" className={cn("gap-1.5 text-xs font-bold uppercase tracking-wider", phaseConfig.color, `border-current/30`)}>
            <Activity className="h-3 w-3" />
            Fase: {phaseConfig.label}
          </Badge>
          <Badge variant="outline" className="text-xs text-muted-foreground">
            {chapter.weeks}
          </Badge>
        </div>

        {/* Chapter title */}
        <h2 className="text-2xl md:text-3xl font-bold text-foreground font-display mb-2">
          Cap. {chapter.number}: {chapter.title}
        </h2>
        <p className="text-muted-foreground max-w-2xl leading-relaxed mb-4">
          {chapter.description}
        </p>

        {/* Antagonist & Arc */}
        <div className="flex flex-wrap gap-4 mt-4">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-destructive/10 rounded-full border border-destructive/20">
            <Swords className="h-3.5 w-3.5 text-destructive" />
            <span className="text-xs font-bold text-destructive">Antagonista: {chapter.antagonist}</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 rounded-full border border-primary/20">
            <Brain className="h-3.5 w-3.5 text-primary" />
            <span className="text-xs font-medium text-primary">{chapter.arcEmocional}</span>
          </div>
        </div>

        {/* Combat phrase */}
        <div className="mt-4 pt-4 border-t border-border/50">
          <p className="text-xs italic text-muted-foreground">
            💬 "{chapter.phraseCombat}"
          </p>
        </div>
      </div>
    </motion.div>
  );
};

// ============================================
// TEAM XP CARD
// ============================================
const TeamXPCard: React.FC<{ xp: number; name: string }> = ({ xp, name }) => {
  const levelInfo = calculateTeamLevel(xp);
  const { current, next, progress, toNext } = levelInfo;

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.1 }}
      className="bg-gradient-to-br from-card to-secondary/30 rounded-2xl p-6 border border-border relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-40 h-40 bg-xp/5 rounded-full blur-[60px] pointer-events-none" />
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-xp/30 to-xp/10 flex items-center justify-center border border-xp/20">
              <Network className="h-6 w-6 text-xp" />
            </div>
            <div>
              <h3 className="font-bold text-foreground">{name}</h3>
              <p className="text-xs text-muted-foreground">Turma coletiva</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-xp">{xp.toLocaleString()}</div>
            <div className="text-[10px] text-muted-foreground uppercase tracking-wider">XP Coletivo</div>
          </div>
        </div>

        {/* Level progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-foreground flex items-center gap-1.5">
              <Star className="h-3.5 w-3.5 text-xp fill-xp" />
              Nível {current.level}: {current.title}
            </span>
            {next && (
              <span className="text-muted-foreground">
                Faltam <strong className="text-xp">{toNext.toLocaleString()} XP</strong>
              </span>
            )}
          </div>
          <Progress value={progress} className="h-2.5" />
          {next && (
            <p className="text-[10px] text-muted-foreground text-center">
              Próximo: <strong>{next.title}</strong>
              {next.power && <span className="text-primary"> — Poder: {next.power}</span>}
            </p>
          )}
        </div>

        {/* Current power if unlocked */}
        {current.power && (
          <div className="mt-4 p-3 bg-primary/10 rounded-xl border border-primary/20">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-xs font-bold text-primary">Poder Desbloqueado:</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">{current.power}</p>
          </div>
        )}
      </div>
    </motion.div>
  );
};

// ============================================
// TEAM MEMBERS LIST
// ============================================
const TeamMembersList: React.FC<{ members: ReturnType<typeof useClassTeam>['members']; currentUserId?: string }> = ({ members, currentUserId }) => {
  const roleConfig: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
    leader: { label: 'Líder', color: 'text-xp', icon: <Crown className="h-3 w-3" /> },
    ambassador: { label: 'Embaixador', color: 'text-primary', icon: <Award className="h-3 w-3" /> },
    connector: { label: 'Conector', color: 'text-accent', icon: <Network className="h-3 w-3" /> },
    member: { label: 'Membro', color: 'text-muted-foreground', icon: <Users className="h-3 w-3" /> },
  };

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-foreground flex items-center gap-2">
            <Users className="h-4 w-4 text-primary" />
            Membros da Turma
          </h3>
          <Badge variant="outline" className="text-xs">{members.length} membros</Badge>
        </div>
        <div className="space-y-2">
          {members.map((member, idx) => {
            const role = roleConfig[member.role] || roleConfig.member;
            const isMe = member.user_id === currentUserId;
            return (
              <motion.div
                key={member.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className={cn(
                  "flex items-center justify-between p-3 rounded-xl transition-colors",
                  isMe ? "bg-primary/10 border border-primary/20" : "hover:bg-secondary"
                )}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-xs font-bold text-muted-foreground">
                    {member.profile?.name?.charAt(0) || '?'}
                  </div>
                  <div>
                    <span className="text-sm font-medium text-foreground">
                      {member.profile?.name || 'Usuário'}
                      {isMe && <span className="text-primary text-xs ml-1">(você)</span>}
                    </span>
                  </div>
                </div>
                <Badge variant="outline" className={cn("gap-1 text-[10px]", role.color)}>
                  {role.icon}
                  {role.label}
                </Badge>
              </motion.div>
            );
          })}
          {members.length === 0 && (
            <p className="text-center text-sm text-muted-foreground py-8">
              Nenhum membro ainda. Convide sua turma!
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

// ============================================
// QUICK ACTIONS
// ============================================
const QuickActions: React.FC = () => {
  const navigate = useNavigate();
  const actions = [
    { label: 'Missões Coletivas', icon: <Target className="h-5 w-5" />, to: '/missoes-coletivas', color: 'text-primary' },
    { label: 'Embaixadoria', icon: <BookOpen className="h-5 w-5" />, to: '/embaixadoria', color: 'text-accent' },
    { label: 'Diagnóstico PERMA', icon: <Activity className="h-5 w-5" />, to: '/diagnosticos', color: 'text-perma-r' },
    { label: 'Check-in', icon: <Heart className="h-5 w-5" />, to: '/checkin', color: 'text-perma-p' },
  ];

  return (
    <div className="grid grid-cols-2 gap-3">
      {actions.map((action, idx) => (
        <motion.div
          key={action.to}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 + idx * 0.05 }}
        >
          <Button
            variant="outline"
            className="w-full h-auto p-4 flex flex-col items-center gap-2 hover:border-primary/50"
            onClick={() => navigate(action.to)}
          >
            <div className={action.color}>{action.icon}</div>
            <span className="text-xs font-medium">{action.label}</span>
          </Button>
        </motion.div>
      ))}
    </div>
  );
};

// ============================================
// EMPTY STATE (no team)
// ============================================
const NoTeamState: React.FC = () => {
  const navigate = useNavigate();
  
  return (
    <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
      <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mb-6 border border-primary/20">
        <Network className="h-10 w-10 text-primary" />
      </div>
      <h2 className="text-2xl font-bold text-foreground mb-2 font-display">Você ainda não faz parte de uma turma</h2>
      <p className="text-muted-foreground text-center max-w-md mb-8">
        Para participar da Game da Felicidade, você precisa ser adicionado a uma turma pelo seu professor ou gestor escolar.
      </p>
      <div className="flex gap-3">
        <Button variant="outline" onClick={() => navigate('/dashboard')}>
          Voltar ao Painel
        </Button>
        <Button onClick={() => navigate('/missoes')}>
          Ver Missões Individuais
        </Button>
      </div>
    </div>
  );
};

// ============================================
// SCHOOL NODE CARD
// ============================================
const SchoolNodeCard: React.FC<{ node: NonNullable<ReturnType<typeof useClassTeam>['schoolNode']> }> = ({ node }) => {
  const certColors: Record<string, string> = {
    none: 'text-muted-foreground border-border',
    bronze: 'text-amber-600 border-amber-600/30 bg-amber-600/10',
    prata: 'text-slate-300 border-slate-300/30 bg-slate-300/10',
    ouro: 'text-yellow-400 border-yellow-400/30 bg-yellow-400/10',
  };

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <Shield className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-foreground">{node.node_name}</h3>
            {node.node_motto && (
              <p className="text-xs text-muted-foreground italic">"{node.node_motto}"</p>
            )}
          </div>
        </div>
        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-xp" />
            <span className="text-sm font-bold text-xp">{node.total_xp.toLocaleString()} XP</span>
            <span className="text-xs text-muted-foreground">total da escola</span>
          </div>
          <Badge className={cn("text-xs font-bold uppercase", certColors[node.certification_level] || certColors.none)}>
            {node.certification_level === 'none' ? 'Sem selo' : `Selo ${node.certification_level}`}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
};

// ============================================
// MAIN PAGE
// ============================================
const MinhaTurma: React.FC = () => {
  const { session } = useSupabaseAuth();
  const { team, members, activeSeason, schoolNode, isLoading } = useClassTeam();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!team) {
    return <NoTeamState />;
  }

  const currentPhase = activeSeason?.phase || 'mensurar';
  const currentChapter = activeSeason?.chapter_number || 0;

  return (
    <div className="space-y-6 animate-fade-in pb-20 md:pb-0">
      {/* Narrative Banner */}
      <NarrativeBanner phase={currentPhase} chapterNumber={currentChapter} />

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Team XP + School Node */}
        <div className="lg:col-span-2 space-y-6">
          <TeamXPCard xp={team.collective_xp} name={team.name} />
          
          {/* Mission hint from current chapter */}
          {activeSeason && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="bg-accent/5 border border-accent/20 rounded-2xl p-5"
            >
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-accent/10">
                  <Target className="h-5 w-5 text-accent" />
                </div>
                <div>
                  <h4 className="font-bold text-foreground text-sm mb-1">Missão do Capítulo</h4>
                  <p className="text-sm text-muted-foreground">
                    {SEASON_CHAPTERS.find(c => c.number === currentChapter)?.missionHint || 'Complete as missões da semana com sua turma!'}
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Ambassador module if assigned */}
          {team.ambassador_module && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="bg-primary/5 border border-primary/20 rounded-2xl p-5"
            >
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-primary/10">
                  <Award className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h4 className="font-bold text-foreground text-sm mb-1">Embaixadoria Ativa</h4>
                  <p className="text-sm text-muted-foreground">
                    Sua turma é embaixadora do módulo: <strong className="text-primary">{team.ambassador_module}</strong>
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Right: Members + Actions + School */}
        <div className="space-y-6">
          <QuickActions />
          <TeamMembersList members={members} currentUserId={session?.user?.id} />
          {schoolNode && <SchoolNodeCard node={schoolNode} />}
        </div>
      </div>
    </div>
  );
};

export default MinhaTurma;
