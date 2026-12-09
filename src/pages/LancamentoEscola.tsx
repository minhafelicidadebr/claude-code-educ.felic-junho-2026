import React, { useEffect, useState } from 'react';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { useSubscription } from '@/hooks/useSubscription';
import { useSeatUsage } from '@/hooks/useSeatUsage';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate, Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  CheckCircle2, Circle, Loader2, School, Users, Layers,
  Megaphone, PartyPopper, ArrowRight, AlertTriangle, ClipboardList,
} from 'lucide-react';
import { resolveNextActionCopy } from '@/lib/onboarding/next-action-copy';
import { computeOperationalRisks } from '@/lib/onboarding/mission-control-risks';
import { isOpenActionStatus } from '@/lib/nr1/actionPlanMock';
import { untypedDb } from '@/integrations/supabase/untyped';

// Plano Master Plus, Onda 4 → evoluído na Onda 7B pra Mission Control:
// além do "onde estou / o que fazer agora" do onboarding, agora também
// mostra seats, temporada, ações abertas e riscos — tudo com dado
// server-side, com progressive disclosure (o checklist de onboarding
// recua depois de concluído; a seção operacional só aparece quando há
// algo real pra mostrar).

interface OnboardingProgress {
  school_id: string;
  identity_configured: boolean;
  admin_linked: boolean;
  members_added: boolean;
  first_unit_created: boolean;
  first_campaign_configured: boolean;
  first_campaign_published: boolean;
  first_result_eligible: boolean;
  response_count: number;
  completed: boolean;
  next_action: string;
  error?: string;
}

interface ActiveSeason { id: string; name: string; end_date: string; chapter_title: string | null; }
interface ActionPlanSummary { open: number; overdue: number; evidenceCount: number; total: number }

const CHECKLIST: Array<{ key: keyof OnboardingProgress; label: string; icon: React.ElementType }> = [
  { key: 'identity_configured', label: 'Identidade da escola', icon: School },
  { key: 'first_unit_created', label: 'Primeira turma criada', icon: Layers },
  { key: 'members_added', label: 'Professores ou alunos adicionados', icon: Users },
  { key: 'first_campaign_published', label: 'Participando da temporada ativa', icon: Megaphone },
];

