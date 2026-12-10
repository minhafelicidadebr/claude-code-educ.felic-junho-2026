import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/hooks/use-toast';
import {
  Calendar, Plus, Loader2, Edit2, CheckCircle2, Shield,
  Sparkles, BookOpen, Zap, TrendingUp, Star, Trash2,
  Play, Pause, ChevronRight
} from 'lucide-react';
import type { Database } from '@/integrations/supabase/types';
import { untypedDb } from '@/integrations/supabase/untyped';

type Season = Database['public']['Tables']['seasons']['Row'];
type SeasonPhase = Database['public']['Enums']['season_phase'];

const PHASE_CONFIG: Record<SeasonPhase, { label: string; icon: React.ReactNode; color: string }> = {
  mensurar: { label: 'Mensurar', icon: <BookOpen className="h-4 w-4" />, color: 'bg-blue-500/15 text-blue-400' },
  educar: { label: 'Educar', icon: <Sparkles className="h-4 w-4" />, color: 'bg-amber-500/15 text-amber-400' },
  transformar: { label: 'Transformar', icon: <Zap className="h-4 w-4" />, color: 'bg-emerald-500/15 text-emerald-400' },
  evoluir: { label: 'Evoluir', icon: <TrendingUp className="h-4 w-4" />, color: 'bg-purple-500/15 text-purple-400' },
};

