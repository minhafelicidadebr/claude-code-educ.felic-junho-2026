import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle, RotateCcw, Eye, FileText, Image as ImageIcon, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useEvidenceEngine } from '@/hooks/useEvidenceEngine';
import { cn } from '@/lib/utils';

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  draft: { label: 'Rascunho', color: 'text-muted-foreground', icon: <FileText className="h-3 w-3" /> },
  submitted: { label: 'Enviada', color: 'text-amber-400', icon: <Clock className="h-3 w-3" /> },
  under_review: { label: 'Em Revisão', color: 'text-sky-400', icon: <Eye className="h-3 w-3" /> },
  approved: { label: 'Aprovada', color: 'text-emerald-400', icon: <CheckCircle className="h-3 w-3" /> },
  needs_revision: { label: 'Revisão Necessária', color: 'text-amber-500', icon: <RotateCcw className="h-3 w-3" /> },
  rejected: { label: 'Rejeitada', color: 'text-destructive', icon: <XCircle className="h-3 w-3" /> },
};

export const EvidenceReviewPanel: React.FC = () => {
  const { reviewable, reviewEvidence, isLoading } = useEvidenceEngine();
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="bg-card rounded-2xl border border-border p-6 text-center">
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-muted rounded w-1/3 mx-auto" />
          <div className="h-20 bg-muted rounded" />
        </div>
      </div>
    );
  }

  if (reviewable.length === 0) {
    return (
      <div className="bg-card rounded-2xl border border-border p-6 text-center">
        <CheckCircle className="h-8 w-8 text-primary mx-auto mb-2" />
        <p className="text-sm text-muted-foreground">Nenhuma evidência pendente de revisão</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
        <Eye className="h-4 w-4 text-primary" />
        Evidências para Revisão
        <span className="bg-primary/20 text-primary text-[10px] px-2 py-0.5 rounded-full font-mono">
          {reviewable.length}
        </span>
      </h3>

      {reviewable.map(item => {
        const isExpanded = expandedId === item.id;
        const status = STATUS_CONFIG[item.status] || STATUS_CONFIG.submitted;

        return (
          <motion.div
            key={item.id}
            layout
            className="bg-card rounded-xl border border-border overflow-hidden"
          >
            <button
              onClick={() => setExpandedId(isExpanded ? null : item.id)}
              className="w-full flex items-center justify-between p-3 text-left"
            >
              <div className="flex items-center gap-3">
                <div className="p-1.5 rounded-lg bg-muted">
                  {item.evidence_type === 'photo' ? (
                    <ImageIcon className="h-4 w-4 text-primary" />
                  ) : (
                    <FileText className="h-4 w-4 text-primary" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{item.title || item.scope_type}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {item.scope_type} • {new Date(item.submitted_at || item.created_at).toLocaleDateString('pt-BR')}
                  </p>
                </div>
              </div>
              <div className={cn("flex items-center gap-1 text-[10px] font-medium", status.color)}>
                {status.icon}
                {status.label}
              </div>
            </button>

            {isExpanded && (
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: 'auto' }}
                className="border-t border-border/50 p-3 space-y-3"
              >
                {item.notes && (
                  <div className="bg-muted/30 rounded-lg p-3">
                    <p className="text-xs text-muted-foreground mb-1">Relato do Estudante</p>
                    <p className="text-sm text-foreground">{item.notes}</p>
                  </div>
                )}

                {item.file_url && (
                  <a
                    href={item.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-xs text-primary hover:underline"
                  >
                    <FileText className="h-3 w-3" />
                    {item.file_name || 'Ver arquivo'}
                  </a>
                )}

                <Textarea
                  placeholder="Notas de revisão (feedback para o estudante)..."
                  value={reviewNotes[item.id] || ''}
                  onChange={e => setReviewNotes(prev => ({ ...prev, [item.id]: e.target.value }))}
                  className="bg-background min-h-[60px] text-xs"
                />

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 h-8 text-xs gap-1 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
                    onClick={() => reviewEvidence.mutate({
                      evidenceId: item.id,
                      decision: 'approved',
                      notes: reviewNotes[item.id],
                    })}
                    disabled={reviewEvidence.isPending}
                  >
                    <CheckCircle className="h-3 w-3" /> Aprovar
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 h-8 text-xs gap-1 border-amber-500/30 text-amber-400 hover:bg-amber-500/10"
                    onClick={() => reviewEvidence.mutate({
                      evidenceId: item.id,
                      decision: 'needs_revision',
                      notes: reviewNotes[item.id],
                    })}
                    disabled={reviewEvidence.isPending}
                  >
                    <RotateCcw className="h-3 w-3" /> Revisar
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 h-8 text-xs gap-1 border-destructive/30 text-destructive hover:bg-destructive/10"
                    onClick={() => reviewEvidence.mutate({
                      evidenceId: item.id,
                      decision: 'rejected',
                      notes: reviewNotes[item.id],
                    })}
                    disabled={reviewEvidence.isPending}
                  >
                    <XCircle className="h-3 w-3" /> Rejeitar
                  </Button>
                </div>
              </motion.div>
            )}
          </motion.div>
        );
      })}
    </div>
  );
};
