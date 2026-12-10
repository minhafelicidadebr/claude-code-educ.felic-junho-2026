import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { Role } from '@/lib/types';
import { getDemoActiveRole, getDemoOriginalRole, setDemoActiveRole, setDemoOriginalRole } from '@/lib/demo-role';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import { classifyWrite, summarizeSave, type WriteOutcome } from '@/lib/admin/adminUserSave';
import {
  Users, Search, Shield, GraduationCap, BookOpen, Building2,
  HeartHandshake, Briefcase, Globe, Star, ChevronDown, Check,
  Loader2, RefreshCw, UserCog, School, X, Plus, Edit, Eye,
  Mail, MapPin, Calendar, Award, Zap, Target, BarChart3,
  UserPlus, Settings, Download, Upload, Filter, LogIn, Sparkles
} from 'lucide-react';
import type { Database } from '@/integrations/supabase/types';
import { errorMessage } from '@/lib/errors';

type AppRole = Database['public']['Enums']['app_role'];

interface UserRecord {
  user_id: string;
  name: string;
  email: string | null;
  role: AppRole;
  school_id: string | null;
  class_id: string | null;
  has_completed_onboarding: boolean | null;
  created_at: string;
  avatar_id: string | null;
  bio: string | null;
  league: string | null;
  xp?: number;
  streak?: number;
  coins?: number;
}

interface SchoolNode {
  id: string;
  school_id: string;
  node_name: string;
  node_motto: string | null;
  certification_level: string | null;
  total_xp: number;
}

interface ClassTeam {
  id: string;
  school_id: string;
  class_id: string;
  name: string;
  level: number;
  collective_xp: number;
  created_at: string;
}

// ─── Role Config ───
const ROLE_OPTIONS: { value: AppRole; label: string; icon: React.ReactNode; color: string; description: string; permissions: string[] }[] = [
  { value: 'admin_rede', label: 'Admin da Rede', icon: <Shield className="h-4 w-4" />, color: 'text-destructive bg-destructive/10 border-destructive/30', description: 'Acesso total à rede, gerencia temporadas, escolas e configurações globais.', permissions: ['Gerenciar escolas', 'Gerenciar temporadas', 'Configurar sistema', 'Ver todos os dados', 'Gerenciar usuários', 'Exportar relatórios'] },
  { value: 'gestor_escolar', label: 'Gestor Escolar', icon: <Building2 className="h-4 w-4" />, color: 'text-perma-a bg-perma-a/10 border-perma-a/30', description: 'Gerencia uma escola, turmas, professores e acompanha indicadores.', permissions: ['Gerenciar turmas', 'Ver dados da escola', 'Aprovar projetos ODS', 'Certificação', 'Relatórios escolares', 'Gerenciar parceiros'] },
  { value: 'professor_mentor', label: 'Professor Mentor', icon: <BookOpen className="h-4 w-4" />, color: 'text-perma-m bg-perma-m/10 border-perma-m/30', description: 'Orienta turmas, valida missões e cria práticas pedagógicas.', permissions: ['Validar missões', 'Criar eventos', 'Devolutivas IA', 'Círculos restaurativos', 'Criar missões familiares', 'Mentoria'] },
  { value: 'lider_estudantil', label: 'Líder Estudantil', icon: <Star className="h-4 w-4" />, color: 'text-badge bg-badge/10 border-badge/30', description: 'Líder de turma que mobiliza colegas e lidera missões coletivas.', permissions: ['Liderar missões', 'Embaixadoria', 'Projetos ODS', 'Círculos restaurativos', 'Semana temática'] },
  { value: 'estudante', label: 'Estudante', icon: <GraduationCap className="h-4 w-4" />, color: 'text-primary bg-primary/10 border-primary/30', description: 'Participa de missões, check-ins e evolui seu bem-estar.', permissions: ['Check-in diário', 'Missões', 'Diagnósticos', 'Academia', 'Loja de recompensas'] },
  { value: 'familia', label: 'Família', icon: <HeartHandshake className="h-4 w-4" />, color: 'text-perma-r bg-perma-r/10 border-perma-r/30', description: 'Acompanha o bem-estar do(s) filho(s) e participa de desafios familiares.', permissions: ['Escola de Pais', 'Missões familiares', 'Eventos', 'Acompanhar progresso'] },
  { value: 'parceiro', label: 'Parceiro', icon: <Globe className="h-4 w-4" />, color: 'text-perma-e bg-perma-e/10 border-perma-e/30', description: 'Contribui com recursos, workshops e expertise para a rede.', permissions: ['Eventos', 'Vitrine de práticas', 'Mapa territorial'] },
  { value: 'funcionario', label: 'Funcionário', icon: <Briefcase className="h-4 w-4" />, color: 'text-muted-foreground bg-muted/10 border-muted/30', description: 'Parte do ecossistema escolar, participa de atividades de bem-estar.', permissions: ['Check-in diário', 'Missões', 'Eventos', 'Loja'] },
];

