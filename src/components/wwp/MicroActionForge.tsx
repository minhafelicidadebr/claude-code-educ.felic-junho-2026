/**
 * D4-EVIDENCE · Forja de Micro-Ação (Implementation Intentions + Evidence Explorer)
 * Combina Gollwitzer (se-então) com curadoria de evidência por driver.
 */
import { useState } from 'react';
import { motion } from 'framer-motion';
import * as Lucide from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import { getEvidenceByDriver } from '@/lib/wwp/evidence-catalog';
import type { WWPDriver } from '@/lib/wwp/drivers';

const TRIGGER_TEMPLATES = [
  'segunda-feira de manhã',
  'antes de uma reunião difícil',
  'quando eu sentir sobrecarga',
  'no final do expediente',
  'em um 1:1 com a equipe',
];

export function MicroActionForge({
  driver,
  onComplete,
  onCancel,
}: {
  driver: WWPDriver;
  onComplete: (quality: number) => void;
  onCancel: () => void;
}) {
  const evidences = getEvidenceByDriver(driver.slug).slice(0, 4);
  const [trigger, setTrigger] = useState('');
  const [action, setAction] = useState('');
  const [confidence, setConfidence] = useState([70]);
  const [evidenceId, setEvidenceId] = useState<string | null>(evidences[0]?.id ?? null);
  const [obstacle, setObstacle] = useState('');
  const [coping, setCoping] = useState('');

  function finish() {
    const fields = [trigger, action, obstacle, coping];
    const filled = fields.filter((t) => t.trim().length >= 6).length;
    const ev = evidenceId ? 1 : 0;
    const quality = Math.round(((filled / 4) * 0.7 + ev * 0.15 + (confidence[0] / 100) * 0.15) * 100);
    onComplete(quality);
  }

  const isValid = trigger.trim().length >= 6 && action.trim().length >= 6;

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-card to-primary/5">
      <CardContent className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <Badge variant="outline" className="text-[10px]">
            <Lucide.Target className="h-3 w-3 mr-1" /> Implementation Intentions · Gollwitzer
          </Badge>
          <Button variant="ghost" size="sm" onClick={onCancel} className="text-xs h-7">
            <Lucide.X className="h-3 w-3 mr-1" /> Sair
          </Button>
        </div>

        <div>
          <h3 className="text-base font-semibold text-foreground">Forja sua Micro-Ação</h3>
          <p className="text-xs text-muted-foreground">
            Planos "se-então" aumentam a probabilidade de execução em até <strong>3x</strong> vs. intenção genérica
            (Gollwitzer & Sheeran, 2006).
          </p>
        </div>

        {/* Evidência ancora */}
        <div>
          <p className="text-xs font-bold text-foreground mb-1.5 flex items-center gap-1">
            <Lucide.BookOpen className="h-3.5 w-3.5 text-primary" /> Ancore em evidência
          </p>
          <div className="grid sm:grid-cols-2 gap-1.5">
            {evidences.map((e) => (
              <button
                key={e.id}
                onClick={() => setEvidenceId(e.id)}
                className={`text-left p-2 rounded-lg border text-[11px] transition-all ${
                  evidenceId === e.id
                    ? 'border-primary bg-primary/10 text-foreground'
                    : 'border-border hover:border-primary/40'
                }`}
              >
                <div className="font-medium line-clamp-1">{e.titlePt}</div>
                <div className="text-[10px] text-muted-foreground">{e.authors}, {e.year}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Se */}
        <div>
          <p className="text-xs font-bold text-foreground mb-1.5">
            <span className="text-primary">SE</span> (gatilho específico — quando/onde)
          </p>
          <Input
            value={trigger}
            onChange={(e) => setTrigger(e.target.value)}
            placeholder="ex.: na segunda-feira às 9h, antes da reunião de equipe…"
            className="text-sm"
          />
          <div className="flex flex-wrap gap-1 mt-1.5">
            {TRIGGER_TEMPLATES.map((t) => (
              <button
                key={t}
                onClick={() => setTrigger(t)}
                className="text-[10px] px-1.5 py-0.5 rounded border border-border hover:border-primary/40 text-muted-foreground"
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Então */}
        <div>
          <p className="text-xs font-bold text-foreground mb-1.5">
            <span className="text-primary">ENTÃO</span> (ação observável e pequena)
          </p>
          <Textarea
            value={action}
            onChange={(e) => setAction(e.target.value)}
            placeholder='ex.: "vou perguntar a cada pessoa: o que está te bloqueando esta semana?"'
            className="min-h-[60px] text-sm"
          />
        </div>

        {/* Coping planning (Sheeran) */}
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <p className="text-xs font-bold text-foreground mb-1.5">⚠️ Maior obstáculo previsto</p>
            <Input
              value={obstacle}
              onChange={(e) => setObstacle(e.target.value)}
              placeholder="ex.: tempo curto, esquecer…"
              className="text-sm"
            />
          </div>
          <div>
            <p className="text-xs font-bold text-foreground mb-1.5">🛡️ Plano de coping (se obstáculo, então…)</p>
            <Input
              value={coping}
              onChange={(e) => setCoping(e.target.value)}
              placeholder="ex.: agendar 5 min antes do evento…"
              className="text-sm"
            />
          </div>
        </div>

        {/* Confidence */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <p className="text-xs font-bold text-foreground">Confiança em executar</p>
            <span className="text-xs font-bold text-primary">{confidence[0]}%</span>
          </div>
          <Slider value={confidence} onValueChange={setConfidence} min={0} max={100} step={5} />
          {confidence[0] < 60 && (
            <p className="text-[10px] text-amber-600 mt-1 italic">
              💡 Confiança baixa → reduza o tamanho da ação ou ajuste o gatilho.
            </p>
          )}
        </div>

        {/* Preview */}
        {isValid && (
          <motion.div
            initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
            className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30"
          >
            <p className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider mb-1">
              📜 Sua intenção
            </p>
            <p className="text-sm text-foreground italic leading-relaxed">
              <strong>Se</strong> {trigger}, <strong>então</strong> {action}
              {coping && obstacle && (
                <span className="block mt-1 text-xs text-muted-foreground">
                  • Se surgir <em>{obstacle}</em>, então <em>{coping}</em>.
                </span>
              )}
            </p>
          </motion.div>
        )}

        <Button onClick={finish} disabled={!isValid} className="w-full" size="sm">
          <Lucide.Sparkles className="h-3.5 w-3.5 mr-1.5" /> Forjar micro-ação
        </Button>
      </CardContent>
    </Card>
  );
}
