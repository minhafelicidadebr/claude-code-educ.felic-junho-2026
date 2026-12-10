import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGamification } from '@/contexts/GamificationContext';
import { CheckInEntry } from '@/lib/types';
import { format, subDays, parseISO, isToday, parse } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  Smile, Meh, Frown, Battery, BatteryLow, BatteryMedium, BatteryFull,
  TrendingUp, TrendingDown, Minus, Calendar, Sparkles, Heart,
  ChevronLeft, ChevronRight, Check, Zap, Sun, Moon, Cloud,
  Flame, Star, Activity, ArrowRight, Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart
} from 'recharts';
import { CelebrationParticles } from '@/components/checkin/CelebrationParticles';
import { StreakCalendar } from '@/components/dashboard/StreakCalendar';
import { useProductAnalytics } from '@/hooks/useProductAnalytics';

// Helper to parse date - handles both ISO strings and date-only strings
const parseCheckInDate = (dateStr: string): Date => {
  // If it's a date-only string (YYYY-MM-DD), parse it directly
  if (dateStr.length === 10 && dateStr.includes('-')) {
    return parse(dateStr, 'yyyy-MM-dd', new Date());
  }
  // Otherwise, try ISO parse
  return parseISO(dateStr);
};

// Check if a date string represents today
const isCheckInToday = (dateStr: string): boolean => {
  const date = parseCheckInDate(dateStr);
  return isToday(date);
};

// Mood configuration
const MOODS = [
  { value: 1, label: 'Muito Baixo', icon: Frown, color: 'text-red-500', bg: 'bg-red-500/20', border: 'border-red-500/40' },
  { value: 2, label: 'Baixo', icon: Frown, color: 'text-orange-500', bg: 'bg-orange-500/20', border: 'border-orange-500/40' },
  { value: 3, label: 'Neutro', icon: Meh, color: 'text-yellow-500', bg: 'bg-yellow-500/20', border: 'border-yellow-500/40' },
  { value: 4, label: 'Bom', icon: Smile, color: 'text-green-500', bg: 'bg-green-500/20', border: 'border-green-500/40' },
  { value: 5, label: 'Ótimo', icon: Smile, color: 'text-emerald-500', bg: 'bg-emerald-500/20', border: 'border-emerald-500/40' },
];

const ENERGY_LEVELS = [
  { value: 1, label: 'Esgotado', icon: BatteryLow, color: 'text-red-500', bg: 'bg-red-500/20', border: 'border-red-500/40' },
  { value: 2, label: 'Cansado', icon: BatteryLow, color: 'text-orange-500', bg: 'bg-orange-500/20', border: 'border-orange-500/40' },
  { value: 3, label: 'Regular', icon: BatteryMedium, color: 'text-yellow-500', bg: 'bg-yellow-500/20', border: 'border-yellow-500/40' },
  { value: 4, label: 'Bem', icon: BatteryMedium, color: 'text-green-500', bg: 'bg-green-500/20', border: 'border-green-500/40' },
  { value: 5, label: 'Energizado', icon: BatteryFull, color: 'text-emerald-500', bg: 'bg-emerald-500/20', border: 'border-emerald-500/40' },
];

