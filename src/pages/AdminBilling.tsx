import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion, safeTransition } from '@/hooks/useReducedMotion';
import { useSubscription } from '@/hooks/useSubscription';
import { useSeatUsage } from '@/hooks/useSeatUsage';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { CreditCard, CheckCircle2, Clock, Zap, AlertTriangle, Users, X, ExternalLink, Ban, RotateCcw } from 'lucide-react';
import { untypedDb } from '@/integrations/supabase/untyped';

const PLAN_LABELS: Record<string, { label: string; color: string; bg: string }> = {
  free: { label: 'Free', color: 'text-muted-foreground', bg: 'bg-muted' },
  starter: { label: 'Starter', color: 'text-blue-400', bg: 'bg-blue-500/10' },
  pro: { label: 'Pro', color: 'text-purple-400', bg: 'bg-purple-500/10' },
  rede: { label: 'Rede', color: 'text-amber-400', bg: 'bg-amber-500/10' },
  enterprise: { label: 'Enterprise', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
};

const STATUS_LABELS: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  draft: { label: 'Rascunho', icon: <Clock className="h-3.5 w-3.5" />, color: 'text-muted-foreground' },
  pending_payment: { label: 'Pagamento em Processamento', icon: <Clock className="h-3.5 w-3.5" />, color: 'text-amber-400' },
  trial: { label: 'Trial Gratuito', icon: <Clock className="h-3.5 w-3.5" />, color: 'text-amber-400' },
  active: { label: 'Ativo', icon: <CheckCircle2 className="h-3.5 w-3.5" />, color: 'text-emerald-400' },
  past_due: { label: 'Pagamento Pendente', icon: <AlertTriangle className="h-3.5 w-3.5" />, color: 'text-red-400' },
  suspended: { label: 'Suspenso', icon: <Ban className="h-3.5 w-3.5" />, color: 'text-red-400' },
  cancelled: { label: 'Cancelado', icon: <X className="h-3.5 w-3.5" />, color: 'text-muted-foreground' },
  expired: { label: 'Expirado', icon: <X className="h-3.5 w-3.5" />, color: 'text-muted-foreground' },
  refunded: { label: 'Reembolsado', icon: <RotateCcw className="h-3.5 w-3.5" />, color: 'text-muted-foreground' },
};

const FEATURES_MATRIX = [
  { key: 'max_users', label: 'Usuários', free: '50', starter: '150', pro: '∞', rede: '∞' },
  { key: 'max_classes', label: 'Turmas', free: '2', starter: '5', pro: '∞', rede: '∞' },
  { key: 'ia_mentora', label: 'IA Mentora', free: '✓', starter: '✓', pro: '✓', rede: '✓' },
  { key: 'diagnostics_copsoq', label: 'COPSOQ II', free: '—', starter: '—', pro: '✓', rede: '✓' },
  { key: 'nr1_compliance', label: 'NR-1 Compliance', free: '—', starter: '—', pro: '✓', rede: '✓' },
  { key: 'pdf_reports', label: 'Relatórios PDF', free: '—', starter: '✓', pro: '✓', rede: '✓' },
  { key: 'api_access', label: 'API Access', free: '—', starter: '—', pro: '—', rede: '✓' },
  { key: 'white_label', label: 'White Label', free: '—', starter: '—', pro: '—', rede: '✓' },
];

/** Linha de `invoices` (tabela fora do types.ts gerado). */
interface Invoice {
  id: string;
  created_at: string;
  description: string | null;
  amount_cents: number;
  status: string;
}

