import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { Role } from '@/lib/types';
import { ROLE_LABELS } from '@/lib/rbac';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Users, Search, Shield, GraduationCap, BookOpen, Building2,
  HeartHandshake, Briefcase, Globe, Star, ChevronDown, Check,
  Loader2, RefreshCw, UserCog, School, Filter, X
} from 'lucide-react';
import type { Database } from '@/integrations/supabase/types';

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
}

const ROLE_OPTIONS: { value: AppRole; label: string; icon: React.ReactNode; color: string }[] = [
  { value: 'admin_rede', label: 'Admin da Rede', icon: <Shield className="h-4 w-4" />, color: 'text-destructive bg-destructive/10 border-destructive/30' },
  { value: 'gestor_escolar', label: 'Gestor Escolar', icon: <Building2 className="h-4 w-4" />, color: 'text-perma-a bg-perma-a/10 border-perma-a/30' },
  { value: 'professor_mentor', label: 'Professor Mentor', icon: <BookOpen className="h-4 w-4" />, color: 'text-perma-m bg-perma-m/10 border-perma-m/30' },
  { value: 'lider_estudantil', label: 'Líder Estudantil', icon: <Star className="h-4 w-4" />, color: 'text-badge bg-badge/10 border-badge/30' },
  { value: 'estudante', label: 'Estudante', icon: <GraduationCap className="h-4 w-4" />, color: 'text-primary bg-primary/10 border-primary/30' },
  { value: 'familia', label: 'Família', icon: <HeartHandshake className="h-4 w-4" />, color: 'text-perma-r bg-perma-r/10 border-perma-r/30' },
  { value: 'parceiro', label: 'Parceiro', icon: <Globe className="h-4 w-4" />, color: 'text-perma-e bg-perma-e/10 border-perma-e/30' },
  { value: 'funcionario', label: 'Funcionário', icon: <Briefcase className="h-4 w-4" />, color: 'text-muted-foreground bg-muted/10 border-muted/30' },
];

const RoleBadge = ({ role }: { role: AppRole }) => {
  const config = ROLE_OPTIONS.find(r => r.value === role);
  if (!config) return null;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${config.color}`}>
      {config.icon}
      {config.label}
    </span>
  );
};

const RoleDropdown = ({
  userId, currentRole, onRoleChange
}: {
  userId: string;
  currentRole: AppRole;
  onRoleChange: (userId: string, newRole: AppRole) => void;
}) => {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSelect = async (newRole: AppRole) => {
    if (newRole === currentRole) { setOpen(false); return; }
    setSaving(true);
    setOpen(false);
    try {
      await supabase
        .from('user_roles')
        .update({ role: newRole })
        .eq('user_id', userId);
      onRoleChange(userId, newRole);
    } catch (e) {
      console.error('Error updating role:', e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        disabled={saving}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-secondary hover:bg-secondary/80 transition-all text-sm font-medium border border-border"
      >
        {saving ? <Loader2 className="h-3 w-3 animate-spin" /> : <UserCog className="h-3 w-3" />}
        <span className="hidden sm:block">Alterar Papel</span>
        <ChevronDown className="h-3 w-3" />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.95 }}
              className="absolute right-0 top-full mt-1 z-20 bg-card border border-border rounded-xl shadow-xl p-2 min-w-[200px]"
            >
              {ROLE_OPTIONS.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => handleSelect(opt.value)}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all hover:bg-secondary/80 ${
                    opt.value === currentRole ? 'bg-primary/10 text-primary font-bold' : 'text-foreground'
                  }`}
                >
                  {opt.icon}
                  {opt.label}
                  {opt.value === currentRole && <Check className="h-3 w-3 ml-auto" />}
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