// ─── Season Card ───
const SeasonCard: React.FC<{ season: Season; onEdit: () => void; onToggle: () => void }> = ({ season, onEdit, onToggle }) => {
  const phase = PHASE_CONFIG[season.phase];
  return (
    <Card className={`border-border/60 transition-all ${season.is_active ? 'ring-2 ring-primary/50' : ''}`}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${phase.color}`}>
              {phase.icon}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-foreground">{season.name}</h3>
                {season.is_active && <Badge className="bg-emerald-500/20 text-emerald-400 border-0 text-xs">Ativa</Badge>}
              </div>
              <p className="text-xs text-muted-foreground">
                Cap. {season.chapter_number} – {season.chapter_title || 'Sem título'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Switch checked={season.is_active} onCheckedChange={onToggle} />
            <Button size="icon" aria-label="Editar temporada" variant="ghost" onClick={onEdit}>
              <Edit2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 mt-4 text-xs">
          <div className="bg-secondary/40 rounded-lg p-2 text-center">
            <p className="font-medium text-foreground">{phase.label}</p>
            <p className="text-muted-foreground">Fase</p>
          </div>
          <div className="bg-secondary/40 rounded-lg p-2 text-center">
            <p className="font-medium text-foreground">{season.start_date}</p>
            <p className="text-muted-foreground">Início</p>
          </div>
          <div className="bg-secondary/40 rounded-lg p-2 text-center">
            <p className="font-medium text-foreground">{season.end_date}</p>
            <p className="text-muted-foreground">Fim</p>
          </div>
        </div>

        {season.antagonist && (
          <p className="text-xs text-muted-foreground mt-3 italic">
            🎭 Antagonista: {season.antagonist}
          </p>
        )}

        {season.description && (
          <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{season.description}</p>
        )}
      </CardContent>
    </Card>
  );
};

// ─── Create/Edit Dialog ───
const SeasonForm: React.FC<{
  season?: Season | null;
  open: boolean;
  onClose: () => void;
}> = ({ season, open, onClose }) => {
  const queryClient = useQueryClient();
  const { session } = useSupabaseAuth();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: season?.name || '',
    description: season?.description || '',
    phase: (season?.phase || 'mensurar') as SeasonPhase,
    chapter_number: season?.chapter_number || 0,
    chapter_title: season?.chapter_title || '',
    antagonist: season?.antagonist || '',
    start_date: season?.start_date || '',
    end_date: season?.end_date || '',
  });

  const handleSave = async () => {
    if (!form.name || !form.start_date || !form.end_date) {
      toast({ title: 'Preencha os campos obrigatórios', variant: 'destructive' });
      return;
    }
    setLoading(true);
    try {
      if (season) {
        await supabase.from('seasons').update(form).eq('id', season.id);
        toast({ title: 'Temporada atualizada!' });
      } else {
        await supabase.from('seasons').insert(form);
        toast({ title: 'Temporada criada!' });
      }
      queryClient.invalidateQueries({ queryKey: ['admin-seasons'] });
      onClose();
    } catch (e) {
      toast({ title: 'Erro ao salvar', variant: 'destructive' });
    }
    setLoading(false);
  };

  return (
    <Dialog open={open} onOpenChange={() => onClose()}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{season ? 'Editar Temporada' : 'Nova Temporada'}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="admin-temporada-nome">Nome *</Label>
            <Input id="admin-temporada-nome" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Brasília Viva – A Rede que Conecta" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Fase</Label>
              <Select value={form.phase} onValueChange={v => setForm(f => ({ ...f, phase: v as SeasonPhase }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(PHASE_CONFIG).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="admin-temporada-capitulo-n">Capítulo Nº</Label>
              <Input id="admin-temporada-capitulo-n" type="number" value={form.chapter_number} onChange={e => setForm(f => ({ ...f, chapter_number: parseInt(e.target.value) || 0 }))} />
            </div>
          </div>
          <div>
            <Label htmlFor="admin-temporada-titulo-do-capitulo">Título do Capítulo</Label>
            <Input id="admin-temporada-titulo-do-capitulo" value={form.chapter_title} onChange={e => setForm(f => ({ ...f, chapter_title: e.target.value }))} placeholder="O Espelho da Rede" />
          </div>
          <div>
            <Label htmlFor="admin-temporada-antagonista">Antagonista</Label>
            <Input id="admin-temporada-antagonista" value={form.antagonist} onChange={e => setForm(f => ({ ...f, antagonist: e.target.value }))} placeholder="A Desconexão" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="admin-temporada-data-inicio">Data Início *</Label>
              <Input id="admin-temporada-data-inicio" type="date" value={form.start_date} onChange={e => setForm(f => ({ ...f, start_date: e.target.value }))} />
            </div>
            <div>
              <Label htmlFor="admin-temporada-data-fim">Data Fim *</Label>
              <Input id="admin-temporada-data-fim" type="date" value={form.end_date} onChange={e => setForm(f => ({ ...f, end_date: e.target.value }))} />
            </div>
          </div>
          <div>
            <Label htmlFor="admin-temporada-descricao">Descrição</Label>
            <Textarea id="admin-temporada-descricao" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>Cancelar</Button>
            <Button onClick={handleSave} disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : season ? 'Salvar' : 'Criar'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// ─── Main Page ───
const AdminSeasons: React.FC = () => {
  const [editingSeason, setEditingSeason] = useState<Season | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const queryClient = useQueryClient();

  const { data: seasons = [], isLoading } = useQuery({
    queryKey: ['admin-seasons'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('seasons')
        .select('*')
        .order('chapter_number', { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  const toggleActive = async (season: Season) => {
    if (!season.is_active) {
      // Deactivate all others first
      await supabase.from('seasons').update({ is_active: false }).neq('id', season.id);
    }
    await supabase.from('seasons').update({ is_active: !season.is_active }).eq('id', season.id);
    queryClient.invalidateQueries({ queryKey: ['admin-seasons'] });
    toast({ title: season.is_active ? 'Temporada desativada' : 'Temporada ativada!' });
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Calendar className="h-6 w-6 text-primary" /> Gestão de Temporadas
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Gerencie temporadas, capítulos, fases e narrativas
          </p>
        </div>
        <Button onClick={() => setShowCreate(true)}>
          <Plus className="h-4 w-4 mr-1" /> Nova Temporada
        </Button>
      </motion.div>

      {/* Phase timeline */}
      <div className="flex gap-2 overflow-x-auto">
        {Object.entries(PHASE_CONFIG).map(([key, cfg]) => {
          const count = seasons.filter(s => s.phase === key).length;
          return (
            <Badge key={key} variant="outline" className={`${cfg.color} border-0 shrink-0`}>
              {cfg.icon} <span className="ml-1">{cfg.label} ({count})</span>
            </Badge>
          );
        })}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {seasons.map(s => (
            <SeasonCard
              key={s.id}
              season={s}
              onEdit={() => setEditingSeason(s)}
              onToggle={() => toggleActive(s)}
            />
          ))}
        </div>
      )}

      {seasons.length === 0 && !isLoading && (
        <Card className="border-dashed border-2 border-border/40">
          <CardContent className="p-8 text-center">
            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">Nenhuma temporada criada</p>
            <Button className="mt-3" onClick={() => setShowCreate(true)}>
              <Plus className="h-4 w-4 mr-1" /> Criar Primeira Temporada
            </Button>
          </CardContent>
        </Card>
      )}

      {/* League Calculation for active evoluir seasons */}
      {seasons.filter(s => s.is_active && s.phase === 'evoluir').map(s => (
        <Card key={`league-${s.id}`} className="border-border">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="font-bold text-foreground text-sm">Calcular Ligas — {s.name}</p>
              <p className="text-xs text-muted-foreground">Fase Evoluir: compute promoções e rebaixamentos</p>
            </div>
            <Button
              variant="outline"
              onClick={async () => {
                try {
                  const { data } = await untypedDb.rpc('compute_league_season_results', { p_season_id: s.id });
                  toast({ title: `Ligas calculadas: ${data?.promoted || 0} promovidas, ${data?.relegated || 0} rebaixadas` });
                  queryClient.invalidateQueries({ queryKey: ['admin-seasons'] });
                } catch {
                  toast({ title: 'Erro ao calcular ligas', variant: 'destructive' });
                }
              }}
            >
              <TrendingUp className="h-4 w-4 mr-1" /> Calcular Ligas
            </Button>
          </CardContent>
        </Card>
      ))}

      {/* Dialogs */}
      {showCreate && <SeasonForm open={showCreate} onClose={() => setShowCreate(false)} />}
      {editingSeason && <SeasonForm season={editingSeason} open={!!editingSeason} onClose={() => setEditingSeason(null)} />}
    </div>
  );
};

export default AdminSeasons;
