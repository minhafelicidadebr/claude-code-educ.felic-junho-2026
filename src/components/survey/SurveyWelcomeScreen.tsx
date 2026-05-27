import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Heart, ShieldCheck, Users } from 'lucide-react';

interface Props {
  orgName: string;
  orgLogoUrl?: string | null;
  campaignTitle: string;
  estimatedMinutes: number;
  onStart: () => void;
}

export function SurveyWelcomeScreen({ orgName, orgLogoUrl, campaignTitle, estimatedMinutes, onStart }: Props) {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 bg-gradient-to-b from-background to-muted/40">
      <Card className="w-full max-w-2xl shadow-xl">
        <CardContent className="p-8 md:p-12 space-y-6">
          {orgLogoUrl && (
            <img src={orgLogoUrl} alt={orgName} className="h-14 w-auto mx-auto" />
          )}
          <div className="text-center space-y-2">
            <p className="text-sm uppercase tracking-wide text-muted-foreground">{orgName}</p>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground">{campaignTitle}</h1>
          </div>

          <div className="space-y-4 text-base leading-relaxed text-foreground/90">
            <p>
              Olá! Sua organização está ouvindo as pessoas para compreender melhor os{' '}
              <strong>fatores psicossociais relacionados ao trabalho</strong> e fortalecer ações
              de prevenção, cuidado e melhoria do ambiente.
            </p>
            <p>
              A pesquisa <strong>não solicita nome, e-mail ou identificação pessoal</strong>. Os
              resultados serão analisados de forma coletiva, com proteção de grupos pequenos.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
            <div className="rounded-lg border bg-card p-4 text-center">
              <ShieldCheck className="h-6 w-6 mx-auto text-primary mb-2" />
              <p className="text-sm font-medium">Sem identificação pessoal</p>
            </div>
            <div className="rounded-lg border bg-card p-4 text-center">
              <Users className="h-6 w-6 mx-auto text-primary mb-2" />
              <p className="text-sm font-medium">Análise coletiva</p>
            </div>
            <div className="rounded-lg border bg-card p-4 text-center">
              <Heart className="h-6 w-6 mx-auto text-primary mb-2" />
              <p className="text-sm font-medium">~{estimatedMinutes} minutos</p>
            </div>
          </div>

          <Button onClick={onStart} size="lg" className="w-full text-base h-12">
            Iniciar minha contribuição
          </Button>
          <p className="text-xs text-center text-muted-foreground">
            Apoio à gestão preventiva no contexto do GRO/PGR — NR-1.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
