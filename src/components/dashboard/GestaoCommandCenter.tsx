/**
 * GestaoCommandCenter — Centro de Comando da Liga das Gestões.
 *
 * Promove as 3 ferramentas ocupacionais para gestor/professor/admin/funcionário:
 *  Mensurar (COPSOQ II por convite) · Educar (Playbook Oxford) · Governar (NR-1).
 *
 * Renderiza só quando gestaoCenterVisible() = true (liga gestões + flag).
 * Lógica pura e invariantes em @/lib/gestao-command-center.
 */
import React from 'react';
import { Link } from 'react-router-dom';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { useOrganization } from '@/hooks/useOrganization';
import { useNr1Campaigns } from '@/hooks/useNr1Campaigns';
import { useComplianceScore } from '@/hooks/useComplianceScore';
import { isFlagEnabled } from '@/lib/flags';
import {
  gestaoCenterVisible,
  summarizeCampaigns,
  complianceReadiness,
} from '@/lib/gestao-command-center';
import { WWP_DRIVERS } from '@/lib/wwp/drivers';
import { useGroRoadmap } from '@/hooks/useGroRoadmap';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ClipboardList, GraduationCap, ShieldCheck, Lock, ArrowRight, Sparkles, Target, Route } from 'lucide-react';

const BAND_STYLE: Record<string, string> = {
  sem_dados: 'bg-muted text-muted-foreground',
  inicial: 'bg-red-500/15 text-red-600 dark:text-red-400',
  em_construcao: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
  consolidando: 'bg-sky-500/15 text-sky-600 dark:text-sky-400',
  defensavel: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
};

export const GestaoCommandCenter: React.FC = () => {
  const { user } = useSupabaseAuth();
  const { org } = useOrganization();
  const campaignsQuery = useNr1Campaigns(org?.id ?? null);
  const compliance = useComplianceScore();
  const roadmap = useGroRoadmap(); // chamado incondicionalmente (Rules of Hooks)

  if (!gestaoCenterVisible(user?.role, isFlagEnabled('gestao-command-center'))) {
    return null;
  }

  const copsoq = summarizeCampaigns(campaignsQuery.data ?? []);
  const readiness = complianceReadiness(
    compliance.globalScore,
    compliance.defensabilidade,
    compliance.hasData,
  );

  return (
    <section className="space-y-3">
      <div className="flex items-center gap-2 px-1">
        <h2 className="text-lg font-bold text-foreground font-display">Centro de Comando · Gestão</h2>
        <Badge variant="outline" className="text-[10px] uppercase tracking-wider">Ocupacional</Badge>
      </div>

      {/* Pulso do ciclo GRO — progresso vivo + link para o roteiro completo */}
      <Card className="border-primary/20">
        <CardContent className="flex flex-col gap-3 p-4 md:flex-row md:items-center">
          <div className="flex items-center gap-2 shrink-0">
            <Route className="h-5 w-5 text-primary" />
            <span className="text-sm font-semibold text-foreground">Ciclo GRO</span>
            <Badge variant="outline" className="text-[10px]">
              {roadmap.progress.done}/{roadmap.progress.total} · {roadmap.progress.pct}%
            </Badge>
          </div>
          <div className="flex-1">
            <Progress value={roadmap.progress.pct} className="h-2" />
            <p className="mt-1 text-xs text-muted-foreground">
              {roadmap.next
                ? <><strong className="text-foreground">Próxima ação:</strong> {roadmap.next.title} — {roadmap.next.hint}</>
                : 'Ciclo completo neste período. Reavalie no próximo para manter a evidência viva.'}
            </p>
          </div>
          <Button asChild size="sm" variant="outline" className="shrink-0">
            <Link to="/nr1-compliance">Ver roteiro completo <ArrowRight className="ml-1 h-3.5 w-3.5" /></Link>
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* ── Mensurar · COPSOQ II ─────────────────────────────── */}
        <Card className="border-primary/30 flex flex-col">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <ClipboardList className="h-5 w-5 text-primary" /> Mensurar · COPSOQ II
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col gap-3">
            {copsoq.state === 'active' ? (
              <p className="text-sm text-muted-foreground">
                Campanha ativa: <strong className="text-foreground">{copsoq.campaignTitle}</strong>.
                Meta de adesão {copsoq.targetAdherencePct}%. Resultados agregados aparecem com 5+ respostas.
              </p>
            ) : copsoq.state === 'draft' ? (
              <p className="text-sm text-muted-foreground">
                Rascunho: <strong className="text-foreground">{copsoq.campaignTitle}</strong>. Ative para gerar os convites anônimos.
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">
                Nenhuma campanha. A triagem COPSOQ II (validada PT) é o 1º passo do GRO — respondida só por convite individual.
              </p>
            )}
            <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
              <Lock className="h-4 w-4 shrink-0 text-primary" />
              A pesquisa nunca é acessível por este painel — apenas por convite individual anônimo (Manual COPSOQ).
            </div>
            <Button asChild size="sm" className="mt-auto">
              <Link to="/nr1-compliance">
                {copsoq.state === 'active' ? 'Acompanhar campanha' : 'Abrir Gestão Psicossocial'}
                <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* ── Educar · Playbook Oxford ─────────────────────────── */}
        <Card className="border-secondary/40 flex flex-col">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <GraduationCap className="h-5 w-5 text-secondary" /> Educar · Playbook Oxford
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col gap-3">
            <p className="text-sm text-muted-foreground">
              Formação de lideranças baseada em evidência — os {WWP_DRIVERS.length} drivers de bem-estar (Oxford × Indeed):
            </p>
            <div className="flex flex-wrap gap-1">
              {WWP_DRIVERS.slice(0, 6).map((d) => (
                <span key={d.slug} className={`rounded-full border px-2 py-0.5 text-[10px] ${d.borderColor} ${d.textAccent}`}>
                  {d.name.split('·')[0].trim()}
                </span>
              ))}
              <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
                +{WWP_DRIVERS.length - 6}
              </span>
            </div>
            <Button asChild size="sm" variant="outline" className="mt-auto">
              <Link to="/bem-estar-trabalho">
                Trilhas de formação <Sparkles className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* ── Governar · NR-1 ──────────────────────────────────── */}
        <Card className="border-border flex flex-col">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Target className="h-5 w-5 text-foreground" /> Governar · NR-1
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col gap-3">
            <div className="flex items-center gap-2">
              <span className={`rounded-md px-2 py-1 text-xs font-semibold ${BAND_STYLE[readiness.band]}`}>
                {readiness.label}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              {compliance.hasData ? (
                <>Defensabilidade <strong className="text-foreground">{readiness.defensability}</strong>/100 (elo mais fraco).
                Do diagnóstico ao plano de ação auditável.</>
              ) : (
                <>Os 5 motores GRO e a defensabilidade aparecem após o 1º ciclo com dados reais.</>
              )}
            </p>
            <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
              <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
              Apoio à gestão sujeito à validação do responsável técnico — nunca certificação automática.
            </div>
            <Button asChild size="sm" variant="outline" className="mt-auto">
              <Link to="/nr1-compliance">Centro de comando NR-1</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};