const LancamentoEscola = () => {
  const { user } = useSupabaseAuth();
  const navigate = useNavigate();
  const [progress, setProgress] = useState<OnboardingProgress | null | undefined>(undefined);
  const [activeSeason, setActiveSeason] = useState<ActiveSeason | null | undefined>(undefined);
  const [actionSummary, setActionSummary] = useState<ActionPlanSummary | null | undefined>(undefined);

  const { plan, status: subscriptionStatus, summary } = useSubscription();
  const { seatUsage, isLoading: seatsLoading } = useSeatUsage(user?.schoolId);

  useEffect(() => {
    if (!user?.schoolId) { setProgress(null); return; }
    untypedDb
      .rpc('get_onboarding_progress', { p_school_id: user.schoolId })
      .then(({ data, error }: { data: OnboardingProgress | null; error: unknown }) => {
        if (error || !data || data.error) { setProgress(null); return; }
        setProgress(data);
      });
  }, [user?.schoolId]);

  useEffect(() => {
    if (!user?.schoolId) { setActiveSeason(null); return; }
    supabase
      .from('seasons')
      .select('id, name, end_date, chapter_title')
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data }: { data: ActiveSeason | null }) => setActiveSeason(data ?? null));
  }, [user?.schoolId]);

  useEffect(() => {
    if (!user?.schoolId) { setActionSummary(null); return; }
    supabase
      .from('nr1_action_plans')
      .select('id, status, due_at')
      .eq('school_id', user.schoolId)
      .then(async ({ data: plans, error }) => {
        if (error || !plans) { setActionSummary(null); return; }
        const open = plans.filter((p) => isOpenActionStatus(p.status)).length;
        const overdue = plans.filter(
          (p) => isOpenActionStatus(p.status) && new Date(p.due_at).getTime() < Date.now(),
        ).length;
        const ids = plans.map((p) => p.id);
        let evidenceCount = 0;
        if (ids.length > 0) {
          const { count } = await supabase
            .from('nr1_action_evidences')
            .select('id', { count: 'exact', head: true })
            .in('action_id', ids);
          evidenceCount = count ?? 0;
        }
        setActionSummary({ open, overdue, evidenceCount, total: plans.length });
      });
  }, [user?.schoolId]);

  if (!user?.schoolId) {
    return (
      <div className="p-4 md:p-6 max-w-2xl mx-auto">
        <Card>
          <CardContent className="p-6 text-center space-y-3">
            <School className="h-10 w-10 mx-auto text-muted-foreground" aria-hidden="true" />
            <h1 className="text-lg font-bold text-foreground">Sua escola ainda não foi configurada</h1>
            <p className="text-sm text-muted-foreground">Comece pelo passo de identidade da instituição.</p>
            <Button onClick={() => navigate('/setup/escola')} className="gap-2">
              Configurar escola <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (progress === undefined) {
    return (
      <div className="p-4 md:p-6 max-w-2xl mx-auto flex items-center justify-center py-16" role="status" aria-live="polite">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" aria-hidden="true" />
        <span className="sr-only">Carregando painel da escola…</span>
      </div>
    );
  }

  if (progress === null) {
    return (
      <div className="p-4 md:p-6 max-w-2xl mx-auto">
        <Card>
          <CardContent className="p-6 text-center space-y-3">
            <p className="text-sm text-muted-foreground" role="alert">Não foi possível carregar o status da ativação agora.</p>
            <Button variant="outline" onClick={() => window.location.reload()}>Tentar novamente</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const next = resolveNextActionCopy(progress.next_action);
  const risks = computeOperationalRisks({
    subscriptionStatus,
    cancelAtPeriodEnd: Boolean((summary as { cancel_at_period_end?: boolean } | null)?.cancel_at_period_end),
    seatsAvailable: seatUsage ? seatUsage.available : null,
    overdueActions: actionSummary?.overdue ?? 0,
  });

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-6">
      <header className="space-y-1">
        <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
          {progress.completed ? <PartyPopper className="h-5 w-5 text-primary" aria-hidden="true" /> : <School className="h-5 w-5 text-primary" aria-hidden="true" />}
          Painel da escola
        </h1>
        <p className="text-sm text-muted-foreground">
          {progress.completed ? 'Acompanhe o que precisa da sua atenção agora.' : 'Acompanhe o que já foi feito e o que falta para o primeiro resultado.'}
        </p>
      </header>

      {/* Próxima ação — sempre a primeira coisa que se vê */}
      <Card className="border-primary/30">
        <CardContent className="p-5 space-y-3">
          <h2 className="font-semibold text-foreground">{next.title}</h2>
          <p className="text-sm text-muted-foreground">{next.description}</p>
          <Button asChild className="gap-2">
            <Link to={next.to}>{next.cta} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </Button>
        </CardContent>
      </Card>

      {/* Riscos e pendências — só aparece quando há algo real */}
      {risks.length > 0 && (
        <Card className="border-amber-500/30 bg-amber-500/5">
          <CardContent className="p-5 space-y-3">
            <h2 className="font-semibold text-foreground flex items-center gap-2 text-sm">
              <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              Riscos e pendências
            </h2>
            <ul className="space-y-2">
              {risks.map((r) => (
                <li key={r.id} className="flex items-start justify-between gap-3 text-sm">
                  <div>
                    <p className={r.severity === 'high' ? 'font-medium text-red-600 dark:text-red-400' : 'font-medium text-amber-700 dark:text-amber-400'}>{r.label}</p>
                    <p className="text-xs text-muted-foreground">{r.description}</p>
                  </div>
                  <Button asChild size="sm" variant="outline" className="shrink-0">
                    <Link to={r.to}>{r.cta}</Link>
                  </Button>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Painel operacional — seats, temporada, ações */}
      <Card>
        <CardContent className="p-5 grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-muted-foreground">Plano</p>
            <div className="flex items-center gap-2 mt-0.5">
              <Badge variant="outline" className="capitalize">{plan}</Badge>
            </div>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Assentos</p>
            {seatsLoading ? (
              <p className="text-sm text-muted-foreground">Carregando…</p>
            ) : seatUsage ? (
              <p className="text-sm font-medium text-foreground">{seatUsage.active_members + seatUsage.pending_invites}/{seatUsage.seat_limit}</p>
            ) : (
              <p className="text-sm text-muted-foreground">Indisponível</p>
            )}
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Temporada</p>
            {activeSeason === undefined ? (
              <p className="text-sm text-muted-foreground">Carregando…</p>
            ) : activeSeason ? (
              <p className="text-sm font-medium text-foreground truncate">{activeSeason.name}</p>
            ) : (
              <p className="text-sm text-muted-foreground">Nenhuma ativa</p>
            )}
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Ações do plano NR-1</p>
            {actionSummary === undefined ? (
              <p className="text-sm text-muted-foreground">Carregando…</p>
            ) : actionSummary && actionSummary.total > 0 ? (
              <Link to="/nr1-compliance" className="text-sm font-medium text-primary hover:underline inline-flex items-center gap-1">
                <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
                {actionSummary.open} aberta{actionSummary.open === 1 ? '' : 's'}
              </Link>
            ) : (
              <p className="text-sm text-muted-foreground">Nenhuma ainda</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Onboarding — recua (fica compacto) depois de concluído */}
      <Card>
        <CardContent className="p-5 space-y-3">
          {!progress.completed && (
            <>
              {CHECKLIST.map(({ key, label, icon: Icon }) => {
                const done = Boolean(progress[key]);
                return (
                  <div key={key} className="flex items-center gap-3">
                    {done ? <CheckCircle2 className="h-5 w-5 text-primary shrink-0" aria-hidden="true" /> : <Circle className="h-5 w-5 text-muted-foreground shrink-0" aria-hidden="true" />}
                    <Icon className="h-4 w-4 text-muted-foreground shrink-0" aria-hidden="true" />
                    <span className={done ? 'text-foreground text-sm' : 'text-muted-foreground text-sm'}>{label}</span>
                  </div>
                );
              })}
            </>
          )}
          <div className={`flex items-center gap-3 ${!progress.completed ? 'pt-1 border-t border-border' : ''}`}>
            {progress.first_result_eligible ? <CheckCircle2 className="h-5 w-5 text-primary shrink-0" aria-hidden="true" /> : <Circle className="h-5 w-5 text-muted-foreground shrink-0" aria-hidden="true" />}
            <span className="text-sm text-muted-foreground">
              {progress.response_count} resposta{progress.response_count === 1 ? '' : 's'} registrada(s)
              {!progress.first_result_eligible && ' · mínimo de 5 para resultado agregado'}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default LancamentoEscola;
