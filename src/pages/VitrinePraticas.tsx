import React, { useState } from 'react';
import type { Tables } from '@/integrations/supabase/types';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import {
  Lightbulb, Search, Star, Eye, Heart, Copy, Filter,
  Clock, DollarSign, Users, Globe, CheckCircle2, Sparkles,
  Award, TrendingUp, BookOpen, ArrowRight, Building2
} from 'lucide-react';

// ── ODS DATA ──
const ODS_COLORS: Record<number, string> = {
  3: '#4C9F38', 4: '#C5192D', 5: '#FF3A21', 10: '#DD1367',
  11: '#FD9D24', 16: '#00689D', 17: '#19486A'
};

// ── PRACTICE CARD ──
const PracticeCard: React.FC<{ practice: Tables<'best_practices'>; onView: () => void }> = ({ practice, onView }) => {
  const costColors = { low: 'text-green-400', medium: 'text-yellow-400', high: 'text-red-400' };
  const costLabels = { low: 'Baixo', medium: 'Médio', high: 'Alto' };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3, boxShadow: '0 8px 30px -10px rgba(0,0,0,0.3)' }}
      className="group"
    >
      <Card className="h-full overflow-hidden hover:border-primary/40 transition-all cursor-pointer" onClick={onView}>
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex-1">
              {practice.status === 'featured' && (
                <Badge className="mb-2 bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
                  <Star className="w-3 h-3 mr-1 fill-current" />
                  Destaque
                </Badge>
              )}
              <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2">
                {practice.title}
              </h3>
            </div>
          </div>

          <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
            {practice.problem_solved}
          </p>

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            {practice.ods_ids?.slice(0, 3).map((ods: number) => (
              <Badge
                key={ods}
                variant="outline"
                className="text-xs"
                style={{ borderColor: ODS_COLORS[ods], color: ODS_COLORS[ods] }}
              >
                ODS {ods}
              </Badge>
            ))}
            {practice.perma_factors?.slice(0, 2).map((f: string) => (
              <Badge key={f} variant="secondary" className="text-xs">{f}</Badge>
            ))}
          </div>

          {/* Stats */}
          <div className="flex items-center justify-between text-xs text-muted-foreground pt-3 border-t">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <Eye className="w-3.5 h-3.5" />
                {practice.views_count || 0}
              </span>
              <span className="flex items-center gap-1">
                <Heart className="w-3.5 h-3.5" />
                {practice.likes_count || 0}
              </span>
              <span className="flex items-center gap-1">
                <Copy className="w-3.5 h-3.5" />
                {practice.replications_count || 0}
              </span>
            </div>
            {practice.cost_level && (
              <span className={cn("flex items-center gap-1", costColors[practice.cost_level as keyof typeof costColors])}>
                <DollarSign className="w-3.5 h-3.5" />
                {costLabels[practice.cost_level as keyof typeof costLabels]}
              </span>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

// ── PRACTICE DETAIL DIALOG ──
const PracticeDetailDialog: React.FC<{ practice: Tables<'best_practices'> | null; open: boolean; onClose: () => void }> = ({ practice, open, onClose }) => {
  if (!practice) return null;

  const steps = (Array.isArray(practice.step_by_step) ? practice.step_by_step : []) as string[];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Lightbulb className="w-5 h-5 text-primary" />
            {practice.title}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Problem & Solution */}
          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-medium text-muted-foreground mb-1">Problema que Resolve</h4>
              <p className="text-foreground">{practice.problem_solved}</p>
            </div>
            <div>
              <h4 className="text-sm font-medium text-muted-foreground mb-1">Solução</h4>
              <p className="text-foreground">{practice.solution_description}</p>
            </div>
          </div>

          {/* Step by Step */}
          {steps.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary" />
                Passo a Passo
              </h4>
              <ol className="space-y-2">
                {steps.map((step: string, i: number) => (
                  <li key={i} className="flex gap-3 text-sm">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-bold">
                      {i + 1}
                    </span>
                    <span className="pt-0.5">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-4 pt-4 border-t">
            {practice.time_required && (
              <div>
                <h5 className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> Tempo Necessário
                </h5>
                <p className="text-sm font-medium">{practice.time_required}</p>
              </div>
            )}
            {practice.resources_needed && (
              <div>
                <h5 className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                  <Users className="w-3 h-3" /> Recursos
                </h5>
                <p className="text-sm font-medium">{practice.resources_needed}</p>
              </div>
            )}
            {practice.scalability && (
              <div className="col-span-2">
                <h5 className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" /> Escalabilidade
                </h5>
                <p className="text-sm font-medium">{practice.scalability}</p>
              </div>
            )}
          </div>

          {/* Impact */}
          {(practice.impact_indicator || practice.impact_result) && (
            <div className="p-4 bg-green-500/10 rounded-xl border border-green-500/20">
              <h4 className="text-sm font-medium text-green-400 mb-2 flex items-center gap-2">
                <Award className="w-4 h-4" />
                Evidência de Impacto
              </h4>
              {practice.impact_indicator && (
                <p className="text-sm mb-1"><strong>Indicador:</strong> {practice.impact_indicator}</p>
              )}
              {practice.impact_result && (
                <p className="text-sm"><strong>Resultado:</strong> {practice.impact_result}</p>
              )}
            </div>
          )}

          {/* Accessibility */}
          {practice.accessibility_adaptations && (
            <div>
              <h4 className="text-sm font-medium text-muted-foreground mb-1">Adaptações de Acessibilidade</h4>
              <p className="text-sm">{practice.accessibility_adaptations}</p>
            </div>
          )}

          {/* Tags */}
          <div className="flex flex-wrap gap-2 pt-4 border-t">
            {practice.tags?.map((tag: string) => (
              <Badge key={tag} variant="outline">{tag}</Badge>
            ))}
          </div>

          <Button className="w-full gap-2">
            <Copy className="w-4 h-4" />
            Replicar esta Prática
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// ── MAIN PAGE ──
const VitrinePraticas: React.FC = () => {
  const { user } = useSupabaseAuth();
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [selectedPractice, setSelectedPractice] = useState<Tables<'best_practices'> | null>(null);

  const { data: practices, isLoading } = useQuery({
    queryKey: ['best-practices'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('best_practices')
        .select('*')
        .in('status', ['published', 'featured'])
        .order('likes_count', { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  const featuredPractices = practices?.filter(p => p.status === 'featured') || [];
  
  const filteredPractices = practices?.filter(p => {
    const matchesSearch = !search || 
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.problem_solved?.toLowerCase().includes(search.toLowerCase());
    
    if (activeTab === 'all') return matchesSearch;
    if (activeTab === 'featured') return p.status === 'featured' && matchesSearch;
    // Filter by ODS
    const odsNum = parseInt(activeTab.replace('ods', ''));
    return p.ods_ids?.includes(odsNum) && matchesSearch;
  }) || [];

  const stats = {
    total: practices?.length || 0,
    featured: featuredPractices.length,
    totalViews: practices?.reduce((acc, p) => acc + (p.views_count || 0), 0) || 0,
    totalReplications: practices?.reduce((acc, p) => acc + (p.replications_count || 0), 0) || 0,
  };

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-gradient-to-br from-card via-secondary/30 to-yellow-500/5 rounded-3xl p-6 md:p-8 border overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-primary/10 rounded-full blur-[60px] pointer-events-none" />

        <div className="relative z-10">
          <Badge className="mb-2 bg-yellow-500/20 text-yellow-400">Repositório da Rede</Badge>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
            Vitrine de Boas Práticas
          </h1>
          <p className="text-muted-foreground max-w-xl mb-6">
            Descubra e replique práticas comprovadas de bem-estar de toda a rede. Cada prática foi documentada com evidências de impacto.
          </p>

          {/* Search */}
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Buscar práticas..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Práticas Publicadas', value: stats.total, icon: Lightbulb, color: 'text-primary' },
          { label: 'Em Destaque', value: stats.featured, icon: Star, color: 'text-yellow-400' },
          { label: 'Visualizações', value: stats.totalViews, icon: Eye, color: 'text-blue-400' },
          { label: 'Replicações', value: stats.totalReplications, icon: Copy, color: 'text-green-400' },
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

      {/* Featured Section */}
      {featuredPractices.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
            Práticas em Destaque
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {featuredPractices.slice(0, 3).map(practice => (
              <PracticeCard
                key={practice.id}
                practice={practice}
                onView={() => setSelectedPractice(practice)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="flex-wrap h-auto gap-1">
          <TabsTrigger value="all">Todas</TabsTrigger>
          <TabsTrigger value="featured">Destaque</TabsTrigger>
          <TabsTrigger value="ods3" className="gap-1">
            <div className="w-2 h-2 rounded-full bg-[#4C9F38]" />
            ODS 3
          </TabsTrigger>
          <TabsTrigger value="ods4" className="gap-1">
            <div className="w-2 h-2 rounded-full bg-[#C5192D]" />
            ODS 4
          </TabsTrigger>
          <TabsTrigger value="ods16" className="gap-1">
            <div className="w-2 h-2 rounded-full bg-[#00689D]" />
            ODS 16
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="h-48" />)}
            </div>
          ) : filteredPractices.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Lightbulb className="w-12 h-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">Nenhuma prática encontrada</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPractices.map(practice => (
                <PracticeCard
                  key={practice.id}
                  practice={practice}
                  onView={() => setSelectedPractice(practice)}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Detail Dialog */}
      <PracticeDetailDialog
        practice={selectedPractice}
        open={!!selectedPractice}
        onClose={() => setSelectedPractice(null)}
      />
    </div>
  );
};

export default VitrinePraticas;
