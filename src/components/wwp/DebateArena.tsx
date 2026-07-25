/**
 * X3-DEBATE · Arena de Debate Socrático
 * Ciência: Argumentation (Toulmin, 1958) — Claim, Grounds, Warrant, Backing, Qualifier, Rebuttal
 * Pedagogia: argument mapping ativa pensamento crítico e calibra confiança epistêmica.
 */
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessagesSquare, X, ArrowLeftCircle, ArrowRightCircle, ArrowLeft,
  ChevronRight, Sparkles, Check,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import type { WWPDriver } from '@/lib/wwp/drivers';

type Stance = 'a' | 'b' | null;

type Debate = {
  question: string;
  optionA: string;
  optionB: string;
};

const DEBATES: Record<string, Debate> = {
  management:        { question: 'Em equipes maduras, líder deve dar mais autonomia ou estruturar mais clareza?', optionA: 'Mais autonomia', optionB: 'Mais clareza estruturada' },
  trust:             { question: 'Confiança se constrói melhor com transparência radical ou com competência demonstrada?', optionA: 'Transparência radical', optionB: 'Competência demonstrada' },
  stress:            { question: 'Para reduzir burnout, é mais eficaz ensinar resiliência individual ou redesenhar o trabalho?', optionA: 'Resiliência individual', optionB: 'Redesenhar o trabalho' },
  support:           { question: 'Apoio mais valioso vem da liderança ou dos pares?', optionA: 'Liderança', optionB: 'Pares' },
  energy:            { question: 'Produtividade sustentável vem de mais foco profundo ou de mais pausas frequentes?', optionA: 'Foco profundo', optionB: 'Pausas frequentes' },
  inclusion_belonging:{ question: 'Inclusão se acelera mais com cotas explícitas ou com mudança cultural orgânica?', optionA: 'Cotas explícitas', optionB: 'Mudança cultural' },
  compensation:      { question: 'O que mais retém talento: salário acima do mercado ou justiça procedural transparente?', optionA: 'Salário acima do mercado', optionB: 'Justiça procedural' },
  flexibility:       { question: 'Trabalho híbrido: melhor com regras fixas (3+2) ou com autonomia total da equipe?', optionA: 'Regras fixas', optionB: 'Autonomia da equipe' },
  learning:          { question: 'Aprendizagem corporativa acelera mais com cursos formais ou com prática deliberada no trabalho?', optionA: 'Cursos formais', optionB: 'Prática deliberada' },
  purpose:           { question: 'Sentido emerge mais de redesenhar o trabalho ou de reframing cognitivo?', optionA: 'Redesenhar o trabalho', optionB: 'Reframing cognitivo' },
  appreciation:      { question: 'Reconhecimento eficaz é mais público (palco) ou mais privado e específico?', optionA: 'Público', optionB: 'Privado e específico' },
  achievement:       { question: 'Motivação dura: vem de metas ambiciosas (BHAGs) ou de small wins constantes?', optionA: 'Metas ambiciosas (BHAGs)', optionB: 'Small wins constantes' },
};

type Stage = 'pick' | 'build' | 'rebut' | 'meta';