// Check-in Form Component
const CheckInForm = ({ onComplete }: { onComplete: () => void }) => {
  const { recordCheckIn, stats, isLoading: contextLoading } = useGamification();
  const { trackEvent } = useProductAnalytics();
  const [step, setStep] = useState<'mood' | 'energy' | 'note' | 'complete'>('mood');
  const [mood, setMood] = useState<number | null>(null);
  const [energy, setEnergy] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const todayCheckIn = stats.checkInHistory.find(c => isCheckInToday(c.date));

  const handleSubmit = async () => {
    if (mood && energy) {
      setIsSubmitting(true);
      const entry: CheckInEntry = {
        date: new Date().toISOString().split('T')[0], // Use date-only format for consistency
        mood,
        energy,
        note: note.trim() || undefined,
      };
      await recordCheckIn(entry);
      trackEvent('first_checkin');
      setIsSubmitting(false);
      setStep('complete');
      setTimeout(onComplete, 2000);
    }
  };

  // Show loading state while context is loading
  if (contextLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
        <p className="text-muted-foreground">Carregando seus dados...</p>
      </div>
    );
  }

  if (todayCheckIn) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-12"
      >
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-perma-m/20 flex items-center justify-center">
          <Check className="w-10 h-10 text-perma-m" />
        </div>
        <h3 className="text-2xl font-bold text-foreground mb-2 font-display">Check-in de Hoje Completo!</h3>
        <p className="text-muted-foreground mb-6">Você registrou seu bem-estar hoje</p>
        <div className="flex items-center justify-center gap-8">
          <div className="text-center">
            <div className={`w-14 h-14 mx-auto mb-2 rounded-xl ${MOODS[todayCheckIn.mood - 1].bg} ${MOODS[todayCheckIn.mood - 1].border} border flex items-center justify-center`}>
              {React.createElement(MOODS[todayCheckIn.mood - 1].icon, { className: `w-7 h-7 ${MOODS[todayCheckIn.mood - 1].color}` })}
            </div>
            <span className="text-sm text-muted-foreground">Humor</span>
            <p className="font-semibold text-foreground">{MOODS[todayCheckIn.mood - 1].label}</p>
          </div>
          <div className="text-center">
            <div className={`w-14 h-14 mx-auto mb-2 rounded-xl ${ENERGY_LEVELS[todayCheckIn.energy - 1].bg} ${ENERGY_LEVELS[todayCheckIn.energy - 1].border} border flex items-center justify-center`}>
              {React.createElement(ENERGY_LEVELS[todayCheckIn.energy - 1].icon, { className: `w-7 h-7 ${ENERGY_LEVELS[todayCheckIn.energy - 1].color}` })}
            </div>
            <span className="text-sm text-muted-foreground">Energia</span>
            <p className="font-semibold text-foreground">{ENERGY_LEVELS[todayCheckIn.energy - 1].label}</p>
          </div>
        </div>
      </motion.div>
    );
  }

  if (step === 'complete') {
    return (
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="text-center py-12 relative"
      >
        <CelebrationParticles />
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', delay: 0.2 }}
          className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-perma-m to-perma-p flex items-center justify-center shadow-glow-lg relative z-20"
        >
          <Sparkles className="w-12 h-12 text-white" />
        </motion.div>
        <h3 className="text-2xl font-bold text-foreground mb-2 font-display relative z-20">Parabéns!</h3>
        <p className="text-muted-foreground mb-4 relative z-20">+25 XP ganhos pelo check-in diário</p>
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', delay: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-2 bg-xp/20 rounded-full border border-xp/40 relative z-20"
        >
          <Zap className="w-5 h-5 text-xp fill-xp" />
          <span className="font-bold text-xp">+25 XP</span>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Progress indicator */}
      <div className="flex items-center justify-center gap-2">
        {['mood', 'energy', 'note'].map((s, i) => (
          <div
            key={s}
            className={`h-2 rounded-full transition-all duration-300 ${
              step === s ? 'w-8 bg-primary' : 
              ['mood', 'energy', 'note'].indexOf(step) > i ? 'w-4 bg-primary/60' : 'w-4 bg-muted'
            }`}
          />
        ))}
      </div>

      <AnimatePresence mode="wait">
        {step === 'mood' && (
          <motion.div
            key="mood"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="text-center">
              <h3 className="text-2xl font-bold text-foreground font-display mb-2">Como você está se sentindo?</h3>
              <p className="text-muted-foreground">Avalie seu humor neste momento</p>
            </div>

            <div className="grid grid-cols-5 gap-3">
              {MOODS.map((m) => (
                <motion.button
                  key={m.value}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setMood(m.value)}
                  className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all duration-300 ${
                    mood === m.value
                      ? `${m.bg} ${m.border} shadow-lg`
                      : 'bg-card border-border hover:border-muted-foreground/50'
                  }`}
                >
                  <m.icon className={`w-10 h-10 ${mood === m.value ? m.color : 'text-muted-foreground'}`} />
                  <span className={`text-xs font-medium ${mood === m.value ? 'text-foreground' : 'text-muted-foreground'}`}>
                    {m.label}
                  </span>
                </motion.button>
              ))}
            </div>

            <Button
              onClick={() => setStep('energy')}
              disabled={!mood}
              className="w-full h-12 text-lg font-semibold"
            >
              Continuar <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </motion.div>
        )}

        {step === 'energy' && (
          <motion.div
            key="energy"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="text-center">
              <h3 className="text-2xl font-bold text-foreground font-display mb-2">Como está sua energia?</h3>
              <p className="text-muted-foreground">Avalie seu nível de disposição</p>
            </div>

            <div className="grid grid-cols-5 gap-3">
              {ENERGY_LEVELS.map((e) => (
                <motion.button
                  key={e.value}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setEnergy(e.value)}
                  className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all duration-300 ${
                    energy === e.value
                      ? `${e.bg} ${e.border} shadow-lg`
                      : 'bg-card border-border hover:border-muted-foreground/50'
                  }`}
                >
                  <e.icon className={`w-10 h-10 ${energy === e.value ? e.color : 'text-muted-foreground'}`} />
                  <span className={`text-xs font-medium ${energy === e.value ? 'text-foreground' : 'text-muted-foreground'}`}>
                    {e.label}
                  </span>
                </motion.button>
              ))}
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep('mood')} className="flex-1 h-12">
                <ChevronLeft className="w-5 h-5 mr-2" /> Voltar
              </Button>
              <Button onClick={() => setStep('note')} disabled={!energy} className="flex-1 h-12 text-lg font-semibold">
                Continuar <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </div>
          </motion.div>
        )}

        {step === 'note' && (
          <motion.div
            key="note"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="text-center">
              <h3 className="text-2xl font-bold text-foreground font-display mb-2">Algo mais a adicionar?</h3>
              <p className="text-muted-foreground">Uma nota rápida sobre seu dia (opcional)</p>
            </div>

            <Textarea aria-label="Nota sobre o seu dia (opcional)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Como foi seu dia? O que influenciou seu bem-estar?"
              className="min-h-[120px] text-base resize-none"
              maxLength={280}
            />
            <p className="text-xs text-muted-foreground text-right">{note.length}/280</p>

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep('energy')} className="flex-1 h-12" disabled={isSubmitting}>
                <ChevronLeft className="w-5 h-5 mr-2" /> Voltar
              </Button>
              <Button 
                onClick={handleSubmit} 
                className="flex-1 h-12 text-lg font-semibold bg-gradient-to-r from-perma-m to-perma-p hover:opacity-90"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" /> Salvando...
                  </>
                ) : (
                  <>
                    <Check className="w-5 h-5 mr-2" /> Registrar
                  </>
                )}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Trend Analysis Component
