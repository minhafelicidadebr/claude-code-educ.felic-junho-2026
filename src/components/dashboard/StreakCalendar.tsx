import React from 'react';
import { motion } from 'framer-motion';
import { subDays, format, isToday, parse } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Flame } from 'lucide-react';

interface StreakCalendarProps {
  checkInHistory: Array<{ date: string; mood: number; energy: number }>;
  streak: number;
}

const parseDate = (d: string) =>
  d.length === 10 && d.includes('-') ? parse(d, 'yyyy-MM-dd', new Date()) : new Date(d);

export const StreakCalendar: React.FC<StreakCalendarProps> = ({ checkInHistory, streak }) => {
  const today = new Date();
  const days = Array.from({ length: 28 }, (_, i) => {
    const date = subDays(today, 27 - i);
    const dateStr = format(date, 'yyyy-MM-dd');
    const checkIn = checkInHistory.find(c => format(parseDate(c.date), 'yyyy-MM-dd') === dateStr);
    return { date, dateStr, checkIn, isToday: isToday(date) };
  });

  const moodColor = (mood: number) => {
    if (mood >= 4) return 'bg-perma-m';
    if (mood >= 3) return 'bg-perma-e';
    if (mood >= 2) return 'bg-perma-r/70';
    return 'bg-destructive/60';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 }}
      className="bg-card rounded-2xl p-5 border border-border"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-foreground flex items-center gap-2 text-sm">
          <Flame className="h-4 w-4 text-streak" />
          Calendário de Streak
        </h3>
        <span className="text-xs font-bold text-streak bg-streak/10 px-2 py-1 rounded-full border border-streak/20">
          🔥 {streak} dias
        </span>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-1.5 mb-1.5">
        {['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map((d, i) => (
          <div key={i} className="text-[9px] text-muted-foreground text-center font-bold">{d}</div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1.5">
        {days.map((day, i) => (
          <motion.div
            key={day.dateStr}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.02 * i, type: 'spring', stiffness: 400 }}
            className="relative group"
          >
            <div
              className={`w-full aspect-square rounded-lg flex items-center justify-center text-[9px] font-bold transition-all ${
                day.checkIn
                  ? `${moodColor(day.checkIn.mood)} text-white shadow-sm`
                  : day.isToday
                  ? 'bg-primary/20 border border-primary/40 text-primary'
                  : 'bg-secondary/50 text-muted-foreground'
              } ${day.isToday ? 'ring-1 ring-primary/50' : ''}`}
            >
              {format(day.date, 'd')}
            </div>
            {/* Tooltip on hover */}
            {day.checkIn && (
              <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-popover border border-border rounded-lg px-2 py-1 text-[10px] text-foreground whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-20 pointer-events-none shadow-lg">
                😊 {day.checkIn.mood} ⚡ {day.checkIn.energy}
              </div>
            )}
          </motion.div>
        ))}
      </div>

      <p className="text-[10px] text-muted-foreground text-center mt-3">
        {checkInHistory.length} check-ins nos últimos 28 dias
      </p>
    </motion.div>
  );
};
