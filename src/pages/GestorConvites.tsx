import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Tabs, TabsList, TabsTrigger, TabsContent,
} from '@/components/ui/tabs';
import {
  Copy, Mail, Send, Trash2, Users, Loader2, RefreshCw, Search, ShieldAlert, CheckCircle2, Clock, XCircle,
  type LucideIcon,
} from 'lucide-react';
import { untypedDb } from '@/integrations/supabase/untyped';
import { errorMessage } from '@/lib/errors';

type InviteRow = {
  id: string;
  token: string;
  email: string | null;
  role: string;
  note: string | null;
  expires_at: string;
  used_at: string | null;
  used_by: string | null;
  revoked_at: string | null;
  resend_count: number;
  last_sent_at: string | null;
  created_at: string;
};

type SeatUsage = {
  plan: string;
  seat_limit: number;
  active_members: number;
  pending_invites: number;
  available: number;
};

const ROLE_OPTIONS = [
  { value: 'professor_mentor', label: 'Professor Mentor' },
  { value: 'lider_estudantil', label: 'Líder Estudantil' },
  { value: 'estudante', label: 'Estudante' },
  { value: 'familia', label: 'Família' },
  { value: 'funcionario', label: 'Funcionário' },
];

const statusOf = (row: InviteRow): 'pendente' | 'aceito' | 'expirado' | 'revogado' => {
  if (row.revoked_at) return 'revogado';
  if (row.used_at) return 'aceito';
  if (new Date(row.expires_at) < new Date()) return 'expirado';
  return 'pendente';
};

