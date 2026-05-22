/**
 * NR1JourneyConnector — Painel de navegação que conecta
 * Bem-Estar no Trabalho ↔ Gestão Psicossocial ↔ NR-1 Compliance.
 *
 * Cada CTA agora abre um Sheet imersivo (JourneyStageDeepDive) com:
 *  - Narrativa de Ciência da Aprendizagem (I-WE-YOU + Kolb)
 *  - Fluxos operacionais passo-a-passo
 *  - Citações rastreáveis às RAGs (NR-1 MTE 2026, COPSOQ II, Playbook 2.0)
 *  - Estado vazio pedagógico quando ainda não há dados
 *
 * Fase B.1 · Comitê Interdisciplinar v3.
 */
import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Compass, ArrowRight, BrainCircuit, ShieldCheck, Sparkles, Workflow } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { JourneyStageDeepDive, type StageKey } from './JourneyStageDeepDive';

const STAGES: ReadonlyArray<{
  key: StageKey;
  title: string;
  desc: string;
  href: string;
  icon: typeof Sparkles;
  color: string;
  bg: string;
}> = [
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
];

interface Props {
  currentStage?: StageKey;
  /** Mapa opcional indicando se cada estágio já possui dados reais. */
  stageHasData?: Partial<Record<StageKey, boolean>>;
}

export function NR1JourneyConnector({ currentStage = 'nr1', stageHasData }: Props) {
  const navigate = useNavigate();
  const [openStage, setOpenStage] = useState<StageKey | null>(null);

  return (
    <>
      <Card className="border-primary/20 bg-gradient-to-br from-primary/[0.03] via-card to-accent/[0.03]">
        <CardContent className="p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <Compass className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-bold text-foreground">Como esta jornada se conecta</h3>
            </div>
            <Badge variant="outline" className="text-[10px] gap-1">
              <Workflow className="h-3 w-3" /> clique em um estágio para explorar o fluxo
            </Badge>
          </div>

          <div className="grid md:grid-cols-3 gap-3">
            {STAGES.map((s, i) => {
              const Icon = s.icon;
              const isCurrent = s.key === currentStage;
              const hasData = stageHasData?.[s.key] ?? false;

              return (
                <div key={s.key} className="relative">
                  <Card
                    role="button"
                    tabIndex={0}
                    onClick={() => setOpenStage(s.key)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setOpenStage(s.key);
                      }
                    }}
                    className={`bg-card border h-full cursor-pointer transition-all hover:shadow-md hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                      isCurrent ? 'border-primary/50 ring-1 ring-primary/30' : 'border-border'
                    }`}
                    aria-label={`Abrir fluxo operacional de ${s.title}`}
                  >
                    <CardContent className="p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className={`p-2 rounded-lg ${s.bg}`}>
                          <Icon className={`h-4 w-4 ${s.color}`} />
                        </div>
                        <div className="flex items-center gap-1">
                          {isCurrent && (
                            <Badge className="bg-primary/15 text-primary border-primary/30 text-[9px]">
                              você está aqui
                            </Badge>
                          )}
                          {!hasData && (
                            <Badge variant="outline" className="text-[9px]">
                              modo aprendizagem
                            </Badge>
                          )}
                        </div>
                      </div>
                      <p className="text-xs font-bold text-foreground">{s.title}</p>
                      <p className="text-[11px] text-muted-foreground leading-relaxed">{s.desc}</p>

                      <div className="flex items-center gap-1 pt-1">
                        <Button
                          variant="default"
                          size="sm"
                          className="text-[11px] h-7 px-2 gap-1"
                          onClick={(e) => { e.stopPropagation(); setOpenStage(s.key); }}
                        >
                          <Workflow className="h-3 w-3" /> Explorar fluxo
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-[11px] h-7 px-2"
                          onClick={(e) => { e.stopPropagation(); navigate(s.href); }}
                          disabled={isCurrent}
                          aria-label={`Ir para ${s.title}`}
                        >
                          {isCurrent ? 'aqui' : 'ir'} <ArrowRight className="h-3 w-3 ml-1" />
                        </Button>
                      </div>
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
            Sem dados ainda? Os fluxos abrem em <strong>modo aprendizagem</strong> com metodologia e fontes RAG.
          </p>
        </CardContent>
      </Card>

      <JourneyStageDeepDive
        stage={openStage}
        open={openStage !== null}
        onOpenChange={(o) => { if (!o) setOpenStage(null); }}
        hasData={openStage ? (stageHasData?.[openStage] ?? false) : false}
      />
    </>
  );
}
