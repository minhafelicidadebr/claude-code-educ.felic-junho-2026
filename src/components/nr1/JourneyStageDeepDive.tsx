/**
 * JourneyStageDeepDive — Sheet imersivo que detalha cada estágio da jornada
 * (Bem-Estar → Psicossocial → NR-1) com:
 *  - Narrativa de Ciência da Aprendizagem (I-WE-YOU + ciclo Kolb)
 *  - Fluxos operacionais passo-a-passo
 *  - Citações rastreáveis às RAGs oficiais (NR-1 MTE 2026, COPSOQ II, Playbook 2.0)
 *  - Estado vazio pedagógico quando ainda não há dados
 *
 * Comitê Interdisciplinar v3 · ToT framework · Claude 4.7
 */
import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle,
} from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from '@/components/ui/accordion';
import {
  ArrowRight, BookOpenCheck, Compass, FileText, FlaskConical, GraduationCap,
  Layers, ListChecks, Quote, Route, ShieldCheck, Sparkles, Workflow,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export type StageKey = 'bem-estar' | 'psicossocial' | 'nr1';

interface FlowStep {
  n: number;
  title: string;
  detail: string;
  artifact?: string;
}

interface Citation {
  ref: string;       // ex.: "NR-1 §1.5.4.4.1"
  source: string;    // arquivo RAG
  excerpt: string;
}

interface StageContent {
  key: StageKey;
  title: string;
  tagline: string;
  href: string;
  accent: string;
  bg: string;
  ring: string;
  pedagogy: { phase: 'I' | 'WE' | 'YOU'; label: string; text: string }[];
  flow: FlowStep[];
  artifacts: { name: string; desc: string }[];
  citations: Citation[];
  emptyStateNarrative: string;
}

const STAGE_CONTENT: Record<StageKey, StageContent> = {
  'bem-estar': {
    key: 'bem-estar',
    title: 'Bem-Estar no Trabalho',
    tagline: '12 drivers · Playbook 2.0 · Jornadas MaestrIA',
    href: '/bem-estar-trabalho',
    accent: 'text-teal-600',
    bg: 'bg-teal-500/10',
    ring: 'ring-teal-500/30',
    pedagogy: [
      { phase: 'I', label: 'Modelo (eu mostro)', text: 'MaestrIA traduz cada subescala COPSOQ II em driver gerencial: o que é, por que importa e como se manifesta na rotina escolar — com microaulas de 90s ancoradas no Playbook 2.0.' },
      { phase: 'WE', label: 'Prática guiada (nós fazemos)', text: 'Você simula conversas 1:1, reuniões de equipe e decisões de carga de trabalho em cenários reais, recebendo feedback formativo baseado em Demandas-Recursos (JD-R) e Liderança Compassiva.' },
      { phase: 'YOU', label: 'Aplicação autônoma (você faz)', text: 'Você escolhe 1 driver por ciclo, define um Implementation Intention (Gollwitzer) com sua equipe e mede o efeito na próxima onda COPSOQ — fechando o ciclo Kolb de reflexão.' },
    ],
    flow: [
      { n: 1, title: 'Leitura do COPSOQ II da sua unidade', detail: 'A MaestrIA prioriza as 3 subescalas mais críticas da sua escola (respeitando N≥5 LGPD) e traduz em drivers acionáveis para gestão.', artifact: 'copsoq-driver-map.ts' },
      { n: 2, title: 'Roteamento por driver crítico', detail: 'Engine determinístico cruza subescala COPSOQ → Driver Playbook → prática gerencial recomendada, priorizando o de maior alavancagem.', artifact: 'wellbeing-drivers-data.ts' },
      { n: 3, title: 'Microaprendizagem espaçada para gestores', detail: 'Flashcards SM-2 sobre carga de trabalho, autonomia, suporte social, reconhecimento e justiça organizacional — os 12 drivers do Playbook 2.0.', artifact: 'flashcard-bank.ts' },
      { n: 4, title: 'Loop semanal de gestão (7 etapas)', detail: 'Intenção gerencial → Conversa com equipe → Observação → Ajuste → Compartilhamento de aprendizado → Reciclo → Celebração de avanços.' },
      { n: 5, title: 'Evidência verificável → Prontidão NR-1', detail: 'Cada prática gerencial registrada vira evidência auditável que alimenta o Inventário de Riscos Psicossociais e o PGR da sua escola.' },
    ],
    artifacts: [
      { name: 'Painel de 12 Drivers Gerenciais', desc: 'Mapa visual dos drivers do Playbook 2.0, com status COPSOQ por subescala e próxima ação recomendada.' },
      { name: 'Trilhas MaestrIA para Gestores', desc: '12 caminhos pedagógicos — um por driver — combinando ciência (COPSOQ/JD-R) e prática de liderança.' },
      { name: 'Diário do Gestor', desc: 'Registro estruturado de conversas, decisões e efeitos observados — base para reflexão Kolb e evidência NR-1.' },
    ],
    citations: [
      { ref: 'Playbook 2.0 · §3 Drivers',
        source: 'docs/rag/work-wellbeing-playbook-2.0.md',
        excerpt: '12 drivers de bem-estar no trabalho organizados em 3 camadas — Indivíduo, Equipe, Sistema — operacionalizam práticas gerenciais mensuráveis.' },
      { ref: 'COPSOQ II · Manual PT',
        source: 'docs/rag/copsoq-ii-manual-pt.md',
        excerpt: 'Subescalas como Demandas Quantitativas, Influência, Apoio Social e Reconhecimento são preditoras diretas de saúde mental — e respondem a intervenções gerenciais.' },
      { ref: 'Bakker & Demerouti · JD-R Model',
        source: 'docs/rag/job-demands-resources.md',
        excerpt: 'Gestores que equilibram demandas e recursos reduzem burnout e elevam engajamento da equipe.' },
    ],
    emptyStateNarrative:
      'Gestão de bem-estar começa antes do dado. Você ainda não tem volume suficiente de COPSOQ II da sua unidade (mínimo N=5 por LGPD) para abrir o painel de drivers da sua escola — mas o aprendizado já pode começar pelo modelo. Em 5 minutos, a MaestrIA te apresenta os 12 drivers gerenciais do Playbook 2.0, mostra como cada subescala COPSOQ se traduz em prática de liderança e te guia na escolha do primeiro driver para experimentar com sua equipe esta semana. Quando os dados chegarem, você já estará lendo o COPSOQ como um instrumento de gestão — não como um relatório.',

  },
  psicossocial: {
    key: 'psicossocial',
    title: 'Gestão Psicossocial',
    tagline: 'COPSOQ II · 26 subescalas · N≥5 LGPD',
    href: '/psychosocial-dashboard',
    accent: 'text-violet-600',
    bg: 'bg-violet-500/10',
    ring: 'ring-violet-500/30',
    pedagogy: [
      { phase: 'I', label: 'Modelo (eu mostro)', text: 'Cada subescala COPSOQ II é apresentada com sua definição operacional e exemplo escolar concreto.' },
      { phase: 'WE', label: 'Prática guiada (nós fazemos)', text: 'Devolutiva agregada N≥5 com tercis (verde/amarelo/vermelho) explicados pela leitura científica.' },
      { phase: 'YOU', label: 'Aplicação autônoma (você faz)', text: 'Gestor traduz o resultado em hipóteses de causa-raiz e prioriza intervenção via matriz cruzada.' },
    ],
    flow: [
      { n: 1, title: 'Convite ao questionário', detail: 'COPSOQ II versão Curta (validada Silva et al., 2011) com consentimento LGPD explícito.' },
      { n: 2, title: 'Coleta anonimizada', detail: 'Respostas armazenadas com hash, sem PII associada às respostas brutas.' },
      { n: 3, title: 'Agregação N≥5', detail: 'RPC get_copsoq_aggregated_scores suprime qualquer recorte com menos de 5 respondentes.', artifact: 'useCopsoqAggregated.ts' },
      { n: 4, title: 'Classificação por tercis', detail: 'Verde (≤2.33) · Amarelo (2.34–3.66) · Vermelho (≥3.67) — invertendo subescalas-recurso.' },
      { n: 5, title: 'Matriz cruzada → Driver → FRPRT', detail: 'Cada subescala em risco aciona driver Playbook + FRPRT NR-1 com intervenção sugerida.', artifact: 'copsoq-playbook-matrix.md' },
    ],
    artifacts: [
      { name: 'Devolutiva por subescala', desc: 'Texto explicativo + tercil + recomendação para gestor.' },
      { name: 'Heatmap organizacional', desc: 'Visão por turma, etapa ou função, sempre com N≥5.' },
      { name: 'Relatório PDF assinado', desc: 'Hash de integridade e citações COPSOQ + NR-1.' },
    ],
    citations: [
      { ref: 'COPSOQ II · Manual PT',
        source: 'docs/rag/copsoq-ii-manual-pt.md',
        excerpt: 'Instrumento validado para avaliação de fatores psicossociais; 26 subescalas em 5 domínios.' },
      { ref: 'NR-1 §1.5.4.4.6.1',
        source: 'docs/rag/nr1-guia-mte-2026.md',
        excerpt: 'A organização deve estabelecer mecanismos formais de consulta — pesquisas com trabalhadores configuram meio válido.' },
      { ref: 'LGPD · Art. 12',
        source: 'docs/security/environment-policy.md',
        excerpt: 'Dados agregados que impeçam reidentificação não são considerados dados pessoais.' },
    ],
    emptyStateNarrative:
      'Sua escola ainda não atingiu o N≥5 obrigatório para devolutiva. Esta proteção não é burocracia — é a garantia ética de que nenhum trabalhador possa ser identificado. Convide ao menos 5 respondentes do mesmo recorte (turma/função) para liberar o heatmap e a matriz cruzada.',
  },
  nr1: {
    key: 'nr1',
    title: 'Prontidão NR-1',
    tagline: '5 motores · PGR auditável · Hierarquia de controle',
    href: '/nr1-compliance',
    accent: 'text-amber-600',
    bg: 'bg-amber-500/10',
    ring: 'ring-amber-500/30',
    pedagogy: [
      { phase: 'I', label: 'Modelo (eu mostro)', text: 'Cada motor (Identificação, Avaliação, Controle, Documentação, Vigilância) é explicado com o artigo NR-1 correspondente.' },
      { phase: 'WE', label: 'Prática guiada (nós fazemos)', text: 'Plano de Ação é construído via SMART + hierarquia de controle (evitar → eliminar → substituir → engenharia → administrativo).' },
      { phase: 'YOU', label: 'Aplicação autônoma (você faz)', text: 'Gestor publica PGR versionado com hash, e a vigilância periódica fecha o ciclo PDCA.' },
    ],
    flow: [
      { n: 1, title: 'Identificação de perigos (FRPRT)', detail: 'Cada subescala COPSOQ em vermelho vira FRPRT no Inventário.', artifact: 'NR-1 cap. 10' },
      { n: 2, title: 'Avaliação severidade × probabilidade', detail: 'Matriz 5×5 ajustada por eficácia das medidas existentes (NR-1 §11.4.4).' },
      { n: 3, title: 'Controle pela hierarquia', detail: 'Recomendações respeitam a ordem: evitar → eliminar → substituir → engenharia → administrativo. Sem "EPI psicossocial".', artifact: 'recommendationEngine.ts' },
      { n: 4, title: 'Documentação PGR', detail: 'Inventário + Plano de Ação + Critérios assinados, datados e exportáveis em PDF com hash.', artifact: 'readinessExport.ts' },
      { n: 5, title: 'Vigilância PDCA', detail: 'Pulse Sentinel e benchmark anônimo (N≥5 escolas) acionam revisão e melhoria contínua.' },
    ],
    artifacts: [
      { name: 'Inventário de Risco', desc: 'Setor × FRPRT × Severidade × Probabilidade × Eficácia.' },
      { name: 'Plano de Ação SMART', desc: 'Ação · Responsável · Prazo · Recurso · Critério de eficácia.' },
      { name: 'Cadeia de Evidências', desc: 'Hash + assinatura + log imutável para auditoria do MTE/CIPA.' },
      { name: 'Benchmark anônimo', desc: 'Percentil do seu PGR vs. rede, com N≥5 escolas.' },
    ],
    citations: [
      { ref: 'NR-1 Anexo I',
        source: 'docs/rag/nr1-guia-mte-2026.md',
        excerpt: '"Risco ocupacional é a combinação da probabilidade de ocorrer lesão ou agravo e da severidade dessa lesão."' },
      { ref: 'NR-1 §1.5.5 (Hierarquia)',
        source: 'docs/rag/nr1-guia-mte-2026.md',
        excerpt: 'Evitar > Eliminar > Substituir > Engenharia > Administrativo > EPI. Para psicossocial, EPI não existe.' },
      { ref: 'NR-1 cap. 13 (PGR)',
        source: 'docs/rag/nr1-guia-mte-2026.md',
        excerpt: 'PGR deve conter Documento de Critérios, Inventário e Plano de Ação assinados e disponíveis.' },
      { ref: 'Matriz Cruzada',
        source: 'docs/rag/copsoq-playbook-matrix.md',
        excerpt: 'Fonte única de verdade para mapear subescala COPSOQ → Driver Playbook → FRPRT NR-1.' },
    ],
    emptyStateNarrative:
      'O motor de prontidão NR-1 ainda não tem dados COPSOQ suficientes para gerar Inventário automático. Enquanto isso, você já pode estudar a metodologia: hierarquia de controle, ciclo PDCA e estrutura obrigatória do PGR estão documentadas abaixo com citações rastreáveis ao Manual SIT/MTE 2026.',
  },
};

interface Props {
  stage: StageKey | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  hasData?: boolean;
}

export function JourneyStageDeepDive({ stage, open, onOpenChange, hasData = false }: Props) {
  const navigate = useNavigate();
  const content = useMemo(() => (stage ? STAGE_CONTENT[stage] : null), [stage]);

  if (!content) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-2xl lg:max-w-3xl p-0 overflow-hidden"
      >
        <div className={`px-6 pt-6 pb-4 border-b border-border bg-gradient-to-br from-card via-card to-muted/30`}>
          <SheetHeader className="space-y-2 text-left">
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl ${content.bg} ring-1 ${content.ring}`}>
                <Workflow className={`h-5 w-5 ${content.accent}`} />
              </div>
              <div className="flex-1 min-w-0">
                <SheetTitle className="text-xl font-bold">{content.title}</SheetTitle>
                <SheetDescription className="text-xs">{content.tagline}</SheetDescription>
              </div>
              {!hasData && (
                <Badge variant="outline" className="text-[10px] gap-1 shrink-0">
                  <GraduationCap className="h-3 w-3" /> Modo aprendizagem
                </Badge>
              )}
            </div>
          </SheetHeader>
        </div>

        <ScrollArea className="h-[calc(100vh-180px)]">
          <div className="px-6 py-5 space-y-5">
            {/* Empty-state pedagogical narrative */}
            {!hasData && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className="border-dashed border-primary/40 bg-primary/[0.03]">
                  <CardContent className="p-4 flex gap-3">
                    <Sparkles className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-foreground">Antes do dado, a metodologia</p>
                      <p className="text-[12px] text-muted-foreground leading-relaxed">
                        {content.emptyStateNarrative}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            <Tabs defaultValue="pedagogia" className="w-full">
              <TabsList className="grid grid-cols-4 w-full h-auto">
                <TabsTrigger value="pedagogia" className="text-[11px] gap-1 py-2">
                  <BookOpenCheck className="h-3 w-3" /> Pedagogia
                </TabsTrigger>
                <TabsTrigger value="fluxo" className="text-[11px] gap-1 py-2">
                  <Route className="h-3 w-3" /> Fluxo
                </TabsTrigger>
                <TabsTrigger value="artefatos" className="text-[11px] gap-1 py-2">
                  <Layers className="h-3 w-3" /> Artefatos
                </TabsTrigger>
                <TabsTrigger value="fontes" className="text-[11px] gap-1 py-2">
                  <Quote className="h-3 w-3" /> Fontes
                </TabsTrigger>
              </TabsList>

              {/* PEDAGOGIA — I/WE/YOU */}
              <TabsContent value="pedagogia" className="mt-4 space-y-3">
                <p className="text-[11px] text-muted-foreground italic flex items-center gap-1.5">
                  <FlaskConical className="h-3 w-3" />
                  Sequência instrucional I-WE-YOU (Fisher & Frey) + ciclo Kolb.
                </p>
                {content.pedagogy.map((p, i) => (
                  <motion.div
                    key={p.phase}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <Card className="border-border">
                      <CardContent className="p-4 flex gap-3">
                        <div className={`h-9 w-9 rounded-lg ${content.bg} ${content.accent} font-bold text-sm flex items-center justify-center shrink-0`}>
                          {p.phase}
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-foreground">{p.label}</p>
                          <p className="text-[12px] text-muted-foreground leading-relaxed">{p.text}</p>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </TabsContent>

              {/* FLUXO OPERACIONAL */}
              <TabsContent value="fluxo" className="mt-4">
                <ol className="relative border-l border-border ml-3 space-y-4">
                  {content.flow.map((s, i) => (
                    <motion.li
                      key={s.n}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04 }}
                      className="pl-5 relative"
                    >
                      <span className={`absolute -left-[13px] top-0 h-6 w-6 rounded-full ${content.bg} ${content.accent} text-[11px] font-bold flex items-center justify-center ring-2 ring-background`}>
                        {s.n}
                      </span>
                      <p className="text-xs font-bold text-foreground">{s.title}</p>
                      <p className="text-[12px] text-muted-foreground leading-relaxed mt-0.5">{s.detail}</p>
                      {s.artifact && (
                        <Badge variant="outline" className="mt-1.5 text-[9px] gap-1">
                          <FileText className="h-2.5 w-2.5" /> {s.artifact}
                        </Badge>
                      )}
                    </motion.li>
                  ))}
                </ol>
              </TabsContent>

              {/* ARTEFATOS GERADOS */}
              <TabsContent value="artefatos" className="mt-4 space-y-2">
                {content.artifacts.map((a, i) => (
                  <Card key={i} className="border-border">
                    <CardContent className="p-3 flex items-start gap-3">
                      <ListChecks className={`h-4 w-4 ${content.accent} mt-0.5 shrink-0`} />
                      <div>
                        <p className="text-xs font-bold text-foreground">{a.name}</p>
                        <p className="text-[11px] text-muted-foreground leading-relaxed">{a.desc}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>

              {/* FONTES RASTREÁVEIS */}
              <TabsContent value="fontes" className="mt-4">
                <p className="text-[11px] text-muted-foreground italic mb-3 flex items-center gap-1.5">
                  <ShieldCheck className="h-3 w-3" />
                  Cada decisão do motor é auditável e referenciada à base normativa.
                </p>
                <Accordion type="single" collapsible className="w-full">
                  {content.citations.map((c, i) => (
                    <AccordionItem key={i} value={`c-${i}`} className="border-border">
                      <AccordionTrigger className="text-xs font-bold hover:no-underline py-3">
                        <span className="flex items-center gap-2 text-left">
                          <Badge variant="outline" className="text-[9px] shrink-0">{c.ref}</Badge>
                          <span className="text-muted-foreground font-normal text-[11px] truncate">
                            {c.source.split('/').pop()}
                          </span>
                        </span>
                      </AccordionTrigger>
                      <AccordionContent>
                        <blockquote className="border-l-2 border-primary/40 pl-3 text-[12px] text-muted-foreground italic leading-relaxed">
                          "{c.excerpt}"
                        </blockquote>
                        <p className="text-[10px] text-muted-foreground/70 mt-2 font-mono">
                          {c.source}
                        </p>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </TabsContent>
            </Tabs>
          </div>
        </ScrollArea>

        <div className="px-6 py-4 border-t border-border bg-card flex items-center justify-between gap-3">
          <p className="text-[10px] text-muted-foreground flex items-center gap-1">
            <Compass className="h-3 w-3" />
            Estágio {content.key === 'bem-estar' ? '1' : content.key === 'psicossocial' ? '2' : '3'} de 3 da jornada NR-1.
          </p>
          <Button
            size="sm"
            onClick={() => { onOpenChange(false); navigate(content.href); }}
            className="gap-1.5"
          >
            Abrir {content.title} <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default JourneyStageDeepDive;
