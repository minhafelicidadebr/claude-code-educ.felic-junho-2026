import React, { useEffect, useState } from 'react';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate, Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  CheckCircle2, Circle, Loader2, School, Users, Layers,
  Megaphone, PartyPopper, ArrowRight,
} from 'lucide-react';
import { resolveNextActionCopy } from '@/lib/onboarding/next-action-copy';

// Plano Master Plus, Onda 4 — "primeiro valor": um painel simples que
// reflete o ESTADO REAL do servidor (get_onboarding_progress), nunca
// uma barra de progresso calculada no cliente. Não é mais um dashboard
// amplo — é só "onde estou" + "qual é o próximo passo".

interface OnboardingProgress {
  school_id: string;
  identity_configured: boolean;
  admin_linked: boolean;
  members_added: boolean;
  first_unit_created: boolean;
  first_campaign_configured: boolean;
  first_campaign_published: boolean;
  first_result_eligible: boolean;
  response_count: number;
  completed: boolean;
  next_action: string;
  error?: string;
}

const CHECKLIST: Array<{ key: keyof OnboardingProgress; label: string; icon: React.ElementType }> = [
  { key: 'identity_configured', label: 'Identidade da escola', icon: School },
  { key: 'first_unit_created', label: 'Primeira turma criada', icon: Layers },
  { key: 'members_added', label: 'Professores ou alunos adicionados', icon: Users },
  { key: 'first_campaign_published', label: 'Participando da temporada ativa', icon: Megaphone },
];

const LancamentoEscola = () => {
  const { user } = useSupabaseAuth();
  const navigate = useNavigate();
  const [progress, setProgress] = useState<OnboardingProgress | null | undefined>(undefined);

  useEffect(() => {
    if (!user?.schoolId) { setProgress(null); return; }
    (supabase as any)
      .rpc('get_onboarding_progress', { p_school_id: user.schoolId })
      .then(({ data, error }: { data: OnboardingProgress | null; error: unknown }) => {
        if (error || !data || data.error) { setProgress(null); return; }
        setProgress(data);
      });
  }, [user?.schoolId]);

  if (!user?.schoolId) {
    return (
      <div className="p-4 md:p-6 max-w-2xl mx-auto">
        <Card>
          <CardContent className="p-6 text-center space-y-3">
            <School className="h-10 w-10 mx-auto text-muted-foreground" />
            <h2 className="text-lg font-bold text-foreground">Sua escola ainda não foi configurada</h2>
            <p className="text-sm text-muted-foreground">Comece pelo passo de identidade da instituição.</p>
            <Button onClick={() => navigate('/setup/escola')} className="gap-2">
              Configurar escola <ArrowRight className="h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (progress === undefined) {
    return (
      <div className="p-4 md:p-6 max-w-2xl mx-auto flex items-center justify-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (progress === null) {
    return (
      <div className="p-4 md:p-6 max-w-2xl mx-auto">
        <Card>
          <CardContent className="p-6 text-center space-y-3">
            <p className="text-sm text-muted-foreground">Não foi possível carregar o status da ativação agora.</p>
            <Button variant="outline" onClick={() => window.location.reload()}>Tentar novamente</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const next = resolveNextActionCopy(progress.next_action);

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-6">
      <header className="space-y-1">
        <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
          {progress.completed ? <PartyPopper className="h-5 w-5 text-primary" /> : <School className="h-5 w-5 text-primary" />}
          Ativação da sua escola
        </h1>
        <p className="text-sm text-muted-foreground">Acompanhe o que já foi feito e o que falta para o primeiro resultado.</p>
      </header>

      <Card>
        <CardContent className="p-5 space-y-3">
          {CHECKLIST.map(({ key, label, icon: Icon }) => {
            const done = Boolean(progress[key]);
            return (
              <div key={key} className="flex items-center gap-3">
                {done ? <CheckCircle2 className="h-5 w-5 text-primary shrink-0" /> : <Circle className="h-5 w-5 text-muted-foreground shrink-0" />}
                <Icon className="h-4 w-4 text-muted-foreground shrink-0" />
                <span className={done ? 'text-foreground text-sm' : 'text-muted-foreground text-sm'}>{label}</span>
              </div>
            );
          })}
          <div className="flex items-center gap-3 pt-1 border-t border-border">
            {progress.first_result_eligible ? <CheckCircle2 className="h-5 w-5 text-primary shrink-0" /> : <Circle className="h-5 w-5 text-muted-foreground shrink-0" />}
            <span className="text-sm text-muted-foreground">
              {progress.response_count} resposta{progress.response_count === 1 ? '' : 's'} registrada(s)
              {!progress.first_result_eligible && ' · mínimo de 5 para resultado agregado'}
            </span>
          </div>
        </CardContent>
      </Card>

      <Card className="border-primary/30">
        <CardContent className="p-5 space-y-3">
          <h2 className="font-semibold text-foreground">{next.title}</h2>
          <p className="text-sm text-muted-foreground">{next.description}</p>
          <Button asChild className="gap-2">
            <Link to={next.to}>{next.cta} <ArrowRight className="h-4 w-4" /></Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default LancamentoEscola;
