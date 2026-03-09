import React from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { BarChart3 } from 'lucide-react';

interface XpBreakdownChartProps {
  checkIns: number;
  missions: number;
  diagnostics: number;
  practices: number;
}

const SOURCES = [
  { key: 'check_in', label: 'Check-ins', color: 'hsl(var(--perma-r))', estimate: (n: number) => n * 25 },
  { key: 'missions', label: 'Missões', color: 'hsl(var(--primary))', estimate: (n: number) => n * 75 },
  { key: 'diagnostics', label: 'Diagnósticos', color: 'hsl(var(--accent))', estimate: (n: number) => n * 400 },
  { key: 'practices', label: 'Práticas', color: 'hsl(var(--perma-m))', estimate: (n: number) => n * 50 },
];

export const XpBreakdownChart: React.FC<XpBreakdownChartProps> = ({
  checkIns, missions, diagnostics, practices,
}) => {
  const data = [
    { name: 'Check-ins', value: SOURCES[0].estimate(checkIns), color: SOURCES[0].color },
    { name: 'Missões', value: SOURCES[1].estimate(missions), color: SOURCES[1].color },
    { name: 'Diagnósticos', value: SOURCES[2].estimate(diagnostics), color: SOURCES[2].color },
    { name: 'Práticas', value: SOURCES[3].estimate(practices), color: SOURCES[3].color },
  ].filter(d => d.value > 0);

  const total = data.reduce((s, d) => s + d.value, 0);

  if (total === 0) {
    return (
      <div className="bg-card rounded-2xl border border-border p-5 text-center">
        <BarChart3 className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
        <p className="text-sm text-muted-foreground">Ganhe XP para ver seu breakdown.</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.35 }}
      className="bg-card rounded-2xl border border-border p-5"
    >
      <h3 className="font-bold text-foreground flex items-center gap-2 mb-4 text-sm">
        <BarChart3 className="h-4 w-4 text-primary" />
        Fontes de XP
      </h3>

      <div className="flex items-center gap-4">
        <div className="w-32 h-32 flex-shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={30}
                outerRadius={55}
                paddingAngle={3}
                dataKey="value"
                strokeWidth={0}
              >
                {data.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                  fontSize: '11px',
                }}
                formatter={(value: number) => [`${value.toLocaleString()} XP`, '']}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="flex-1 space-y-2">
          {data.map((d) => (
            <div key={d.name} className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: d.color }} />
              <span className="text-xs text-muted-foreground flex-1">{d.name}</span>
              <span className="text-xs font-bold text-foreground">{Math.round((d.value / total) * 100)}%</span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};
