import React, { useState } from 'react';
import type { Tables } from '@/integrations/supabase/types';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { useClassTeam } from '@/hooks/useClassTeam';
import { Role } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { format, formatDistanceToNow, isPast, isFuture, differenceInHours } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  Zap, Calendar, Clock, Users, Heart, HandHeart, Volume2, Sparkles,
  Plus, CheckCircle2, AlertCircle, Trophy, Loader2, Timer, Star,
  Home, Building2, Target, Gift, PartyPopper, Bell
} from 'lucide-react';

const EVENT_TYPES = {
  flash_gratitude: { label: 'Relâmpago Gratidão', icon: Heart, color: 'text-pink-400', bg: 'bg-pink-500/20' },
  flash_kindness: { label: 'Relâmpago Gentileza', icon: HandHeart, color: 'text-rose-400', bg: 'bg-rose-500/20' },
  flash_silence: { label: 'Relâmpago Silêncio', icon: Volume2, color: 'text-blue-400', bg: 'bg-blue-500/20' },
  thematic_week: { label: 'Semana Temática', icon: Calendar, color: 'text-purple-400', bg: 'bg-purple-500/20' },
  celebration: { label: 'Celebração', icon: PartyPopper, color: 'text-yellow-400', bg: 'bg-yellow-500/20' },
  custom: { label: 'Evento Especial', icon: Star, color: 'text-primary', bg: 'bg-primary/20' },
};