const TrendAnalysis = () => {
  const { stats, wellbeingState } = useGamification();
  const [timeRange, setTimeRange] = useState<7 | 14 | 30>(7);

  const chartData = useMemo(() => {
    const today = new Date();
    const data: Array<{
      date: string; fullDate: string;
      mood: number | null; energy: number | null; average: number | null;
    }> = [];

    for (let i = timeRange - 1; i >= 0; i--) {
      const date = subDays(today, i);
      const dateStr = format(date, 'yyyy-MM-dd');
      const checkIn = stats.checkInHistory.find(c => format(parseCheckInDate(c.date), 'yyyy-MM-dd') === dateStr);

      data.push({
        date: format(date, 'dd/MM', { locale: ptBR }),
        fullDate: dateStr,
        mood: checkIn?.mood || null,
        energy: checkIn?.energy || null,
        average: checkIn ? (checkIn.mood + checkIn.energy) / 2 : null,
      });
    }

    return data;
  }, [stats.checkInHistory, timeRange]);

  const averages = useMemo(() => {
    const validEntries = chartData.filter(d => d.mood && d.energy);
    if (validEntries.length === 0) return { mood: 0, energy: 0, overall: 0 };

    const moodAvg = validEntries.reduce((sum, d) => sum + (d.mood || 0), 0) / validEntries.length;
    const energyAvg = validEntries.reduce((sum, d) => sum + (d.energy || 0), 0) / validEntries.length;

    return {
      mood: moodAvg,
      energy: energyAvg,
      overall: (moodAvg + energyAvg) / 2,
    };
  }, [chartData]);

  const trend = useMemo(() => {
    const recent = stats.checkInHistory.slice(-3);
    const older = stats.checkInHistory.slice(-6, -3);

    if (recent.length < 2 || older.length < 2) return 'stable';

    const recentAvg = recent.reduce((sum, c) => sum + (c.mood + c.energy) / 2, 0) / recent.length;
    const olderAvg = older.reduce((sum, c) => sum + (c.mood + c.energy) / 2, 0) / older.length;

    if (recentAvg > olderAvg + 0.3) return 'up';
    if (recentAvg < olderAvg - 0.3) return 'down';
    return 'stable';
  }, [stats.checkInHistory]);

  const wellbeingLabels: Record<string, { label: string; color: string; icon: typeof Sun }> = {
    THRIVING: { label: 'Florescendo', color: 'text-emerald-500', icon: Sun },
    STABLE: { label: 'Estável', color: 'text-blue-500', icon: Cloud },
    AT_RISK_ANXIETY: { label: 'Atenção: Ansiedade', color: 'text-amber-500', icon: Activity },
    AT_RISK_BURNOUT: { label: 'Atenção: Burnout', color: 'text-red-500', icon: Moon },
  };

  const currentWellbeing = wellbeingLabels[wellbeingState];

  return (
    <div className="space-y-6">
      {/* Header with wellbeing state */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className={`w-14 h-14 rounded-2xl ${
            wellbeingState === 'THRIVING' ? 'bg-emerald-500/20' :
            wellbeingState === 'STABLE' ? 'bg-blue-500/20' :
            wellbeingState === 'AT_RISK_ANXIETY' ? 'bg-amber-500/20' : 'bg-red-500/20'
          } flex items-center justify-center`}>
            <currentWellbeing.icon className={`w-7 h-7 ${currentWellbeing.color}`} />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Estado Atual</p>
            <h3 className={`text-xl font-bold ${currentWellbeing.color} font-display`}>{currentWellbeing.label}</h3>
          </div>
        </div>

        {/* Time range selector */}
        <div className="flex items-center gap-2 bg-secondary rounded-lg p-1">
          {[7, 14, 30].map((days) => (
            <button
              key={days}
              onClick={() => setTimeRange(days as 7 | 14 | 30)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                timeRange === days
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {days}d
            </button>
          ))}
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="p-4 bg-card border-border">
          <div className="flex items-center gap-2 mb-2">
            <Heart className="w-4 h-4 text-perma-r" />
            <span className="text-xs text-muted-foreground">Humor Médio</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{averages.mood.toFixed(1)}</p>
          <p className="text-xs text-muted-foreground">de 5.0</p>
        </Card>

        <Card className="p-4 bg-card border-border">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-4 h-4 text-xp" />
            <span className="text-xs text-muted-foreground">Energia Média</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{averages.energy.toFixed(1)}</p>
          <p className="text-xs text-muted-foreground">de 5.0</p>
        </Card>

        <Card className="p-4 bg-card border-border">
          <div className="flex items-center gap-2 mb-2">
            {trend === 'up' && <TrendingUp className="w-4 h-4 text-emerald-500" />}
            {trend === 'down' && <TrendingDown className="w-4 h-4 text-red-500" />}
            {trend === 'stable' && <Minus className="w-4 h-4 text-muted-foreground" />}
            <span className="text-xs text-muted-foreground">Tendência</span>
          </div>
          <p className={`text-2xl font-bold ${
            trend === 'up' ? 'text-emerald-500' : trend === 'down' ? 'text-red-500' : 'text-foreground'
          }`}>
            {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'}
          </p>
          <p className="text-xs text-muted-foreground">
            {trend === 'up' ? 'Melhorando' : trend === 'down' ? 'Caindo' : 'Estável'}
          </p>
        </Card>
      </div>

      {/* Chart */}
      <Card className="p-6 bg-card border-border">
        <h4 className="font-bold text-foreground mb-4 flex items-center gap-2">
          <Activity className="w-4 h-4 text-primary" />
          Histórico de Bem-Estar
        </h4>

        {stats.checkInHistory.length > 0 ? (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="moodGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--perma-r))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--perma-r))" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="energyGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--xp-gold))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--xp-gold))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                />
                <YAxis 
                  domain={[0, 5]} 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  ticks={[1, 2, 3, 4, 5]}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '12px',
                    padding: '12px',
                  }}
                  labelStyle={{ color: 'hsl(var(--foreground))' }}
                />
                <Area
                  type="monotone"
                  dataKey="mood"
                  stroke="hsl(var(--perma-r))"
                  strokeWidth={2}
                  fill="url(#moodGradient)"
                  name="Humor"
                  connectNulls
                />
                <Area
                  type="monotone"
                  dataKey="energy"
                  stroke="hsl(var(--xp-gold))"
                  strokeWidth={2}
                  fill="url(#energyGradient)"
                  name="Energia"
                  connectNulls
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-64 flex items-center justify-center">
            <div className="text-center">
              <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground">Nenhum check-in registrado ainda</p>
              <p className="text-sm text-muted-foreground">Faça seu primeiro check-in para ver suas tendências</p>
            </div>
          </div>
        )}

        <div className="flex items-center justify-center gap-6 mt-4 pt-4 border-t border-border">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-perma-r" />
            <span className="text-sm text-muted-foreground">Humor</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-xp" />
            <span className="text-sm text-muted-foreground">Energia</span>
          </div>
        </div>
      </Card>

      {/* Recent check-ins */}
      {stats.checkInHistory.length > 0 && (
        <Card className="p-6 bg-card border-border">
          <h4 className="font-bold text-foreground mb-4 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-primary" />
            Check-ins Recentes
          </h4>

          <div className="space-y-3">
            {stats.checkInHistory.slice(-5).reverse().map((checkIn, i) => (
              <motion.div
                key={checkIn.date}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-4 p-3 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors"
              >
                <div className="text-center min-w-[60px]">
                  <p className="text-xs text-muted-foreground">{format(parseCheckInDate(checkIn.date), 'EEEE', { locale: ptBR })}</p>
                  <p className="font-bold text-foreground">{format(parseCheckInDate(checkIn.date), 'dd/MM', { locale: ptBR })}</p>
                </div>

                <div className="flex items-center gap-4 flex-1">
                  <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ${MOODS[checkIn.mood - 1].bg}`}>
                    {React.createElement(MOODS[checkIn.mood - 1].icon, { className: `w-4 h-4 ${MOODS[checkIn.mood - 1].color}` })}
                    <span className={`text-sm font-medium ${MOODS[checkIn.mood - 1].color}`}>{MOODS[checkIn.mood - 1].label}</span>
                  </div>
                  <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ${ENERGY_LEVELS[checkIn.energy - 1].bg}`}>
                    {React.createElement(ENERGY_LEVELS[checkIn.energy - 1].icon, { className: `w-4 h-4 ${ENERGY_LEVELS[checkIn.energy - 1].color}` })}
                    <span className={`text-sm font-medium ${ENERGY_LEVELS[checkIn.energy - 1].color}`}>{ENERGY_LEVELS[checkIn.energy - 1].label}</span>
                  </div>
                </div>

                {checkIn.note && (
                  <p className="text-sm text-muted-foreground truncate max-w-[200px] hidden md:block">
                    "{checkIn.note}"
                  </p>
                )}
              </motion.div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};

// Main Page Component
const CheckIn = () => {
  const { stats } = useGamification();
  const [view, setView] = useState<'checkin' | 'trends'>('checkin');

  const todayCheckIn = stats.checkInHistory.find(c => isCheckInToday(c.date));

  return (
    <div className="space-y-6 animate-fade-in pb-20 md:pb-0">
      {/* Header */}
      <div className="relative bg-gradient-to-br from-card to-secondary rounded-3xl p-8 border border-border overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-perma-m/10 rounded-full blur-[80px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-perma-r/10 rounded-full blur-[60px] pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <Heart className="w-5 h-5 text-perma-r" />
            <span className="text-xs font-bold text-primary uppercase tracking-widest">Bem-Estar</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2 font-display">
            Check-in Diário
          </h1>
          <p className="text-muted-foreground text-lg">
            Acompanhe seu humor e energia para entender padrões e florescer.
          </p>

          <div className="flex items-center gap-4 mt-6">
            <div className="flex items-center gap-2 px-4 py-2 bg-streak/20 rounded-full border border-streak/40">
              <Flame className="h-5 w-5 text-streak" />
              <span className="font-bold text-streak">{stats.streak} dias seguidos</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-secondary rounded-full border border-border">
              <Star className="h-5 w-5 text-xp" />
              <span className="font-medium text-muted-foreground">{stats.checkInHistory.length} check-ins</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex items-center gap-2 bg-secondary rounded-xl p-1.5">
        <button
          onClick={() => setView('checkin')}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-all ${
            view === 'checkin'
              ? 'bg-card text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <Heart className="w-4 h-4" />
          <span>Fazer Check-in</span>
          {!todayCheckIn && (
            <span className="w-2 h-2 rounded-full bg-perma-r animate-pulse" />
          )}
        </button>
        <button
          onClick={() => setView('trends')}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-all ${
            view === 'trends'
              ? 'bg-card text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>Tendências</span>
        </button>
      </div>

      {/* Content */}
      <Card className="p-6 md:p-8 bg-card border-border">
        {view === 'checkin' ? (
          <CheckInForm onComplete={() => setView('trends')} />
        ) : (
          <TrendAnalysis />
        )}
      </Card>

      {/* Streak Calendar */}
      <StreakCalendar checkInHistory={stats.checkInHistory} streak={stats.streak} />
    </div>
  );
};

export default CheckIn;
