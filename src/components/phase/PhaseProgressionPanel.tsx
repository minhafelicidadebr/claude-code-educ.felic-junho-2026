import React from 'react';
import { motion } from 'framer-motion';
import { usePhaseProgression } from '@/hooks/usePhaseProgression';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  BarChart3, RefreshCw, ChevronRight, CheckCircle, AlertTriangle,
  Users, GraduationCap, Loader2
} from 'lucide-react';

interface Props {
  schoolId: string;
}

export const PhaseProgressionPanel: React.FC<Props> = ({ schoolId }) => {
  const {
    progress,
    isLoading,
    recalculate,
    isRecalculating,
    advancePhase,
    isAdvancing,
  } = usePhaseProgression(schoolId);

  if (isLoading) {
    return (
      <Card className="border-border">
        <CardContent className="p-6 flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  const studentRate = progress?.student_completion_rate ?? 0;
  const teacherRate = progress?.teacher_completion_rate ?? 0;
  const canAdvance = progress?.can_advance_to_educar ?? false;
  const currentPhase = progress?.current_phase ?? 'mensurar';

  const PHASE_LABELS: Record<string, { label: string; color: string }> = {
    mensurar: { label: 'Mensurar', color: 'text-blue-400' },
    educar: { label: 'Educar', color: 'text-green-400' },
    transformar: { label: 'Transformar', color: 'text-amber-400' },
    evoluir: { label: 'Evoluir', color: 'text-purple-400' },
  };

  const phaseInfo = PHASE_LABELS[currentPhase] || PHASE_LABELS.mensurar;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      <Card className="bg-gradient-to-br from-card to-secondary/20 border-border overflow-hidden">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              Progressão de Fase — Adesão ao Baseline
            </CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className={`text-xs font-bold ${phaseInfo.color}`}>
                Fase: {phaseInfo.label}
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => recalculate()}
                disabled={isRecalculating}
                className="h-8 w-8 p-0"
              >
                <RefreshCw className={`h-4 w-4 ${isRecalculating ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          {/* Student completion */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 font-medium text-foreground">
                <GraduationCap className="h-4 w-4 text-primary" />
                Estudantes (PERMA+V / FIB)
              </span>
              <span className={`font-bold tabular-nums ${studentRate >= 70 ? 'text-green-400' : 'text-amber-400'}`}>
                {studentRate.toFixed(1)}% / 70%
              </span>
            </div>
            <div className="relative">
              <Progress value={Math.min(studentRate, 100)} className="h-3" />
              {/* Threshold marker */}
              <div
                className="absolute top-0 h-3 w-0.5 bg-foreground/40"
                style={{ left: '70%' }}
              />
            </div>
            {studentRate >= 70 ? (
              <p className="text-xs text-green-400 flex items-center gap-1">
                <CheckCircle className="h-3 w-3" /> Meta atingida
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">
                Faltam {(70 - studentRate).toFixed(1)}% para atingir o limiar
              </p>
            )}
          </div>

          {/* Teacher completion */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 font-medium text-foreground">
                <Users className="h-4 w-4 text-accent" />
                Docentes / Funcionários (COPSOQ)
              </span>
              <span className={`font-bold tabular-nums ${teacherRate >= 60 ? 'text-green-400' : 'text-amber-400'}`}>
                {teacherRate.toFixed(1)}% / 60%
              </span>
            </div>
            <div className="relative">
              <Progress value={Math.min(teacherRate, 100)} className="h-3" />
              <div
                className="absolute top-0 h-3 w-0.5 bg-foreground/40"
                style={{ left: '60%' }}
              />
            </div>
            {teacherRate >= 60 ? (
              <p className="text-xs text-green-400 flex items-center gap-1">
                <CheckCircle className="h-3 w-3" /> Meta atingida
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">
                Faltam {(60 - teacherRate).toFixed(1)}% para atingir o limiar
              </p>
            )}
          </div>

          {/* Advance CTA */}
          {currentPhase === 'mensurar' && (
            <div className={`rounded-xl p-4 border ${canAdvance ? 'bg-green-500/10 border-green-500/30' : 'bg-amber-500/10 border-amber-500/30'}`}>
              {canAdvance ? (
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-green-400 flex items-center gap-2">
                      <CheckCircle className="h-4 w-4" />
                      Pronto para avançar para EDUCAR!
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Ambos os limiares de adesão foram atingidos.
                    </p>
                  </div>
                  <Button
                    onClick={() => advancePhase()}
                    disabled={isAdvancing}
                    size="sm"
                    className="gap-1.5 bg-green-600 hover:bg-green-700 text-white"
                  >
                    {isAdvancing ? <Loader2 className="h-4 w-4 animate-spin" /> : <ChevronRight className="h-4 w-4" />}
                    Avançar Fase
                  </Button>
                </div>
              ) : (
                <p className="text-sm text-amber-400 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  Fase Mensurar em andamento — adesão insuficiente para avançar.
                </p>
              )}
            </div>
          )}

          {progress?.advanced_at && (
            <p className="text-xs text-muted-foreground text-center">
              Fase avançada em {new Date(progress.advanced_at).toLocaleDateString('pt-BR')}
            </p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};