const AdminBilling = () => {
  const { plan, status, daysLeft, isLoading, summary } = useSubscription();
  const { user } = useSupabaseAuth();
  const { seatUsage } = useSeatUsage(user?.schoolId);
  const prefersReduced = useReducedMotion();
  const planInfo = PLAN_LABELS[plan] || PLAN_LABELS.free;
  const statusInfo = STATUS_LABELS[status] || STATUS_LABELS.trial;
  // subscriptions.seats_used nunca é escrito (sempre 0) — get_school_seat_usage
  // computa ao vivo de profiles+invite_tokens, mesma fonte que a cota real usa.
  const seatLimit = seatUsage?.seat_limit ?? summary?.seats_included ?? 50;
  const seatUsed = seatUsage ? seatUsage.active_members + seatUsage.pending_invites : 0;

  const { data: invoices = [] } = useQuery({
    queryKey: ['invoices', user?.schoolId],
    queryFn: async () => {
      if (!user?.schoolId) return [];
      const { data } = await untypedDb
        .from('invoices')
        .select('*')
        .eq('school_id', user.schoolId)
        .order('created_at', { ascending: false })
        .limit(20);
      return (data || []) as Invoice[];
    },
    enabled: !!user?.schoolId,
  });

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-32 rounded-2xl bg-muted animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-5xl mx-auto">
      {/* Hero */}
      <motion.div initial={prefersReduced ? {} : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={safeTransition(prefersReduced)}>
        <Card className="overflow-hidden border-border bg-gradient-to-br from-card via-card to-primary/5">
          <CardContent className="p-6 md:p-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <CreditCard className="h-5 w-5 text-primary" />
                  <h1 className="text-xl font-bold text-foreground">Plano & Billing</h1>
                </div>
                <div className="flex items-center gap-3 mt-3">
                  <Badge className={`${planInfo.bg} ${planInfo.color} border-0 text-sm px-3 py-1`}>
                    {planInfo.label}
                  </Badge>
                  <span className={`flex items-center gap-1.5 text-sm ${statusInfo.color}`}>
                    {statusInfo.icon} {statusInfo.label}
                  </span>
                </div>
                {daysLeft !== null && status === 'trial' && (
                  <p className="text-sm text-muted-foreground mt-2">
                    {daysLeft > 0 ? `${daysLeft} dias restantes no trial` : 'Trial expirado'}
                  </p>
                )}
              </div>
              <div className="flex flex-col items-end gap-2">
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">Assentos</p>
                  <p className="text-lg font-bold text-foreground">{seatUsed}/{seatLimit}</p>
                  {seatUsage && seatUsage.pending_invites > 0 && (
                    <p className="text-[11px] text-muted-foreground">{seatUsage.active_members} ativos · {seatUsage.pending_invites} pendente(s)</p>
                  )}
                </div>
                <Progress value={(seatUsed / seatLimit) * 100} className="w-32 h-2" />
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Feature Matrix */}
      <motion.div initial={prefersReduced ? {} : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={safeTransition(prefersReduced, { delay: 0.1 })}>
        <Card>
          <CardContent className="p-6">
            <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
              <Zap className="h-5 w-5 text-primary" /> Comparativo de Planos
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-2 text-muted-foreground font-medium">Recurso</th>
                    {['free', 'starter', 'pro', 'rede'].map(p => (
                      <th key={p} className={`text-center py-3 px-2 font-bold ${p === plan ? 'text-primary' : 'text-foreground'}`}>
                        {PLAN_LABELS[p].label}
                        {p === plan && <span className="block text-[10px] text-primary font-normal">atual</span>}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {FEATURES_MATRIX.map(f => (
                    <tr key={f.key} className="border-b border-border/50">
                      <td className="py-2.5 px-2 text-muted-foreground">{f.label}</td>
                      {(['free', 'starter', 'pro', 'rede'] as const).map(p => (
                        <td key={p} className={`text-center py-2.5 px-2 ${f[p] === '✓' ? 'text-emerald-400 font-bold' : f[p] === '—' ? 'text-muted-foreground/40' : 'text-foreground font-medium'}`}>
                          {f[p]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Invoices */}
      <motion.div initial={prefersReduced ? {} : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={safeTransition(prefersReduced, { delay: 0.2 })}>
        <Card>
          <CardContent className="p-6">
            <h2 className="text-lg font-bold text-foreground mb-4">Histórico de Faturas</h2>
            {invoices.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">
                Nenhuma fatura ainda. {status === 'trial' ? 'Você está no período de trial.' : ''}
              </p>
            ) : (
              <div className="space-y-2">
                {invoices.map((inv) => (
                  <div key={inv.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <div>
                      <p className="text-sm font-medium text-foreground">{inv.description || 'Fatura'}</p>
                      <p className="text-xs text-muted-foreground">{new Date(inv.created_at).toLocaleDateString('pt-BR')}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-foreground">R$ {(inv.amount_cents / 100).toFixed(2)}</p>
                      <Badge variant="outline" className="text-[10px]">{inv.status}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Upgrade CTA */}
      {!['pro', 'rede', 'enterprise'].includes(plan) && (
        <motion.div initial={prefersReduced ? {} : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={safeTransition(prefersReduced, { delay: 0.3 })}>
          <Card className="border-primary/30 bg-gradient-to-r from-primary/5 to-primary/10">
            <CardContent className="p-6 flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-foreground">Desbloqueie todo o potencial</h3>
                <p className="text-sm text-muted-foreground">NR-1 Compliance, COPSOQ II, Relatórios PDF e muito mais.</p>
              </div>
              <Button className="gap-2" onClick={() => window.open('https://wa.me/5561999999999?text=Quero%20upgrade%20do%20plano', '_blank')}>
                <ExternalLink className="h-4 w-4" /> Falar sobre Upgrade
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
};

export default AdminBilling;
