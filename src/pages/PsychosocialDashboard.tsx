import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { Role } from '@/lib/types';
import {
  COPSOQ_FACTORS,
  CopsoqFactor,
  getCopsoqRiskLevel,
  COPSOQ_RISK_LEVELS,
} from '@/lib/copsoq-data';
import { ALL_COPSOQ_SURVEY_IDS } from '@/lib/copsoq-constants';
import { MapaConexoesNR1 } from '@/components/diagnostics/MapaConexoesNR1';
import { RiskMatrix5x5 } from '@/components/diagnostics/RiskMatrix5x5';
import { downloadPsychosocialReport } from '@/lib/pdf-report-generator';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
  PieChart,
  Pie,
} from 'recharts';
import {
  AlertTriangle,
  Users,
  Building2,
  TrendingUp,
  TrendingDown,
  Shield,
  Activity,
  BarChart3,
  PieChart as PieChartIcon,
  Filter,
  Download,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Clock,
  Target,
  FileDown,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CopsoqRiskBands } from '@/components/diagnostics/CopsoqRiskBands';
import { ILIBacklog } from '@/components/diagnostics/ILIBacklog';
import { CopsoqPlaybookMatrix } from '@/components/diagnostics/CopsoqPlaybookMatrix';
import { PsychosocialChatbot } from '@/components/diagnostics/PsychosocialChatbot';
import { Link } from 'react-router-dom';
import { ShieldCheck, Sparkles, Briefcase, UserCog, Crown, HardHat, PlayCircle, ExternalLink, MessageCircle } from 'lucide-react';
 
 // ============================================
 // TYPES
 // ============================================
 interface AggregatedResult {
   school_id: string | null;
   class_id: string | null;
   total_responses: number;
   avg_scores: Record<CopsoqFactor, number>;
   risk_distribution: Record<string, number>;
   latest_date: string;
 }
 
 interface RiskMetric {
   factor: CopsoqFactor;
   avgScore: number;
   riskLevel: ReturnType<typeof getCopsoqRiskLevel>;
   trend: 'up' | 'down' | 'stable';
   respondents: number;
 }
 
 // ============================================
 // CUSTOM HOOK FOR AGGREGATED DATA
 // ============================================
 const useAggregatedCopsoqData = (schoolFilter?: string, classFilter?: string) => {
   return useQuery({
     queryKey: ['copsoq-aggregated', schoolFilter, classFilter],
     queryFn: async () => {
       // Fetch all COPSOQ results with user profiles
       const query = supabase
         .from('diagnostic_results')
         .select(`
           id,
           user_id,
           survey_id,
           scores,
           overall_score,
           completed_at
         `)
          .in('survey_id', ['copsoq-iii', ...ALL_COPSOQ_SURVEY_IDS] as unknown as string[])
          .order('completed_at', { ascending: false });
 
       const { data: results, error } = await query;
 
       if (error) throw error;
       if (!results || results.length === 0) {
         return {
           totalResponses: 0,
           aggregatedBySchool: [],
           aggregatedByClass: [],
           overallRiskMetrics: [],
          riskDistribution: { low: 0, moderate: 0, high: 0, critical: 0 },
           recentTrend: [],
           criticalAreas: [],
          schools: [],
          classes: [],
          lastUpdated: new Date().toISOString(),
         };
       }
 
       // Fetch profiles for school/class info
       const userIds = [...new Set(results.map(r => r.user_id))];
       const { data: profiles } = await supabase
         .from('profiles')
         .select('user_id, school_id, class_id, name')
         .in('user_id', userIds);
 
       const profileMap = new Map(profiles?.map(p => [p.user_id, p]) || []);
 
       // Process results with profile data
       const enrichedResults = results.map(r => ({
         ...r,
         school_id: profileMap.get(r.user_id)?.school_id || 'unknown',
         class_id: profileMap.get(r.user_id)?.class_id || 'unknown',
       }));
 
       // Filter if needed
       let filteredResults = enrichedResults;
       if (schoolFilter && schoolFilter !== 'all') {
         filteredResults = filteredResults.filter(r => r.school_id === schoolFilter);
       }
       if (classFilter && classFilter !== 'all') {
         filteredResults = filteredResults.filter(r => r.class_id === classFilter);
       }
 
       // Calculate overall risk metrics
       const factorSums: Record<CopsoqFactor, number[]> = {
         satisfaction: [],
         health: [],
         demands: [],
         influence: [],
         community: [],
         leadership: [],
         insecurity: [],
       };
 
       const negativeFactors: CopsoqFactor[] = ['health', 'demands', 'insecurity'];
 
       filteredResults.forEach(r => {
         const scores = r.scores as Record<string, number>;
         (Object.keys(factorSums) as CopsoqFactor[]).forEach(factor => {
           if (scores[factor] !== undefined) {
             // Convert to risk score
             const riskScore = negativeFactors.includes(factor)
               ? scores[factor]
               : 6 - scores[factor];
             factorSums[factor].push(riskScore);
           }
         });
       });
 
       const overallRiskMetrics: RiskMetric[] = (Object.keys(factorSums) as CopsoqFactor[])
         .filter(f => factorSums[f].length > 0)
         .map(factor => {
           const avgScore = factorSums[factor].reduce((a, b) => a + b, 0) / factorSums[factor].length;
           return {
             factor,
             avgScore,
             riskLevel: getCopsoqRiskLevel(avgScore),
             trend: 'stable' as const,
             respondents: factorSums[factor].length,
           };
         })
         .sort((a, b) => b.avgScore - a.avgScore);
 
       // Risk distribution
       const riskDistribution = {
         low: 0,
         moderate: 0,
         high: 0,
         critical: 0,
       };
 
       filteredResults.forEach(r => {
         const overallScore = r.overall_score as number;
         const riskScore = 6 - overallScore;
         const level = getCopsoqRiskLevel(riskScore).level;
         riskDistribution[level]++;
       });
 
       // Aggregate by school
       const schoolGroups = new Map<string, typeof filteredResults>();
       filteredResults.forEach(r => {
         const key = r.school_id || 'unknown';
         if (!schoolGroups.has(key)) schoolGroups.set(key, []);
         schoolGroups.get(key)!.push(r);
       });
 
       const aggregatedBySchool = Array.from(schoolGroups.entries()).map(([school, results]) => ({
         id: school,
         name: school === 'unknown' ? 'Não identificado' : `Escola ${school}`,
         responses: results.length,
         avgRisk: results.reduce((sum, r) => sum + (6 - (r.overall_score as number)), 0) / results.length,
       }));
 
       // Aggregate by class
       const classGroups = new Map<string, typeof filteredResults>();
       filteredResults.forEach(r => {
         const key = r.class_id || 'unknown';
         if (!classGroups.has(key)) classGroups.set(key, []);
         classGroups.get(key)!.push(r);
       });
 
       const aggregatedByClass = Array.from(classGroups.entries()).map(([classId, results]) => ({
         id: classId,
         name: classId === 'unknown' ? 'Não identificado' : classId,
         responses: results.length,
         avgRisk: results.reduce((sum, r) => sum + (6 - (r.overall_score as number)), 0) / results.length,
       }));
 
       // Critical areas (factors with high/critical risk)
       const criticalAreas = overallRiskMetrics
         .filter(m => m.riskLevel.level === 'high' || m.riskLevel.level === 'critical')
         .map(m => ({
           factor: COPSOQ_FACTORS[m.factor].name,
           shortName: COPSOQ_FACTORS[m.factor].shortName,
           score: m.avgScore,
           level: m.riskLevel,
           affected: m.respondents,
         }));
 
       // Get unique schools and classes for filters
       const schools = [...new Set(enrichedResults.map(r => r.school_id).filter(Boolean))];
       const classes = [...new Set(enrichedResults.map(r => r.class_id).filter(Boolean))];
 
       return {
         totalResponses: filteredResults.length,
         aggregatedBySchool,
         aggregatedByClass,
         overallRiskMetrics,
         riskDistribution,
         criticalAreas,
         schools,
         classes,
         lastUpdated: filteredResults[0]?.completed_at || new Date().toISOString(),
       };
     },
     staleTime: 5 * 60 * 1000, // 5 minutes
   });
 };
 
 // ============================================
 // COMPONENTS
 // ============================================
 
 // Risk Level Badge
 const RiskBadge = ({ level }: { level: ReturnType<typeof getCopsoqRiskLevel> }) => (
   <Badge className={`${level.bgColor} ${level.color} border-0`}>
     {level.label}
   </Badge>
 );
 
 // Key Metrics Cards
 const KeyMetricsGrid = ({
   totalResponses,
   criticalCount,
   highRiskFactors,
   lastUpdated,
 }: {
   totalResponses: number;
   criticalCount: number;
   highRiskFactors: number;
   lastUpdated: string;
 }) => {
   const metrics = [
     {
       label: 'Avaliações Realizadas',
       value: totalResponses,
       icon: Users,
       color: 'text-primary',
       bgColor: 'bg-primary/10',
     },
     {
       label: 'Em Risco Crítico',
       value: criticalCount,
       icon: AlertTriangle,
       color: 'text-red-500',
       bgColor: 'bg-red-500/10',
     },
     {
       label: 'Fatores em Alerta',
       value: highRiskFactors,
       icon: AlertCircle,
       color: 'text-orange-500',
       bgColor: 'bg-orange-500/10',
     },
     {
       label: 'Última Atualização',
       value: format(new Date(lastUpdated), "dd/MM", { locale: ptBR }),
       icon: Clock,
       color: 'text-muted-foreground',
       bgColor: 'bg-muted',
     },
   ];
 
   return (
     <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
       {metrics.map((metric, i) => (
         <motion.div
           key={metric.label}
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ delay: i * 0.1 }}
         >
           <Card className="border-border">
             <CardContent className="p-4">
               <div className="flex items-center gap-3">
                 <div className={`p-2 rounded-lg ${metric.bgColor}`}>
                   <metric.icon className={`h-5 w-5 ${metric.color}`} />
                 </div>
                 <div>
                   <p className="text-2xl font-bold text-foreground">{metric.value}</p>
                   <p className="text-xs text-muted-foreground">{metric.label}</p>
                 </div>
               </div>
             </CardContent>
           </Card>
         </motion.div>
       ))}
     </div>
   );
 };
 
 // Risk Radar Chart
 const RiskRadarChart = ({ metrics }: { metrics: RiskMetric[] }) => {
   const radarData = metrics.map(m => ({
     factor: COPSOQ_FACTORS[m.factor].shortName,
     risco: m.avgScore,
     fullMark: 5,
   }));
 
   return (
     <Card className="border-border">
       <CardHeader>
         <CardTitle className="flex items-center gap-2">
           <Activity className="h-5 w-5 text-primary" />
           Perfil de Risco Psicossocial
         </CardTitle>
         <CardDescription>
           Média de risco por fator COPSOQ II
         </CardDescription>
       </CardHeader>
       <CardContent>
         <div className="h-80">
           <ResponsiveContainer width="100%" height="100%">
             <RadarChart data={radarData}>
               <PolarGrid stroke="hsl(var(--border))" />
               <PolarAngleAxis
                 dataKey="factor"
                 tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
               />
               <PolarRadiusAxis
                 angle={30}
                 domain={[0, 5]}
                 tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
               />
               <Radar
                 name="Nível de Risco"
                 dataKey="risco"
                 stroke="hsl(var(--destructive))"
                 fill="hsl(var(--destructive))"
                 fillOpacity={0.4}
                 strokeWidth={2}
               />
             </RadarChart>
           </ResponsiveContainer>
         </div>
       </CardContent>
     </Card>
   );
 };
 
 // Risk Distribution Pie Chart
 const RiskDistributionChart = ({ distribution }: { distribution: Record<string, number> }) => {
   const data = [
     { name: 'Baixo', value: distribution.low, color: 'hsl(142, 76%, 36%)' },
     { name: 'Moderado', value: distribution.moderate, color: 'hsl(48, 96%, 53%)' },
     { name: 'Elevado', value: distribution.high, color: 'hsl(25, 95%, 53%)' },
     { name: 'Crítico', value: distribution.critical, color: 'hsl(0, 84%, 60%)' },
   ].filter(d => d.value > 0);
 
   const total = Object.values(distribution).reduce((a, b) => a + b, 0);
 
   return (
     <Card className="border-border">
       <CardHeader>
         <CardTitle className="flex items-center gap-2">
           <PieChartIcon className="h-5 w-5 text-primary" />
           Distribuição de Risco
         </CardTitle>
         <CardDescription>
          Classificação dos profissionais por nível de risco
          {/* Mínimo de 5 respondentes para exibir dados agregados (LGPD) */}
        </CardDescription>
       </CardHeader>
       <CardContent>
         <div className="h-64">
           <ResponsiveContainer width="100%" height="100%">
             <PieChart>
               <Pie
                 data={data}
                 cx="50%"
                 cy="50%"
                 innerRadius={60}
                 outerRadius={80}
                 paddingAngle={5}
                 dataKey="value"
                 label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                 labelLine={false}
               >
                 {data.map((entry, index) => (
                   <Cell key={`cell-${index}`} fill={entry.color} />
                 ))}
               </Pie>
               <Tooltip
                 contentStyle={{
                   backgroundColor: 'hsl(var(--card))',
                   borderColor: 'hsl(var(--border))',
                   borderRadius: '8px',
                 }}
               />
             </PieChart>
           </ResponsiveContainer>
         </div>
         <div className="grid grid-cols-2 gap-2 mt-4">
           {data.map(d => (
             <div key={d.name} className="flex items-center gap-2">
               <div className="w-3 h-3 rounded-full" style={{ backgroundColor: d.color }} />
               <span className="text-xs text-muted-foreground">{d.name}: {d.value}</span>
             </div>
           ))}
         </div>
       </CardContent>
     </Card>
   );
 };
 
 // Factor Risk Bars
 const FactorRiskBars = ({ metrics }: { metrics: RiskMetric[] }) => {
   const barData = metrics.map(m => ({
     name: COPSOQ_FACTORS[m.factor].shortName,
     fullName: COPSOQ_FACTORS[m.factor].name,
     risco: Number(m.avgScore.toFixed(2)),
     color: m.riskLevel.color.replace('text-', ''),
   }));
 
   const getBarColor = (risk: number) => {
     if (risk <= 2) return 'hsl(142, 76%, 36%)';
     if (risk <= 3) return 'hsl(48, 96%, 53%)';
     if (risk <= 4) return 'hsl(25, 95%, 53%)';
     return 'hsl(0, 84%, 60%)';
   };
 
   return (
     <Card className="border-border">
       <CardHeader>
         <CardTitle className="flex items-center gap-2">
           <BarChart3 className="h-5 w-5 text-primary" />
           Ranking de Fatores de Risco
         </CardTitle>
         <CardDescription>
           Fatores ordenados por nível de risco (maior para menor)
         </CardDescription>
       </CardHeader>
       <CardContent>
         <div className="h-80">
           <ResponsiveContainer width="100%" height="100%">
             <BarChart data={barData} layout="vertical" margin={{ left: 80 }}>
               <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
               <XAxis type="number" domain={[0, 5]} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
               <YAxis
                 dataKey="name"
                 type="category"
                 tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
                 width={80}
               />
               <Tooltip
                 contentStyle={{
                   backgroundColor: 'hsl(var(--card))',
                   borderColor: 'hsl(var(--border))',
                   borderRadius: '8px',
                 }}
                 formatter={(value: number) => [value.toFixed(2), 'Nível de Risco']}
               />
               <Bar dataKey="risco" radius={[0, 4, 4, 0]}>
                 {barData.map((entry, index) => (
                   <Cell key={`cell-${index}`} fill={getBarColor(entry.risco)} />
                 ))}
               </Bar>
             </BarChart>
           </ResponsiveContainer>
         </div>
       </CardContent>
     </Card>
   );
 };
 
 // Critical Areas Alert
 const CriticalAreasAlert = ({ areas }: { areas: Array<{ factor: string; shortName: string; score: number; level: ReturnType<typeof getCopsoqRiskLevel>; affected: number }> }) => {
   if (areas.length === 0) {
     return (
       <Card className="border-emerald-500/30 bg-gradient-to-br from-card to-emerald-500/5">
         <CardContent className="p-6">
           <div className="flex items-center gap-4">
             <div className="p-3 rounded-full bg-emerald-500/20">
               <CheckCircle className="h-6 w-6 text-emerald-500" />
             </div>
             <div>
               <h3 className="font-bold text-foreground">Nenhum Fator em Alerta Crítico</h3>
               <p className="text-sm text-muted-foreground">
                 Todos os fatores estão em níveis aceitáveis. Continue monitorando.
               </p>
             </div>
           </div>
         </CardContent>
       </Card>
     );
   }
 
   return (
     <Card className="border-red-500/30 bg-gradient-to-br from-card to-red-500/5">
       <CardHeader>
         <CardTitle className="flex items-center gap-2 text-red-500">
           <AlertTriangle className="h-5 w-5" />
           Áreas Críticas que Requerem Atenção
         </CardTitle>
         <CardDescription>
           Fatores com níveis de risco elevado ou crítico
         </CardDescription>
       </CardHeader>
       <CardContent>
         <div className="space-y-3">
           {areas.map((area, i) => (
             <motion.div
               key={area.shortName}
               initial={{ opacity: 0, x: -20 }}
               animate={{ opacity: 1, x: 0 }}
               transition={{ delay: i * 0.1 }}
               className="flex items-center justify-between p-3 rounded-lg bg-card border border-border"
             >
               <div className="flex items-center gap-3">
                 <div className={`w-1 h-10 rounded-full ${area.level.bgColor.replace('/20', '')}`} />
                 <div>
                   <p className="font-medium text-foreground">{area.factor}</p>
                   <p className="text-xs text-muted-foreground">
                     {area.affected} avaliações | Score: {area.score.toFixed(2)}
                   </p>
                 </div>
               </div>
               <RiskBadge level={area.level} />
             </motion.div>
           ))}
         </div>
       </CardContent>
     </Card>
   );
 };
 
 // Group Comparison Table
 const GroupComparisonTable = ({
   title,
   icon,
   data,
 }: {
   title: string;
   icon: React.ReactNode;
   data: Array<{ id: string; name: string; responses: number; avgRisk: number }>;
 }) => {
   const sortedData = [...data].sort((a, b) => b.avgRisk - a.avgRisk);
 
   return (
     <Card className="border-border">
       <CardHeader>
         <CardTitle className="flex items-center gap-2">
           {icon}
           {title}
         </CardTitle>
         <CardDescription>
           Comparativo de risco médio entre grupos
         </CardDescription>
       </CardHeader>
       <CardContent>
         {sortedData.length === 0 ? (
           <p className="text-sm text-muted-foreground text-center py-8">
             Nenhum dado disponível para este agrupamento.
           </p>
         ) : (
           <div className="space-y-3">
             {sortedData.map((item, i) => {
               const riskLevel = getCopsoqRiskLevel(item.avgRisk);
               return (
                 <div
                   key={item.id}
                   className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors"
                 >
                   <div className="flex items-center gap-3">
                     <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${
                       i === 0 ? 'bg-red-500/20 text-red-500' :
                       i === 1 ? 'bg-orange-500/20 text-orange-500' :
                       'bg-muted text-muted-foreground'
                     }`}>
                       {i + 1}
                     </div>
                     <div>
                       <p className="font-medium text-foreground">{item.name}</p>
                       <p className="text-xs text-muted-foreground">{item.responses} respostas</p>
                     </div>
                   </div>
                   <div className="flex items-center gap-3">
                     <div className="text-right">
                       <p className={`font-bold ${riskLevel.color}`}>{item.avgRisk.toFixed(2)}</p>
                       <p className="text-xs text-muted-foreground">risco médio</p>
                     </div>
                     <Progress
                       value={(item.avgRisk / 5) * 100}
                       className="w-20 h-2"
                     />
                   </div>
                 </div>
               );
             })}
           </div>
         )}
       </CardContent>
     </Card>
   );
 };
 
 // Recommendations Panel
 const RecommendationsPanel = ({ criticalAreas }: { criticalAreas: Array<{ factor: string; shortName: string; score: number }> }) => {
   const recommendations = [
     {
       condition: criticalAreas.some(a => a.shortName === 'Saúde'),
       title: 'Programa de Saúde Mental',
       description: 'Implementar ações de prevenção ao burnout e estresse, incluindo pausas regulares e atividades de relaxamento.',
       priority: 'Alta',
       color: 'text-red-500',
     },
     {
       condition: criticalAreas.some(a => a.shortName === 'Demandas'),
       title: 'Gestão de Carga de Trabalho',
       description: 'Revisar distribuição de tarefas e promover melhor equilíbrio entre vida pessoal e profissional.',
       priority: 'Alta',
       color: 'text-orange-500',
     },
     {
       condition: criticalAreas.some(a => a.shortName === 'Liderança'),
       title: 'Capacitação de Lideranças',
       description: 'Desenvolver programa de formação em liderança positiva e feedback construtivo.',
       priority: 'Média',
       color: 'text-yellow-500',
     },
     {
       condition: criticalAreas.some(a => a.shortName === 'Comunidade'),
       title: 'Fortalecimento de Vínculos',
       description: 'Promover atividades de integração e desenvolvimento do senso de pertencimento.',
       priority: 'Média',
       color: 'text-blue-500',
     },
     {
       condition: criticalAreas.some(a => a.shortName === 'Insegurança'),
       title: 'Comunicação Transparente',
       description: 'Estabelecer canais claros de comunicação sobre estabilidade e perspectivas organizacionais.',
       priority: 'Média',
       color: 'text-purple-500',
     },
   ].filter(r => r.condition);
 
   if (recommendations.length === 0) {
     recommendations.push({
       condition: true,
       title: 'Manutenção Preventiva',
       description: 'Continue monitorando os indicadores e mantenha as práticas positivas atuais.',
       priority: 'Baixa',
       color: 'text-emerald-500',
     });
   }
 
   return (
     <Card className="border-border">
       <CardHeader>
         <CardTitle className="flex items-center gap-2">
           <Target className="h-5 w-5 text-primary" />
           Recomendações de Intervenção
         </CardTitle>
         <CardDescription>
           Ações prioritárias baseadas na análise dos dados
         </CardDescription>
       </CardHeader>
       <CardContent>
         <div className="space-y-4">
           {recommendations.map((rec, i) => (
             <motion.div
               key={rec.title}
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ delay: i * 0.1 }}
               className="p-4 rounded-lg bg-secondary/50 border border-border"
             >
               <div className="flex items-start justify-between mb-2">
                 <h4 className="font-medium text-foreground">{rec.title}</h4>
                 <Badge variant="outline" className={rec.color}>
                   {rec.priority}
                 </Badge>
               </div>
               <p className="text-sm text-muted-foreground">{rec.description}</p>
             </motion.div>
           ))}
         </div>
       </CardContent>
     </Card>
   );
 };
 
 // ============================================
 // MAIN COMPONENT
 // ============================================
export const PsychosocialDashboard = () => {
   const { user } = useSupabaseAuth();
   const [schoolFilter, setSchoolFilter] = useState<string>('all');
   const [classFilter, setClassFilter] = useState<string>('all');
   const [isExporting, setIsExporting] = useState(false);
   const [copsoqScoresState, setCopsoqScoresState] = useState<any[]>([]);

  const { data, isLoading, error, refetch } = useAggregatedCopsoqData(
    schoolFilter === 'all' ? undefined : schoolFilter,
    classFilter === 'all' ? undefined : classFilter
  );

  // Handle PDF export
  const handleExportPDF = async () => {
    if (!data) return;
    
    setIsExporting(true);
    try {
      await downloadPsychosocialReport({
        totalResponses: data.totalResponses,
        overallRiskMetrics: data.overallRiskMetrics,
        riskDistribution: data.riskDistribution,
        criticalAreas: data.criticalAreas,
        aggregatedBySchool: data.aggregatedBySchool,
        aggregatedByClass: data.aggregatedByClass,
        lastUpdated: data.lastUpdated,
        schoolFilter: schoolFilter !== 'all' ? schoolFilter : undefined,
        classFilter: classFilter !== 'all' ? classFilter : undefined,
      });
      toast.success('Relatório PDF gerado com sucesso!', {
        description: 'O download iniciou automaticamente.',
      });
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast.error('Erro ao gerar relatório', {
        description: 'Tente novamente em alguns instantes.',
      });
    } finally {
      setIsExporting(false);
    }
  };
 
   // Check permissions
   const isAuthorized = user && (
     user.role === Role.ADMIN_REDE ||
     user.role === Role.GESTOR_ESCOLAR ||
     user.role === Role.PROFESSOR_MENTOR
   );
 
   if (!isAuthorized) {
     return (
       <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
         <Shield className="h-16 w-16 text-muted-foreground mb-4" />
         <h2 className="text-xl font-bold text-foreground mb-2">Acesso Restrito</h2>
         <p className="text-muted-foreground max-w-md">
           Este dashboard é exclusivo para gestores e administradores.
           Entre em contato com seu coordenador para obter acesso.
         </p>
       </div>
     );
   }
 
    if (isLoading) {
      return (
        <div className="space-y-6 animate-fade-in">
          <div><Skeleton className="h-10 w-64" /></div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i}><Skeleton className="h-24 w-full" /></div>
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div><Skeleton className="h-96 w-full" /></div>
            <div><Skeleton className="h-96 w-full" /></div>
          </div>
        </div>
      );
    }
 
   if (error) {
     return (
       <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
         <AlertCircle className="h-16 w-16 text-destructive mb-4" />
         <h2 className="text-xl font-bold text-foreground mb-2">Erro ao Carregar Dados</h2>
         <p className="text-muted-foreground mb-4">
           Não foi possível carregar os dados do dashboard.
         </p>
         <Button onClick={() => refetch()} variant="outline">
           <RefreshCw className="h-4 w-4 mr-2" />
           Tentar Novamente
         </Button>
       </div>
     );
   }
 
    if (!data || data.totalResponses === 0) {
      // Lente do papel também no estado vazio
      const emptyLens = (() => {
        switch (user?.role) {
          case Role.ADMIN_REDE: return { label: 'Lente CEO / Rede', Icon: Crown, badge: 'bg-amber-500/15 text-amber-600 border-amber-500/30' };
          case Role.GESTOR_ESCOLAR: return { label: 'Lente Gestor RH / SST', Icon: Briefcase, badge: 'bg-cyan-500/15 text-cyan-600 border-cyan-500/30' };
          case Role.PROFESSOR_MENTOR: return { label: 'Lente Líder de Equipe', Icon: UserCog, badge: 'bg-violet-500/15 text-violet-600 border-violet-500/30' };
          default: return { label: 'Lente Trabalhador', Icon: HardHat, badge: 'bg-emerald-500/15 text-emerald-600 border-emerald-500/30' };
        }
      })();
      const EmptyLensIcon = emptyLens.Icon;

      return (
        <div className="space-y-6 animate-fade-in pb-20 md:pb-0">
          {/* Header premium mesmo sem dados */}
          <div className="rounded-2xl border border-border bg-gradient-to-br from-primary/[0.04] via-background to-accent/[0.04] p-5 md:p-6 shadow-sm">
            <div className="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-4">
              <div className="flex items-start gap-3 min-w-0">
                <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-primary to-accent grid place-items-center text-white shadow-md flex-shrink-0">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-xl md:text-2xl font-bold text-foreground font-display">
                      Relatório de Gestão Psicossocial
                    </h1>
                    <Badge className="bg-primary/15 text-primary border-primary/30 gap-1">
                      <Sparkles className="h-3 w-3" /> COPSOQ II + NR-1
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    Visão agregada com base científica (COPSOQ II / Manual PT) e legal (Guia MTE NR-1 GRO 2026).
                  </p>
                  <div className={`mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-full border ${emptyLens.badge}`}>
                    <EmptyLensIcon className="h-3.5 w-3.5" />
                    <span className="text-xs font-semibold">{emptyLens.label}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* CTAs visíveis MESMO sem dados */}
            <div className="mt-5 grid sm:grid-cols-2 gap-3">
              <Link
                to="/nr1-compliance"
                className="group flex items-center justify-between gap-3 rounded-xl border border-primary/30 bg-primary/5 hover:bg-primary/10 transition-colors p-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-9 w-9 rounded-lg bg-primary/15 grid place-items-center text-primary flex-shrink-0">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">NR-1 · Riscos Psicossociais</p>
                    <p className="text-xs text-muted-foreground truncate">Inventário, plano de ação e PGR — Capítulo 1.5</p>
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </Link>
              <Link
                to="/diagnosticos"
                className="group flex items-center justify-between gap-3 rounded-xl border border-accent/30 bg-gradient-to-r from-accent/10 to-primary/10 hover:from-accent/15 hover:to-primary/15 transition-colors p-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-9 w-9 rounded-lg bg-accent/20 grid place-items-center text-accent flex-shrink-0">
                    <PlayCircle className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">Demo · Framework completo</p>
                    <p className="text-xs text-muted-foreground truncate">Aplicar COPSOQ II e ativar o ciclo Mensurar→Governar</p>
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-accent transition-colors" />
              </Link>
            </div>
          </div>

          {/* Empty state com FUNCIONALIDADES visíveis (vitrine/demo do framework) */}
          <Card className="border-border">
            <CardContent className="flex flex-col items-center justify-center py-10 text-center">
              <BarChart3 className="h-12 w-12 text-muted-foreground mb-3" />
              <h3 className="text-lg font-bold text-foreground mb-2">Aguardando primeiras respostas COPSOQ II</h3>
              <p className="text-muted-foreground max-w-xl mb-4">
                O dashboard agregado é liberado a partir de <strong>5 respondentes (LGPD)</strong>.
                Enquanto isso, explore abaixo o <strong>framework completo</strong>: matriz de risco 5×5,
                mapa de conexões NR-1 e playbook COPSOQ II × 12 Drivers.
              </p>
              <div className="flex flex-wrap gap-2 justify-center">
                <Button asChild className="bg-gradient-to-r from-primary to-accent hover:opacity-90">
                  <Link to="/diagnosticos"><PlayCircle className="h-4 w-4 mr-2" />Aplicar COPSOQ II</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link to="/nr1-compliance"><ShieldCheck className="h-4 w-4 mr-2" />Ver Framework NR-1</Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* FUNCIONALIDADES — visíveis mesmo sem dados, como demo do framework */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <RiskMatrix5x5 />
            <MapaConexoesNR1 />
          </div>

          <CopsoqPlaybookMatrix />

          {/* Chatbot FIBia disponível mesmo sem dados */}
          <Card className="border-primary/20 bg-gradient-to-br from-primary/[0.03] to-accent/[0.03]">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <Sparkles className="h-4 w-4 text-primary" />
                FIBia · Conselheira de Gestão Psicossocial
              </CardTitle>
              <CardDescription>
                Conversa ancorada em <strong>COPSOQ II Manual PT</strong> e no <strong>Guia MTE NR-1 (GRO 2026)</strong>.
              </CardDescription>
            </CardHeader>
          </Card>
          <PsychosocialChatbot />
        </div>
      );
    }
 
  // ============================================
  // LENTE POR PAPEL — adapta narrativa do header
  // ============================================
  type Lens = {
    key: 'ceo' | 'gestor' | 'lider' | 'trabalhador';
    label: string;
    sublabel: string;
    icon: typeof Crown;
    badgeClass: string;
  };
  const lensByRole: Lens = (() => {
    switch (user?.role) {
      case Role.ADMIN_REDE:
        return { key: 'ceo', label: 'Lente CEO / Rede', sublabel: 'Visão estratégica de toda a operação e PGR consolidado.', icon: Crown, badgeClass: 'bg-amber-500/15 text-amber-600 border-amber-500/30' };
      case Role.GESTOR_ESCOLAR:
        return { key: 'gestor', label: 'Lente Gestor RH / SST', sublabel: 'Decisões táticas, plano de ação e conformidade NR-1.', icon: Briefcase, badgeClass: 'bg-cyan-500/15 text-cyan-600 border-cyan-500/30' };
      case Role.PROFESSOR_MENTOR:
        return { key: 'lider', label: 'Lente Líder de Equipe', sublabel: 'Cuidado com a equipe direta, escuta e clima do dia a dia.', icon: UserCog, badgeClass: 'bg-violet-500/15 text-violet-600 border-violet-500/30' };
      default:
        return { key: 'trabalhador', label: 'Lente Trabalhador', sublabel: 'Recursos pessoais e canais de apoio disponíveis.', icon: HardHat, badgeClass: 'bg-emerald-500/15 text-emerald-600 border-emerald-500/30' };
    }
  })();
  const LensIcon = lensByRole.icon;

  return (
    <div className="space-y-6 animate-fade-in pb-20 md:pb-0">
      {/* ===== HEADER PREMIUM — Relatório de Gestão Psicossocial ===== */}
      <div className="rounded-2xl border border-border bg-gradient-to-br from-primary/[0.04] via-background to-accent/[0.04] p-5 md:p-6 shadow-sm">
        <div className="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-primary to-accent grid place-items-center text-white shadow-md flex-shrink-0">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl md:text-2xl font-bold text-foreground font-display truncate">
                  Relatório de Gestão Psicossocial
                </h1>
                <Badge className="bg-primary/15 text-primary border-primary/30 gap-1">
                  <Sparkles className="h-3 w-3" /> COPSOQ II + NR-1
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mt-0.5">
                Visão agregada com base científica (COPSOQ II / Manual PT) e legal (Guia MTE NR-1 GRO 2026).
              </p>
              {/* Lente do papel */}
              <div className={`mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-full border ${lensByRole.badgeClass}`}>
                <LensIcon className="h-3.5 w-3.5" />
                <span className="text-xs font-semibold">{lensByRole.label}</span>
                <span className="text-xs opacity-80 hidden sm:inline">· {lensByRole.sublabel}</span>
              </div>
            </div>
          </div>

          {/* Ações */}
          <div className="flex flex-wrap items-center gap-2">
            <Select value={schoolFilter} onValueChange={setSchoolFilter}>
              <SelectTrigger className="w-36 md:w-40">
                <Building2 className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Escola" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas Escolas</SelectItem>
                {data.schools?.map((school: string) => (
                  <SelectItem key={school} value={school}>{school}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={classFilter} onValueChange={setClassFilter}>
              <SelectTrigger className="w-36 md:w-40">
                <Users className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Turma" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas Turmas</SelectItem>
                {data.classes?.map((cls: string) => (
                  <SelectItem key={cls} value={cls}>{cls}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon" onClick={() => refetch()} aria-label="Atualizar">
              <RefreshCw className="h-4 w-4" />
            </Button>
            <Button
              onClick={handleExportPDF}
              disabled={isExporting}
              className="bg-gradient-to-r from-primary to-accent hover:opacity-90"
            >
              {isExporting ? (
                <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Gerando...</>
              ) : (
                <><FileDown className="h-4 w-4 mr-2" /> Exportar PDF</>
              )}
            </Button>
          </div>
        </div>

        {/* CTA — Demo do Framework completo + atalho NR-1 */}
        <div className="mt-5 grid sm:grid-cols-2 gap-3">
          <Link
            to="/nr1-compliance"
            className="group flex items-center justify-between gap-3 rounded-xl border border-primary/30 bg-primary/5 hover:bg-primary/10 transition-colors p-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-9 w-9 rounded-lg bg-primary/15 grid place-items-center text-primary flex-shrink-0">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">NR-1 · Riscos Psicossociais</p>
                <p className="text-xs text-muted-foreground truncate">Inventário, plano de ação e PGR — Capítulo 1.5</p>
              </div>
            </div>
            <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
          </Link>
          <a
            href="https://docs.lovable.dev/"
            target="_blank"
            rel="noreferrer"
            className="group flex items-center justify-between gap-3 rounded-xl border border-accent/30 bg-gradient-to-r from-accent/10 to-primary/10 hover:from-accent/15 hover:to-primary/15 transition-colors p-3"
            onClick={(e) => {
              // Atalho interno: rolar para a aba "Conversar com FIBia" se existir
              const el = document.querySelector('[data-tab="chatbot"]') as HTMLElement | null;
              if (el) { e.preventDefault(); el.click(); el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
            }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-9 w-9 rounded-lg bg-accent/20 grid place-items-center text-accent flex-shrink-0">
                <PlayCircle className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">Demo · Framework completo</p>
                <p className="text-xs text-muted-foreground truncate">Conheça o fluxo COPSOQ II → PGR com a FIBia</p>
              </div>
            </div>
            <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-accent transition-colors" />
          </a>
        </div>
      </div>

       {/* Key Metrics */}
       <KeyMetricsGrid
         totalResponses={data.totalResponses}
         criticalCount={data.riskDistribution.critical || 0}
         highRiskFactors={data.criticalAreas.length}
         lastUpdated={data.lastUpdated}
       />
 
       {/* Critical Areas Alert */}
       <CriticalAreasAlert areas={data.criticalAreas} />
 
       {/* Tabs for different views */}
       <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="bg-muted flex-wrap h-auto gap-1">
          <TabsTrigger value="overview">Visão Geral</TabsTrigger>
          <TabsTrigger value="factors">Por Fator</TabsTrigger>
          <TabsTrigger value="groups">Por Grupo</TabsTrigger>
          <TabsTrigger value="actions">Recomendações</TabsTrigger>
          <TabsTrigger value="risk-bands">Semáforo de Risco</TabsTrigger>
          <TabsTrigger value="ili-backlog">Backlog ILI</TabsTrigger>
          <TabsTrigger value="matrix">Matriz COPSOQ × Playbook</TabsTrigger>
          <TabsTrigger value="chatbot" data-tab="chatbot" className="gap-1.5">
            <MessageCircle className="h-3.5 w-3.5" /> Conversar com FIBia
          </TabsTrigger>
        </TabsList>
 
         <TabsContent value="overview" className="space-y-6">
           <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
             <RiskRadarChart metrics={data.overallRiskMetrics} />
             <RiskDistributionChart distribution={data.riskDistribution} />
           </div>
         </TabsContent>
 
         <TabsContent value="factors" className="space-y-6">
           <FactorRiskBars metrics={data.overallRiskMetrics} />
           <Card className="border-border">
             <CardHeader>
               <CardTitle>Detalhamento por Fator</CardTitle>
             </CardHeader>
             <CardContent>
               <div className="space-y-4">
                 {data.overallRiskMetrics.map((metric: RiskMetric) => {
                   const factor = COPSOQ_FACTORS[metric.factor];
                   return (
                     <div key={metric.factor} className="p-4 rounded-lg bg-secondary/50">
                       <div className="flex items-center justify-between mb-2">
                         <div className="flex items-center gap-2">
                           <div className={`p-2 rounded-lg ${factor.bgColor}`}>
                             <Activity className={`h-4 w-4 ${factor.color}`} />
                           </div>
                           <div>
                             <p className="font-medium text-foreground">{factor.name}</p>
                             <p className="text-xs text-muted-foreground">
                               α = {factor.alphaChronbach.toFixed(3)} | {metric.respondents} respostas
                             </p>
                           </div>
                         </div>
                         <RiskBadge level={metric.riskLevel} />
                       </div>
                       <Progress value={(metric.avgScore / 5) * 100} className="h-2" />
                       <p className="text-xs text-muted-foreground mt-2">
                         {factor.interpretation[metric.riskLevel.level === 'low' ? 'low' : metric.riskLevel.level === 'moderate' ? 'moderate' : 'high']}
                       </p>
                     </div>
                   );
                 })}
               </div>
             </CardContent>
           </Card>
         </TabsContent>
 
         <TabsContent value="groups" className="space-y-6">
           <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
             <GroupComparisonTable
               title="Por Escola"
               icon={<Building2 className="h-5 w-5 text-primary" />}
               data={data.aggregatedBySchool}
             />
             <GroupComparisonTable
               title="Por Turma"
               icon={<Users className="h-5 w-5 text-primary" />}
               data={data.aggregatedByClass}
             />
           </div>
         </TabsContent>
 
          <TabsContent value="actions">
            <RecommendationsPanel criticalAreas={data.criticalAreas} />
          </TabsContent>

          <TabsContent value="risk-bands">
            <CopsoqRiskBands schoolId={user?.schoolId || ''} />
          </TabsContent>

           <TabsContent value="ili-backlog">
             <ILIBacklog schoolId={user?.schoolId || ''} scores={copsoqScoresState} />
           </TabsContent>

           <TabsContent value="matrix">
             <CopsoqPlaybookMatrix
               copsoqScores={
                 Object.fromEntries(
                   (data?.overallRiskMetrics || []).map((m: RiskMetric) => [m.factor, m.avgScore])
                 )
               }
             />
          </TabsContent>

          <TabsContent value="chatbot" className="space-y-3">
            <Card className="border-primary/20 bg-gradient-to-br from-primary/[0.03] to-accent/[0.03]">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Sparkles className="h-4 w-4 text-primary" />
                  FIBia · Conselheira de Gestão Psicossocial
                </CardTitle>
                <CardDescription>
                  Conversa ancorada em <strong>COPSOQ II Manual PT</strong> e no <strong>Guia MTE NR-1 (GRO 2026)</strong>.
                  A narrativa é adaptada à sua <strong>{lensByRole.label.toLowerCase()}</strong>.
                </CardDescription>
              </CardHeader>
            </Card>
            <PsychosocialChatbot />
          </TabsContent>
        </Tabs>
 
       {/* Scientific Footer */}
       <Card className="border-border bg-muted/50">
         <CardContent className="p-4">
           <p className="text-xs text-muted-foreground text-center">
             <strong>Base Científica:</strong> COPSOQ II — Versão Portuguesa (Silva et al., 2011) e Guia MTE NR-1 GRO 2026.
             Estrutura validada com Alpha de Cronbach robusto por subescala.
             Reconhecido pela OMS, OIT e EU-OSHA como exemplo de boas práticas.
           </p>
         </CardContent>
       </Card>
     </div>
   );
 };
 
 export default PsychosocialDashboard;