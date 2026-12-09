import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useReducedMotion, safeTransition } from '@/hooks/useReducedMotion';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle2, ChevronRight, Copy, Upload, Users, Calendar, School, Loader2 } from 'lucide-react';
import { untypedDb } from '@/integrations/supabase/untyped';
import { errorMessage } from '@/lib/errors';

const STEPS = [
  { num: 1, label: 'Identidade', icon: School },
  { num: 2, label: 'Turma', icon: Calendar },
  { num: 3, label: 'Convites', icon: Users },
  { num: 4, label: 'Importar', icon: Upload },
];

interface CsvRow { name: string; email: string; class_name?: string; }
interface ImportBatch {
  mode: 'dry_run' | 'commit';
  created_count: number;
  skipped_count: number;
  failed_count: number;
  row_results: Array<{ row: number; email: string; outcome: string; detail?: string }>;
}
interface ActiveSeason { id: string; name: string; end_date: string; chapter_title: string | null; }

const OUTCOME_LABELS: Record<string, string> = {
  missing_name: 'Nome ausente',
  invalid_email: 'E-mail inválido',
  duplicate_in_file: 'Duplicado no arquivo',
  exists_same_school: 'Já existe nesta escola',
  exists_other_school: 'Pertence a outra instituição',
  class_not_found: 'Turma não encontrada',
  seat_limit_reached: 'Limite de assentos do plano atingido',
  error: 'Erro ao criar',
};

// Passos rastreados pelo motor de onboarding (advance_onboarding_step) —
// best-effort: falha aqui nunca deve travar o fluxo real (escola/turma/
// convite/importação já se confirmam pelo próprio resultado da operação).
const advanceStep = async (schoolId: string, step: string) => {
  try {
    const { error } = await untypedDb.rpc('advance_onboarding_step', { p_school_id: schoolId, p_step: step });
    if (error) console.error(`advance_onboarding_step(${step}) falhou:`, error.message);
  } catch (e) {
    console.error(`advance_onboarding_step(${step}) falhou:`, e);
  }
};

