import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, Sparkles, BookOpen, UserPlus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface Props {
  orgName: string;
}

export function SurveyCelebrationScreen({ orgName }: Props) {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 bg-gradient-to-b from-primary/5 to-background">
      <Card className="w-full max-w-2xl shadow-xl">
        <CardContent className="p-8 md:p-12 space-y-6 text-center">
          <div className="mx-auto h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center">
            <CheckCircle2 className="h-12 w-12 text-primary" />
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl md:text-4xl font-bold">Obrigado por contribuir.</h1>
            <p className="text-base text-muted-foreground">
              Sua resposta foi registrada com segurança para a {orgName}.
            </p>
          </div>

          <p className="text-base leading-relaxed text-foreground/90">
            Ela fará parte de uma análise coletiva para apoiar melhorias no ambiente de trabalho.
            A sua participação ajuda a transformar dados em <strong>cuidado, prevenção e ações
            concretas</strong>.
          </p>

          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <Badge variant="secondary">Sem identificação pessoal</Badge>
            <Badge variant="secondary">Análise coletiva</Badge>
            <Badge variant="secondary">Apoio ao GRO/PGR</Badge>
            <Badge variant="secondary">Proteção de grupos pequenos</Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4">
            <Button variant="default" onClick={() => navigate('/educar')} className="h-auto py-3">
              <Sparkles className="h-4 w-4 mr-2" /> Ciência da Felicidade
            </Button>
            <Button variant="outline" onClick={() => navigate('/ferramentas')} className="h-auto py-3">
              <BookOpen className="h-4 w-4 mr-2" /> Ferramentas
            </Button>
            <Button variant="outline" onClick={() => navigate('/auth')} className="h-auto py-3">
              <UserPlus className="h-4 w-4 mr-2" /> Criar conta
            </Button>
          </div>

          <p className="text-xs text-muted-foreground pt-4">
            Este processo é uma iniciativa de apoio à gestão preventiva e não constitui
            diagnóstico clínico individual.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
