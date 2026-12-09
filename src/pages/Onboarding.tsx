import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { AVATARS, AvatarItem } from '@/lib/store-data';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Role } from '@/lib/types';
import { ROLE_LABELS } from '@/lib/rbac';
import { ConsentStep, ConsentState, isConsentValid, isMinorAgeBand } from '@/components/onboarding/ConsentStep';
import { supabase } from '@/integrations/supabase/client';
import { 
  Sparkles, ChevronRight, ChevronLeft, Check, Loader2,
  Heart, Zap, Target, Users, Brain, Activity, GraduationCap,
  School, UserCog, Shield, HeartHandshake, Briefcase, Star,
  BookOpen, BarChart3, Building2, Globe, Award
} from 'lucide-react';
import * as LucideIcons from 'lucide-react';

const Icon = ({ name, className }: { name: string; className?: string }) => {
  const IconComponent = (LucideIcons as unknown as Record<string, React.ComponentType<{ className?: string }> | undefined>)[name];
  return IconComponent ? <IconComponent className={className} /> : <Sparkles className={className} />;
};

const STARTER_AVATARS: AvatarItem[] = AVATARS.filter(a => a.rarity === 'COMMON').slice(0, 9);

// ─── Role-specific config ───
const ROLE_CONFIG: Record<Role, {
  icon: React.ReactNode;
  color: string;
  gradient: string;
  welcome: string;
  description: string;
  extras: string[];
  steps: string[];
}> = {
  [Role.ESTUDANTE]: {
    icon: <GraduationCap className="h-8 w-8" />,
    color: 'text-primary',
    gradient: 'from-primary to-accent',
    welcome: 'Sua jornada de florescimento começa agora!',
    description: 'Complete missões, check-ins diários e ganhe XP enquanto desenvolve seu bem-estar.',
    extras: ['Escola e turma', 'Metas de bem-estar'],
    steps: ['welcome', 'consent', 'context', 'avatar', 'goals', 'complete'],
  },
  [Role.LIDER_ESTUDANTIL]: {
    icon: <Star className="h-8 w-8" />,
    color: 'text-badge',
    gradient: 'from-badge to-xp',
    welcome: 'Você é um catalisador de bem-estar!',
    description: 'Como Líder Estudantil, você inspira sua turma e lidera missões coletivas.',
    extras: ['Escola e turma', 'Área de liderança'],
    steps: ['welcome', 'consent', 'context', 'avatar', 'goals', 'complete'],
  },
  [Role.PROFESSOR_MENTOR]: {
    icon: <BookOpen className="h-8 w-8" />,
    color: 'text-perma-m',
    gradient: 'from-perma-m to-perma-e',
    welcome: 'Bem-vindo(a), Mentor(a) de Bem-Estar!',
    description: 'Você orienta turmas, valida missões e acompanha o desenvolvimento dos estudantes.',
    extras: ['Escola e disciplinas', 'Turmas que orienta'],
    steps: ['welcome', 'consent', 'context', 'avatar', 'pedagogy', 'complete'],
  },
  [Role.GESTOR_ESCOLAR]: {
    icon: <Building2 className="h-8 w-8" />,
    color: 'text-perma-a',
    gradient: 'from-perma-a to-perma-r',
    welcome: 'Bem-vindo(a), Gestor(a)!',
    description: 'Você monitora o bem-estar da escola inteira, aprova estratégias e acompanha certificações.',
    extras: ['Escola', 'Metas institucionais'],
    steps: ['welcome', 'consent', 'context', 'avatar', 'management', 'complete'],
  },
  [Role.ADMIN_REDE]: {
    icon: <Shield className="h-8 w-8" />,
    color: 'text-destructive',
    gradient: 'from-destructive to-perma-m',
    welcome: 'Acesso de Administrador da Rede!',
    description: 'Você gerencia toda a rede de escolas, configura temporadas e monitora impacto sistêmico.',
    extras: ['Perfil institucional', 'Escopo de atuação'],
    steps: ['welcome', 'consent', 'context', 'avatar', 'complete'],
  },
  [Role.FAMILIA]: {
    icon: <HeartHandshake className="h-8 w-8" />,
    color: 'text-perma-r',
    gradient: 'from-perma-r to-primary',
    welcome: 'Bem-vindo(a), Família!',
    description: 'Acompanhe o bem-estar do(s) seu(s) filho(s) e participe da comunidade escolar.',
    extras: ['Nome e série do(s) filho(s)', 'Forma de acompanhamento'],
    steps: ['welcome', 'consent', 'context', 'avatar', 'family', 'complete'],
  },
  [Role.PARCEIRO]: {
    icon: <Globe className="h-8 w-8" />,
    color: 'text-perma-e',
    gradient: 'from-perma-e to-primary',
    welcome: 'Bem-vindo(a), Parceiro(a)!',
    description: 'Como parceiro, você contribui com recursos, workshops e conteúdos para a rede.',
    extras: ['Organização', 'Área de atuação'],
    steps: ['welcome', 'consent', 'context', 'avatar', 'complete'],
  },
  [Role.FUNCIONARIO]: {
    icon: <Briefcase className="h-8 w-8" />,
    color: 'text-muted-foreground',
    gradient: 'from-secondary to-muted',
    welcome: 'Bem-vindo(a) à equipe!',
    description: 'Como funcionário, você faz parte do ecossistema de bem-estar da escola.',
    extras: ['Escola e função', 'Área de atuação'],
    steps: ['welcome', 'consent', 'context', 'avatar', 'complete'],
  },
};

