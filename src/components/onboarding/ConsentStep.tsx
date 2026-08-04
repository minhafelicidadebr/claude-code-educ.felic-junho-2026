import React from 'react';
import { motion } from 'framer-motion';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Role } from '@/lib/types';
import { Shield, FileText, Bell, FlaskConical, Lock, Users2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export type AgeBand = 'under_13' | '13_17' | '18_plus';

export interface ConsentState {
  perma_data: boolean;
  school_aggregated: boolean;
  ai_mentor: boolean;
  research: boolean;
  copsoq: boolean;
  // Faixa etária ampla (nunca data de nascimento completa) — usada só
  // para sinalizar revisão institucional, nunca para bloquear ou aplicar
  // uma regra jurídica específica (essa decisão é da escola/responsável
  // legal, não do produto).
  age_band?: AgeBand;
}

export const AGE_BAND_LABELS: Record<AgeBand, string> = {
  under_13: 'Até 12 anos',
  '13_17': '13 a 17 anos',
  '18_plus': '18 anos ou mais',
};

// Sinaliza revisão institucional — nunca bloqueia e nunca aplica uma
// regra jurídica específica por conta própria (essa decisão é da escola
// ou do responsável legal, não do produto).
export const isMinorAgeBand = (band: AgeBand | undefined): boolean =>
  band === 'under_13' || band === '13_17';

interface Props {
  role: Role;
  consents: ConsentState;
  onChange: (consents: ConsentState) => void;
}

const ConsentItem: React.FC<{
  id: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  icon: React.ReactNode;
  label: string;
  description: string;
  required?: boolean;
}> = ({ id, checked, onChange, icon, label, description, required }) => (
  <motion.div
    initial={{ opacity: 0, x: -8 }}
    animate={{ opacity: 1, x: 0 }}
    className={cn(
      "flex items-start gap-3 p-4 rounded-xl border-2 transition-all cursor-pointer",
      checked
        ? "border-primary bg-primary/5"
        : "border-border bg-card hover:border-muted-foreground/30"
    )}
    onClick={() => onChange(!checked)}
  >
    <Checkbox
      id={id}
      checked={checked}
      onCheckedChange={(v) => onChange(!!v)}
      className="mt-0.5"
    />
    <div className="flex-1 space-y-1">
      <Label htmlFor={id} className="text-sm font-bold text-foreground flex items-center gap-2 cursor-pointer">
        {icon}
        {label}
        {required && <span className="text-destructive text-xs">(obrigatório)</span>}
      </Label>
      <p className="text-xs text-muted-foreground leading-relaxed">{description}</p>
    </div>
  </motion.div>
);

export const ConsentStep: React.FC<Props> = ({ role, consents, onChange }) => {
  const isStudent = [Role.ESTUDANTE, Role.LIDER_ESTUDANTIL].includes(role);
  const isTeacher = [Role.PROFESSOR_MENTOR, Role.FUNCIONARIO].includes(role);

  const update = (key: keyof ConsentState, val: boolean) => {
    onChange({ ...consents, [key]: val });
  };

  const updateAgeBand = (band: AgeBand) => {
    onChange({ ...consents, age_band: band });
  };

  return (
    <motion.div
      key="consent"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      <div className="text-center">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
          <Shield className="h-7 w-7 text-primary" />
        </div>
        <h2 className="text-2xl font-bold text-foreground font-display">Privacidade & Consentimento</h2>
        <p className="text-muted-foreground mt-2 text-sm max-w-md mx-auto">
          Seus dados são protegidos pela LGPD. Leia e concorde com os termos para continuar.
        </p>
      </div>

      <div className="space-y-3">
        {/* Required: PERMA data collection */}
        <ConsentItem
          id="consent-perma"
          checked={consents.perma_data}
          onChange={(v) => update('perma_data', v)}
          icon={<Lock className="h-4 w-4 text-primary" />}
          label="Coleta de dados de bem-estar"
          description={
            isStudent
              ? "Concordo com a coleta de dados de bem-estar PERMA+V tratados de forma confidencial e apresentados apenas em visões agregadas (mínimo de 5 respondentes por grupo) protegidas contra reidentificação individual."
              : "Concordo com a coleta de dados de bem-estar para fins educativos e institucionais, com tratamento confidencial e apresentação agregada (N≥5)."
          }
          required
        />

        {/* Required: Aggregated school view */}
        <ConsentItem
          id="consent-school"
          checked={consents.school_aggregated}
          onChange={(v) => update('school_aggregated', v)}
          icon={<FileText className="h-4 w-4 text-accent" />}
          label="Dados agregados da escola"
          description="Concordo que a escola possa ver dados agregados da minha turma (nunca dados individuais identificáveis)."
          required
        />

        {/* Student-specific: faixa etária (nunca data de nascimento) */}
        {isStudent && (
          <div className="p-4 rounded-xl border-2 border-border bg-card space-y-3">
            <Label className="text-sm font-bold text-foreground flex items-center gap-2">
              <Users2 className="h-4 w-4 text-perma-r" />
              Sua faixa etária <span className="text-muted-foreground text-xs font-normal">(opcional)</span>
            </Label>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Pedimos só a faixa, nunca sua data de nascimento completa. Se você tiver menos de 18 anos,
              sua escola pode aplicar uma etapa adicional de autorização dos responsáveis, conforme a
              política institucional dela.
            </p>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(AGE_BAND_LABELS) as AgeBand[]).map((band) => (
                <button
                  key={band}
                  type="button"
                  onClick={() => updateAgeBand(band)}
                  className={cn(
                    'px-3 py-1.5 rounded-full text-xs font-medium border-2 transition-all',
                    consents.age_band === band
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border text-muted-foreground hover:border-muted-foreground/50'
                  )}
                >
                  {AGE_BAND_LABELS[band]}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Teacher-specific: COPSOQ */}
        {isTeacher && (
          <ConsentItem
            id="consent-copsoq"
            checked={consents.copsoq}
            onChange={(v) => update('copsoq', v)}
            icon={<Shield className="h-4 w-4 text-blue-400" />}
            label="Avaliação COPSOQ (Riscos Psicossociais)"
            description="Seus dados de bem-estar docente são tratados com confidencialidade rigorosa, agregados estatisticamente (mínimo N≥5 por segmento) e protegidos contra reidentificação individual perante a gestão. A NR-1 exige este mapeamento psicossocial."
            required
          />
        )}

        {/* Optional: AI Mentor */}
        <ConsentItem
          id="consent-ai"
          checked={consents.ai_mentor}
          onChange={(v) => update('ai_mentor', v)}
          icon={<Bell className="h-4 w-4 text-perma-e" />}
          label="Notificações da IA Mentora"
          description="Aceito receber recomendações personalizadas e dicas de bem-estar da IA Mentora."
        />

        {/* Optional: Research */}
        <ConsentItem
          id="consent-research"
          checked={consents.research}
          onChange={(v) => update('research', v)}
          icon={<FlaskConical className="h-4 w-4 text-perma-m" />}
          label="Pesquisas confidenciais agregadas"
          description="Aceito participar de pesquisas confidenciais (resultados sempre apresentados de forma agregada e protegidos contra reidentificação) para melhoria contínua do sistema."
        />
      </div>

      {/* Privacy policy link */}
      <div className="text-center">
        <a href="/privacidade" target="_blank" className="text-xs text-primary hover:underline">
          📄 Leia a Política de Privacidade completa
        </a>
      </div>
    </motion.div>
  );
};

export const isConsentValid = (consents: ConsentState, role: Role): boolean => {
  const base = consents.perma_data && consents.school_aggregated;
  const isTeacher = [Role.PROFESSOR_MENTOR, Role.FUNCIONARIO].includes(role);
  if (isTeacher) return base && consents.copsoq;
  return base;
};
