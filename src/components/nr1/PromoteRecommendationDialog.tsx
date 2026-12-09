/**
 * PromoteRecommendationDialog — promove uma recomendação do motor a uma ação real
 * persistida na tabela nr1_action_plans (Fase C.3).
 *
 * Sempre coleta:
 *  - papel responsável (owner_role) — nunca nome
 *  - escopo funcional (owner_scope)
 *  - prazo em dias
 *  - papel validador opcional (apenas papel, nunca pessoa)
 *
 * Sucesso → toast + navega para o cartão recém-criado no board.
 */
import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2, ShieldAlert, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useNR1ActionPlans } from '@/hooks/useNR1ActionPlans';
import type { RecommendedAction } from '@/lib/recommendation/nr1PlaybookRecommendationEngine';
import { errorMessage } from '@/lib/errors';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  schoolId: string | null | undefined;
  recommendation: RecommendedAction | null;
  onCreated?: (newId: string) => void;
}

const OWNER_ROLE_OPTIONS = [
  'Direção',
  'Coordenação Pedagógica',
  'RH',
  'SESMT',
  'Médico do trabalho',
  'Psicóloga escolar',
  'Coordenação de Turno',
  'Liderança de área',
];

export function PromoteRecommendationDialog({
  open,
  onOpenChange,
  schoolId,
  recommendation,
  onCreated,
}: Props) {
  const { toast } = useToast();
  const { createFromRecommendation, isMock } = useNR1ActionPlans(schoolId);
  const [ownerRole, setOwnerRole] = useState('Coordenação Pedagógica');
  const [ownerScope, setOwnerScope] = useState('');
  const [dueInDays, setDueInDays] = useState(30);
  const [validationRole, setValidationRole] = useState('');
  const [busy, setBusy] = useState(false);

  if (!recommendation) return null;

  async function handleSubmit() {
    if (!schoolId) {
      toast({
        title: 'Escola não definida',
        description: 'Vincule seu perfil a uma escola para registrar ações.',
        variant: 'destructive',
      });
      return;
    }
    if (!ownerScope.trim()) {
      toast({ title: 'Defina o escopo (papel/turma/setor)', variant: 'destructive' });
      return;
    }
    setBusy(true);
    try {
      const newId = await createFromRecommendation({
        recommendation: recommendation!,
        ownerRole,
        ownerScope: ownerScope.trim(),
        dueInDays,
        validationRole: validationRole.trim() || undefined,
      });
      toast({
        title: 'Ação criada no plano',
        description: 'Acompanhe na aba "Plano de Ação".',
      });
      if (newId) onCreated?.(newId);
      onOpenChange(false);
      // reset
      setOwnerScope('');
      setValidationRole('');
    } catch (e) {
      toast({
        title: 'Não foi possível criar',
        description: errorMessage(e) ?? 'Verifique se você tem papel de gestor da escola.',
        variant: 'destructive',
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-base font-bold flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            Promover recomendação a ação
          </DialogTitle>
          <DialogDescription className="text-xs">
            Esta ação ficará rastreável: motor → driver → subescala → evidência.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-2">
          <div className="rounded-lg border border-border bg-card/60 p-3 space-y-1">
            <p className="text-sm font-bold text-foreground">{recommendation.title}</p>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              {recommendation.description}
            </p>
            <div className="flex gap-2 pt-1">
              <Badge variant="outline" className="text-[9px]">
                COPSOQ {recommendation.subscale}
              </Badge>
              <Badge variant="outline" className="text-[9px]">
                prio {recommendation.priority}
              </Badge>
              {recommendation.requiresHumanValidation && (
                <Badge className="bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30 text-[9px]">
                  <ShieldAlert className="h-3 w-3 mr-1" /> validação humana
                </Badge>
              )}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Papel responsável</Label>
              <Select value={ownerRole} onValueChange={setOwnerRole}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {OWNER_ROLE_OPTIONS.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Prazo (dias)</Label>
              <Input
                type="number"
                min={1}
                max={180}
                value={dueInDays}
                onChange={(e) => setDueInDays(Math.max(1, Number(e.target.value) || 30))}
                className="h-9 text-xs"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Escopo funcional</Label>
            <Input
              value={ownerScope}
              onChange={(e) => setOwnerScope(e.target.value)}
              placeholder="Ex.: Corpo docente · turno manhã"
              className="h-9 text-xs"
            />
            <p className="text-[10px] text-muted-foreground">
              Apenas papéis e grupos — nunca nomes individuais.
            </p>
          </div>

          {recommendation.requiresHumanValidation && (
            <div className="space-y-1.5">
              <Label className="text-xs">Quem valida (papel)</Label>
              <Input
                value={validationRole}
                onChange={(e) => setValidationRole(e.target.value)}
                placeholder="Ex.: SESMT · Psicóloga organizacional"
                className="h-9 text-xs"
              />
            </div>
          )}

          {isMock && (
            <p className="text-[10px] text-amber-600 dark:text-amber-400 italic">
              Esta será a primeira ação real desta escola — após criação, o board sai do modo
              exemplo.
            </p>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={busy}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} disabled={busy || !ownerScope.trim()}>
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-2" /> : null}
            Criar ação
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
