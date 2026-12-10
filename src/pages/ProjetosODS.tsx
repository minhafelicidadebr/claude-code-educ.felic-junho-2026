import React, { useState } from 'react';
import type { Tables } from '@/integrations/supabase/types';
import { motion, AnimatePresence } from 'framer-motion';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { useClassTeam } from '@/hooks/useClassTeam';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  Target, Plus, FileText, CheckCircle2, Clock, AlertTriangle,
  Users, Building2, TrendingUp, Sparkles, Globe, Award, Loader2,
  Calendar, DollarSign, BarChart3, Zap, ArrowRight, Eye
} from 'lucide-react';
import { FeatureShowcase } from '@/components/showcase/FeatureShowcase';

// ODS data with colors and icons
const ODS_DATA = [
  { id: 1, name: 'Erradicação da Pobreza', color: '#E5243B' },
  { id: 2, name: 'Fome Zero', color: '#DDA63A' },
  { id: 3, name: 'Saúde e Bem-Estar', color: '#4C9F38' },
  { id: 4, name: 'Educação de Qualidade', color: '#C5192D' },
  { id: 5, name: 'Igualdade de Gênero', color: '#FF3A21' },
  { id: 6, name: 'Água Potável e Saneamento', color: '#26BDE2' },
  { id: 7, name: 'Energia Limpa', color: '#FCC30B' },
  { id: 8, name: 'Trabalho Decente', color: '#A21942' },
  { id: 9, name: 'Indústria e Inovação', color: '#FD6925' },
  { id: 10, name: 'Redução das Desigualdades', color: '#DD1367' },
  { id: 11, name: 'Cidades Sustentáveis', color: '#FD9D24' },
  { id: 12, name: 'Consumo Responsável', color: '#BF8B2E' },
  { id: 13, name: 'Ação Climática', color: '#3F7E44' },
  { id: 14, name: 'Vida na Água', color: '#0A97D9' },
  { id: 15, name: 'Vida Terrestre', color: '#56C02B' },
  { id: 16, name: 'Paz e Justiça', color: '#00689D' },
  { id: 17, name: 'Parcerias', color: '#19486A' },
];

const STATUS_CONFIG = {
  draft: { label: 'Rascunho', color: 'bg-muted text-muted-foreground', icon: FileText },
  submitted: { label: 'Enviado', color: 'bg-blue-500/20 text-blue-400', icon: Clock },
  approved: { label: 'Aprovado', color: 'bg-green-500/20 text-green-400', icon: CheckCircle2 },
  in_progress: { label: 'Em Execução', color: 'bg-yellow-500/20 text-yellow-400', icon: Zap },
  completed: { label: 'Concluído', color: 'bg-primary/20 text-primary', icon: Award },
  archived: { label: 'Arquivado', color: 'bg-muted text-muted-foreground', icon: FileText },
};

