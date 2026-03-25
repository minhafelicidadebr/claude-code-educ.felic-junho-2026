import React from 'react';
import { CheckCircle, XCircle, Clock, Eye, RotateCcw, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';

const STATUS_MAP: Record<string, { label: string; color: string; bg: string; icon: React.ReactNode }> = {
  draft: { label: 'Rascunho', color: 'text-muted-foreground', bg: 'bg-muted/50', icon: <FileText className="h-3 w-3" /> },
  submitted: { label: 'Enviada', color: 'text-amber-400', bg: 'bg-amber-500/10', icon: <Clock className="h-3 w-3" /> },
  under_review: { label: 'Em Revisão', color: 'text-sky-400', bg: 'bg-sky-500/10', icon: <Eye className="h-3 w-3" /> },
  approved: { label: 'Aprovada', color: 'text-emerald-400', bg: 'bg-emerald-500/10', icon: <CheckCircle className="h-3 w-3" /> },
  needs_revision: { label: 'Revisão', color: 'text-amber-500', bg: 'bg-amber-500/10', icon: <RotateCcw className="h-3 w-3" /> },
  rejected: { label: 'Rejeitada', color: 'text-destructive', bg: 'bg-destructive/10', icon: <XCircle className="h-3 w-3" /> },
};

interface EvidenceStatusBadgeProps {
  status: string;
  size?: 'sm' | 'md';
}

export const EvidenceStatusBadge: React.FC<EvidenceStatusBadgeProps> = ({ status, size = 'sm' }) => {
  const config = STATUS_MAP[status] || STATUS_MAP.draft;

  return (
    <span className={cn(
      "inline-flex items-center gap-1 rounded-full font-medium",
      config.color,
      config.bg,
      size === 'sm' ? "text-[10px] px-2 py-0.5" : "text-xs px-2.5 py-1"
    )}>
      {config.icon}
      {config.label}
    </span>
  );
};
