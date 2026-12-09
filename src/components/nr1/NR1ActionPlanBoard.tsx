/**
 * NR1ActionPlanBoard — Kanban premium do Plano de Ação NR-1 (Fase C.1).
 *
 * Princípios:
 *  - Mock estruturado primeiro (validar UX antes de criar tabelas)
 *  - Cada ação carrega rastreabilidade: motor → driver → subescala → evidência
 *  - Validação humana sempre destacada — nunca implícita
 *  - Sem PII de respondentes em nenhum cartão (apenas papéis e escopos)
 *
 * Quando promovermos a tabelas (Fase C.3), este componente passará a
 * consumir useNR1ActionPlans() em vez do mock — sem mudar a UI.
 */
import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import {
  ClipboardList,
  Calendar,
  ShieldAlert,
  FileCheck,
  AlertCircle,
  CheckCircle2,
  Clock,
  Target,
  Info,
  ArrowRight,
  Sparkles,
  Loader2,
} from 'lucide-react';
import {
  ACTION_STATUS_META,
  PRIORITY_META,
  summarizeActionPlan,
  type NR1ActionItem,
  type ActionStatus,
  type EvidenceKind,
} from '@/lib/nr1/actionPlanMock';
import { CONFIDENTIALITY_LABELS } from '@/lib/nr1/confidentialityCopy';
import { useNR1ActionPlans } from '@/hooks/useNR1ActionPlans';
import { useNR1ActionPlanPresence } from '@/hooks/useNR1ActionPlanPresence';
import { NR1PresenceBar } from './NR1PresenceBar';
import { errorMessage } from '@/lib/errors';

interface Props {
  schoolId?: string | null;
  /** Quando informado, destaca esse cartão (vindo do "Abrir no Plano de Ação") */
  highlightedActionId?: string;
  /** Override opcional — em testes ou quando dados reais existirem */
  items?: NR1ActionItem[];
}

const COLUMN_ORDER: ActionStatus[] = [
  'backlog',
  'planejada',
  'em_andamento',
  'evidenciada',
  'concluida',
  'blocked',
  'cancelled',
];