const AdminUsers: React.FC = () => {
  const { user } = useSupabaseAuth();
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState<AppRole | 'all'>('all');
  const [filterOnboarding, setFilterOnboarding] = useState<'all' | 'complete' | 'pending'>('all');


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

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data: profiles } = await supabase
        .from('profiles')
        .select('user_id, name, email, school_id, class_id, has_completed_onboarding, created_at, avatar_id')
        .order('created_at', { ascending: false })
        .limit(200);

      const { data: roles } = await supabase
        .from('user_roles')
        .select('user_id, role');

      if (profiles && roles) {
        const roleMap = new Map(roles.map(r => [r.user_id, r.role]));
        const merged: UserRecord[] = profiles.map(p => ({
          ...p,
          role: roleMap.get(p.user_id) || 'estudante',
        }));
        setUsers(merged);
      }
    } catch (e) {
      console.error('Error fetching users:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleRoleChange = (userId: string, newRole: AppRole) => {
    setUsers(prev => prev.map(u => u.user_id === userId ? { ...u, role: newRole } : u));
  };

  const filtered = users.filter(u => {
    const matchSearch = !search ||
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      (u.email || '').toLowerCase().includes(search.toLowerCase()) ||
      (u.school_id || '').toLowerCase().includes(search.toLowerCase());
    const matchRole = filterRole === 'all' || u.role === filterRole;
    const matchOnboarding =
      filterOnboarding === 'all' ||
      (filterOnboarding === 'complete' && u.has_completed_onboarding) ||
      (filterOnboarding === 'pending' && !u.has_completed_onboarding);
    return matchSearch && matchRole && matchOnboarding;
  });

  // Stats
  const stats = {
    total: users.length,
    withOnboarding: users.filter(u => u.has_completed_onboarding).length,
    byRole: ROLE_OPTIONS.map(opt => ({
      ...opt,
      count: users.filter(u => u.role === opt.value).length,
    })).filter(r => r.count > 0),
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground font-display flex items-center gap-2">
            <Users className="h-6 w-6 text-primary" />
            Gestão de Usuários
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {users.length} usuários registrados • {stats.withOnboarding} com onboarding completo
          </p>
        </div>
        <Button variant="outline" onClick={fetchUsers} disabled={loading} size="sm">
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Atualizar
        </Button>
      </div>

      {/* Role Distribution */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {stats.byRole.slice(0, 4).map(role => (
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
              <span className={`p-1.5 rounded-lg ${role.color}`}>{role.icon}</span>
              <span className="text-2xl font-bold text-foreground">{role.count}</span>
            </div>
            <p className="text-xs font-semibold text-muted-foreground">{role.label}</p>
          </motion.button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome, email, escola..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9 bg-card"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2">
              <X className="h-4 w-4 text-muted-foreground hover:text-foreground" />
            </button>
          )}
        </div>

        <div className="flex gap-2">
          <select
            value={filterRole}
            onChange={e => setFilterRole(e.target.value as AppRole | 'all')}
            className="px-3 py-2 rounded-lg border border-border bg-card text-sm text-foreground"
          >
            <option value="all">Todos os Papéis</option>
            {ROLE_OPTIONS.map(r => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>

          <select
            value={filterOnboarding}
            onChange={e => setFilterOnboarding(e.target.value as 'all' | 'complete' | 'pending')}
            className="px-3 py-2 rounded-lg border border-border bg-card text-sm text-foreground"
          >
            <option value="all">Todos</option>
            <option value="complete">Onboarding ✓</option>
            <option value="pending">Pendente</option>
          </select>
        </div>
      </div>

      {/* Results count */}
      <p className="text-sm text-muted-foreground">
        Exibindo <strong className="text-foreground">{filtered.length}</strong> de {users.length} usuários
      </p>

      {/* User Table */}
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
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.02 }}
                className="flex items-center gap-4 p-4 hover:bg-secondary/30 transition-colors"
              >
                {/* Avatar */}
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-sm shrink-0">
                  {u.name?.charAt(0).toUpperCase() || 'U'}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-bold text-foreground text-sm truncate">{u.name}</p>
                    <RoleBadge role={u.role} />
                    {!u.has_completed_onboarding && (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-warning/10 text-warning border border-warning/30">
                        Onboarding Pendente
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                  {u.school_id && (
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                      <School className="h-3 w-3" />
                      {u.school_id}
                      {u.class_id && ` • ${u.class_id}`}
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="shrink-0">
                  <RoleDropdown
                    userId={u.user_id}
                    currentRole={u.role}
                    onRoleChange={handleRoleChange}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminUsers;
