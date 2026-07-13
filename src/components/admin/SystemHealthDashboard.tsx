// ============================================
// COMPONENT: SystemHealthDashboard
// Painel de observabilidade para admins
// ============================================

import React from 'react';
import { useSystemHealth } from '@/hooks/useSystemHealth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  Activity, Database, Users, CheckCircle, Target, 
  Brain, Network, School, Zap, RefreshCw, Clock,
  AlertCircle, TrendingUp, Calendar
} from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

const StatCard: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: number | string;
  subtext?: string;
  color?: string;
}> = ({ icon, label, value, subtext, color = 'text-primary' }) => (
  <div className="bg-card border border-border rounded-xl p-4 hover:border-primary/30 transition-colors">
    <div className="flex items-center gap-3 mb-2">
      <div className={cn("p-2 rounded-lg bg-secondary", color)}>
        {icon}
      </div>
      <span className="text-xs text-muted-foreground font-medium">{label}</span>
    </div>
    <div className="text-2xl font-bold text-foreground">{value}</div>
    {subtext && <p className="text-[10px] text-muted-foreground mt-1">{subtext}</p>}
  </div>
);

const TriggerStatusItem: React.FC<{
  name: string;
  table: string;
  event: string;
  status: 'active' | 'unknown';
}> = ({ name, table, event, status }) => (
  <div className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-secondary/50 transition-colors">
    <div className="flex items-center gap-2">
      <div className={cn(
        "w-2 h-2 rounded-full",
        status === 'active' ? 'bg-green-500' : 'bg-yellow-500'
      )} />
      <span className="text-sm font-mono text-foreground">{name}</span>
    </div>
    <div className="flex items-center gap-2">
      <Badge variant="outline" className="text-[10px] font-mono">
        {table}
      </Badge>
      <Badge variant="secondary" className="text-[10px]">
        {event}
      </Badge>
    </div>
  </div>
);

export const SystemHealthDashboard: React.FC = () => {
  const { metrics, triggers, isLoading, refresh } = useSystemHealth();

  if (isLoading && !metrics) {
    return (
      <div className="flex items-center justify-center py-20">
        <RefreshCw className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground font-display flex items-center gap-2">
            <Activity className="h-6 w-6 text-primary" />
            Observabilidade do Sistema
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Saúde e métricas da Game da Felicidade
          </p>
        </div>
        <div className="flex items-center gap-3">
          {metrics?.lastUpdated && (
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {metrics.lastUpdated.toLocaleTimeString('pt-BR')}
            </span>
          )}
          <Button variant="outline" size="sm" onClick={refresh} disabled={isLoading}>
            <RefreshCw className={cn("h-4 w-4 mr-2", isLoading && "animate-spin")} />
            Atualizar
          </Button>
        </div>
      </div>

      {/* Connection Status */}
      <Card className={cn(
        "border-2",
        metrics?.dbConnected ? "border-green-500/30 bg-green-500/5" : "border-destructive/30 bg-destructive/5"
      )}>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className={cn(
              "p-2 rounded-full",
              metrics?.dbConnected ? "bg-green-500/20" : "bg-destructive/20"
            )}>
              {metrics?.dbConnected ? (
                <Database className="h-5 w-5 text-green-500" />
              ) : (
                <AlertCircle className="h-5 w-5 text-destructive" />
              )}
            </div>
            <div>
              <h3 className="font-bold text-foreground">
                {metrics?.dbConnected ? 'Sistema Operacional' : 'Erro de Conexão'}
              </h3>
              <p className="text-xs text-muted-foreground">
                {metrics?.dbConnected 
                  ? 'Todos os serviços estão funcionando normalmente'
                  : 'Não foi possível conectar ao banco de dados'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Season Status */}
      {metrics?.activeSeason && (
        <Card className="bg-gradient-to-br from-primary/10 to-accent/5 border-primary/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-primary/20">
                  <Calendar className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground">{metrics.activeSeason.name}</h3>
                  <p className="text-xs text-muted-foreground">
                    Capítulo {metrics.activeSeason.chapter} • Fase: {metrics.activeSeason.phase}
                  </p>
                </div>
              </div>
              <Badge className="bg-primary/20 text-primary border-primary/30">
                Temporada Ativa
              </Badge>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <StatCard
          icon={<Users className="h-4 w-4" />}
          label="Usuários"
          value={metrics?.totalUsers || 0}
          subtext={`+${metrics?.newUsersToday || 0} hoje`}
          color="text-primary"
        />
        <StatCard
          icon={<CheckCircle className="h-4 w-4" />}
          label="Check-ins"
          value={metrics?.totalCheckIns || 0}
          subtext={`${metrics?.checkInsToday || 0} hoje`}
          color="text-green-500"
        />
        <StatCard
          icon={<Target className="h-4 w-4" />}
          label="Missões"
          value={metrics?.totalMissions || 0}
          subtext={`${metrics?.missionsToday || 0} hoje`}
          color="text-accent"
        />
        <StatCard
          icon={<Brain className="h-4 w-4" />}
          label="Diagnósticos"
          value={metrics?.totalDiagnostics || 0}
          color="text-perma-m"
        />
        <StatCard
          icon={<Network className="h-4 w-4" />}
          label="Turmas"
          value={metrics?.totalTeams || 0}
          color="text-xp"
        />
        <StatCard
          icon={<School className="h-4 w-4" />}
          label="Escolas"
          value={metrics?.totalSchools || 0}
          color="text-perma-r"
        />
      </div>

      {/* XP Flow */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Zap className="h-4 w-4 text-xp" />
              Fluxo de XP
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-muted-foreground">XP Total Distribuído</span>
                  <span className="font-bold text-xp">{(metrics?.totalXpAwarded || 0).toLocaleString()}</span>
                </div>
                <Progress value={75} className="h-2" />
              </div>
              <div>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-muted-foreground">XP Esta Semana</span>
                  <span className="font-bold text-primary">{(metrics?.weeklyXpTotal || 0).toLocaleString()}</span>
                </div>
                <Progress value={45} className="h-2" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-accent" />
              Atividade Hoje
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-green-500">{metrics?.checkInsToday || 0}</div>
                <div className="text-[10px] text-muted-foreground">Check-ins</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-accent">{metrics?.missionsToday || 0}</div>
                <div className="text-[10px] text-muted-foreground">Missões</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-primary">{metrics?.newUsersToday || 0}</div>
                <div className="text-[10px] text-muted-foreground">Novos</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Triggers Status */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Activity className="h-4 w-4 text-primary" />
            Automações (Triggers)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-1">
            {triggers.map((trigger) => (
              <TriggerStatusItem
                key={trigger.name}
                name={trigger.name}
                table={trigger.table}
                event={trigger.event}
                status={trigger.status}
              />
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-border">
            <p className="text-xs text-muted-foreground text-center">
              {triggers.filter(t => t.status === 'active').length} de {triggers.length} triggers ativos
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SystemHealthDashboard;