const getRoleConfig = (role: AppRole) => ROLE_OPTIONS.find(r => r.value === role)!;

// ─── RoleBadge ───
const RoleBadge = ({ role }: { role: AppRole }) => {
  const config = getRoleConfig(role);
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${config.color}`}>
      {config.icon}
      {config.label}
    </span>
  );
};

// ─── User Detail Modal ───
const UserDetailModal = ({ user, schools, onUpdate }: { user: UserRecord; schools: SchoolNode[]; onUpdate: () => void }) => {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: user.name,
    bio: user.bio || '',
    school_id: user.school_id || '',
    class_id: user.class_id || '',
    role: user.role,
  });

  const handleSave = async () => {
    setSaving(true);
    try {
      // Com RLS, UPDATE negado afeta 0 linhas sem erro: conferir linhas (PA2/RV4).
      const profileChanged =
        form.name !== user.name ||
        (form.bio || '') !== (user.bio || '') ||
        (form.school_id || '') !== (user.school_id || '') ||
        (form.class_id || '') !== (user.class_id || '');

      let profileOutcome: WriteOutcome = 'skipped';
      if (profileChanged) {
        const res = await supabase.from('profiles').update({
          name: form.name,
          bio: form.bio || null,
          school_id: form.school_id || null,
          class_id: form.class_id || null,
        }).eq('user_id', user.user_id).select('user_id');
        profileOutcome = classifyWrite(res);
      }

      let roleOutcome: WriteOutcome = 'skipped';
      if (form.role !== user.role) {
        const res = await supabase.from('user_roles').update({ role: form.role }).eq('user_id', user.user_id).select('user_id');
        roleOutcome = classifyWrite(res);
      }

      const summary = summarizeSave(profileOutcome, roleOutcome, form.name);
      toast({ title: summary.title, description: summary.description, variant: summary.variant });
      if (summary.ok) setEditing(false);
      if (summary.changed) onUpdate();
    } catch (e) {
      toast({ title: 'Erro', description: 'Falha ao atualizar perfil.', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const roleConfig = getRoleConfig(user.role);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
          <Eye className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-accent-foreground font-bold text-lg shadow-lg">
              {user.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-lg font-bold">{user.name}</p>
              <p className="text-sm text-muted-foreground font-normal">{user.email}</p>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5 mt-4">
          {/* Role & Permissions */}
          <div className="bg-secondary/50 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <RoleBadge role={editing ? form.role : user.role} />
              <Button variant="ghost" size="sm" onClick={() => setEditing(!editing)}>
                <Edit className="h-4 w-4 mr-1" /> {editing ? 'Cancelar' : 'Editar'}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">{roleConfig.description}</p>
            <div className="flex flex-wrap gap-1.5">
              {roleConfig.permissions.map(p => (
                <span key={p} className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium border border-primary/20">
                  {p}
                </span>
              ))}
            </div>
          </div>

          {editing ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="admin-usuarios-nome" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Nome</Label>
                <Input id="admin-usuarios-nome" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Papel</Label>
                <Select value={form.role} onValueChange={v => setForm(f => ({ ...f, role: v as AppRole }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {ROLE_OPTIONS.map(r => (
                      <SelectItem key={r.value} value={r.value}>
                        <span className="flex items-center gap-2">{r.icon} {r.label}</span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {form.role !== user.role && (
                  <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3 text-xs">
                    <p className="font-bold text-destructive">⚠️ Atenção: Mudança de papel</p>
                    <p className="text-muted-foreground mt-1">
                      Permissões de <strong>{getRoleConfig(user.role).label}</strong> → <strong>{getRoleConfig(form.role).label}</strong>
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {getRoleConfig(form.role).permissions.map(p => (
                        <span key={p} className="text-[9px] px-1.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">{p}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Escola</Label>
                <Select value={form.school_id || 'none'} onValueChange={v => setForm(f => ({ ...f, school_id: v === 'none' ? '' : v }))}>
                  <SelectTrigger><SelectValue placeholder="Selecionar escola" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Sem escola vinculada</SelectItem>
                    {schools.map(s => (
                      <SelectItem key={s.id} value={s.school_id}>{s.node_name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="admin-usuarios-turma-classe" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Turma / Classe</Label>
                <Input id="admin-usuarios-turma-classe" value={form.class_id} onChange={e => setForm(f => ({ ...f, class_id: e.target.value }))} placeholder="Ex: 3° Ano A" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="admin-usuarios-bio" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Bio</Label>
                <Textarea id="admin-usuarios-bio" value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} placeholder="Informações adicionais..." rows={3} />
              </div>

              <DialogFooter>
                <Button onClick={handleSave} disabled={saving} className="w-full">
                  {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Check className="h-4 w-4 mr-2" />}
                  Salvar Alterações
                </Button>
              </DialogFooter>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Info cards */}
              {[
                { icon: <School className="h-4 w-4" />, label: 'Escola', value: user.school_id || 'Não vinculado' },
                { icon: <Users className="h-4 w-4" />, label: 'Turma', value: user.class_id || 'Não vinculado' },
                { icon: <Zap className="h-4 w-4 text-xp" />, label: 'XP', value: user.xp?.toLocaleString() ?? '0' },
                { icon: <Target className="h-4 w-4 text-streak" />, label: 'Streak', value: `${user.streak ?? 0} dias` },
                { icon: <Star className="h-4 w-4 text-badge" />, label: 'Moedas', value: user.coins?.toLocaleString() ?? '0' },
                { icon: <Calendar className="h-4 w-4" />, label: 'Cadastro', value: new Date(user.created_at).toLocaleDateString('pt-BR') },
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <span className="flex items-center gap-2 text-sm text-muted-foreground">{item.icon} {item.label}</span>
                  <span className="text-sm font-medium text-foreground">{item.value}</span>
                </div>
              ))}
              {user.bio && (
                <div className="bg-secondary/50 rounded-lg p-3">
                  <p className="text-xs text-muted-foreground font-bold uppercase mb-1">Bio</p>
                  <p className="text-sm text-foreground">{user.bio}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

// ─── School Management Tab ───
const SchoolManagement = ({ schools, onRefresh }: { schools: SchoolNode[]; onRefresh: () => void }) => {
  const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ school_id: '', node_name: '', node_motto: '' });
  const { user } = useSupabaseAuth();

  const handleCreate = async () => {
    if (!form.school_id.trim() || !form.node_name.trim()) {
      toast({ title: 'Campos obrigatórios', description: 'Preencha o ID e o nome da escola.', variant: 'destructive' });
      return;
    }
    setSaving(true);
    try {
      const { error } = await supabase.from('school_nodes').insert({
        school_id: form.school_id.trim().toLowerCase().replace(/\s+/g, '-'),
        node_name: form.node_name.trim(),
        node_motto: form.node_motto.trim() || null,
      });
      if (error) throw error;
      toast({ title: 'Escola criada!', description: `${form.node_name} foi registrada na rede.` });
      setForm({ school_id: '', node_name: '', node_motto: '' });
      setCreating(false);
      onRefresh();
    } catch (e) {
      toast({ title: 'Erro', description: errorMessage(e) || 'Falha ao criar escola.', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const certColors: Record<string, string> = {
    none: 'bg-muted text-muted-foreground',
    bronze: 'bg-orange-500/10 text-orange-500 border-orange-500/30',
    silver: 'bg-slate-400/10 text-slate-400 border-slate-400/30',
    gold: 'bg-xp/10 text-xp border-xp/30',
    platinum: 'bg-primary/10 text-primary border-primary/30',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Building2 className="h-5 w-5 text-primary" />
            Escolas da Rede
          </h2>
          <p className="text-sm text-muted-foreground">{schools.length} escolas registradas</p>
        </div>
        <Button onClick={() => setCreating(!creating)} size="sm" variant={creating ? 'outline' : 'default'}>
          {creating ? <X className="h-4 w-4 mr-1" /> : <Plus className="h-4 w-4 mr-1" />}
          {creating ? 'Cancelar' : 'Nova Escola'}
        </Button>
      </div>

      <AnimatePresence>
        {creating && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-card rounded-2xl border-2 border-primary/30 p-6 space-y-4"
          >
            <h3 className="font-bold text-foreground flex items-center gap-2">
              <Plus className="h-4 w-4 text-primary" />
              Registrar Nova Escola
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="admin-usuarios-id-da-escola" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">ID da Escola *</Label>
                <Input id="admin-usuarios-id-da-escola"
                  value={form.school_id}
                  onChange={e => setForm(f => ({ ...f, school_id: e.target.value }))}
                  placeholder="ex: escola-viva-taguatinga"
                />
                <p className="text-[10px] text-muted-foreground">Identificador único, sem espaços</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="admin-usuarios-nome-da-escola" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Nome da Escola *</Label>
                <Input id="admin-usuarios-nome-da-escola"
                  value={form.node_name}
                  onChange={e => setForm(f => ({ ...f, node_name: e.target.value }))}
                  placeholder="ex: Escola Estadual Viva Taguatinga"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="admin-usuarios-lema-motto" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Lema / Motto</Label>
              <Input id="admin-usuarios-lema-motto"
                value={form.node_motto}
                onChange={e => setForm(f => ({ ...f, node_motto: e.target.value }))}
                placeholder="ex: Transformando vidas pelo bem-estar"
              />
            </div>
            <Button onClick={handleCreate} disabled={saving} className="w-full md:w-auto">
              {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Check className="h-4 w-4 mr-2" />}
              Registrar Escola
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {schools.map((school, i) => (
          <motion.div
            key={school.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-card rounded-xl border border-border p-5 hover:border-primary/30 transition-all"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-accent-foreground font-bold shadow-sm">
                  <Building2 className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-bold text-foreground text-sm">{school.node_name}</h4>
                  <p className="text-[11px] text-muted-foreground font-mono">{school.school_id}</p>
                </div>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${certColors[school.certification_level || 'none']}`}>
                {(school.certification_level || 'none').toUpperCase()}
              </span>
            </div>
            {school.node_motto && (
              <p className="text-xs text-muted-foreground italic mb-3">"{school.node_motto}"</p>
            )}
            <div className="flex items-center justify-between pt-3 border-t border-border">
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Zap className="h-3 w-3 text-xp" /> {school.total_xp.toLocaleString()} XP
              </span>
            </div>
          </motion.div>
        ))}

        {schools.length === 0 && (
          <div className="col-span-2 text-center py-12 text-muted-foreground">
            <Building2 className="h-10 w-10 mx-auto mb-3 opacity-40" />
            <p className="font-medium">Nenhuma escola registrada</p>
            <p className="text-sm">Clique em "Nova Escola" para começar.</p>
          </div>
        )}
      </div>
    </div>
  );
};