const STATUS_META: Record<string, { label: string; icon: LucideIcon; cls: string }> = {
  pendente:  { label: 'Pendente',  icon: Clock,        cls: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200' },
  aceito:    { label: 'Aceito',    icon: CheckCircle2, cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200' },
  expirado:  { label: 'Expirado',  icon: ShieldAlert,  cls: 'bg-muted text-muted-foreground' },
  revogado:  { label: 'Revogado',  icon: XCircle,      cls: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200' },
};

const GestorConvites: React.FC = () => {
  const { user } = useSupabaseAuth();
  const schoolId = user?.schoolId;

  const [usage, setUsage] = useState<SeatUsage | null>(null);
  const [invites, setInvites] = useState<InviteRow[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [emails, setEmails] = useState('');
  const [role, setRole] = useState('professor_mentor');
  const [note, setNote] = useState('');
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'all' | 'pendente' | 'aceito' | 'expirado' | 'revogado'>('all');

  const load = async () => {
    if (!schoolId) return;
    setLoadingList(true);
    try {
      const [usageRes, invitesRes] = await Promise.all([
        untypedDb.rpc('get_school_seat_usage', { p_school_id: schoolId }),
        untypedDb.from('invite_tokens').select('*').eq('school_id', schoolId).order('created_at', { ascending: false }).limit(500),
      ]);
      if (usageRes.error) throw usageRes.error;
      if (invitesRes.error) throw invitesRes.error;
      setUsage(usageRes.data as SeatUsage);
      setInvites(invitesRes.data as InviteRow[]);
    } catch (err) {
      toast.error(errorMessage(err) ?? 'Falha ao carregar convites');
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [schoolId]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invites.filter((row) => {
      if (tab !== 'all' && statusOf(row) !== tab) return false;
      if (!q) return true;
      return (row.email ?? '').toLowerCase().includes(q) || row.role.toLowerCase().includes(q);
    });
  }, [invites, tab, search]);

  const counts = useMemo(() => {
    const acc = { all: invites.length, pendente: 0, aceito: 0, expirado: 0, revogado: 0 } as Record<string, number>;
    invites.forEach((r) => { acc[statusOf(r)] += 1; });
    return acc;
  }, [invites]);

  const handleSubmit = async () => {
    if (!schoolId) { toast.error('Vincule sua escola primeiro'); return; }
    const list = Array.from(new Set(emails.split(/[\n,;]+/).map((e) => e.trim().toLowerCase()).filter(Boolean)));
    if (list.length === 0) { toast.error('Informe ao menos um e-mail'); return; }
    if (usage && list.length > usage.available) {
      toast.error(`Você tem apenas ${usage.available} assento(s) disponíveis no plano ${usage.plan.toUpperCase()}`);
      return;
    }
    setSubmitting(true);
    try {
      const { data, error } = await untypedDb.rpc('bulk_create_invites', {
        p_school_id: schoolId, p_emails: list, p_role: role, p_note: note || null,
      });
      if (error) throw error;
      if (!data?.success) throw new Error(data?.error || 'Erro ao criar convites');
      const created = (data.created ?? []) as Array<{ email: string; token: string }>;
      const skipped = (data.skipped ?? []) as Array<{ email: string; reason: string }>;
      toast.success(`${created.length} convite(s) gerado(s)${skipped.length ? ` · ${skipped.length} ignorado(s)` : ''}`);
      setEmails(''); setNote('');
      await load();
    } catch (err) {
      toast.error(errorMessage(err) ?? 'Falha ao gerar convites');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = (token: string) => {
    const link = `${window.location.origin}/convite/${token}`;
    navigator.clipboard.writeText(link);
    toast.success('Link copiado para a área de transferência');
  };

  const handleResend = async (row: InviteRow) => {
    try {
      const { error } = await untypedDb.from('invite_tokens').update({
        resend_count: (row.resend_count ?? 0) + 1,
        last_sent_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 7 * 86400_000).toISOString(),
      }).eq('id', row.id);
      if (error) throw error;
      handleCopy(row.token);
      toast.success('Convite renovado por +7 dias');
      load();
    } catch (err) {
      toast.error(errorMessage(err) ?? 'Falha ao renovar');
    }
  };

  const handleRevoke = async (row: InviteRow) => {
    if (!confirm(`Revogar convite para ${row.email}?`)) return;
    try {
      const { data, error } = await untypedDb.rpc('revoke_invite_token', { p_token_id: row.id });
      if (error) throw error;
      if (!data?.success) throw new Error(data?.error || 'Falha');
      toast.success('Convite revogado');
      load();
    } catch (err) {
      toast.error(errorMessage(err) ?? 'Erro');
    }
  };

  const fillPct = usage ? Math.min(100, Math.round(((usage.active_members + usage.pending_invites) / Math.max(usage.seat_limit, 1)) * 100)) : 0;

  return (
    <div className="p-4 md:p-6 max-w-6xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Users className="h-6 w-6 text-primary" /> Convites &amp; Assentos
        </h1>
        <p className="text-sm text-muted-foreground">Convide professores, líderes e estudantes da sua escola e acompanhe a adoção.</p>
      </motion.div>

      {/* Seat Usage */}
      <Card>
        <CardContent className="p-5">
          {!usage ? (
            <div className="flex items-center justify-center py-6"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
          ) : (
            <div className="grid md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Plano {usage.plan}</span>
                  <span className="text-xs text-muted-foreground">{usage.active_members + usage.pending_invites} / {usage.seat_limit} assentos</span>
                </div>
                <Progress value={fillPct} className="h-2.5" />
                <div className="mt-2 text-xs text-muted-foreground flex gap-3 flex-wrap">
                  <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-emerald-500" />Ativos {usage.active_members}</span>
                  <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-amber-500" />Pendentes {usage.pending_invites}</span>
                  <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-muted-foreground/30" />Disponíveis {usage.available}</span>
                </div>
              </div>
              <div className="rounded-lg bg-muted/40 p-3 text-center">
                <div className="text-2xl font-bold text-foreground">{usage.available}</div>
                <div className="text-xs text-muted-foreground">Assentos livres</div>
              </div>
              <div className="rounded-lg bg-primary/5 p-3 text-center">
                <Button variant="link" className="text-xs h-auto p-0" onClick={() => window.location.assign('/contratar')}>Upgrade de plano →</Button>
                <div className="text-xs text-muted-foreground mt-1">Ganhe mais assentos</div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Invite Composer */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2"><Mail className="h-4 w-4 text-primary" /> Enviar novos convites</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid md:grid-cols-3 gap-3">
            <div className="md:col-span-2">
              <Label htmlFor="emails">E-mails (um por linha, vírgula ou ponto e vírgula)</Label>
              <Textarea id="emails" value={emails} onChange={(e) => setEmails(e.target.value)} rows={4} placeholder="maria@escola.com.br\njoao@escola.com.br" className="font-mono text-sm" />
            </div>
            <div className="space-y-3">
              <div>
                <Label>Perfil</Label>
                <Select value={role} onValueChange={setRole}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {ROLE_OPTIONS.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="convites-mensagem-opcional">Mensagem (opcional)</Label>
                <Input id="convites-mensagem-opcional" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Boas-vindas, contexto…" maxLength={120} />
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Links expiram em 7 dias. Você pode revogar a qualquer momento.</span>
            <Button onClick={handleSubmit} disabled={submitting} className="gap-2 min-h-11">
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Gerar convites
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Invites Table */}
      <Card>
        <CardHeader className="pb-3 flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">Histórico</CardTitle>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="h-4 w-4 text-muted-foreground absolute left-2 top-1/2 -translate-y-1/2" />
              <Input aria-label="Buscar e-mail ou perfil" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar e-mail ou perfil" className="pl-8 h-9 w-56" />
            </div>
            <Button variant="ghost" size="icon" onClick={load} disabled={loadingList} aria-label="Atualizar">
              {loadingList ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
            <TabsList className="grid grid-cols-5 w-full md:w-auto">
              <TabsTrigger value="all">Todos ({counts.all})</TabsTrigger>
              <TabsTrigger value="pendente">Pendentes ({counts.pendente})</TabsTrigger>
              <TabsTrigger value="aceito">Aceitos ({counts.aceito})</TabsTrigger>
              <TabsTrigger value="expirado">Expirados ({counts.expirado})</TabsTrigger>
              <TabsTrigger value="revogado">Revogados ({counts.revogado})</TabsTrigger>
            </TabsList>
            <TabsContent value={tab} className="mt-4">
              {filtered.length === 0 ? (
                <div className="text-center py-10 text-sm text-muted-foreground">
                  Nenhum convite nesta visão.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-xs uppercase tracking-wide text-muted-foreground border-b">
                        <th className="text-left py-2 px-2">E-mail</th>
                        <th className="text-left py-2 px-2">Perfil</th>
                        <th className="text-left py-2 px-2">Status</th>
                        <th className="text-left py-2 px-2">Expira</th>
                        <th className="text-left py-2 px-2">Reenvios</th>
                        <th className="text-right py-2 px-2">Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((row) => {
                        const st = statusOf(row);
                        const meta = STATUS_META[st];
                        const Icon = meta.icon;
                        const role = ROLE_OPTIONS.find((r) => r.value === row.role)?.label ?? row.role;
                        const canManage = st === 'pendente' || st === 'expirado';
                        return (
                          <tr key={row.id} className="border-b border-border/50 hover:bg-muted/30">
                            <td className="py-2 px-2 font-medium text-foreground">{row.email ?? '—'}</td>
                            <td className="py-2 px-2 text-muted-foreground">{role}</td>
                            <td className="py-2 px-2">
                              <Badge variant="outline" className={`gap-1 border-transparent ${meta.cls}`}>
                                <Icon className="h-3 w-3" /> {meta.label}
                              </Badge>
                            </td>
                            <td className="py-2 px-2 text-xs text-muted-foreground">{new Date(row.expires_at).toLocaleDateString('pt-BR')}</td>
                            <td className="py-2 px-2 text-xs text-muted-foreground">{row.resend_count}</td>
                            <td className="py-2 px-2">
                              <div className="flex items-center justify-end gap-1">
                                <Button size="sm" variant="ghost" onClick={() => handleCopy(row.token)} title="Copiar link"><Copy className="h-3.5 w-3.5" /></Button>
                                {canManage && (
                                  <>
                                    <Button size="sm" variant="ghost" onClick={() => handleResend(row)} title="Renovar +7 dias e copiar link"><RefreshCw className="h-3.5 w-3.5" /></Button>
                                    <Button size="sm" variant="ghost" onClick={() => handleRevoke(row)} title="Revogar"><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default GestorConvites;