const ImportSummary = ({ batch }: { batch: ImportBatch }) => {
  const problems = batch.row_results.filter(r => r.outcome !== 'would_create' && r.outcome !== 'created');
  return (
    <div className="bg-muted rounded-lg p-3 space-y-2 text-xs" role="status" aria-live="polite">
      <div className="flex flex-wrap gap-x-4 gap-y-1 font-medium text-foreground">
        <span>{batch.created_count} {batch.mode === 'commit' ? 'criado(s)' : 'será(ão) criado(s)'}</span>
        <span className="text-muted-foreground">{batch.skipped_count} ignorado(s)</span>
        <span className="text-muted-foreground">{batch.failed_count} com problema</span>
      </div>
      {problems.length > 0 && (
        <div className="max-h-40 overflow-y-auto space-y-1 border-t border-border pt-2">
          {problems.map((r) => (
            <div key={r.row} className="flex justify-between gap-2 text-muted-foreground">
              <span className="truncate">L{r.row} · {r.email || '(sem e-mail)'}</span>
              <span className="shrink-0">{OUTCOME_LABELS[r.outcome] ?? r.outcome}{r.detail ? ` · ${r.detail}` : ''}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const SetupEscola = () => {
  const { user, refreshProfile } = useSupabaseAuth();
  const navigate = useNavigate();
  const prefersReduced = useReducedMotion();
  const [step, setStep] = useState(user?.schoolId ? 2 : 1);
  const [schoolId, setSchoolId] = useState(user?.schoolId || null);
  const [schoolName, setSchoolName] = useState('');
  const [loading, setLoading] = useState(false);

  // Step 1 state
  const [motto, setMotto] = useState('');
  const [city, setCity] = useState('Brasília');
  const [state, setState] = useState('DF');
  const [inep, setInep] = useState('');

  // Step 2 state — "seasons" é uma tabela global de temporada da
  // plataforma (só admin cria/edita, confirmado via RLS); a escola só
  // participa dela. O que a escola de fato configura aqui é sua
  // primeira turma.
  const [activeSeason, setActiveSeason] = useState<ActiveSeason | null | undefined>(undefined);
  const [turmaCode, setTurmaCode] = useState('');

  // Step 3 state
  const [emails, setEmails] = useState('');
  const [inviteLinks, setInviteLinks] = useState<string[]>([]);

  // Step 4 state — pipeline real de importação (dry-run + commit)
  const [csvRows, setCsvRows] = useState<CsvRow[]>([]);
  const [correlationId, setCorrelationId] = useState<string | null>(null);
  const [dryRunResult, setDryRunResult] = useState<ImportBatch | null>(null);
  const [commitResult, setCommitResult] = useState<ImportBatch | null>(null);
  const [importing, setImporting] = useState(false);

  useEffect(() => {
    if (step !== 2) return;
    supabase
      .from('seasons')
      .select('id, name, end_date, chapter_title')
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data }: { data: ActiveSeason | null }) => setActiveSeason(data ?? null));
  }, [step]);

  const handleCreateSchool = async () => {
    if (!schoolName.trim()) { toast.error('Nome da escola é obrigatório'); return; }
    setLoading(true);
    try {
      const { data, error } = await supabase.rpc('create_school_with_admin', {
        p_school_name: schoolName.trim(),
        p_school_motto: motto || undefined,
        p_city: city, p_state: state,
        p_inep_code: inep || undefined,
      });
      if (error) throw error;
      // Returns: Json no types.ts gerado — narrow local tipado explícito.
      const result = data as { success?: boolean; school_id?: string; message?: string } | null;
      if (result?.success && result.school_id) {
        setSchoolId(result.school_id);
        setSchoolName(schoolName.trim());
        await refreshProfile();
        await Promise.all([
          advanceStep(result.school_id, 'identity_configured'),
          advanceStep(result.school_id, 'admin_linked'),
        ]);
        toast.success('Escola criada com sucesso!');
        setStep(2);
      } else {
        toast.error(result?.message || 'Erro ao criar escola');
      }
    } catch (err) {
      toast.error(errorMessage(err) || 'Erro ao criar escola');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTurma = async () => {
    if (!turmaCode.trim()) { toast.error('Informe o código da turma (ex: 9A)'); return; }
    if (!schoolId) { toast.error('Crie a escola antes de continuar'); return; }
    setLoading(true);
    try {
      const code = turmaCode.trim();
      const { error } = await supabase.from('class_teams').insert({
        school_id: schoolId, class_id: code, name: code,
      });
      // 23505 = já existe (retomando um setup interrompido) — não é falha.
      if (error && error.code !== '23505') throw error;

      await advanceStep(schoolId, 'first_unit_created');
      if (activeSeason) {
        await Promise.all([
          advanceStep(schoolId, 'first_campaign_configured'),
          advanceStep(schoolId, 'first_campaign_published'),
        ]);
      }

      toast.success(error ? 'Turma já existia — seguindo em frente.' : 'Turma criada!');
      setStep(3);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateInvites = async () => {
    const emailList = Array.from(new Set(emails.split('\n').map(e => e.trim().toLowerCase()).filter(Boolean))).slice(0, 20);
    if (emailList.length === 0) { toast.error('Adicione pelo menos um email'); return; }
    if (!schoolId) { toast.error('Crie a escola antes de continuar'); return; }
    setLoading(true);
    try {
      const { data, error } = await supabase.rpc('bulk_create_invites', {
        p_school_id: schoolId, p_emails: emailList, p_role: 'professor_mentor',
      });
      if (error) throw error;
      const result = data as { success?: boolean; error?: string; created?: Array<{ email: string; token: string }>; skipped?: Array<{ email: string; reason: string }> } | null;
      if (!result?.success) throw new Error(result?.error || 'Erro ao gerar convites');
      const created = result.created ?? [];
      const skipped = result.skipped ?? [];
      setInviteLinks(created.map((c) => `${window.location.origin}/convite/${c.token}`));
      toast.success(`${created.length} convite(s) gerado(s)${skipped.length ? ` · ${skipped.length} ignorado(s)` : ''}`);
      if (created.length > 0) await advanceStep(schoolId, 'members_added');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleCsvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCorrelationId(null);
    setDryRunResult(null);
    setCommitResult(null);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      const rows = lines.slice(1).map((line) => {
        const [name, email, className] = line.split(',').map(c => c.trim());
        return { name, email, class_name: className || undefined };
      });
      setCsvRows(rows);
    };
    reader.readAsText(file);
  };

  const handleDryRun = async () => {
    if (csvRows.length === 0) { toast.error('Selecione um CSV com pelo menos uma linha de dados'); return; }
    setImporting(true);
    try {
      const newCorrelationId = crypto.randomUUID();
      const { data, error } = await supabase.functions.invoke('import-members-csv', {
        body: { mode: 'dry_run', rows: csvRows, correlation_id: newCorrelationId },
        // Onda 6: correlaciona a jornada inteira (dry-run → commit →
        // retry) numa única trilha de log server-side.
        headers: { 'x-correlation-id': newCorrelationId },
      });
      if (error) throw error;
      if (!data?.success) throw new Error(data?.message || 'Falha ao validar o arquivo');
      setCorrelationId(newCorrelationId);
      setDryRunResult(data.batch);
    } catch (err) {
      toast.error(errorMessage(err) || 'Falha ao validar o arquivo');
    } finally {
      setImporting(false);
    }
  };

  const handleCommitImport = async () => {
    if (!correlationId) return;
    setImporting(true);
    try {
      const { data, error } = await supabase.functions.invoke('import-members-csv', {
        body: { mode: 'commit', rows: csvRows, correlation_id: correlationId },
        headers: { 'x-correlation-id': correlationId },
      });
      if (error) throw error;
      if (!data?.success) throw new Error(data?.message || 'Falha ao confirmar a importação');
      setCommitResult(data.batch);
      toast.success(data.idempotent ? 'Esta importação já havia sido confirmada — nada foi duplicado.' : `${data.batch.created_count} membro(s) importado(s).`);
      if (schoolId && data.batch.created_count > 0) await advanceStep(schoolId, 'members_added');
    } catch (err) {
      toast.error(errorMessage(err) || 'Falha ao confirmar a importação');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-6">
      <h1 className="sr-only">Configuração da escola</h1>

      {/* Step Indicator */}
      <nav aria-label="Progresso do cadastro" className="flex items-center justify-center gap-2">
        <ol className="flex items-center gap-2">
          {STEPS.map((s, i) => (
            <li key={s.num} className="flex items-center gap-2">
              <div
                aria-current={step === s.num ? 'step' : undefined}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${step >= s.num ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}
              >
                {step > s.num ? <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> : <s.icon className="h-3.5 w-3.5" aria-hidden="true" />}
                <span className="sr-only sm:not-sr-only">{s.label}</span>
              </div>
              {i < STEPS.length - 1 && <div aria-hidden="true" className={`w-6 h-px ${step > s.num ? 'bg-primary' : 'bg-border'}`} />}
            </li>
          ))}
        </ol>
      </nav>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={prefersReduced ? {} : { opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={prefersReduced ? {} : { opacity: 0, x: -20 }}
          transition={safeTransition(prefersReduced)}
        >
          <Card>
            <CardContent className="p-6 space-y-4">
              {step === 1 && (
                <>
                  <h2 className="text-lg font-bold text-foreground">Identidade da Escola</h2>
                  <div className="space-y-3">
                    <div><Label htmlFor="school-name">Nome da Escola *</Label><Input id="school-name" value={schoolName} onChange={e => setSchoolName(e.target.value)} maxLength={100} placeholder="Ex: Escola Parque" /></div>
                    <div><Label htmlFor="school-motto">Lema</Label><Input id="school-motto" value={motto} onChange={e => setMotto(e.target.value)} maxLength={80} placeholder="Ex: Educando para a vida" /></div>
                    <div className="grid grid-cols-2 gap-3">
                      <div><Label htmlFor="school-city">Cidade</Label><Input id="school-city" value={city} onChange={e => setCity(e.target.value)} /></div>
                      <div><Label htmlFor="school-state">Estado</Label><Input id="school-state" value={state} onChange={e => setState(e.target.value)} maxLength={2} /></div>
                    </div>
                    <div><Label htmlFor="school-inep">Código INEP</Label><Input id="school-inep" value={inep} onChange={e => setInep(e.target.value)} maxLength={8} placeholder="Opcional" /></div>
                  </div>
                  <Button onClick={handleCreateSchool} disabled={loading} className="w-full gap-2">
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ChevronRight className="h-4 w-4" />}
                    Criar Escola
                  </Button>
                </>
              )}
              {step === 2 && (
                <>
                  <h2 className="text-lg font-bold text-foreground">Primeira Turma</h2>
                  {activeSeason === undefined && (
                    <p className="text-xs text-muted-foreground">Carregando temporada ativa…</p>
                  )}
                  {activeSeason === null && (
                    <p className="text-xs text-muted-foreground">
                      Nenhuma temporada está ativa na plataforma agora — você pode criar a turma normalmente;
                      a participação na campanha começa quando a próxima temporada abrir.
                    </p>
                  )}
                  {activeSeason && (
                    <p className="text-xs text-muted-foreground">
                      Temporada ativa: <span className="font-medium text-foreground">{activeSeason.name}</span>
                      {activeSeason.chapter_title ? ` · ${activeSeason.chapter_title}` : ''} · encerra em{' '}
                      {new Date(activeSeason.end_date).toLocaleDateString('pt-BR')}
                    </p>
                  )}
                  <div><Label htmlFor="turma-code">Código da Turma *</Label><Input id="turma-code" value={turmaCode} onChange={e => setTurmaCode(e.target.value)} maxLength={20} placeholder="Ex: 9A" /></div>
                  <p className="text-xs text-muted-foreground">Use este mesmo código na coluna "turma" ao importar alunos por CSV.</p>
                  <Button onClick={handleCreateTurma} disabled={loading} className="w-full gap-2">
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ChevronRight className="h-4 w-4" />}
                    Criar Turma
                  </Button>
                </>
              )}
              {step === 3 && (
                <>
                  <h2 className="text-lg font-bold text-foreground">Convidar Professores</h2>
                  <div><Label htmlFor="invite-emails">Emails (um por linha, até 20)</Label><Textarea id="invite-emails" value={emails} onChange={e => setEmails(e.target.value)} rows={5} placeholder="professor1@escola.com&#10;professor2@escola.com" /></div>
                  <Button onClick={handleGenerateInvites} disabled={loading} className="w-full gap-2">
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Users className="h-4 w-4" />}
                    Gerar Links de Convite
                  </Button>
                  {inviteLinks.length > 0 && (
                    <div className="space-y-2 mt-4">
                      {inviteLinks.map((link, i) => (
                        <div key={i} className="flex items-center gap-2 p-2 bg-muted rounded-lg">
                          <code className="flex-1 text-xs text-foreground truncate">{link}</code>
                          <Button size="sm" variant="ghost" aria-label="Copiar link de convite" onClick={() => { navigator.clipboard.writeText(link); toast.success('Link copiado!'); }}>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                  <Button variant="outline" onClick={() => setStep(4)} className="w-full">Pular por agora</Button>
                </>
              )}
              {step === 4 && (
                <>
                  <h2 className="text-lg font-bold text-foreground">Importar Alunos (opcional)</h2>
                  <p className="text-xs text-muted-foreground">
                    Arquivo CSV com cabeçalho: <code>nome,email,turma</code>. A coluna turma é opcional e deve
                    usar o mesmo código cadastrado no passo anterior.
                  </p>
                  <Label htmlFor="csv-file">Arquivo CSV</Label>
                  <Input id="csv-file" type="file" accept=".csv" onChange={handleCsvChange} />

                  {csvRows.length > 0 && !dryRunResult && (
                    <Button onClick={handleDryRun} disabled={importing} className="w-full gap-2">
                      {importing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                      Pré-visualizar importação ({csvRows.length} linha{csvRows.length === 1 ? '' : 's'})
                    </Button>
                  )}

                  {dryRunResult && !commitResult && (
                    <div className="space-y-3">
                      <ImportSummary batch={dryRunResult} />
                      <p className="text-xs text-muted-foreground">Nenhum dado foi salvo ainda — confirme para criar os acessos.</p>
                      <div className="flex gap-2">
                        <Button variant="outline" onClick={() => { setDryRunResult(null); setCorrelationId(null); }} className="flex-1">
                          Ajustar arquivo
                        </Button>
                        <Button onClick={handleCommitImport} disabled={importing || dryRunResult.created_count === 0} className="flex-1 gap-2">
                          {importing ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                          Confirmar importação
                        </Button>
                      </div>
                    </div>
                  )}

                  {commitResult && (
                    <div className="space-y-2">
                      <ImportSummary batch={commitResult} />
                      <p className="text-xs text-primary font-medium">Importação confirmada pelo servidor.</p>
                    </div>
                  )}

                  <Button onClick={() => navigate('/setup/lancamento')} className="w-full gap-2">
                    <CheckCircle2 className="h-4 w-4" />
                    {commitResult ? 'Ir para o Painel de Ativação' : 'Concluir sem importar agora'}
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default SetupEscola;
