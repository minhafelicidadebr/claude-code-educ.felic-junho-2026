/**
 * ExplainWhyModal · Elaborative Interrogation
 * Abre janela com: mecanismo + 2-3 evidências (URL completa, autor, ano, tipo)
 * Aplicado em qualquer superfície (chatbot, quiz, dashboard) via prop `conceptId` ou `evidenceIds`.
 * Princípio: "entender o porquê" multiplica a aprendizagem (Pressley et al., 1992).
 */
import { motion } from 'framer-motion';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ExternalLink, BookOpen, Sparkles, Lock, CheckCircle2 } from 'lucide-react';
import { getEvidenceById, type EvidenceItem } from '@/lib/wwp/evidence-catalog';
import { supabase } from '@/integrations/supabase/client';
import { untypedDb } from '@/integrations/supabase/untyped';

type Props = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  /** Título do conceito explicado (ex.: "Segurança psicológica") */
  conceptTitle: string;
  /** Mecanismo psicossocial em 2-3 frases */
  mechanism: string;
  /** IDs das evidências do catálogo */
  evidenceIds: string[];
  driverSlug?: string;
};

const STATUS_BADGE: Record<string, { label: string; cls: string; icon: React.ElementType }> = {
  VERIFIED: { label: 'Verificado', cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30', icon: CheckCircle2 },
  PAYWALL:  { label: 'Acesso pago', cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30',     icon: Lock },
  PENDING:  { label: 'Verificando…', cls: 'bg-muted text-muted-foreground border-border',                              icon: BookOpen },
  FAILED:   { label: 'Indisponível', cls: 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30',         icon: Lock },
};

export function ExplainWhyModal({ open, onOpenChange, conceptTitle, mechanism, evidenceIds, driverSlug }: Props) {
  const evidences: EvidenceItem[] = evidenceIds
    .map(getEvidenceById)
    .filter((e): e is EvidenceItem => !!e);

  // Analytics pedagógicas (best-effort)
  const handleSourceClick = async (ev: EvidenceItem) => {
    try {
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        await untypedDb.from('wwp_explain_why_views').insert({
          user_id: data.user.id,
          concept_id: ev.id,
          driver_slug: driverSlug ?? null,
        });
      }
    } catch { /* silencioso */ }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl border-border bg-card">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-2">
            <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 grid place-items-center">
              <Sparkles className="h-4 w-4 text-primary" aria-hidden />
            </div>
            <Badge variant="outline" className="text-[10px] uppercase tracking-wider">
              Entenda o porquê
            </Badge>
          </div>
          <DialogTitle className="text-xl">{conceptTitle}</DialogTitle>
          <DialogDescription className="sr-only">
            Mecanismo científico e evidências que sustentam o conceito.
          </DialogDescription>
        </DialogHeader>

        {/* Mecanismo */}
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-border bg-muted/40 p-4"
        >
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
            Mecanismo psicossocial
          </h3>
          <p className="text-sm leading-relaxed text-foreground">{mechanism}</p>
        </motion.section>

        {/* Evidências */}
        <section className="space-y-3 mt-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Evidências ({evidences.length})
          </h3>
          {evidences.length === 0 && (
            <p className="text-sm text-muted-foreground italic">
              Catalogando evidências para este conceito.
            </p>
          )}
          {evidences.map((ev, i) => {
            const status = STATUS_BADGE[ev.linkCheck.status] ?? STATUS_BADGE.PENDING;
            const StatusIcon = status.icon;
            const blocked = ev.linkCheck.status !== 'VERIFIED' && ev.linkCheck.status !== 'PAYWALL';
            return (
              <motion.article
                key={ev.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="rounded-xl border border-border bg-card p-4 hover:border-primary/40 transition-colors"
              >
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-foreground leading-snug">
                      {ev.titlePt}
                    </h4>
                    <p className="text-xs text-muted-foreground mt-1">
                      {ev.authors} · {ev.year} · <span className="capitalize">{ev.studyType.replace('-', ' ')}</span>
                    </p>
                  </div>
                  <Badge variant="outline" className={`text-[10px] gap-1 ${status.cls}`}>
                    <StatusIcon className="h-3 w-3" aria-hidden /> {status.label}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                  <span className="font-medium text-foreground">Por que importa: </span>
                  {ev.mechanism}
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <Button
                    asChild={!blocked}
                    disabled={blocked}
                    size="sm"
                    variant="outline"
                    className="h-9 gap-1.5 text-xs"
                    onClick={() => !blocked && handleSourceClick(ev)}
                  >
                    {blocked ? (
                      <span>Verificando link…</span>
                    ) : (
                      <a href={ev.url} target="_blank" rel="noopener noreferrer" aria-label={`Abrir fonte: ${ev.titlePt}`}>
                        Abrir fonte <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </Button>
                </div>
              </motion.article>
            );
          })}
        </section>

        <p className="text-[11px] text-muted-foreground italic mt-2">
          Princípio pedagógico: <strong>Elaborative Interrogation</strong> — perguntar "por quê?"
          fortalece a memória de longo prazo e a transferência para o trabalho real.
        </p>
      </DialogContent>
    </Dialog>
  );
}

export default ExplainWhyModal;
