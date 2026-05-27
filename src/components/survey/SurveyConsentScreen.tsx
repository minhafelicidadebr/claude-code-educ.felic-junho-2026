import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface Props {
  sectors: string[];
  onConsent: (sector: string) => void;
}

const NO_INFO = 'Prefiro não informar';

export function SurveyConsentScreen({ sectors, onConsent }: Props) {
  const [accepted, setAccepted] = useState(false);
  const [sector, setSector] = useState<string>(NO_INFO);

  const options = sectors.length > 0 ? [...sectors, NO_INFO] : [NO_INFO];

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 bg-muted/30">
      <Card className="w-full max-w-2xl shadow-lg">
        <CardContent className="p-8 space-y-6">
          <h2 className="text-2xl font-bold">Antes de começar, leia com atenção</h2>

          <div className="space-y-3 text-sm leading-relaxed text-foreground/90">
            <p>
              Esta pesquisa coleta apenas suas respostas ao questionário sobre fatores
              psicossociais relacionados ao trabalho. <strong>Não solicitamos nome, e-mail,
              CPF, telefone ou identificação pessoal.</strong>
            </p>
            <p>
              Os resultados serão apresentados <strong>apenas de forma agregada</strong>.
              Grupos com número insuficiente de respostas (menos de 5) não serão exibidos
              separadamente, para reduzir risco de identificação indireta.
            </p>
            <p>
              Sua participação é voluntária. Você pode deixar de responder uma pergunta quando preferir.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="sector">Setor / área (opcional)</Label>
            <Select value={sector} onValueChange={setSector}>
              <SelectTrigger id="sector" className="h-12">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {options.map((s) => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-start gap-3 rounded-lg border bg-card p-4">
            <Checkbox id="consent" checked={accepted} onCheckedChange={(v) => setAccepted(!!v)} className="mt-1" />
            <Label htmlFor="consent" className="text-sm leading-relaxed cursor-pointer">
              Li e compreendi as informações acima e desejo participar de forma voluntária.
            </Label>
          </div>

          <Button
            onClick={() => onConsent(sector)}
            disabled={!accepted}
            size="lg"
            className="w-full h-12"
          >
            Continuar para a pesquisa
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