interface WellnessGoal {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  permaFactor: 'P' | 'E' | 'R' | 'M' | 'A' | 'V';
}

const WELLNESS_GOALS: WellnessGoal[] = [
  { id: 'positive-emotions', title: 'Emoções Positivas', description: 'Cultivar alegria e gratidão', icon: <Heart className="h-5 w-5" />, permaFactor: 'P' },
  { id: 'engagement', title: 'Engajamento', description: 'Encontrar flow e absorção', icon: <Zap className="h-5 w-5" />, permaFactor: 'E' },
  { id: 'relationships', title: 'Relacionamentos', description: 'Fortalecer conexões', icon: <Users className="h-5 w-5" />, permaFactor: 'R' },
  { id: 'meaning', title: 'Significado', description: 'Viver com propósito', icon: <Brain className="h-5 w-5" />, permaFactor: 'M' },
  { id: 'accomplishment', title: 'Realização', description: 'Conquistar metas', icon: <Target className="h-5 w-5" />, permaFactor: 'A' },
  { id: 'vitality', title: 'Vitalidade', description: 'Cuidar do corpo e energia', icon: <Activity className="h-5 w-5" />, permaFactor: 'V' },
];

const PERMA_COLORS: Record<string, string> = {
  P: 'bg-perma-p/10 border-perma-p/30 text-perma-p',
  E: 'bg-perma-e/10 border-perma-e/30 text-perma-e',
  R: 'bg-perma-r/10 border-perma-r/30 text-perma-r',
  M: 'bg-perma-m/10 border-perma-m/30 text-perma-m',
  A: 'bg-perma-a/10 border-perma-a/30 text-perma-a',
  V: 'bg-perma-v/10 border-perma-v/30 text-perma-v',
};

interface SchoolNodeOption {
  school_id: string;
  node_name: string;
}

interface ClassTeamOption {
  id: string;
  school_id: string;
  class_id: string;
  name: string;
}

const MANAGEMENT_GOALS = [
  { id: 'wellbeing-data', title: 'Dados de Bem-Estar', description: 'Monitorar indicadores PERMA+V da escola', icon: <BarChart3 className="h-5 w-5" /> },
  { id: 'team-engagement', title: 'Engajamento da Equipe', description: 'Aumentar participação de professores e alunos', icon: <Users className="h-5 w-5" /> },
  { id: 'certification', title: 'Certificação ESG', description: 'Atingir selos de escola saudável', icon: <Award className="h-5 w-5" /> },
  { id: 'intervention', title: 'Intervenções Preventivas', description: 'Agir antes que problemas escalem', icon: <Shield className="h-5 w-5" /> },
];

const PEDAGOGY_GOALS = [
  { id: 'perma-classroom', title: 'PERMA na Sala de Aula', description: 'Integrar bem-estar nas aulas', icon: <BookOpen className="h-5 w-5" /> },
  { id: 'mentor-students', title: 'Mentoria Individual', description: 'Identificar estudantes em risco', icon: <Heart className="h-5 w-5" /> },
  { id: 'collective-missions', title: 'Missões Coletivas', description: 'Liderar projetos em equipe', icon: <Target className="h-5 w-5" /> },
  { id: 'family-bridge', title: 'Ponte com a Família', description: 'Comunicar progresso às famílias', icon: <HeartHandshake className="h-5 w-5" /> },
];