// ── PROJECT CARD ──
const ProjectCard: React.FC<{ project: Tables<'ods_projects'>; onView: () => void }> = ({ project, onView }) => {
  const ods = ODS_DATA.find(o => o.id === project.ods_primary);
  const status = STATUS_CONFIG[project.status as keyof typeof STATUS_CONFIG];
  const StatusIcon = status?.icon || FileText;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
    >
      <Card className="overflow-hidden hover:border-primary/40 transition-colors cursor-pointer" onClick={onView}>
        <div className="h-2" style={{ backgroundColor: ods?.color || '#888' }} />
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex-1">
              <h3 className="font-semibold text-foreground line-clamp-1">{project.title}</h3>
              <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{project.problem_description}</p>
            </div>
            <Badge className={cn("shrink-0", status?.color)}>
              <StatusIcon className="w-3 h-3 mr-1" />
              {status?.label}
            </Badge>
          </div>

          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Globe className="w-3.5 h-3.5" style={{ color: ods?.color }} />
              ODS {project.ods_primary}
            </div>
            {project.duration_weeks && (
              <div className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {project.duration_weeks} semanas
              </div>
            )}
            {(project.xp_awarded ?? 0) > 0 && (
              <div className="flex items-center gap-1 text-primary">
                <Sparkles className="w-3.5 h-3.5" />
                +{project.xp_awarded} XP
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

// ── CREATE PROJECT DIALOG ──
const CreateProjectDialog: React.FC<{ teamId: string; schoolId: string; onSuccess: () => void }> = ({ teamId, schoolId, onSuccess }) => {
  const { session } = useSupabaseAuth();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    ods_primary: 3,
    problem_description: '',
    priority_reason: '',
    affected_audience: '',
    objective_smart: '',
    duration_weeks: 2,
    success_metric: '',
    baseline_value: '',
    target_value: '',
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      if (!session?.user) throw new Error('Not authenticated');
      const { error } = await supabase.from('ods_projects').insert({
        ...form,
        team_id: teamId,
        school_id: schoolId,
        created_by: session.user.id,
        status: 'draft',
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success('Projeto criado com sucesso!');
      setOpen(false);
      setForm({ title: '', ods_primary: 3, problem_description: '', priority_reason: '', affected_audience: '', objective_smart: '', duration_weeks: 2, success_metric: '', baseline_value: '', target_value: '' });
      onSuccess();
    },
    onError: () => toast.error('Erro ao criar projeto'),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="w-4 h-4" />
          Novo Projeto ODS
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Target className="w-5 h-5 text-primary" />
            Ficha de Projeto ODS
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Basic Info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <Label>Nome do Projeto</Label>
              <Input
                placeholder="Ex: Cantinho do Descanso"
                value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              />
            </div>
            <div>
              <Label>ODS Principal</Label>
              <Select value={String(form.ods_primary)} onValueChange={v => setForm(f => ({ ...f, ods_primary: Number(v) }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ODS_DATA.map(ods => (
                    <SelectItem key={ods.id} value={String(ods.id)}>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: ods.color }} />
                        {ods.id}. {ods.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Duração (semanas)</Label>
              <Input
                type="number"
                min={1}
                max={10}
                value={form.duration_weeks}
                onChange={e => setForm(f => ({ ...f, duration_weeks: Number(e.target.value) }))}
              />
            </div>
          </div>

          {/* Diagnosis */}
          <div className="space-y-3 pt-4 border-t">
            <h4 className="text-sm font-medium flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-primary" />
              Diagnóstico
            </h4>
            <div>
              <Label>Problema identificado</Label>
              <Textarea
                placeholder="Com base nos dados do Mapa de Vitalidade..."
                value={form.problem_description}
                onChange={e => setForm(f => ({ ...f, problem_description: e.target.value }))}
              />
            </div>
            <div>
              <Label>Por que é prioritário?</Label>
              <Input
                placeholder="Evidência do diagnóstico"
                value={form.priority_reason}
                onChange={e => setForm(f => ({ ...f, priority_reason: e.target.value }))}
              />
            </div>
            <div>
              <Label>Quem é afetado? (público-alvo)</Label>
              <Input
                placeholder="Ex: Professores, estudantes do 9º ano"
                value={form.affected_audience}
                onChange={e => setForm(f => ({ ...f, affected_audience: e.target.value }))}
              />
            </div>
          </div>

          {/* Solution */}
          <div className="space-y-3 pt-4 border-t">
            <h4 className="text-sm font-medium flex items-center gap-2">
              <Target className="w-4 h-4 text-primary" />
              Solução
            </h4>
            <div>
              <Label>Objetivo SMART</Label>
              <Textarea
                placeholder="Específico, Mensurável, Alcançável, Relevante, Temporal"
                value={form.objective_smart}
                onChange={e => setForm(f => ({ ...f, objective_smart: e.target.value }))}
              />
            </div>
          </div>

          {/* Impact */}
          <div className="space-y-3 pt-4 border-t">
            <h4 className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" />
              Indicador de Impacto
            </h4>
            <div>
              <Label>Como vamos medir sucesso?</Label>
              <Input
                placeholder="Ex: % de professores que usam o espaço"
                value={form.success_metric}
                onChange={e => setForm(f => ({ ...f, success_metric: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Baseline (antes)</Label>
                <Input
                  placeholder="Ex: 0%"
                  value={form.baseline_value}
                  onChange={e => setForm(f => ({ ...f, baseline_value: e.target.value }))}
                />
              </div>
              <div>
                <Label>Meta (depois)</Label>
                <Input
                  placeholder="Ex: 60%"
                  value={form.target_value}
                  onChange={e => setForm(f => ({ ...f, target_value: e.target.value }))}
                />
              </div>
            </div>
          </div>

          <Button
            onClick={() => createMutation.mutate()}
            disabled={!form.title || createMutation.isPending}
            className="w-full mt-4"
          >
            {createMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
            Criar Projeto
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// ── MAIN PAGE ──
const ProjetosODS: React.FC = () => {
  const { user, session } = useSupabaseAuth();
  const { team, isLoading: teamLoading } = useClassTeam();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('all');
  const [selectedProject, setSelectedProject] = useState<Tables<'ods_projects'> | null>(null);

  const { data: projects, isLoading } = useQuery({
    queryKey: ['ods-projects', team?.id],
    queryFn: async () => {
      if (!team?.id) return [];
      const { data, error } = await supabase
        .from('ods_projects')
        .select('*')
        .eq('team_id', team.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!team?.id,
  });

  const stats = {
    total: projects?.length || 0,
    draft: projects?.filter(p => p.status === 'draft').length || 0,
    in_progress: projects?.filter(p => p.status === 'in_progress').length || 0,
    completed: projects?.filter(p => p.status === 'completed').length || 0,
  };

  const filteredProjects = activeTab === 'all'
    ? projects
    : projects?.filter(p => p.status === activeTab);

  if (teamLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-24" />)}
        </div>
      </div>
    );
  }

  if (!team) {
    return (
      <div className="p-4 md:p-6 pb-20 md:pb-0 max-w-7xl mx-auto">
        <FeatureShowcase
          icon={Target}
          eyebrow="Sem turma vinculada · Modo Showcase"
          title="Projetos ODS"
          pitch="É aqui que dados viram impacto real. Sua turma escolhe um problema do diagnóstico, conecta a um Objetivo de Desenvolvimento Sustentável e executa um projeto SMART em 2-10 semanas. Veja a jornada completa."
          accentClass="text-green-500"
          features={[
            { icon: BarChart3, title: 'Diagnóstico → problema', description: 'O sistema sugere problemas prioritários a partir do Mapa de Vitalidade da escola.' },
            { icon: Globe, title: '17 ODS da ONU', description: 'Cada projeto se conecta a um Objetivo, com paleta visual oficial da ONU.' },
            { icon: Target, title: 'Ficha SMART', description: 'Formulário guiado: objetivo Específico, Mensurável, Alcançável, Relevante, Temporal.' },
            { icon: TrendingUp, title: 'Baseline vs Meta', description: 'Você define indicador, valor inicial e meta — e mede impacto ao final.' },
            { icon: Award, title: 'XP + Certificação', description: 'Projetos concluídos geram XP coletivo e contam para certificação da escola.' },
            { icon: Eye, title: 'Vitrine pública', description: 'Casos validados aparecem na Vitrine de Práticas para outras escolas se inspirarem.' },
          ]}
          steps={[
            {
              label: 'Escolher problema',
              description: 'A turma analisa o diagnóstico e seleciona o problema mais urgente.',
              demoTitle: 'Insight do Mapa de Vitalidade',
              demoBody: (
                <p className="text-sm">📉 <strong>Pilar M (Significado)</strong> caiu 18% entre professores nas últimas 4 semanas. Recomendação: projeto ligado ao <strong>ODS 3 — Saúde e Bem-Estar</strong>.</p>
              ),
            },
            {
              label: 'Definir SMART',
              description: 'Preencher a ficha do projeto com objetivo mensurável e prazo.',
              demoTitle: 'Cantinho do Descanso',
              demoBody: (
                <ul className="space-y-1 text-xs">
                  <li>🎯 <strong>Objetivo:</strong> Criar 1 espaço silencioso na sala dos professores em 3 semanas.</li>
                  <li>👥 <strong>Público:</strong> 28 professores do EF II.</li>
                  <li>📊 <strong>Indicador:</strong> % de professores que usam o espaço pelo menos 1x/semana.</li>
                  <li>📍 <strong>Baseline:</strong> 0% · <strong>Meta:</strong> 60%.</li>
                </ul>
              ),
            },
            {
              label: 'Executar',
              description: 'Equipe registra ações semanais, fotos e percepções.',
              demoTitle: 'Semana 2/3',
              demoBody: (
                <div>
                  <Progress value={66} className="h-2 mb-2" />
                  <p className="text-xs text-muted-foreground">✅ Móveis arrecadados · ✅ Plantas instaladas · ⏳ Aguardando cortina blackout</p>
                </div>
              ),
            },
            {
              label: 'Medir impacto',
              description: 'Coleta o valor final do indicador e compara com a meta.',
              demoTitle: 'Resultado final',
              demoBody: (
                <div>
                  <p className="text-sm font-bold text-green-500">72% dos professores usaram o espaço · meta superada 🎉</p>
                  <p className="text-xs text-muted-foreground mt-1">+ Pilar M subiu 11% no check-in seguinte · +400 XP coletivo</p>
                </div>
              ),
            },
            {
              label: 'Publicar caso',
              description: 'Projeto vira case na Vitrine de Práticas com fotos e narrativa.',
              demoTitle: '🏆 Publicado',
              demoBody: (
                <p className="text-xs">“Cantinho do Descanso” agora está disponível para 47 escolas da Rede replicarem.</p>
              ),
            },
          ]}
          methodology={{
            title: 'Aprendizagem baseada em problemas (PBL) + ODS',
            body: 'PBL (Barrows) combinado com Theory of Change e indicadores SMART (Doran). Projetos ODS transformam diagnóstico abstrato em ação concreta com aprendizagem profunda, agência cívica e impacto mensurável.',
            sources: ['Barrows PBL 1980', 'Doran SMART 1981', 'UN Agenda 2030', 'Theory of Change'],
          }}
          shortcuts={[
            { label: 'Ver Minha Turma', to: '/turma', icon: Users },
            { label: 'Vitrine de Práticas', to: '/vitrine-praticas', variant: 'outline', icon: Eye },
          ]}
          primaryLabel="Ver Minha Turma"
          onPrimary={() => (window.location.href = '/turma')}
        />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-gradient-to-br from-card via-secondary/30 to-green-500/5 rounded-3xl p-6 md:p-8 border overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/10 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <Badge className="mb-2 bg-green-500/20 text-green-400">Fase Transformar</Badge>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
              Projetos ODS
            </h1>
            <p className="text-muted-foreground max-w-xl">
              Transforme dados em ações concretas de impacto. Crie projetos alinhados aos Objetivos de Desenvolvimento Sustentável.
            </p>
          </div>
          
          <CreateProjectDialog
            teamId={team.id}
            schoolId={team.school_id}
            onSuccess={() => queryClient.invalidateQueries({ queryKey: ['ods-projects'] })}
          />
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total de Projetos', value: stats.total, icon: Target, color: 'text-foreground' },
          { label: 'Rascunhos', value: stats.draft, icon: FileText, color: 'text-muted-foreground' },
          { label: 'Em Execução', value: stats.in_progress, icon: Zap, color: 'text-yellow-400' },
          { label: 'Concluídos', value: stats.completed, icon: Award, color: 'text-green-400' },
        ].map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card>
              <CardContent className="p-4 flex items-center gap-3">
                <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center bg-secondary", stat.color)}>
                  <stat.icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <div className="text-xs text-muted-foreground">{stat.label}</div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Projects Grid */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">Todos</TabsTrigger>
          <TabsTrigger value="draft">Rascunhos</TabsTrigger>
          <TabsTrigger value="in_progress">Em Execução</TabsTrigger>
          <TabsTrigger value="completed">Concluídos</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-40" />)}
            </div>
          ) : filteredProjects?.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Target className="w-12 h-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">Nenhum projeto encontrado</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProjects?.map(project => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onView={() => setSelectedProject(project)}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* ODS Coverage */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-primary" />
            Cobertura ODS
          </CardTitle>
          <CardDescription>ODS abordados pelos projetos da turma</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {ODS_DATA.map(ods => {
              const count = projects?.filter(p => p.ods_primary === ods.id).length || 0;
              return (
                <Badge
                  key={ods.id}
                  variant="outline"
                  className={cn(
                    "gap-1 transition-all",
                    count > 0 ? "border-transparent" : "opacity-40"
                  )}
                  style={count > 0 ? { backgroundColor: `${ods.color}30`, color: ods.color, borderColor: ods.color } : {}}
                >
                  {ods.id}
                  {count > 0 && <span className="ml-1 font-bold">({count})</span>}
                </Badge>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProjetosODS;