export function DebateArena({
  driver,
  onComplete,
  onCancel,
}: {
  driver: WWPDriver;
  onComplete: (quality: number) => void;
  onCancel: () => void;
}) {
  const debate = DEBATES[driver.slug] ?? DEBATES.management;
  const [stage, setStage] = useState<Stage>('pick');
  const [stance, setStance] = useState<Stance>(null);
  const [confidenceBefore, setConfidenceBefore] = useState([60]);
  const [confidenceAfter, setConfidenceAfter] = useState([60]);

  // Toulmin
  const [claim, setClaim] = useState('');
  const [grounds, setGrounds] = useState('');     // dados/evidências
  const [warrant, setWarrant] = useState('');     // conexão lógica
  const [qualifier, setQualifier] = useState(''); // "provavelmente", "em contextos X"
  const [rebuttal, setRebuttal] = useState('');   // contraponto + resposta
  const [reflection, setReflection] = useState('');

  const yourSide = stance === 'a' ? debate.optionA : debate.optionB;
  const otherSide = stance === 'a' ? debate.optionB : debate.optionA;

  function pick(s: Stance) { setStance(s); setStage('build'); }

  function rubric(): { score: number; flags: string[] } {
    const flags: string[] = [];
    let score = 0;
    if (claim.length >= 20) score += 15; else flags.push('Claim muito breve');
    if (grounds.length >= 30) score += 25; else flags.push('Faltam dados/evidências');
    if (warrant.length >= 20) score += 20; else flags.push('Conexão lógica fraca (warrant)');
    if (qualifier.length >= 8) score += 10; else flags.push('Adicione qualifier (limites da afirmação)');
    if (rebuttal.length >= 30) score += 25; else flags.push('Engaje com o contraponto');
    if (reflection.length >= 20) score += 5;
    return { score: Math.min(100, score), flags };
  }

  function finish() {
    const r = rubric();
    onComplete(r.score);
  }

  const r = rubric();
  const movedConf = Math.abs(confidenceAfter[0] - confidenceBefore[0]);

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-card to-amber-500/5">
      <CardContent className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <Badge variant="outline" className="text-[10px]">
            <MessagesSquare className="h-3 w-3 mr-1" /> Argumentação · Toulmin (1958)
          </Badge>
          <Button variant="ghost" size="sm" onClick={onCancel} className="text-xs h-7">
            <X className="h-3 w-3 mr-1" /> Sair
          </Button>
        </div>

        <div>
          <h3 className="text-base font-semibold text-foreground">Arena Socrática · {driver.name}</h3>
          <p className="text-xs text-muted-foreground italic">
            Argumentar com estrutura (claim · grounds · warrant · qualifier · rebuttal) ativa pensamento crítico —
            não há resposta "certa", há resposta <strong>bem fundamentada</strong>.
          </p>
        </div>

        <AnimatePresence mode="wait">
          {/* ── 1. Escolha de lado + confiança inicial */}
          {stage === 'pick' && (
            <motion.div key="pick" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-3">
              <Card className="border-amber-500/30 bg-amber-500/5">
                <CardContent className="p-4">
                  <p className="text-[10px] uppercase font-bold text-amber-700 dark:text-amber-400 tracking-wider mb-1">A questão</p>
                  <p className="text-base font-semibold text-foreground">{debate.question}</p>
                </CardContent>
              </Card>

              <div>
                <p className="text-xs font-bold text-foreground mb-2">Antes de argumentar — qual sua intuição?</p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => pick('a')}
                    className="p-3 rounded-lg border-2 border-border hover:border-primary hover:bg-primary/5 transition-all text-left"
                  >
                    <ArrowLeftCircle className="h-4 w-4 text-primary mb-1" />
                    <p className="text-sm font-bold text-foreground">{debate.optionA}</p>
                  </button>
                  <button
                    onClick={() => pick('b')}
                    className="p-3 rounded-lg border-2 border-border hover:border-primary hover:bg-primary/5 transition-all text-left"
                  >
                    <ArrowRightCircle className="h-4 w-4 text-primary mb-1" />
                    <p className="text-sm font-bold text-foreground">{debate.optionB}</p>
                  </button>
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1.5">
                  <p className="text-[11px] font-bold text-foreground">Confiança inicial</p>
                  <span className="text-[11px] font-bold text-primary">{confidenceBefore[0]}%</span>
                </div>
                <Slider value={confidenceBefore} onValueChange={setConfidenceBefore} min={0} max={100} step={5} />
              </div>
            </motion.div>
          )}

          {/* ── 2. Construção do argumento (Toulmin) */}
          {stage === 'build' && stance && (
            <motion.div key="build" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-3">
              <div className="flex items-center justify-between">
                <Badge variant="default" className="text-[11px]">
                  Você defende: <strong className="ml-1">{yourSide}</strong>
                </Badge>
                <span className="text-[10px] text-muted-foreground">Confiança: {confidenceBefore[0]}%</span>
              </div>

              <ToulminField
                label="🎯 Claim · sua tese (1 frase)"
                hint='ex.: "Em equipes maduras, autonomia gera mais aprendizagem do que clareza prescritiva."'
                value={claim} onChange={setClaim}
                ok={claim.length >= 20}
              />
              <ToulminField
                label="📊 Grounds · dados/evidências que sustentam"
                hint="ex.: estudo de Edmondson 2018, métricas internas, observação direta…"
                value={grounds} onChange={setGrounds} multiline
                ok={grounds.length >= 30}
              />
              <ToulminField
                label="🔗 Warrant · por que esses dados sustentam o claim?"
                hint='ex.: "porque autonomia ativa motivação intrínseca (Deci & Ryan), e motivação intrínseca prediz aprendizagem profunda."'
                value={warrant} onChange={setWarrant} multiline
                ok={warrant.length >= 20}
              />
              <ToulminField
                label="⚖️ Qualifier · em que condições isto NÃO vale?"
                hint='ex.: "exceto em equipes em formação ou em crise"'
                value={qualifier} onChange={setQualifier}
                ok={qualifier.length >= 8}
              />

              <div className="flex justify-between pt-1">
                <Button variant="ghost" size="sm" onClick={() => setStage('pick')}>
                  <ArrowLeft className="h-3 w-3 mr-1" /> Voltar
                </Button>
                <Button size="sm" onClick={() => setStage('rebut')} disabled={!claim || !grounds || !warrant}>
                  Próximo: enfrentar contraponto <ChevronRight className="h-3 w-3 ml-1" />
                </Button>
              </div>
            </motion.div>
          )}

          {/* ── 3. Rebuttal */}
          {stage === 'rebut' && (
            <motion.div key="rebut" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-3">
              <Card className="border-rose-500/30 bg-rose-500/5">
                <CardContent className="p-3">
                  <p className="text-[10px] uppercase font-bold text-rose-700 dark:text-rose-400 tracking-wider mb-1">
                    🥊 Devil's advocate
                  </p>
                  <p className="text-sm text-foreground">
                    O outro lado diria: <strong>"{otherSide}"</strong> é melhor porque…
                  </p>
                  <p className="text-xs text-muted-foreground italic mt-1">
                    Apresente o melhor argumento contrário (steelman) e <strong>responda a ele</strong> — não enfraqueça
                    o oponente para vencer.
                  </p>
                </CardContent>
              </Card>

              <ToulminField
                label="Contraponto + sua resposta"
                hint='Estrutura: "Alguém poderia argumentar X. Reconheço que Y. Mas Z, porque…"'
                value={rebuttal} onChange={setRebuttal} multiline
                ok={rebuttal.length >= 30}
              />

              <div className="flex justify-between pt-1">
                <Button variant="ghost" size="sm" onClick={() => setStage('build')}>
                  <ArrowLeft className="h-3 w-3 mr-1" /> Voltar
                </Button>
                <Button size="sm" onClick={() => setStage('meta')} disabled={rebuttal.length < 30}>
                  Próximo: metacognição <ChevronRight className="h-3 w-3 ml-1" />
                </Button>
              </div>
            </motion.div>
          )}

          {/* ── 4. Meta + rubrica + recalibração */}
          {stage === 'meta' && (
            <motion.div key="meta" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-3">
              {/* Rubrica viva */}
              <Card className="border-primary/30">
                <CardContent className="p-3">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs font-bold text-foreground">📏 Rubrica de qualidade argumentativa</p>
                    <Badge variant={r.score >= 70 ? 'default' : 'outline'} className="text-[10px]">
                      {r.score}/100
                    </Badge>
                  </div>
                  <div className="h-1.5 bg-muted rounded overflow-hidden mb-2">
                    <motion.div
                      initial={{ width: 0 }} animate={{ width: `${r.score}%` }}
                      className={`h-full ${r.score >= 80 ? 'bg-emerald-500' : r.score >= 60 ? 'bg-amber-500' : 'bg-rose-500'}`}
                    />
                  </div>
                  {r.flags.length > 0 && (
                    <ul className="text-[10px] text-muted-foreground space-y-0.5">
                      {r.flags.map((f) => (
                        <li key={f}>⚠ {f}</li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>

              {/* Recalibração de confiança */}
              <Card>
                <CardContent className="p-3 space-y-2">
                  <p className="text-xs font-bold text-foreground">🎚️ Recalibre sua confiança</p>
                  <p className="text-[11px] text-muted-foreground italic">
                    Após argumentar dos dois lados, sua confiança mudou? Mudar é sinal de pensamento crítico — não de fraqueza.
                  </p>
                  <div>
                    <div className="flex justify-between text-[10px] mb-1">
                      <span>Antes: <strong>{confidenceBefore[0]}%</strong></span>
                      <span>Agora: <strong className="text-primary">{confidenceAfter[0]}%</strong></span>
                    </div>
                    <Slider value={confidenceAfter} onValueChange={setConfidenceAfter} min={0} max={100} step={5} />
                  </div>
                  {movedConf >= 10 && (
                    <p className="text-[10px] text-emerald-600 italic">
                      ✓ Movimento epistêmico de {movedConf} pontos — atualizar crenças é um músculo.
                    </p>
                  )}
                </CardContent>
              </Card>

              <Textarea
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                placeholder="O que você descobriu argumentando? Qual o ponto mais forte do outro lado?"
                className="min-h-[60px] text-sm"
              />

              <div className="flex justify-between pt-1">
                <Button variant="ghost" size="sm" onClick={() => setStage('rebut')}>
                  <ArrowLeft className="h-3 w-3 mr-1" /> Voltar
                </Button>
                <Button size="sm" onClick={finish} disabled={r.score < 50}>
                  <Sparkles className="h-3.5 w-3.5 mr-1.5" /> Concluir debate · {r.score} pts
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}

function ToulminField({
  label, hint, value, onChange, multiline, ok,
}: {
  label: string; hint: string; value: string; onChange: (v: string) => void;
  multiline?: boolean; ok: boolean;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label className="text-[11px] font-bold text-foreground">{label}</label>
        {ok && <Check className="h-3 w-3 text-emerald-600" />}
      </div>
      {multiline ? (
        <Textarea
          value={value} onChange={(e) => onChange(e.target.value)}
          placeholder={hint}
          className="min-h-[60px] text-sm"
        />
      ) : (
        <input
          value={value} onChange={(e) => onChange(e.target.value)}
          placeholder={hint}
          className="w-full px-3 py-2 text-sm bg-card border border-border rounded-md focus:border-primary outline-none"
        />
      )}
    </div>
  );
}