const TeamManagement = ({ schools, teams, onRefresh }: { schools: SchoolNode[]; teams: ClassTeam[]; onRefresh: () => void }) => {
  const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    school_id: '',
    segment: 'ensino-medio',
    yearLabel: '',
    section: '',
  });

  const buildClassId = () => `${form.yearLabel.trim()} ${form.section.trim()}`.trim();
  const buildTeamName = () => {
    const segmentLabel = form.segment === 'fundamental-2' ? 'Fundamental II' : 'Ensino Médio';
    return `${buildClassId()} • ${segmentLabel}`;
  };

  const handleCreate = async () => {
    const classId = buildClassId();
    if (!form.school_id || !form.yearLabel.trim() || !form.section.trim()) {
      toast({ title: 'Campos obrigatórios', description: 'Selecione a escola e preencha série e turma.', variant: 'destructive' });
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase.from('class_teams').insert({
        school_id: form.school_id,
        class_id: classId,
        name: buildTeamName(),
      });

      if (error) throw error;

      toast({ title: 'Turma criada!', description: `A turma ${buildTeamName()} já está pronta para vincular usuários.` });
      setForm({ school_id: '', segment: 'ensino-medio', yearLabel: '', section: '' });
      setCreating(false);
      onRefresh();
    } catch (e) {
      toast({ title: 'Erro', description: errorMessage(e) || 'Falha ao criar turma.', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            Turmas Oficiais
          </h2>
          <p className="text-sm text-muted-foreground">{teams.length} turmas conectadas ao ecossistema coletivo</p>
        </div>
        <Button onClick={() => setCreating(!creating)} size="sm" variant={creating ? 'outline' : 'default'}>
          {creating ? <X className="h-4 w-4 mr-1" /> : <Plus className="h-4 w-4 mr-1" />}
          {creating ? 'Cancelar' : 'Nova Turma'}
        </Button>
      </div>

      <AnimatePresence>
        {creating && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-card rounded-2xl border-2 border-primary/30 p-6 space-y-4"
          >
            <h3 className="font-bold text-foreground">Criar turma oficial</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Escola *</Label>
                <Select value={form.school_id} onValueChange={value => setForm(f => ({ ...f, school_id: value }))}>
                  <SelectTrigger><SelectValue placeholder="Selecione a escola" /></SelectTrigger>
                  <SelectContent>
                    {schools.map((school) => (
                      <SelectItem key={school.school_id} value={school.school_id}>{school.node_name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Segmento *</Label>
                <Select value={form.segment} onValueChange={value => setForm(f => ({ ...f, segment: value }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fundamental-2">Fundamental II</SelectItem>
                    <SelectItem value="ensino-medio">Ensino Médio</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="admin-usuarios-serie" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Série *</Label>
                <Input id="admin-usuarios-serie" value={form.yearLabel} onChange={e => setForm(f => ({ ...f, yearLabel: e.target.value }))} placeholder="Ex: 8º Ano ou 2ª Série" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="admin-usuarios-turma" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Turma *</Label>
                <Input id="admin-usuarios-turma" value={form.section} onChange={e => setForm(f => ({ ...f, section: e.target.value.toUpperCase() }))} placeholder="Ex: A, B, Única" />
              </div>
            </div>

            <div className="rounded-xl border border-border bg-secondary/40 p-4 text-sm">
              <p className="text-muted-foreground">Identificador operacional</p>
              <p className="font-bold text-foreground">{buildClassId() || 'Preencha série e turma'}</p>
              <p className="text-xs text-muted-foreground mt-1">Esse vínculo é o que libera Minha Turma, Missões Coletivas, Embaixadoria, Projetos ODS, Eventos & Família, Vitrine e Scoreboard.</p>
            </div>

            <Button onClick={handleCreate} disabled={saving} className="w-full md:w-auto">
              {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Check className="h-4 w-4 mr-2" />}
              Salvar Turma Oficial
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {teams.map((team, i) => {
          const schoolName = schools.find(s => s.school_id === team.school_id)?.node_name || team.school_id;
          return (
            <motion.div
              key={team.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="bg-card rounded-xl border border-border p-5"
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <h4 className="font-bold text-foreground text-sm">{team.name}</h4>
                  <p className="text-[11px] text-muted-foreground">{schoolName}</p>
                </div>
                <Badge variant="outline">{team.class_id}</Badge>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-border text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Zap className="h-3 w-3 text-xp" /> {team.collective_xp.toLocaleString()} XP</span>
                <span>Nível {team.level}</span>
              </div>
            </motion.div>
          );
        })}

        {teams.length === 0 && (
          <div className="col-span-2 text-center py-12 text-muted-foreground">
            <Users className="h-10 w-10 mx-auto mb-3 opacity-40" />
            <p className="font-medium">Nenhuma turma oficial criada</p>
            <p className="text-sm">Crie a primeira turma para liberar os módulos coletivos.</p>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Main Page ───
const AdminUsers: React.FC = () => {
  const { user, refreshProfile } = useSupabaseAuth();
  const navigate = useNavigate();
  const [switchingRole, setSwitchingRole] = useState<AppRole | null>(null);

  const handleEnterDemo = async (targetRole: AppRole, targetLabel: string) => {
    if (!user) return;
    const currentDemoRole = getDemoActiveRole();
    if ((currentDemoRole || (user.role as unknown as string)) === targetRole) {
      toast({ title: 'Você já está nesse perfil', description: `Já está visualizando como ${targetLabel}.` });
      navigate('/dashboard');
      return;
    }
    setSwitchingRole(targetRole);
    try {
      // Preserve original role only the first time we enter demo mode
      if (!getDemoOriginalRole()) {
        const { data: currentRoleRow } = await supabase
          .from('user_roles').select('role').eq('user_id', user.id).single();
        if (currentRoleRow?.role) setDemoOriginalRole(currentRoleRow.role);
      }
      setDemoActiveRole(targetRole);
      // Ensure onboarding skip so the demo lands directly on the dashboard
      await supabase
        .from('profiles')
        .update({ has_completed_onboarding: true })
        .eq('user_id', user.id);
      await refreshProfile();
      toast({
        title: `Entrando como ${targetLabel}`,
        description: 'Você pode voltar ao perfil original a qualquer momento pela barra superior.'
      });
      // Smart routing: admin_rede → /admin/usuarios, todos os outros → /dashboard
      navigate(targetRole === 'admin_rede' ? '/admin/usuarios' : '/dashboard');
    } catch (e) {
      toast({ title: 'Erro ao entrar em modo demo', description: errorMessage(e), variant: 'destructive' });
    } finally {
      setSwitchingRole(null);
    }
  };
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [schools, setSchools] = useState<SchoolNode[]>([]);
  const [teams, setTeams] = useState<ClassTeam[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState<AppRole | 'all'>('all');
  const [filterOnboarding, setFilterOnboarding] = useState<'all' | 'complete' | 'pending'>('all');
  const [activeTab, setActiveTab] = useState('users');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [profilesRes, rolesRes, statsRes, schoolsRes, teamsRes] = await Promise.all([
        supabase.from('profiles').select('user_id, name, email, school_id, class_id, has_completed_onboarding, created_at, avatar_id, bio, league').order('created_at', { ascending: false }).limit(500),
        supabase.from('user_roles').select('user_id, role'),
        supabase.from('gamification_stats').select('user_id, xp, streak, coins'),
        supabase.from('school_nodes').select('*').order('node_name'),
        supabase.from('class_teams').select('id, school_id, class_id, name, level, collective_xp, created_at').order('created_at', { ascending: false }),
      ]);

      if (profilesRes.data && rolesRes.data) {
        const roleMap = new Map(rolesRes.data.map(r => [r.user_id, r.role]));
        const statsMap = new Map(statsRes.data?.map(s => [s.user_id, s]) || []);
        const merged: UserRecord[] = profilesRes.data.map(p => {
          const stats = statsMap.get(p.user_id);
          return {
            ...p,
            role: roleMap.get(p.user_id) || 'estudante',
            xp: stats?.xp ?? 0,
            streak: stats?.streak ?? 0,
            coins: stats?.coins ?? 0,
          };
        });
        setUsers(merged);
      }
      if (schoolsRes.data) setSchools(schoolsRes.data);
      if (teamsRes.data) setTeams(teamsRes.data);
    } catch (e) {
      console.error('Error fetching data:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Access guard
  if (user?.role !== Role.ADMIN_REDE && user?.role !== Role.GESTOR_ESCOLAR) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-3">
          <Shield className="h-12 w-12 text-muted-foreground mx-auto" />
          <h2 className="text-xl font-bold text-foreground">Acesso Restrito</h2>
          <p className="text-muted-foreground">Somente Administradores e Gestores podem acessar este painel.</p>
        </div>
      </div>
    );
  }

  const filtered = users.filter(u => {
    const matchSearch = !search ||
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      (u.email || '').toLowerCase().includes(search.toLowerCase()) ||
      (u.school_id || '').toLowerCase().includes(search.toLowerCase());
    const matchRole = filterRole === 'all' || u.role === filterRole;
    const matchOnboarding =
      filterOnboarding === 'all' ||
      (filterOnboarding === 'complete' && !!u.has_completed_onboarding) ||
      (filterOnboarding === 'pending' && !u.has_completed_onboarding);
    return matchSearch && matchRole && matchOnboarding;
  });

  const roleStats = ROLE_OPTIONS.map(opt => ({
    ...opt,
    count: users.filter(u => u.role === opt.value).length,
  }));

  const onboardingRate = users.length > 0
    ? Math.round((users.filter(u => u.has_completed_onboarding).length / users.length) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground font-display flex items-center gap-2">
            <Users className="h-6 w-6 text-primary" />
            Gestão de Perfis & Acessos
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {users.length} usuários • {schools.length} escolas • {teams.length} turmas • {onboardingRate}% onboarding completo
          </p>
        </div>
        <Button variant="outline" onClick={fetchData} disabled={loading} size="sm">
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Atualizar
        </Button>
      </div>

      <Button asChild variant="outline" className="min-h-11">
        <Link to="/guia-da-temporada" state={{ from: '/admin/usuarios' }}>Guia da Temporada</Link>
      </Button>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="users" className="flex items-center gap-2">
            <Users className="h-4 w-4" /> Usuários
          </TabsTrigger>
          <TabsTrigger value="schools" className="flex items-center gap-2">
            <Building2 className="h-4 w-4" /> Escolas
          </TabsTrigger>
          <TabsTrigger value="teams" className="flex items-center gap-2">
            <UserPlus className="h-4 w-4" /> Turmas
          </TabsTrigger>
          <TabsTrigger value="permissions" className="flex items-center gap-2">
            <Shield className="h-4 w-4" /> Permissões
          </TabsTrigger>
        </TabsList>

        {/* ─── Users Tab ─── */}
        <TabsContent value="users" className="space-y-6 mt-6">
          {/* Role Distribution */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {roleStats.filter(r => r.count > 0).slice(0, 4).map(role => (
              <motion.button
                key={role.value}
                onClick={() => setFilterRole(filterRole === role.value ? 'all' : role.value)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`p-4 rounded-xl border-2 transition-all text-left ${
                  filterRole === role.value ? 'border-primary bg-primary/5' : 'border-border bg-card hover:border-muted-foreground/40'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className={`p-1.5 rounded-lg border ${role.color}`}>{role.icon}</span>
                  <span className="text-2xl font-bold text-foreground">{role.count}</span>
                </div>
                <p className="text-xs font-semibold text-muted-foreground truncate">{role.label}</p>
              </motion.button>
            ))}
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input aria-label="Buscar por nome, email ou escola" placeholder="Buscar por nome, email ou escola..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 bg-card" />
              {search && (
                <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2">
                  <X className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                </button>
              )}
            </div>
            <Select value={filterRole} onValueChange={v => setFilterRole(v as AppRole | 'all')}>
              <SelectTrigger className="w-[180px]"><SelectValue placeholder="Papel" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os Papéis</SelectItem>
                {ROLE_OPTIONS.map(r => (
                  <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterOnboarding} onValueChange={v => setFilterOnboarding(v as 'all' | 'complete' | 'pending')}>
              <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="complete">Onboarding ✓</SelectItem>
                <SelectItem value="pending">Pendente</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <p className="text-sm text-muted-foreground">
            <strong className="text-foreground">{filtered.length}</strong> de {users.length} usuários
          </p>

          {/* User List */}
          <div className="bg-card rounded-2xl border border-border overflow-hidden">
            {loading ? (
              <div className="flex items-center justify-center p-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center p-12 text-muted-foreground">
                <Users className="h-8 w-8 mx-auto mb-3 opacity-50" />
                <p>Nenhum usuário encontrado</p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {filtered.map((u, i) => (
                  <motion.div
                    key={u.user_id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i * 0.015, 0.3) }}
                    className="flex items-center gap-4 p-4 hover:bg-secondary/30 transition-colors"
                  >
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-accent-foreground font-bold text-sm shrink-0 shadow-sm">
                      {u.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-bold text-foreground text-sm">{u.name}</p>
                        <RoleBadge role={u.role} />
                        {!u.has_completed_onboarding && (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-yellow-500/10 text-yellow-600 border border-yellow-500/30">Pendente</span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                      <div className="flex items-center gap-3 mt-0.5 text-xs text-muted-foreground">
                        {u.school_id && <span className="flex items-center gap-1"><School className="h-3 w-3" />{u.school_id}</span>}
                        <span className="flex items-center gap-1"><Zap className="h-3 w-3 text-xp" />{u.xp?.toLocaleString()} XP</span>
                      </div>
                    </div>
                    <UserDetailModal user={u} schools={schools} onUpdate={fetchData} />
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        {/* ─── Schools Tab ─── */}
        <TabsContent value="schools" className="mt-6">
          <SchoolManagement schools={schools} onRefresh={fetchData} />
        </TabsContent>

        <TabsContent value="teams" className="mt-6">
          <TeamManagement schools={schools} teams={teams} onRefresh={fetchData} />
        </TabsContent>

        {/* ─── Permissions Tab ─── */}
        <TabsContent value="permissions" className="mt-6 space-y-6">
          <div>
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2 mb-2">
              <Shield className="h-5 w-5 text-primary" />
              Matriz de Permissões por Perfil
            </h2>
            <p className="text-sm text-muted-foreground mb-6">
              Visão completa de acessos, ações e módulos disponíveis para cada papel na Game da Felicidade.
            </p>
          </div>

          <div className="space-y-4">
            <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 flex items-start gap-3">
              <Sparkles className="h-5 w-5 text-primary mt-0.5 shrink-0" />
              <div className="text-xs text-foreground/80">
                <strong className="text-primary">Modo Demo Interativo:</strong> clique em qualquer perfil abaixo para entrar no dashboard daquele papel. Seu perfil original é preservado e pode ser restaurado a qualquer momento pela barra superior.
              </div>
            </div>

            {ROLE_OPTIONS.map((role, i) => {
              const isCurrent = (getDemoActiveRole() || (user?.role as unknown as string)) === role.value;
              const isLoading = switchingRole === role.value;
              return (
              <motion.button
                key={role.value}
                type="button"
                onClick={() => handleEnterDemo(role.value, role.label)}
                disabled={!!switchingRole}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ scale: 1.005, y: -1 }}
                className={`w-full text-left bg-card rounded-xl border p-5 transition-all hover:border-primary/50 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60 disabled:cursor-wait ${isCurrent ? 'border-primary/60 ring-1 ring-primary/30' : 'border-border'}`}
                aria-label={`Entrar como ${role.label}`}
              >
                <div className="flex items-start gap-4">
                  <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 border ${role.color}`}>
                    {React.cloneElement(role.icon as React.ReactElement, { className: 'h-6 w-6' })}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h3 className="font-bold text-foreground">{role.label}</h3>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground font-bold">
                        {users.filter(u => u.role === role.value).length} usuários
                      </span>
                      {isCurrent && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/15 text-primary font-bold border border-primary/30">
                          Perfil atual
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mb-3">{role.description}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {role.permissions.map(p => (
                        <span key={p} className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium border border-primary/20 flex items-center gap-1">
                          <Check className="h-2.5 w-2.5" /> {p}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="shrink-0 self-center">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary text-primary-foreground text-xs font-bold shadow-sm">
                      {isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <LogIn className="h-3.5 w-3.5" />}
                      {isLoading ? 'Entrando...' : 'Entrar como'}
                    </span>
                  </div>
                </div>
              </motion.button>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminUsers;