// ── EVENT CARD ──
const EventCard: React.FC<{ event: Tables<'flash_events'>; onParticipate: () => void; hasParticipated: boolean }> = ({ event, onParticipate, hasParticipated }) => {
  const type = EVENT_TYPES[event.event_type as keyof typeof EVENT_TYPES] || EVENT_TYPES.custom;
  const TypeIcon = type.icon;
  
  const startDate = new Date(event.start_at);
  const endDate = new Date(event.end_at);
  const now = new Date();
  
  const isActive = now >= startDate && now <= endDate;
  const isUpcoming = isFuture(startDate);
  const isPastEvent = isPast(endDate);
  
  const hoursLeft = isActive ? differenceInHours(endDate, now) : 0;
  const progress = isActive ? Math.min(100, ((now.getTime() - startDate.getTime()) / (endDate.getTime() - startDate.getTime())) * 100) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -3 }}
    >
      <Card className={cn(
        "overflow-hidden transition-all",
        isActive && "border-primary shadow-lg shadow-primary/10",
        isPastEvent && "opacity-60"
      )}>
        {/* Header bar */}
        <div className={cn("h-1.5", type.bg)} />
        
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center", type.bg)}>
              <TypeIcon className={cn("w-6 h-6", type.color)} />
            </div>
            
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                {isActive && (
                  <Badge className="bg-green-500/20 text-green-400 animate-pulse">
                    <Zap className="w-3 h-3 mr-1" />
                    Ativo Agora
                  </Badge>
                )}
                {isUpcoming && (
                  <Badge variant="outline" className="text-blue-400 border-blue-400/50">
                    <Clock className="w-3 h-3 mr-1" />
                    Em breve
                  </Badge>
                )}
                {isPastEvent && (
                  <Badge variant="secondary">Encerrado</Badge>
                )}
              </div>
              
              <h3 className="font-semibold text-foreground mb-1">{event.title}</h3>
              <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{event.description}</p>

              {/* Time info */}
              <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {format(startDate, "dd/MM 'às' HH:mm", { locale: ptBR })}
                </span>
                {isActive && (
                  <span className="flex items-center gap-1 text-primary">
                    <Timer className="w-3.5 h-3.5" />
                    {hoursLeft}h restantes
                  </span>
                )}
              </div>

              {/* Progress bar for active events */}
              {isActive && (
                <div className="mb-3">
                  <Progress value={progress} className="h-1.5" />
                </div>
              )}

              {/* Challenge */}
              {event.challenge_description && (
                <div className="p-3 bg-secondary/50 rounded-lg mb-3">
                  <p className="text-sm font-medium flex items-center gap-2">
                    <Target className="w-4 h-4 text-primary" />
                    Desafio
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">{event.challenge_description}</p>
                </div>
              )}

              {/* Footer */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    {event.participation_count || 0} participações
                  </span>
                  <span className="flex items-center gap-1 text-primary">
                    <Sparkles className="w-3.5 h-3.5" />
                    +{event.xp_reward || 50} XP
                  </span>
                </div>

                {isActive && !hasParticipated && (
                  <Button size="sm" onClick={onParticipate} className="gap-1">
                    <CheckCircle2 className="w-4 h-4" />
                    Participar
                  </Button>
                )}
                {hasParticipated && (
                  <Badge className="bg-green-500/20 text-green-400">
                    <CheckCircle2 className="w-3 h-3 mr-1" />
                    Participou
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

// ── FAMILY MISSION CARD ──
const FamilyMissionCard: React.FC<{ mission: Tables<'family_missions'> }> = ({ mission }) => {
  const startDate = mission.start_date ? new Date(mission.start_date) : null;
  const isActive = mission.status === 'active';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
    >
      <Card className={cn(
        "overflow-hidden hover:border-primary/40 transition-colors",
        isActive && "border-rose-500/30"
      )}>
        <div className="h-1.5 bg-gradient-to-r from-rose-500 to-pink-500" />
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-rose-500/20 flex items-center justify-center">
              <Home className="w-5 h-5 text-rose-400" />
            </div>
            
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                {isActive && <Badge className="bg-rose-500/20 text-rose-400">Ativo</Badge>}
                <Badge variant="outline" className="text-xs">
                  {mission.duration_days} dias
                </Badge>
              </div>
              
              <h3 className="font-semibold text-foreground mb-1">{mission.title}</h3>
              <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{mission.description}</p>

              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1 text-xs text-primary">
                  <Sparkles className="w-3.5 h-3.5" />
                  +{mission.xp_reward || 50} XP
                </span>
                <Button size="sm" variant="outline" className="gap-1">
                  <Users className="w-4 h-4" />
                  Convidar Família
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

// ── CREATE EVENT DIALOG ──
const CreateEventDialog: React.FC<{ schoolId: string; onSuccess: () => void }> = ({ schoolId, onSuccess }) => {
  const { session } = useSupabaseAuth();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    event_type: 'flash_gratitude',
    challenge_description: '',
    xp_reward: 50,
    start_at: '',
    end_at: '',
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      if (!session?.user) throw new Error('Not authenticated');
      const { error } = await supabase.from('flash_events').insert({
        ...form,
        school_id: schoolId,
        created_by: session.user.id,
        status: 'scheduled',
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success('Evento criado com sucesso!');
      setOpen(false);
      onSuccess();
    },
    onError: () => toast.error('Erro ao criar evento'),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="w-4 h-4" />
          Criar Evento
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary" />
            Novo Evento
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div>
            <Label>Tipo de Evento</Label>
            <Select value={form.event_type} onValueChange={v => setForm(f => ({ ...f, event_type: v }))}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(EVENT_TYPES).map(([key, type]) => (
                  <SelectItem key={key} value={key}>
                    <div className="flex items-center gap-2">
                      <type.icon className={cn("w-4 h-4", type.color)} />
                      {type.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Título</Label>
            <Input
              placeholder="Ex: 24h de Gratidão"
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            />
          </div>

          <div>
            <Label>Descrição</Label>
            <Textarea
              placeholder="Descreva o evento..."
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            />
          </div>

          <div>
            <Label>Desafio</Label>
            <Input
              placeholder="Ex: Agradeça 3 pessoas hoje"
              value={form.challenge_description}
              onChange={e => setForm(f => ({ ...f, challenge_description: e.target.value }))}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Início</Label>
              <Input
                type="datetime-local"
                value={form.start_at}
                onChange={e => setForm(f => ({ ...f, start_at: e.target.value }))}
              />
            </div>
            <div>
              <Label>Fim</Label>
              <Input
                type="datetime-local"
                value={form.end_at}
                onChange={e => setForm(f => ({ ...f, end_at: e.target.value }))}
              />
            </div>
          </div>

          <div>
            <Label>Recompensa XP</Label>
            <Input
              type="number"
              min={10}
              max={500}
              value={form.xp_reward}
              onChange={e => setForm(f => ({ ...f, xp_reward: Number(e.target.value) }))}
            />
          </div>

          <Button
            onClick={() => createMutation.mutate()}
            disabled={!form.title || !form.start_at || !form.end_at || createMutation.isPending}
            className="w-full"
          >
            {createMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
            Criar Evento
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// ── MAIN PAGE ──
const EventosComunidade: React.FC = () => {
  const { user, session } = useSupabaseAuth();
  const { team } = useClassTeam();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('events');

  const canCreate = user && [Role.ADMIN_REDE, Role.GESTOR_ESCOLAR, Role.PROFESSOR_MENTOR].includes(user.role);

  // Fetch events
  const { data: events, isLoading: eventsLoading } = useQuery({
    queryKey: ['flash-events'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('flash_events')
        .select('*')
        .order('start_at', { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  // Fetch user participations
  const { data: participations } = useQuery({
    queryKey: ['event-participations', session?.user.id],
    queryFn: async () => {
      if (!session?.user.id) return [];
      const { data, error } = await supabase
        .from('event_participations')
        .select('event_id')
        .eq('user_id', session.user.id);
      if (error) throw error;
      return data?.map(p => p.event_id) || [];
    },
    enabled: !!session?.user.id,
  });

  // Fetch family missions
  const { data: familyMissions, isLoading: missionsLoading } = useQuery({
    queryKey: ['family-missions'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('family_missions')
        .select('*')
        .eq('status', 'active')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  // Participate mutation
  const participateMutation = useMutation({
    mutationFn: async (eventId: string) => {
      if (!session?.user) throw new Error('Not authenticated');
      const { error } = await supabase.from('event_participations').insert({
        event_id: eventId,
        user_id: session.user.id,
        team_id: team?.id ?? null,
      });
      if (error) throw error;
      
      // Participation count is tracked via query count
    },
    onSuccess: () => {
      toast.success('Participação registrada! 🎉');
      queryClient.invalidateQueries({ queryKey: ['event-participations'] });
      queryClient.invalidateQueries({ queryKey: ['flash-events'] });
    },
    onError: () => toast.error('Erro ao registrar participação'),
  });

  const activeEvents = events?.filter(e => {
    const now = new Date();
    return new Date(e.start_at) <= now && new Date(e.end_at) >= now;
  }) || [];

  const upcomingEvents = events?.filter(e => isFuture(new Date(e.start_at))) || [];
  const pastEvents = events?.filter(e => isPast(new Date(e.end_at))) || [];

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-gradient-to-br from-card via-secondary/30 to-purple-500/5 rounded-3xl p-6 md:p-8 border overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 rounded-full blur-[100px] pointer-events-none" />
        
        {/* Animated flash icon */}
        <motion.div
          className="absolute top-6 right-6 opacity-10"
          animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.2, 0.1] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <Zap className="w-32 h-32" />
        </motion.div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <Badge className="mb-2 bg-purple-500/20 text-purple-400">Engajamento Comunitário</Badge>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
              Eventos & Missões Família
            </h1>
            <p className="text-muted-foreground max-w-xl">
              Participe de eventos relâmpago, semanas temáticas e missões familiares. Cada participação fortalece a Game da Felicidade.
            </p>
          </div>
          
          {canCreate && (
            <CreateEventDialog
              schoolId={user?.schoolId || 'default'}
              onSuccess={() => queryClient.invalidateQueries({ queryKey: ['flash-events'] })}
            />
          )}
        </div>
      </motion.div>

      {/* Active Events Alert */}
      {activeEvents.length > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-2xl p-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-green-500/30 flex items-center justify-center animate-pulse">
              <Zap className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <p className="font-semibold text-green-400">{activeEvents.length} evento(s) ativo(s) agora!</p>
              <p className="text-sm text-green-300/70">Participe antes que acabe</p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="events" className="gap-2">
            <Zap className="w-4 h-4" />
            Eventos
            {activeEvents.length > 0 && (
              <Badge className="ml-1 bg-green-500 text-white text-xs px-1.5">{activeEvents.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="family" className="gap-2">
            <Home className="w-4 h-4" />
            Missões Família
          </TabsTrigger>
        </TabsList>

        {/* Events Tab */}
        <TabsContent value="events" className="mt-6 space-y-6">
          {eventsLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-40" />)}
            </div>
          ) : events?.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Zap className="w-12 h-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">Nenhum evento encontrado</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {/* Active Events */}
              {activeEvents.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Zap className="w-5 h-5 text-green-400" />
                    Acontecendo Agora
                  </h3>
                  <div className="space-y-4">
                    {activeEvents.map(event => (
                      <EventCard
                        key={event.id}
                        event={event}
                        hasParticipated={participations?.includes(event.id) || false}
                        onParticipate={() => participateMutation.mutate(event.id)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Upcoming Events */}
              {upcomingEvents.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Clock className="w-5 h-5 text-blue-400" />
                    Em Breve
                  </h3>
                  <div className="space-y-4">
                    {upcomingEvents.slice(0, 5).map(event => (
                      <EventCard
                        key={event.id}
                        event={event}
                        hasParticipated={false}
                        onParticipate={() => {}}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Past Events */}
              {pastEvents.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-muted-foreground">
                    <Calendar className="w-5 h-5" />
                    Eventos Anteriores
                  </h3>
                  <div className="space-y-4">
                    {pastEvents.slice(0, 3).map(event => (
                      <EventCard
                        key={event.id}
                        event={event}
                        hasParticipated={participations?.includes(event.id) || false}
                        onParticipate={() => {}}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </TabsContent>

        {/* Family Missions Tab */}
        <TabsContent value="family" className="mt-6">
          {missionsLoading ? (
            <div className="grid md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-40" />)}
            </div>
          ) : familyMissions?.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Home className="w-12 h-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">Nenhuma missão família ativa</p>
                <p className="text-sm text-muted-foreground mt-1">Missões família conectam a escola com o lar</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {familyMissions?.map(mission => (
                <FamilyMissionCard key={mission.id} mission={mission} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EventosComunidade;
