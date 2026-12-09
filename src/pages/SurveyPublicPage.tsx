import { useEffect, useState, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { SurveyWelcomeScreen } from '@/components/survey/SurveyWelcomeScreen';
import { SurveyConsentScreen } from '@/components/survey/SurveyConsentScreen';
import { CopsoqFormWizard } from '@/components/survey/CopsoqFormWizard';
import { SurveyCelebrationScreen } from '@/components/survey/SurveyCelebrationScreen';
import { COPSOQ_INSTRUMENTS, normalizeCopsoqVersion } from '@/lib/instruments/copsoq-registry';
import { toast } from 'sonner';
import { Loader2, AlertCircle } from 'lucide-react';

type Stage = 'loading' | 'welcome' | 'consent' | 'survey' | 'celebration' | 'error';

interface CampaignData {
  id: string;
  title: string;
  instrument_id: string;
  version: string;
  vertical: string;
  sectors: string[];
  status: string;
  org_name: string;
  org_logo_url: string | null;
  ends_at: string | null;
  target_adherence_pct: number;
  response_count: number;
}

function getDeviceType(): 'mobile' | 'desktop' | 'tablet' | 'unknown' {
  if (typeof window === 'undefined') return 'unknown';
  const w = window.innerWidth;
  if (w < 768) return 'mobile';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

function generateSessionHash(token: string): string {
  const key = `nr1-session-${token}`;
  let h = localStorage.getItem(key);
  if (!h) {
    h = crypto.randomUUID();
    try { localStorage.setItem(key, h); } catch { /* armazenamento indisponível: seguir sem persistir */ }
  }
  return h;
}

export default function SurveyPublicPage() {
  const { token } = useParams<{ token: string }>();
  const [stage, setStage] = useState<Stage>('loading');
  const [campaign, setCampaign] = useState<CampaignData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [sector, setSector] = useState<string>('Prefiro não informar');

  const version = useMemo(
    () => normalizeCopsoqVersion(campaign?.version ?? 'short'),
    [campaign?.version]
  );
  const draftKey = useMemo(() => `nr1-draft-${token}`, [token]);

  useEffect(() => {
    if (!token) { setStage('error'); setErrorMsg('Link inválido.'); return; }
    (async () => {
      const { data, error } = await supabase.rpc('get_nr1_campaign_by_token', { p_token: token });
      if (error) {
        setStage('error');
        setErrorMsg('Não foi possível carregar a pesquisa.');
        return;
      }
      const d = data as (CampaignData & { error?: string }) | null;
      if (!d || d.error) {
        setStage('error');
        setErrorMsg('Esta pesquisa não está disponível no momento.');
        return;
      }
      setCampaign(d as CampaignData);
      setStage('welcome');
    })();
  }, [token]);

  const handleSubmit = async (answers: Record<string, number>, durationSec: number) => {
    if (!token) return;
    const sessionHash = generateSessionHash(token);
    const { data, error } = await supabase.rpc('submit_nr1_response', {
      p_token: token,
      p_sector: sector,
      p_answers: answers,
      p_session_hash: sessionHash,
      p_device_type: getDeviceType(),
      p_duration_sec: durationSec,
    });
    const d = data as { ok?: boolean; error?: string } | null;
    if (error || !d?.ok) {
      const code = d?.error ?? 'unknown';
      const msg =
        code === 'already_submitted' ? 'Detectamos que você já respondeu esta pesquisa.'
        : code === 'campaign_not_available' ? 'Pesquisa encerrada.'
        : code === 'duration_too_short' ? 'Resposta muito rápida — por favor revise com calma.'
        : 'Não foi possível enviar suas respostas. Tente novamente.';
      toast.error(msg);
      throw new Error(code);
    }
    setStage('celebration');
  };

  if (stage === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  if (stage === 'error' || !campaign) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-muted/30">
        <div className="max-w-md text-center space-y-3">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto" />
          <h1 className="text-xl font-semibold">Pesquisa indisponível</h1>
          <p className="text-sm text-muted-foreground">{errorMsg || 'Verifique o link com o responsável da campanha.'}</p>
        </div>
      </div>
    );
  }
  if (stage === 'welcome') {
    return (
      <SurveyWelcomeScreen
        orgName={campaign.org_name}
        orgLogoUrl={campaign.org_logo_url}
        campaignTitle={campaign.title}
        estimatedMinutes={COPSOQ_INSTRUMENTS[version].estimatedMinutes}
        onStart={() => setStage('consent')}
      />
    );
  }
  if (stage === 'consent') {
    return (
      <SurveyConsentScreen
        sectors={campaign.sectors}
        onConsent={(s) => { setSector(s); setStage('survey'); }}
      />
    );
  }
  if (stage === 'survey') {
    return <CopsoqFormWizard version={version} draftKey={draftKey} onSubmit={handleSubmit} />;
  }
  return <SurveyCelebrationScreen orgName={campaign.org_name} />;
}
