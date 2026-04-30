/**
 * NR1JourneyConnector — pequeno painel de navegação que mostra como
 * Bem-Estar no Trabalho ↔ Gestão Psicossocial ↔ NR-1 Compliance se conectam,
 * com o status atual do usuário em cada um. Fase B.1.
 */
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Compass, ArrowRight, BrainCircuit, ShieldCheck, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const STAGES = [
  {
    key: 'bem-estar',
    title: 'Bem-Estar no Trabalho',
    desc: '12 caminhos, jornadas pedagógicas e MaestrIA.',
    href: '/bem-estar-trabalho',
    icon: Sparkles,
    color: 'text-teal-600',
    bg: 'bg-teal-500/10',
  },
  {
    key: 'psicossocial',
    title: 'Gestão Psicossocial',
    desc: 'Diagnóstico COPSOQ II e leitura por subescala.',
    href: '/psychosocial-dashboard',
    icon: BrainCircuit,
    color: 'text-violet-600',
    bg: 'bg-violet-500/10',
  },
  {
    key: 'nr1',
    title: 'Prontidão NR-1',
    desc: '5 motores, plano de ação e evidências.',
    href: '/nr1-compliance',
    icon: ShieldCheck,
    color: 'text-amber-600',
    bg: 'bg-amber-500/10',
  },
] as const;

export function NR1JourneyConnector({ currentStage = 'nr1' }: { currentStage?: string }) {
  const navigate = useNavigate();

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/[0.03] via-card to-accent/[0.03]">
      <CardContent className="p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Compass className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-bold text-foreground">Como esta jornada se conecta</h3>
        </div>
        <div className="grid md:grid-cols-3 gap-3">
          {STAGES.map((s, i) => {
            const Icon = s.icon;
            const isCurrent = s.key === currentStage;
            return (
              <div key={s.key} className="relative">
                <Card
                  className={`bg-card border ${
                    isCurrent ? 'border-primary/50 ring-1 ring-primary/30' : 'border-border'
                  } h-full`}
                >
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-center gap-2">
                      <div className={`p-2 rounded-lg ${s.bg}`}>
                        <Icon className={`h-4 w-4 ${s.color}`} />
                      </div>
                      {isCurrent && (
                        <Badge className="bg-primary/15 text-primary border-primary/30 text-[9px]">
                          você está aqui
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs font-bold text-foreground">{s.title}</p>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">{s.desc}</p>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-[11px] h-7 px-2"
                      onClick={() => navigate(s.href)}
                      disabled={isCurrent}
                    >
                      {isCurrent ? 'aqui' : 'ir'} <ArrowRight className="h-3 w-3 ml-1" />
                    </Button>
                  </CardContent>
                </Card>
                {i < STAGES.length - 1 && (
                  <ArrowRight className="hidden md:block absolute top-1/2 -right-2 h-4 w-4 text-muted-foreground/40 -translate-y-1/2" />
                )}
              </div>
            );
          })}
        </div>
        <p className="text-[11px] text-muted-foreground italic">
          Cada estágio alimenta o próximo: aprendizagem ⟶ medição ⟶ plano de ação rastreável.
        </p>
      </CardContent>
    </Card>
  );
}
