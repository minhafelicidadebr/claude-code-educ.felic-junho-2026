import React from 'react';
import { motion } from 'framer-motion';
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  ResponsiveContainer
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import {
  Sparkles, Heart, Zap, Users, Target, Brain, Sun, Shield, Star
} from 'lucide-react';

interface SkillTreeProps {
  permaScores?: Record<string, number>;
  odsProgress?: number[];
  socioemotionalScores?: Record<string, number>;
  totalXp?: number;
  level?: number;
}

const PERMA_CONFIG = {
  P: { label: 'Emoções Positivas', color: '#FFD700', icon: Sun },
  E: { label: 'Engajamento', color: '#FF6B6B', icon: Zap },
  R: { label: 'Relações', color: '#4ECDC4', icon: Users },
  M: { label: 'Sentido', color: '#A78BFA', icon: Target },
  A: { label: 'Realização', color: '#F97316', icon: Star },
  V: { label: 'Vitalidade', color: '#22C55E', icon: Heart },
};

const SOCIOEMOTIONAL = [
  { key: 'autoconhecimento', label: 'Autoconhecimento', icon: Brain },
  { key: 'autogestao', label: 'Autogestão', icon: Shield },
  { key: 'consciencia_social', label: 'Consciência Social', icon: Users },
  { key: 'relacionamento', label: 'Habilidades de Relacionamento', icon: Heart },
  { key: 'decisao', label: 'Tomada de Decisão', icon: Target },
];

const SkillTree: React.FC<SkillTreeProps> = ({
  permaScores = { P: 3.5, E: 4.0, R: 3.8, M: 4.2, A: 3.6, V: 3.9 },
  odsProgress = [3, 4, 5, 10, 16],
  socioemotionalScores = {
    autoconhecimento: 70,
    autogestao: 65,
    consciencia_social: 80,
    relacionamento: 75,
    decisao: 60,
  },
  totalXp = 2450,
  level = 5,
}) => {
  // Prepare radar data
  const radarData = Object.entries(PERMA_CONFIG).map(([key, config]) => ({
    factor: config.label,
    value: (permaScores[key] || 0) * 20, // Convert 0-5 to 0-100
    fullMark: 100,
  }));

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Sparkles className="w-5 h-5 text-primary" />
          Árvore de Habilidades
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Level Badge */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-primary/50 flex items-center justify-center">
              <span className="text-xl font-bold text-primary-foreground">{level}</span>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Nível da Turma</div>
              <div className="font-semibold">Nó Aprendiz</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-primary">{totalXp.toLocaleString()}</div>
            <div className="text-xs text-muted-foreground">XP Total</div>
          </div>
        </div>

        {/* PERMA+V Radar */}
        <div>
          <h4 className="text-sm font-medium text-muted-foreground mb-2">PERMA+V</h4>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="hsl(var(--muted-foreground))" strokeOpacity={0.2} />
                <PolarAngleAxis
                  dataKey="factor"
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
                />
                <PolarRadiusAxis
                  angle={30}
                  domain={[0, 100]}
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 8 }}
                />
                <Radar
                  name="PERMA+V"
                  dataKey="value"
                  stroke="hsl(var(--primary))"
                  fill="hsl(var(--primary))"
                  fillOpacity={0.3}
                  strokeWidth={2}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* PERMA Legend */}
          <div className="flex flex-wrap gap-2 justify-center">
            {Object.entries(PERMA_CONFIG).map(([key, config]) => (
              <Badge
                key={key}
                variant="outline"
                className="gap-1"
                style={{ borderColor: config.color, color: config.color }}
              >
                <config.icon className="w-3 h-3" />
                {key}: {permaScores[key]?.toFixed(1) || '—'}
              </Badge>
            ))}
          </div>
        </div>

        {/* Socioemotional Skills */}
        <div>
          <h4 className="text-sm font-medium text-muted-foreground mb-3">Competências Socioemocionais</h4>
          <div className="space-y-3">
            {SOCIOEMOTIONAL.map((skill) => {
              const score = socioemotionalScores[skill.key] || 0;
              return (
                <motion.div
                  key={skill.key}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-1"
                >
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <skill.icon className="w-4 h-4 text-muted-foreground" />
                      {skill.label}
                    </span>
                    <span className="text-muted-foreground">{score}%</span>
                  </div>
                  <Progress value={score} className="h-2" />
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* ODS Coverage */}
        <div>
          <h4 className="text-sm font-medium text-muted-foreground mb-3">ODS Trabalhados</h4>
          <div className="flex flex-wrap gap-2">
            {[3, 4, 5, 10, 11, 16, 17].map((ods) => {
              const completed = odsProgress.includes(ods);
              return (
                <Badge
                  key={ods}
                  variant={completed ? 'default' : 'outline'}
                  className={cn(
                    "transition-all",
                    completed && "bg-green-500 hover:bg-green-600",
                    !completed && "opacity-40"
                  )}
                >
                  ODS {ods}
                </Badge>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default SkillTree;