export function NR1ActionPlanBoard({ schoolId, highlightedActionId, items: itemsOverride }: Props) {
  const { toast } = useToast();
  const hook = useNR1ActionPlans(schoolId);
  const items = itemsOverride ?? hook.items;
  const isMock = itemsOverride ? true : hook.isMock;
  const [openItem, setOpenItem] = useState<NR1ActionItem | null>(null);
  const [pendingStatus, setPendingStatus] = useState<ActionStatus | null>(null);
  const [evidenceDraft, setEvidenceDraft] = useState<{
    kind: EvidenceKind;
    description: string;
    validatedByRole: string;
  }>({ kind: 'documento', description: '', validatedByRole: '' });
  const [busy, setBusy] = useState(false);

  const { editors, isMe } = useNR1ActionPlanPresence({
    schoolId: schoolId ?? null,
    enabled: !itemsOverride && !isMock && !!schoolId,
    onRemoteChange: () => hook.refresh(),
  });

  const summary = useMemo(() => summarizeActionPlan(items), [items]);
  const grouped = useMemo(() => {
    const map = new Map<ActionStatus, NR1ActionItem[]>();
    for (const c of COLUMN_ORDER) map.set(c, []);
    for (const it of items) map.get(it.status)?.push(it);
    return map;
  }, [items]);

  const isOverdue = (it: NR1ActionItem) =>
    it.status !== 'concluida' && new Date(it.dueAt).getTime() < Date.now();

  async function handleStatusChange(id: string, status: ActionStatus) {
    setBusy(true);
    try {
      await hook.updateStatus(id, status);
      toast({ title: 'Status atualizado', description: ACTION_STATUS_META[status].label });
      setOpenItem((prev) => (prev ? { ...prev, status } : prev));
    } catch (e) {
      // Guarda de dados (Onda 7): concluir sem evidência é rejeitado no
      // servidor, não só na UI — traduz o código técnico pra uma
      // mensagem que orienta a próxima ação em vez de expor a exceção crua.
      const description = errorMessage(e)?.includes('nr1_action_completion_requires_evidence')
        ? 'Anexe pelo menos 1 evidência antes de marcar esta ação como concluída.'
        : errorMessage(e);
      toast({ title: 'Não foi possível atualizar', description, variant: 'destructive' });
    } finally {
      setBusy(false);
      setPendingStatus(null);
    }
  }

  async function handleAddEvidence(actionId: string) {
    if (!evidenceDraft.description.trim()) {
      toast({ title: 'Descreva a evidência', variant: 'destructive' });
      return;
    }
    setBusy(true);
    try {
      await hook.addEvidence(actionId, {
        kind: evidenceDraft.kind,
        description: evidenceDraft.description.trim(),
        validatedByRole: evidenceDraft.validatedByRole.trim() || undefined,
      });
      toast({ title: 'Evidência anexada' });
      setEvidenceDraft({ kind: 'documento', description: '', validatedByRole: '' });
    } catch (e) {
      toast({ title: 'Falha ao anexar', description: errorMessage(e), variant: 'destructive' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-5"
    >
      {/* Header + KPIs */}
      <Card className="border-primary/30 bg-gradient-to-br from-primary/[0.05] via-card to-accent/[0.05]">
        <CardContent className="p-5 space-y-4">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-primary/10">
              <ClipboardList className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <h2 className="text-lg font-bold text-foreground">Plano de Ação NR-1</h2>
                {isMock ? (
                  <Badge variant="outline" className="text-[10px] border-amber-500/40 text-amber-600 dark:text-amber-400">
                    <Sparkles className="h-3 w-3 mr-1" /> exemplos · sua escola ainda não tem ações
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-[10px] border-emerald-500/40 text-emerald-600 dark:text-emerald-400">
                    persistido · {items.length} ação{items.length === 1 ? '' : 'es'}
                  </Badge>
                )}
                <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 text-[10px]">
                  {CONFIDENTIALITY_LABELS.short}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed max-w-3xl">
                Kanban rastreável: cada cartão liga um <strong>risco psicossocial</strong> (COPSOQ II) a um{' '}
                <strong>driver Playbook</strong>, a uma <strong>ação preventiva</strong> e à{' '}
                <strong>evidência esperada</strong>. Apenas papéis e escopos — nunca dados individuais.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <KpiCard
              icon={CheckCircle2}
              label="Concluídas"
              value={`${summary.completion}%`}
              hint={`${summary.byStatus.concluida}/${summary.total} ações`}
              tone="emerald"
            />
            <KpiCard
              icon={FileCheck}
              label="Cobertura de evidência"
              value={`${summary.evidenceCoverage}%`}
              hint="ações com evidência anexada"
              tone="sky"
            />
            <KpiCard
              icon={Clock}
              label="Em validação humana"
              value={String(summary.byStatus.evidenciada)}
              hint="aguardando revisão"
              tone="amber"
            />
            <KpiCard
              icon={AlertCircle}
              label="Atrasadas"
              value={String(summary.overdue)}
              hint={summary.overdue === 0 ? 'tudo no prazo' : 'revisar prioridade'}
              tone={summary.overdue === 0 ? 'emerald' : 'red'}
            />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Progresso geral do ciclo</span>
              <span className="font-semibold text-foreground">{summary.completion}%</span>
            </div>
            <Progress value={summary.completion} className="h-2" />
          </div>

          {!isMock && editors.length > 0 && (
            <NR1PresenceBar editors={editors} isMe={isMe} />
          )}
        </CardContent>
      </Card>

      {/* Kanban */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
        {COLUMN_ORDER.map((status) => {
          const meta = ACTION_STATUS_META[status];
          const columnItems = grouped.get(status) ?? [];
          return (
            <div key={status} className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-foreground">
                    {meta.label}
                  </span>
                  <Badge variant="outline" className="text-[9px]">
                    {columnItems.length}
                  </Badge>
                </div>
              </div>
              <p className="text-[10px] text-muted-foreground italic px-1 leading-tight">
                {meta.description}
              </p>
              <div className="space-y-2 min-h-[120px]">
                <AnimatePresence>
                  {columnItems.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-border bg-card/30 p-4 text-center text-[10px] text-muted-foreground">
                      vazio
                    </div>
                  ) : (
                    columnItems.map((it, i) => {
                      const overdue = isOverdue(it);
                      const isHighlighted = it.id === highlightedActionId;
                      return (
                        <motion.button
                          key={it.id}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.03 }}
                          onClick={() => setOpenItem(it)}
                          className={`w-full text-left rounded-xl border bg-card p-3 hover:border-primary/50 transition-all ${
                            isHighlighted
                              ? 'border-primary ring-2 ring-primary/30'
                              : 'border-border'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2 mb-1.5">
                            <p className="text-xs font-bold text-foreground leading-snug line-clamp-2">
                              {it.title}
                            </p>
                            <Badge
                              variant="outline"
                              className="text-[9px] shrink-0"
                              title={PRIORITY_META[it.priority].label}
                            >
                              {it.priority}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground mb-2">
                            <Target className="h-2.5 w-2.5" />
                            <span className="truncate">{it.driverName}</span>
                          </div>
                          <div className="flex items-center justify-between text-[10px]">
                            <span
                              className={`flex items-center gap-1 ${
                                overdue ? 'text-red-500 font-semibold' : 'text-muted-foreground'
                              }`}
                            >
                              <Calendar className="h-2.5 w-2.5" />
                              {formatDue(it.dueAt)}
                            </span>
                            {it.requiresHumanValidation && (
                              <ShieldAlert
                                className="h-3 w-3 text-amber-500"
                                aria-label="requer validação humana"
                              />
                            )}
                          </div>
                          {it.evidences.length > 0 && (
                            <div className="mt-1.5 flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400">
                              <FileCheck className="h-2.5 w-2.5" />
                              {it.evidences.length} evidência{it.evidences.length > 1 ? 's' : ''}
                            </div>
                          )}
                        </motion.button>
                      );
                    })
                  )}
                </AnimatePresence>
              </div>
            </div>
          );
        })}
      </div>

      {/* Transparency footer */}
      <Card className="border-dashed border-border bg-card/60">
        <CardContent className="p-4 flex items-start gap-3">
          <Info className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
          <p className="text-[11px] text-muted-foreground leading-relaxed">
            <strong className="text-foreground">Próximos passos:</strong> ações marcadas como
            "Aguarda validação" precisam de revisão por papel habilitado (SESMT, médico do trabalho
            ou psicólogo organizacional) antes de avançarem.{' '}
            {isMock ? (
              <>
                Você está vendo <strong>exemplos didáticos</strong> — abra o Centro de Comando e
                clique em "Abrir no Plano de Ação" para promover uma recomendação a uma ação real
                desta escola.
              </>
            ) : (
              <>Persistência ativa: cada mudança é gravada com rastreabilidade no banco.</>
            )}
          </p>
        </CardContent>
      </Card>

      {/* Detail dialog */}
      <Dialog open={!!openItem} onOpenChange={(o) => !o && setOpenItem(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          {openItem && (
            <>
              <DialogHeader>
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <ClipboardList className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1">
                    <DialogTitle className="text-base font-bold text-foreground">
                      {openItem.title}
                    </DialogTitle>
                    <DialogDescription className="text-xs mt-1">
                      {openItem.driverName} · COPSOQ {openItem.copsoqSubscale}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge className={`text-[10px] ${ACTION_STATUS_META[openItem.status].color}`}>
                    {ACTION_STATUS_META[openItem.status].label}
                  </Badge>
                  <Badge variant="outline" className="text-[10px]">
                    {PRIORITY_META[openItem.priority].label}
                  </Badge>
                  {openItem.requiresHumanValidation && (
                    <Badge className="bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30 text-[10px]">
                      <ShieldAlert className="h-3 w-3 mr-1" />
                      validação humana obrigatória
                    </Badge>
                  )}
                </div>

                <p className="text-sm text-muted-foreground leading-relaxed">
                  {openItem.description}
                </p>

                <div className="grid sm:grid-cols-2 gap-3">
                  <DetailField label="Owner (papel)" value={openItem.ownerRole} />
                  <DetailField label="Escopo" value={openItem.ownerScope} />
                  <DetailField label="Prazo" value={formatDue(openItem.dueAt)} />
                  {openItem.validationRole && (
                    <DetailField label="Quem valida" value={openItem.validationRole} />
                  )}
                </div>

                <div className="rounded-lg bg-secondary/50 p-3 space-y-1">
                  <div className="flex items-center gap-2">
                    <FileCheck className="h-3.5 w-3.5 text-emerald-500" />
                    <p className="text-[11px] font-semibold text-foreground">Evidência esperada</p>
                  </div>
                  <p className="text-[12px] text-muted-foreground leading-relaxed">
                    {openItem.expectedEvidence}
                  </p>
                </div>

                {openItem.evidences.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                      Evidências anexadas ({openItem.evidences.length})
                    </p>
                    <div className="space-y-2">
                      {openItem.evidences.map((ev) => (
                        <div
                          key={ev.id}
                          className="rounded-lg border border-border bg-card p-3 text-xs space-y-1"
                        >
                          <div className="flex items-center justify-between">
                            <Badge variant="outline" className="text-[9px]">
                              {ev.kind}
                            </Badge>
                            {ev.validatedByRole && (
                              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                <CheckCircle2 className="h-3 w-3" /> validado · {ev.validatedByRole}
                              </span>
                            )}
                          </div>
                          <p className="text-[12px] text-foreground">{ev.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {openItem.sourceRecommendationId && (
                  <div className="flex items-center gap-2 text-[10px] text-muted-foreground italic border-t border-border pt-3">
                    <ArrowRight className="h-3 w-3" />
                    Origem rastreável: motor de recomendação · id{' '}
                    <code className="text-foreground">{openItem.sourceRecommendationId}</code>
                  </div>
                )}

                {/* Status updater */}
                <div className="rounded-lg border border-border bg-card/60 p-3 space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                    Atualizar status
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {COLUMN_ORDER.map((s) => (
                      <Button
                        key={s}
                        size="sm"
                        variant={s === openItem.status ? 'default' : 'outline'}
                        disabled={busy || isMock || s === openItem.status}
                        onClick={() => handleStatusChange(openItem.id, s)}
                        className="h-7 text-[10px]"
                      >
                        {ACTION_STATUS_META[s].label}
                      </Button>
                    ))}
                  </div>
                  {isMock && (
                    <p className="text-[10px] text-amber-600 dark:text-amber-400 italic">
                      Exemplo somente leitura. Promova uma recomendação no Centro de Comando para
                      criar a primeira ação real.
                    </p>
                  )}
                </div>

                {/* Add evidence */}
                {!isMock && (
                  <div className="rounded-lg border border-border bg-card/60 p-3 space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                      Anexar nova evidência
                    </p>
                    <div className="grid sm:grid-cols-3 gap-2">
                      <Select
                        value={evidenceDraft.kind}
                        onValueChange={(v) =>
                          setEvidenceDraft((d) => ({ ...d, kind: v as EvidenceKind }))
                        }
                      >
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="documento">Documento</SelectItem>
                          <SelectItem value="ata">Ata</SelectItem>
                          <SelectItem value="foto">Foto</SelectItem>
                          <SelectItem value="metrica">Métrica</SelectItem>
                          <SelectItem value="observacao_humana">Observação humana</SelectItem>
                        </SelectContent>
                      </Select>
                      <input
                        type="text"
                        value={evidenceDraft.description}
                        onChange={(e) =>
                          setEvidenceDraft((d) => ({ ...d, description: e.target.value }))
                        }
                        placeholder="Descrição (sem dados pessoais)"
                        className="sm:col-span-2 h-8 px-2 text-xs rounded-md border border-input bg-background"
                      />
                      <input
                        type="text"
                        value={evidenceDraft.validatedByRole}
                        onChange={(e) =>
                          setEvidenceDraft((d) => ({ ...d, validatedByRole: e.target.value }))
                        }
                        placeholder="Quem validou (papel)"
                        className="sm:col-span-2 h-8 px-2 text-xs rounded-md border border-input bg-background"
                      />
                      <Button
                        size="sm"
                        onClick={() => handleAddEvidence(openItem.id)}
                        disabled={busy || !evidenceDraft.description.trim()}
                        className="h-8 text-xs"
                      >
                        {busy ? <Loader2 className="h-3 w-3 animate-spin" /> : 'Anexar'}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}

function KpiCard({
  icon: Icon,
  label,
  value,
  hint,
  tone,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  hint: string;
  tone: 'emerald' | 'sky' | 'amber' | 'red';
}) {
  const toneMap = {
    emerald: 'from-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    sky: 'from-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30',
    amber: 'from-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
    red: 'from-red-500/15 text-red-600 dark:text-red-400 border-red-500/30',
  } as const;
  return (
    <div
      className={`rounded-xl border bg-gradient-to-br to-card p-3 space-y-1 ${toneMap[tone]}`}
    >
      <div className="flex items-center gap-1.5">
        <Icon className="h-3.5 w-3.5" />
        <span className="text-[10px] font-semibold uppercase tracking-wide">{label}</span>
      </div>
      <p className="text-xl font-bold text-foreground">{value}</p>
      <p className="text-[10px] text-muted-foreground">{hint}</p>
    </div>
  );
}

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-card/50 p-2.5">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground mb-0.5">
        {label}
      </p>
      <p className="text-[12px] text-foreground font-medium">{value}</p>
    </div>
  );
}

function formatDue(iso: string): string {
  const d = new Date(iso);
  const diffDays = Math.round((d.getTime() - Date.now()) / 86_400_000);
  const formatted = d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
  if (diffDays < 0) return `${formatted} · ${Math.abs(diffDays)}d atrás`;
  if (diffDays === 0) return `${formatted} · hoje`;
  if (diffDays <= 30) return `${formatted} · em ${diffDays}d`;
  return formatted;
}