export const Onboarding = () => {
  const navigate = useNavigate();
  const { user, updateProfile } = useSupabaseAuth();
  
  const role = user?.role || Role.ESTUDANTE;
  const roleConfig = ROLE_CONFIG[role];
  const steps = roleConfig.steps;

  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [selectedAvatar, setSelectedAvatar] = useState<string | null>(null);
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [contextData, setContextData] = useState({
    school: '',
    classRoom: '',
    bio: '',
    childName: '',
    childGrade: '',
    organization: '',
    function: '',
  });
  const [schools, setSchools] = useState<SchoolNodeOption[]>([]);
  const [classTeams, setClassTeams] = useState<ClassTeamOption[]>([]);
  const [consents, setConsents] = useState<ConsentState>({
    perma_data: false,
    school_aggregated: false,
    ai_mentor: false,
    research: false,
    copsoq: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completionError, setCompletionError] = useState<string | null>(null);

  const needsOfficialSchool = [Role.ESTUDANTE, Role.LIDER_ESTUDANTIL, Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.FUNCIONARIO].includes(role);
  const needsOfficialClass = [Role.ESTUDANTE, Role.LIDER_ESTUDANTIL, Role.PROFESSOR_MENTOR].includes(role);

  useEffect(() => {
    const loadContextOptions = async () => {
      const [{ data: schoolData }, { data: teamData }] = await Promise.all([
        supabase.from('school_nodes').select('school_id, node_name').order('node_name'),
        supabase.from('class_teams').select('id, school_id, class_id, name').order('name'),
      ]);

      if (schoolData) setSchools(schoolData);
      if (teamData) setClassTeams(teamData);
    };

    loadContextOptions();
  }, []);

  useEffect(() => {
    setContextData(prev => ({
      ...prev,
      school: user?.schoolId || prev.school,
      classRoom: user?.classId || prev.classRoom,
    }));
  }, [user?.schoolId, user?.classId]);

  const availableTeams = useMemo(() => {
    if (!contextData.school) return [];
    return classTeams.filter(team => team.school_id === contextData.school);
  }, [classTeams, contextData.school]);

  const currentStep = steps[currentStepIndex];
  const progress = ((currentStepIndex + 1) / steps.length) * 100;

  const handleNext = () => {
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex(i => i + 1);
    }
  };

  const handleBack = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(i => i - 1);
    }
  };

  const handleComplete = async () => {
    if (!user) return;
    setIsSubmitting(true);
    setCompletionError(null);
    try {
      const bioLines: string[] = [];
      if (contextData.school) bioLines.push(`Escola: ${contextData.school}`);
      if (contextData.classRoom) bioLines.push(`Turma: ${contextData.classRoom}`);
      if (contextData.childName) bioLines.push(`Filho(a): ${contextData.childName} (${contextData.childGrade})`);
      if (contextData.organization) bioLines.push(`Organização: ${contextData.organization}`);
      if (contextData.function) bioLines.push(`Função: ${contextData.function}`);
      if (contextData.bio) bioLines.push(contextData.bio);

      const isMinorBand = isMinorAgeBand(consents.age_band);
      const consentPayload = {
        ...consents,
        consented_at: new Date().toISOString(),
        version: '1.0',
        review_status: isMinorBand ? 'REVIEW_REQUIRED' : undefined,
      };

      const { error: profileError } = await updateProfile({
        avatar_id: selectedAvatar || 'avatar-star',
        has_completed_onboarding: true,
        school_id: needsOfficialSchool ? (contextData.school || user?.schoolId || null) : null,
        class_id: needsOfficialClass ? (contextData.classRoom || user?.classId || null) : null,
        bio: bioLines.join(' | ') || null,
        consents: consentPayload,
      });
      if (profileError) throw profileError;

      // Sinaliza para revisão institucional — não bloqueia, não aplica
      // nenhuma regra jurídica automática (essa decisão é da escola).
      if (isMinorBand && user) {
        try {
          await supabase.from('audit_log').insert({
            user_id: user.id,
            action: 'minor_consent_review_required',
            resource: 'onboarding_consent',
            metadata: { age_band: consents.age_band, role },
          });
        } catch (e) {
          console.warn('minor_consent_review_required audit insert failed', e);
        }
      }

      navigate('/dashboard', { replace: true });
    } catch {
      setCompletionError('Não foi possível salvar seu perfil. Suas escolhas continuam nesta tela. Verifique a conexão e tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleGoal = (goalId: string) => {
    setSelectedGoals(prev =>
      prev.includes(goalId) ? prev.filter(g => g !== goalId) : [...prev, goalId]
    );
  };

  const canProceed = () => {
    switch (currentStep) {
      case 'avatar': return !!selectedAvatar;
      case 'goals': return selectedGoals.length >= 1;
      case 'consent': return isConsentValid(consents, role);
      case 'context':
        if (needsOfficialSchool && !contextData.school) return false;
        if (needsOfficialClass && !contextData.classRoom) return false;
        return true;
      default: return true;
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Progress Bar */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-md border-b border-border">
        <div className="max-w-2xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
              Configuração do Perfil
            </span>
            <span className="text-xs font-bold text-primary">
              {currentStepIndex + 1}/{steps.length}
            </span>
          </div>
          <Progress value={progress} className="h-2" />
          <div className="flex gap-1 mt-2">
            {steps.map((s, i) => (
              <div
                key={s}
                className={`h-1 flex-1 rounded-full transition-all duration-500 ${
                  i <= currentStepIndex ? 'bg-primary' : 'bg-muted'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center p-6 pt-24 pb-28">
        <div className="w-full max-w-2xl">
          <AnimatePresence mode="wait">

            {/* ── STEP: WELCOME ── */}
            {currentStep === 'welcome' && (
              <motion.div
                key="welcome"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >
                {/* Role Badge */}
                <div className="flex justify-center">
                  <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r ${roleConfig.gradient} text-white text-sm font-bold shadow-lg`}>
                    {roleConfig.icon}
                    {ROLE_LABELS[role]}
                  </div>
                </div>

                <div className="text-center space-y-3">
                  <motion.h1
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 }}
                    className="text-3xl md:text-4xl font-bold text-foreground font-display"
                  >
                    Bem-vindo(a), {user?.name?.split(' ')[0]}! 🌟
                  </motion.h1>
                  <p className="text-muted-foreground text-lg max-w-md mx-auto leading-relaxed">
                    {roleConfig.welcome}
                  </p>
                  <p className="text-sm text-muted-foreground max-w-lg mx-auto">
                    {roleConfig.description}
                  </p>
                </div>

                {/* What to expect */}
                <div className="bg-card rounded-2xl p-6 border border-border space-y-4">
                  <h3 className="font-bold text-foreground text-sm uppercase tracking-wider">
                    ✨ Vamos configurar em {steps.length} passos:
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { label: 'Seu contexto institucional', icon: <Building2 className="h-4 w-4" /> },
                      { label: 'Avatar e identidade', icon: <UserCog className="h-4 w-4" /> },
                      ...roleConfig.extras.map(e => ({ label: e, icon: <Star className="h-4 w-4" /> })),
                    ].map((item, i) => (
                      <div key={i} className="flex items-center gap-3 text-sm text-muted-foreground">
                        <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                          {item.icon}
                        </div>
                        {item.label}
                      </div>
                    ))}
                  </div>
                </div>

                {/* XP Bonus */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.4 }}
                  className="bg-xp/10 border border-xp/30 rounded-xl p-4 text-center"
                >
                  <p className="text-xp font-bold">🎁 Complete o onboarding e ganhe +100 XP de Boas-Vindas!</p>
                </motion.div>
              </motion.div>
            )}

            {/* ── STEP: CONSENT (LGPD) ── */}
            {currentStep === 'consent' && (
              <ConsentStep role={role} consents={consents} onChange={setConsents} />
            )}

            {/* ── STEP: CONTEXT (escola, turma, bio…) ── */}
            {currentStep === 'context' && (
              <motion.div
                key="context"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                <div className="text-center">
                  <h2 className="text-2xl font-bold text-foreground font-display">Seu Contexto</h2>
                  <p className="text-muted-foreground mt-2 text-sm">
                    Essas informações personalizam sua experiência na plataforma
                  </p>
                </div>

                <div className="bg-card rounded-2xl border border-border p-6 space-y-5">
                  {/* School */}
                  {[Role.ESTUDANTE, Role.LIDER_ESTUDANTIL, Role.PROFESSOR_MENTOR, Role.GESTOR_ESCOLAR, Role.FUNCIONARIO].includes(role) && (
                    <div className="space-y-2">
                      <Label htmlFor="school" className="text-sm font-semibold flex items-center gap-2">
                        <School className="h-4 w-4 text-primary" />
                        Escola oficial
                      </Label>
                      <Select
                        value={contextData.school}
                        onValueChange={value => setContextData(d => ({ ...d, school: value, classRoom: '' }))}
                      >
                        <SelectTrigger className="bg-background">
                          <SelectValue placeholder="Selecione a escola oficial" />
                        </SelectTrigger>
                        <SelectContent>
                          {schools.map((school) => (
                            <SelectItem key={school.school_id} value={school.school_id}>
                              {school.node_name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground">
                        O vínculo oficial da escola habilita painéis, gamificação e acesso aos módulos coletivos.
                      </p>
                    </div>
                  )}

                  {/* Class */}
                  {[Role.ESTUDANTE, Role.LIDER_ESTUDANTIL, Role.PROFESSOR_MENTOR].includes(role) && (
                    <div className="space-y-2">
                      <Label htmlFor="classRoom" className="text-sm font-semibold flex items-center gap-2">
                        <Users className="h-4 w-4 text-primary" />
                        Turma oficial
                      </Label>
                      <Select
                        value={contextData.classRoom}
                        onValueChange={value => setContextData(d => ({ ...d, classRoom: value }))}
                        disabled={!contextData.school}
                      >
                        <SelectTrigger className="bg-background">
                          <SelectValue placeholder={contextData.school ? 'Selecione a turma oficial' : 'Selecione primeiro a escola'} />
                        </SelectTrigger>
                        <SelectContent>
                          {availableTeams.map((team) => (
                            <SelectItem key={team.id} value={team.class_id}>
                              {team.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground">
                        Se a turma ainda não existir, ela deve ser criada pelo gestor escolar ou administrador no painel de gestão.
                      </p>
                    </div>
                  )}

                  {/* Child info for family */}
                  {role === Role.FAMILIA && (
                    <>
                      <div className="space-y-2">
                        <Label htmlFor="childName" className="text-sm font-semibold flex items-center gap-2">
                          <Heart className="h-4 w-4 text-perma-r" />
                          Nome do(a) Filho(a)
                        </Label>
                        <Input
                          id="childName"
                          placeholder="Ex: Maria Silva"
                          value={contextData.childName}
                          onChange={e => setContextData(d => ({ ...d, childName: e.target.value }))}
                          className="bg-background"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="childGrade" className="text-sm font-semibold flex items-center gap-2">
                          <GraduationCap className="h-4 w-4 text-perma-r" />
                          Série do(a) Filho(a)
                        </Label>
                        <Input
                          id="childGrade"
                          placeholder="Ex: 2° Ano do Ensino Médio"
                          value={contextData.childGrade}
                          onChange={e => setContextData(d => ({ ...d, childGrade: e.target.value }))}
                          className="bg-background"
                        />
                      </div>
                    </>
                  )}

                  {/* Organization for partner */}
                  {[Role.PARCEIRO, Role.FUNCIONARIO].includes(role) && (
                    <div className="space-y-2">
                      <Label htmlFor="organization" className="text-sm font-semibold flex items-center gap-2">
                        <Globe className="h-4 w-4 text-perma-e" />
                        {role === Role.PARCEIRO ? 'Organização Parceira' : 'Função na Escola'}
                      </Label>
                      <Input
                        id="organization"
                        placeholder={role === Role.PARCEIRO ? 'Ex: Instituto ABC, ONG XYZ...' : 'Ex: Coordenador Pedagógico, Secretário...'}
                        value={contextData.organization}
                        onChange={e => setContextData(d => ({ ...d, organization: e.target.value }))}
                        className="bg-background"
                      />
                    </div>
                  )}

                  {/* Bio */}
                  <div className="space-y-2">
                    <Label htmlFor="bio" className="text-sm font-semibold flex items-center gap-2">
                      <UserCog className="h-4 w-4 text-muted-foreground" />
                      Uma frase sobre você <span className="text-muted-foreground font-normal">(opcional)</span>
                    </Label>
                    <Textarea
                      id="bio"
                      placeholder={
                        role === Role.ESTUDANTE ? 'Ex: Apaixonado por música e esportes, quero melhorar meu foco...' :
                        role === Role.PROFESSOR_MENTOR ? 'Ex: Professor de Matemática há 10 anos, apaixonado por transformar vidas...' :
                        role === Role.GESTOR_ESCOLAR ? 'Ex: Diretora há 5 anos, comprometida com uma escola mais humana...' :
                        role === Role.FAMILIA ? 'Ex: Mãe de dois, quero acompanhar de perto o bem-estar dos meus filhos...' :
                        'Conte um pouco sobre você e sua motivação...'
                      }
                      value={contextData.bio}
                      onChange={e => setContextData(d => ({ ...d, bio: e.target.value }))}
                      className="bg-background resize-none"
                      rows={3}
                      maxLength={200}
                    />
                    <p className="text-xs text-muted-foreground text-right">{contextData.bio.length}/200</p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── STEP: AVATAR ── */}
            {currentStep === 'avatar' && (
              <motion.div
                key="avatar"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                <div className="text-center">
                  <h2 className="text-2xl font-bold text-foreground font-display">Escolha seu Avatar</h2>
                  <p className="text-muted-foreground mt-2 text-sm">
                    Este símbolo representará você na Game da Felicidade
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  {STARTER_AVATARS.map((avatar) => {
                    const isSelected = selectedAvatar === avatar.id;
                    return (
                      <motion.button
                        key={avatar.id}
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setSelectedAvatar(avatar.id)}
                        className={`relative p-4 rounded-2xl border-2 transition-all text-left ${
                          isSelected
                            ? 'border-primary bg-primary/8 shadow-lg shadow-primary/20'
                            : 'border-border bg-card hover:border-primary/50'
                        }`}
                      >
                        {isSelected && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-primary flex items-center justify-center shadow-md"
                          >
                            <Check className="h-3.5 w-3.5 text-primary-foreground" />
                          </motion.div>
                        )}
                        <div className={`h-14 w-14 mx-auto rounded-xl bg-gradient-to-br ${avatar.gradient} flex items-center justify-center shadow-md mb-3`}>
                          <Icon name={avatar.icon} className="h-7 w-7 text-white" />
                        </div>
                        <h4 className="font-semibold text-xs text-foreground text-center truncate">{avatar.name}</h4>
                      </motion.button>
                    );
                  })}
                </div>

                <p className="text-xs text-center text-muted-foreground">
                  ✨ Mais de 30 avatares exclusivos desbloqueáveis na Loja com moedas!
                </p>
              </motion.div>
            )}

            {/* ── STEP: GOALS (for students/leaders) ── */}
            {currentStep === 'goals' && (
              <motion.div
                key="goals"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                <div className="text-center">
                  <h2 className="text-2xl font-bold text-foreground font-display">Seus Objetivos PERMA+V</h2>
                  <p className="text-muted-foreground mt-2 text-sm">
                    Selecione pelo menos 1 área de foco — suas missões serão personalizadas
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {WELLNESS_GOALS.map((goal) => {
                    const isSelected = selectedGoals.includes(goal.id);
                    const colorClass = PERMA_COLORS[goal.permaFactor];
                    return (
                      <motion.button
                        key={goal.id}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => toggleGoal(goal.id)}
                        className={`relative p-4 rounded-xl border-2 transition-all text-left flex items-center gap-4 ${
                          isSelected ? `border-primary bg-primary/5` : 'border-border bg-card hover:border-muted-foreground/40'
                        }`}
                      >
                        <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 border ${
                          isSelected ? 'bg-primary text-primary-foreground border-primary' : `${colorClass} border`
                        }`}>
                          {goal.icon}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-bold text-foreground text-sm">{goal.title}</h4>
                          <p className="text-xs text-muted-foreground">{goal.description}</p>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border mt-1 inline-block ${colorClass}`}>
                            {goal.permaFactor}
                          </span>
                        </div>
                        {isSelected && (
                          <div className="h-5 w-5 rounded-full bg-primary flex items-center justify-center shrink-0">
                            <Check className="h-3 w-3 text-primary-foreground" />
                          </div>
                        )}
                      </motion.button>
                    );
                  })}
                </div>

                <p className="text-xs text-center text-muted-foreground">
                  {selectedGoals.length} selecionado{selectedGoals.length !== 1 ? 's' : ''} • Você pode ajustar isso a qualquer momento
                </p>
              </motion.div>
            )}

            {/* ── STEP: MANAGEMENT GOALS (for gestores) ── */}
            {currentStep === 'management' && (
              <motion.div
                key="management"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                <div className="text-center">
                  <h2 className="text-2xl font-bold text-foreground font-display">Prioridades de Gestão</h2>
                  <p className="text-muted-foreground mt-2 text-sm">
                    Selecione as áreas prioritárias para sua escola
                  </p>
                </div>

                <div className="space-y-3">
                  {MANAGEMENT_GOALS.map((goal) => {
                    const isSelected = selectedGoals.includes(goal.id);
                    return (
                      <motion.button
                        key={goal.id}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => toggleGoal(goal.id)}
                        className={`w-full p-4 rounded-xl border-2 transition-all text-left flex items-center gap-4 ${
                          isSelected ? 'border-primary bg-primary/5' : 'border-border bg-card hover:border-muted-foreground/40'
                        }`}
                      >
                        <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${
                          isSelected ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'
                        }`}>
                          {goal.icon}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-bold text-foreground">{goal.title}</h4>
                          <p className="text-sm text-muted-foreground">{goal.description}</p>
                        </div>
                        {isSelected && <Check className="h-5 w-5 text-primary shrink-0" />}
                      </motion.button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* ── STEP: PEDAGOGY GOALS (for teachers) ── */}
            {currentStep === 'pedagogy' && (
              <motion.div
                key="pedagogy"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                <div className="text-center">
                  <h2 className="text-2xl font-bold text-foreground font-display">Focos Pedagógicos</h2>
                  <p className="text-muted-foreground mt-2 text-sm">
                    Como você quer integrar o bem-estar na sua prática docente?
                  </p>
                </div>

                <div className="space-y-3">
                  {PEDAGOGY_GOALS.map((goal) => {
                    const isSelected = selectedGoals.includes(goal.id);
                    return (
                      <motion.button
                        key={goal.id}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => toggleGoal(goal.id)}
                        className={`w-full p-4 rounded-xl border-2 transition-all text-left flex items-center gap-4 ${
                          isSelected ? 'border-primary bg-primary/5' : 'border-border bg-card hover:border-muted-foreground/40'
                        }`}
                      >
                        <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${
                          isSelected ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'
                        }`}>
                          {goal.icon}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-bold text-foreground">{goal.title}</h4>
                          <p className="text-sm text-muted-foreground">{goal.description}</p>
                        </div>
                        {isSelected && <Check className="h-5 w-5 text-primary shrink-0" />}
                      </motion.button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* ── STEP: FAMILY INFO ── */}
            {currentStep === 'family' && (
              <motion.div
                key="family"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                <div className="text-center">
                  <h2 className="text-2xl font-bold text-foreground font-display">Como Você Quer Participar?</h2>
                  <p className="text-muted-foreground mt-2 text-sm">
                    Defina como gostaria de acompanhar o bem-estar do(a) seu(a) filho(a)
                  </p>
                </div>

                <div className="space-y-3">
                  {[
                    { id: 'track-checkins', title: 'Ver Check-ins Diários', description: 'Acompanhar humor e energia semanalmente', icon: <Heart className="h-5 w-5" /> },
                    { id: 'track-missions', title: 'Missões e XP', description: 'Ver progresso nas missões e conquistas', icon: <Target className="h-5 w-5" /> },
                    { id: 'track-diagnostics', title: 'Relatórios PERMA+V', description: 'Receber análises periódicas de bem-estar', icon: <BarChart3 className="h-5 w-5" /> },
                    { id: 'participate', title: 'Missões Família-Escola', description: 'Participar de missões conjuntas', icon: <HeartHandshake className="h-5 w-5" /> },
                  ].map((goal) => {
                    const isSelected = selectedGoals.includes(goal.id);
                    return (
                      <motion.button
                        key={goal.id}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => toggleGoal(goal.id)}
                        className={`w-full p-4 rounded-xl border-2 transition-all text-left flex items-center gap-4 ${
                          isSelected ? 'border-primary bg-primary/5' : 'border-border bg-card hover:border-muted-foreground/40'
                        }`}
                      >
                        <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${
                          isSelected ? 'bg-primary text-primary-foreground' : 'bg-perma-r/10 text-perma-r'
                        }`}>
                          {goal.icon}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-bold text-foreground">{goal.title}</h4>
                          <p className="text-sm text-muted-foreground">{goal.description}</p>
                        </div>
                        {isSelected && <Check className="h-5 w-5 text-primary shrink-0" />}
                      </motion.button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* ── STEP: COMPLETE ── */}
            {currentStep === 'complete' && (
              <motion.div
                key="complete"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="text-center space-y-8"
              >
                {/* Success animation */}
                <motion.div
                  initial={{ scale: 0.3, rotate: -10 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.1 }}
                  className="relative mx-auto w-32 h-32"
                >
                  <div className={`w-full h-full rounded-3xl bg-gradient-to-br ${roleConfig.gradient} flex items-center justify-center shadow-xl`}>
                    <motion.div
                      animate={{ rotate: [0, 10, -10, 0] }}
                      transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
                    >
                      {React.cloneElement(roleConfig.icon as React.ReactElement, { className: 'h-14 w-14 text-white' })}
                    </motion.div>
                  </div>
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.5, type: 'spring' }}
                    className="absolute -bottom-2 -right-2 h-9 w-9 rounded-full bg-green-500 flex items-center justify-center shadow-lg"
                  >
                    <Check className="h-5 w-5 text-white" />
                  </motion.div>
                </motion.div>

                <div className="space-y-3">
                  <h2 className="text-3xl font-bold text-foreground font-display">Tudo Pronto! 🚀</h2>
                  <p className="text-muted-foreground text-lg">
                    Revise seu perfil de <strong className={roleConfig.color}>{ROLE_LABELS[role]}</strong> e confirme para salvar.
                  </p>
                </div>

                {/* Summary */}
                <div className="bg-card rounded-2xl p-6 border border-border text-left space-y-3">
                  <h3 className="font-bold text-foreground text-sm uppercase tracking-wider mb-4">Resumo do Perfil</h3>
                  
                  <div className="flex items-center gap-3 text-sm">
                    <div className={`h-8 w-8 rounded-lg bg-gradient-to-br ${roleConfig.gradient} flex items-center justify-center`}>
                      {React.cloneElement(roleConfig.icon as React.ReactElement, { className: 'h-4 w-4 text-white' })}
                    </div>
                    <span className="text-muted-foreground">Papel:</span>
                    <span className={`font-bold ${roleConfig.color}`}>{ROLE_LABELS[role]}</span>
                  </div>

                  {contextData.school && (
                    <div className="flex items-center gap-3 text-sm">
                      <School className="h-4 w-4 text-muted-foreground ml-2" />
                      <span className="text-muted-foreground">Escola:</span>
                      <span className="font-semibold text-foreground truncate">{contextData.school}</span>
                    </div>
                  )}

                  {selectedAvatar && (
                    <div className="flex items-center gap-3 text-sm">
                      <Star className="h-4 w-4 text-muted-foreground ml-2" />
                      <span className="text-muted-foreground">Avatar:</span>
                      <span className="font-semibold text-foreground">{STARTER_AVATARS.find(a => a.id === selectedAvatar)?.name || selectedAvatar}</span>
                    </div>
                  )}

                  {selectedGoals.length > 0 && (
                    <div className="flex items-start gap-3 text-sm">
                      <Target className="h-4 w-4 text-muted-foreground ml-2 mt-0.5" />
                      <span className="text-muted-foreground">Focos:</span>
                      <span className="font-semibold text-foreground">{selectedGoals.length} área{selectedGoals.length > 1 ? 's' : ''} selecionada{selectedGoals.length > 1 ? 's' : ''}</span>
                    </div>
                  )}
                </div>

                {/* XP Badge */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="bg-xp/10 border border-xp/30 rounded-xl p-4"
                >
                  <p className="text-foreground font-bold text-lg">Pronto para salvar</p>
                  <p className="text-muted-foreground text-sm mt-1">Seu perfil será confirmado após o salvamento.</p>
                </motion.div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="fixed bottom-0 left-0 right-0 bg-background/90 backdrop-blur-md border-t border-border p-4">
        {completionError && <p role="alert" className="max-w-2xl mx-auto mb-3 text-sm text-destructive">{completionError}</p>}
        <div className="max-w-2xl mx-auto flex gap-3">
          {currentStepIndex > 0 && currentStep !== 'complete' && (
            <Button variant="outline" onClick={handleBack} className="flex-1">
              <ChevronLeft className="h-4 w-4 mr-2" />
              Voltar
            </Button>
          )}

          {currentStep === 'complete' ? (
            <Button
              onClick={handleComplete}
              disabled={isSubmitting}
              className={`flex-1 bg-gradient-to-r ${roleConfig.gradient} text-white hover:opacity-90 shadow-lg font-bold`}
            >
              {isSubmitting ? (
                <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Salvando...</>
              ) : (
                <><Sparkles className="h-4 w-4 mr-2" />Começar Jornada!</>
              )}
            </Button>
          ) : (
            <Button
              onClick={handleNext}
              disabled={!canProceed()}
              className="flex-1 font-bold"
            >
              Continuar
              <ChevronRight className="h-4 w-4 ml-2" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
