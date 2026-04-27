// ============================================
// SPRINT 1 — Risk Prediction Card
// Self-view component (compassionate framing)
// ============================================
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Heart, Sparkles, ShieldCheck, AlertCircle } from 'lucide-react';
import { useRiskPrediction, type RiskTier } from '@/hooks/useRiskPrediction';

const TIER_CONFIG: Record<RiskTier, {
  label: string;
  message: string;
  icon: typeof Heart;
  variant: 'default' | 'secondary' | 'destructive' | 'outline';
}> = {
  low: {
    label: 'Florescendo',
    message: 'Seus sinais indicam um momento de bem-estar consistente. Continue cultivando.',
    icon: Sparkles,
    variant: 'default',
  },
  medium: {
    label: 'Atenção carinhosa',
    message: 'Alguns sinais merecem cuidado. Pequenas práticas podem fazer diferença.',
    icon: Heart,
    variant: 'secondary',
  },
  high: {
    label: 'Acolhimento sugerido',
    message: 'Convidamos você a conversar com seu mentor. Você não está sozinho(a).',
    icon: ShieldCheck,
    variant: 'outline',
  },
  critical: {
    label: 'Apoio imediato disponível',
    message: 'CVV: 188 — gratuito, sigiloso, 24h. Sua vida importa demais.',
    icon: AlertCircle,
    variant: 'destructive',
  },
};

export function RiskPredictionCard() {
  const { prediction, isLoading, compute, isComputing } = useRiskPrediction();

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">
          Carregando seu painel de bem-estar…
        </CardContent>
      </Card>
    );
  }

  if (!prediction) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Painel preditivo de bem-estar
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Gere uma análise privada e científica do seu momento atual com base
            nos seus sinais (check-ins, missões, diagnósticos).
          </p>
          <Button onClick={() => compute()} disabled={isComputing}>
            {isComputing ? 'Analisando…' : 'Calcular meu pulso'}
          </Button>
        </CardContent>
      </Card>
    );
  }

  const tier = (prediction.risk_tier as RiskTier) ?? 'low';
  const cfg = TIER_CONFIG[tier];
  const Icon = cfg.icon;

  return (
    <Card className="border-l-4 border-l-primary">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Icon className="h-5 w-5 text-primary" />
            Painel preditivo
          </CardTitle>
          <Badge variant={cfg.variant}>{cfg.label}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-foreground">{cfg.message}</p>

        <div className="space-y-1">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Indicador composto</span>
            <span>{prediction.risk_score}/100</span>
          </div>
          <Progress value={100 - prediction.risk_score} className="h-2" />
        </div>

        {prediction.recommendations?.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Próximos passos sugeridos
            </p>
            <ul className="space-y-2">
              {prediction.recommendations.slice(0, 3).map((r, i) => (
                <li key={i} className="text-sm flex gap-2">
                  <span className="text-primary">•</span>
                  <span>{r.description}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <Button
          variant="ghost"
          size="sm"
          onClick={() => compute()}
          disabled={isComputing}
        >
          {isComputing ? 'Atualizando…' : 'Recalcular'}
        </Button>
      </CardContent>
    </Card>
  );
}
