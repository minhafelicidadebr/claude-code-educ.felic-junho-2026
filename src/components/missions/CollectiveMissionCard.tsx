import React, { useState } from 'react';
import { CollectiveMission } from '@/hooks/useCollectiveMissions';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import {
  Target, Send, CheckCircle, XCircle, Clock,
  Users, Zap, FileText, ChevronDown, ChevronUp,
  AlertCircle, Award
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

const STATUS_CONFIG: Record<string, {
  label: string;
  color: string;
  bgColor: string;
  icon: React.ReactNode;
}> = {
  active: {
    label: 'Em Andamento',
    color: 'text-primary',
    bgColor: 'bg-primary/10 border-primary/20',
    icon: <Target className="h-3.5 w-3.5" />,
  },
  submitted: {
    label: 'Aguardando Validação',
    color: 'text-amber-500',
    bgColor: 'bg-amber-500/10 border-amber-500/20',
    icon: <Clock className="h-3.5 w-3.5" />,
  },
  completed: {
    label: 'Concluída',
    color: 'text-green-500',
    bgColor: 'bg-green-500/10 border-green-500/20',
    icon: <CheckCircle className="h-3.5 w-3.5" />,
  },
  rejected: {
    label: 'Devolvida',
    color: 'text-destructive',
    bgColor: 'bg-destructive/10 border-destructive/20',
    icon: <XCircle className="h-3.5 w-3.5" />,
  },
};

interface CollectiveMissionCardProps {
  mission: CollectiveMission;
  isMentor?: boolean;
  onSubmitEvidence: (id: string, notes: string, url?: string) => void;
  onValidate?: (id: string, approved: boolean, notes?: string) => void;
  isSubmitting?: boolean;
}

export const CollectiveMissionCard: React.FC<CollectiveMissionCardProps> = ({
  mission,
  isMentor = false,
  onSubmitEvidence,
  onValidate,
  isSubmitting = false,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [evidenceNotes, setEvidenceNotes] = useState('');
  const [evidenceUrl, setEvidenceUrl] = useState('');
  const [validationNotes, setValidationNotes] = useState('');

  const statusConfig = STATUS_CONFIG[mission.status] || STATUS_CONFIG.active;
  const canSubmit = mission.status === 'active' || mission.status === 'rejected';
  const canValidate = isMentor && mission.status === 'submitted';

  const handleSubmit = () => {
    if (!evidenceNotes.trim()) return;
    onSubmitEvidence(mission.id, evidenceNotes, evidenceUrl || undefined);
    setEvidenceNotes('');
    setEvidenceUrl('');
    setExpanded(false);
  };

  const handleValidate = (approved: boolean) => {
    onValidate?.(mission.id, approved, validationNotes || undefined);
    setValidationNotes('');
    setExpanded(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      layout
    >
      <Card className={cn(
        "border transition-all hover:shadow-md",
        mission.status === 'completed' && "border-green-500/20 bg-green-500/5"
      )}>
        <CardContent className="p-5">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <Badge
                  variant="outline"
                  className={cn("gap-1 text-[10px] font-bold", statusConfig.color, statusConfig.bgColor)}
                >
                  {statusConfig.icon}
                  {statusConfig.label}
                </Badge>
                {mission.xp_reward && (
                  <Badge variant="secondary" className="gap-1 text-[10px]">
                    <Zap className="h-3 w-3 text-xp" />
                    {mission.xp_reward} XP
                  </Badge>
                )}
                {mission.required_participants && (
                  <Badge variant="outline" className="gap-1 text-[10px] text-muted-foreground">
                    <Users className="h-3 w-3" />
                    {mission.required_participants}+
                  </Badge>
                )}
              </div>

              <h3 className="font-bold text-foreground text-sm leading-tight">
                {mission.title || mission.mission_id}
              </h3>
              {mission.description && (
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                  {mission.description}
                </p>
              )}
            </div>

            <Button
              variant="ghost"
              size="sm"
              className="shrink-0"
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </Button>
          </div>

          {/* Completed XP */}
          {mission.status === 'completed' && mission.xp_earned > 0 && (
            <div className="mt-3 flex items-center gap-2 p-2 bg-green-500/10 rounded-lg border border-green-500/20">
              <Award className="h-4 w-4 text-green-500" />
              <span className="text-xs font-bold text-green-500">
                +{mission.xp_earned} XP conquistados pela turma!
              </span>
            </div>
          )}

          {/* Validation feedback */}
          {mission.status === 'rejected' && mission.validation_notes && (
            <div className="mt-3 flex items-start gap-2 p-2 bg-destructive/10 rounded-lg border border-destructive/20">
              <AlertCircle className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-bold text-destructive">Feedback do mentor:</span>
                <p className="text-xs text-muted-foreground mt-0.5">{mission.validation_notes}</p>
              </div>
            </div>
          )}

          {/* Existing evidence */}
          {mission.evidence_notes && mission.status !== 'active' && (
            <div className="mt-3 p-2 bg-secondary/50 rounded-lg">
              <div className="flex items-center gap-1.5 mb-1">
                <FileText className="h-3 w-3 text-muted-foreground" />
                <span className="text-[10px] font-bold text-muted-foreground uppercase">Evidência Enviada</span>
              </div>
              <p className="text-xs text-foreground">{mission.evidence_notes}</p>
              {mission.evidence_url && (
                <a
                  href={mission.evidence_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-primary underline mt-1 inline-block"
                >
                  Ver anexo →
                </a>
              )}
            </div>
          )}

          {/* Expandable form */}
          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-4 pt-4 border-t border-border space-y-3">
                  {/* Student: submit evidence */}
                  {canSubmit && (
                    <>
                      <div>
                        <label className="text-xs font-bold text-foreground mb-1 block">
                          Descreva a evidência da missão
                        </label>
                        <Textarea
                          placeholder="O que sua turma fez? Quem participou? Quais resultados..."
                          value={evidenceNotes}
                          onChange={(e) => setEvidenceNotes(e.target.value)}
                          className="text-sm min-h-[80px]"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-foreground mb-1 block">
                          Link de evidência (opcional)
                        </label>
                        <Input
                          placeholder="https://drive.google.com/... ou link de foto/vídeo"
                          value={evidenceUrl}
                          onChange={(e) => setEvidenceUrl(e.target.value)}
                          className="text-sm"
                        />
                      </div>
                      <Button
                        className="w-full gap-2"
                        disabled={!evidenceNotes.trim() || isSubmitting}
                        onClick={handleSubmit}
                      >
                        <Send className="h-4 w-4" />
                        Enviar para Validação
                      </Button>
                    </>
                  )}

                  {/* Mentor: validate */}
                  {canValidate && (
                    <>
                      <div>
                        <label className="text-xs font-bold text-foreground mb-1 block">
                          Observações (opcional)
                        </label>
                        <Textarea
                          placeholder="Feedback para a turma..."
                          value={validationNotes}
                          onChange={(e) => setValidationNotes(e.target.value)}
                          className="text-sm min-h-[60px]"
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          className="flex-1 gap-2 border-destructive/30 text-destructive hover:bg-destructive/10"
                          disabled={isSubmitting}
                          onClick={() => handleValidate(false)}
                        >
                          <XCircle className="h-4 w-4" />
                          Devolver
                        </Button>
                        <Button
                          className="flex-1 gap-2"
                          disabled={isSubmitting}
                          onClick={() => handleValidate(true)}
                        >
                          <CheckCircle className="h-4 w-4" />
                          Aprovar
                        </Button>
                      </div>
                    </>
                  )}

                  {/* Waiting state */}
                  {mission.status === 'submitted' && !isMentor && (
                    <div className="text-center py-4">
                      <Clock className="h-8 w-8 text-amber-500 mx-auto mb-2 animate-pulse" />
                      <p className="text-sm text-muted-foreground">
                        Aguardando validação do professor/mentor...
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>
    </motion.div>
  );
};
