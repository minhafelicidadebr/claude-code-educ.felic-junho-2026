import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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

const STEPS = [
  { num: 1, label: 'Identidade', icon: School },
  { num: 2, label: 'Temporada', icon: Calendar },
  { num: 3, label: 'Convites', icon: Users },
  { num: 4, label: 'Importar', icon: Upload },
];

const SetupEscola = () => {
  const { user, refreshProfile } = useSupabaseAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(user?.schoolId ? 2 : 1);
  const [schoolId, setSchoolId] = useState(user?.schoolId || null);
  const [schoolName, setSchoolName] = useState('');
  const [loading, setLoading] = useState(false);

  // Step 1 state
  const [motto, setMotto] = useState('');
  const [city, setCity] = useState('Brasília');
  const [state, setState] = useState('DF');
  const [inep, setInep] = useState('');

  // Step 2 state
  const [seasonName, setSeasonName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Step 3 state
  const [emails, setEmails] = useState('');
  const [inviteLinks, setInviteLinks] = useState<string[]>([]);

  // Step 4 state
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvPreview, setCsvPreview] = useState<string[][]>([]);

  const handleCreateSchool = async () => {
    if (!schoolName.trim()) { toast.error('Nome da escola é obrigatório'); return; }
    setLoading(true);
    try {
      const { data, error } = await (supabase as any).rpc('create_school_with_admin', {
        p_school_name: schoolName.trim(),
        p_school_motto: motto || null,
        p_city: city, p_state: state,
        p_inep_code: inep || null,
      });
      if (error) throw error;
      if (data?.success) {
        setSchoolId(data.school_id);
        setSchoolName(schoolName.trim());
        await refreshProfile();

        // Apply pending plan upgrade from pricing CTA
        const pending = localStorage.getItem('pending_plan_upgrade');
        if (pending && data.school_id) {
          try {
            const { plan, trial_ends_at } = JSON.parse(pending);
            await (supabase as any).from('subscriptions').update({
              plan,
              status: 'trial',
              trial_ends_at,
              current_period_end: trial_ends_at,
            }).eq('school_id', data.school_id);
            localStorage.removeItem('pending_plan_upgrade');
          } catch {}
        }

        toast.success('Escola criada com sucesso!');
        setStep(2);
      } else {
        toast.error(data?.message || 'Erro ao criar escola');
      }
    } catch (err: any) {
      toast.error(err.message || 'Erro ao criar escola');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSeason = async () => {
    if (!seasonName || !startDate || !endDate) { toast.error('Preencha todos os campos'); return; }
    setLoading(true);
    try {
      const { error } = await supabase.from('seasons' as any).insert({
        name: seasonName, phase: 'mensurar', chapter_number: 0,
        start_date: startDate, end_date: endDate, is_active: true,
      });
      if (error) throw error;
      toast.success('Temporada criada!');
      setStep(3);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateInvites = async () => {
    const emailList = emails.split('\n').map(e => e.trim()).filter(Boolean).slice(0, 20);
    if (emailList.length === 0) { toast.error('Adicione pelo menos um email'); return; }
    setLoading(true);
    try {
      const links: string[] = [];
      for (const email of emailList) {
        const { data, error } = await supabase.from('invite_tokens' as any).insert({
          school_id: schoolId, email, role: 'professor_mentor', invited_by: user!.id,
        }).select('token').single();
        if (error) throw error;
        links.push(`${window.location.origin}/convite/${(data as any).token}`);
      }
      setInviteLinks(links);
      toast.success(`${links.length} convites gerados!`);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCsvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCsvFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      const lines = text.split('\n').map(l => l.split(',').map(c => c.trim())).filter(l => l.length >= 2);
      setCsvPreview(lines.slice(0, 6));
    };
    reader.readAsText(file);
  };

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-6">
      {/* Step Indicator */}
      <div className="flex items-center justify-center gap-2">
        {STEPS.map((s, i) => (
          <React.Fragment key={s.num}>
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${step >= s.num ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
              {step > s.num ? <CheckCircle2 className="h-3.5 w-3.5" /> : <s.icon className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{s.label}</span>
            </div>
            {i < STEPS.length - 1 && <div className={`w-6 h-px ${step > s.num ? 'bg-primary' : 'bg-border'}`} />}
          </React.Fragment>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
          <Card>
            <CardContent className="p-6 space-y-4">
              {step === 1 && (
                <>
                  <h2 className="text-lg font-bold text-foreground">Identidade da Escola</h2>
                  <div className="space-y-3">
                    <div><Label>Nome da Escola *</Label><Input value={schoolName} onChange={e => setSchoolName(e.target.value)} maxLength={100} placeholder="Ex: Escola Parque" /></div>
                    <div><Label>Lema</Label><Input value={motto} onChange={e => setMotto(e.target.value)} maxLength={80} placeholder="Ex: Educando para a vida" /></div>
                    <div className="grid grid-cols-2 gap-3">
                      <div><Label>Cidade</Label><Input value={city} onChange={e => setCity(e.target.value)} /></div>
                      <div><Label>Estado</Label><Input value={state} onChange={e => setState(e.target.value)} maxLength={2} /></div>
                    </div>
                    <div><Label>Código INEP</Label><Input value={inep} onChange={e => setInep(e.target.value)} maxLength={8} placeholder="Opcional" /></div>
                  </div>
                  <Button onClick={handleCreateSchool} disabled={loading} className="w-full gap-2">
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ChevronRight className="h-4 w-4" />}
                    Criar Escola
                  </Button>
                </>
              )}
              {step === 2 && (
                <>
                  <h2 className="text-lg font-bold text-foreground">Configurar Temporada</h2>
                  <div className="space-y-3">
                    <div><Label>Nome da Temporada *</Label><Input value={seasonName} onChange={e => setSeasonName(e.target.value)} placeholder="Ex: Temporada 2026.1" /></div>
                    <div className="grid grid-cols-2 gap-3">
                      <div><Label>Início *</Label><Input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} /></div>
                      <div><Label>Fim *</Label><Input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} /></div>
                    </div>
                  </div>
                  <Button onClick={handleCreateSeason} disabled={loading} className="w-full gap-2">
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ChevronRight className="h-4 w-4" />}
                    Criar Temporada
                  </Button>
                </>
              )}
              {step === 3 && (
                <>
                  <h2 className="text-lg font-bold text-foreground">Convidar Professores</h2>
                  <div><Label>Emails (um por linha, até 20)</Label><Textarea value={emails} onChange={e => setEmails(e.target.value)} rows={5} placeholder="professor1@escola.com&#10;professor2@escola.com" /></div>
                  <Button onClick={handleGenerateInvites} disabled={loading} className="w-full gap-2">
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Users className="h-4 w-4" />}
                    Gerar Links de Convite
                  </Button>
                  {inviteLinks.length > 0 && (
                    <div className="space-y-2 mt-4">
                      {inviteLinks.map((link, i) => (
                        <div key={i} className="flex items-center gap-2 p-2 bg-muted rounded-lg">
                          <code className="flex-1 text-xs text-foreground truncate">{link}</code>
                          <Button size="sm" variant="ghost" onClick={() => { navigator.clipboard.writeText(link); toast.success('Link copiado!'); }}>
                            <Copy className="h-3.5 w-3.5" />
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
                  <p className="text-xs text-muted-foreground">Formato CSV: nome,email,turma</p>
                  <Input type="file" accept=".csv" onChange={handleCsvChange} />
                  {csvPreview.length > 0 && (
                    <div className="bg-muted rounded-lg p-3 overflow-x-auto">
                      <table className="text-xs w-full">
                        <tbody>
                          {csvPreview.map((row, i) => (
                            <tr key={i} className={i === 0 ? 'font-bold text-foreground' : 'text-muted-foreground'}>
                              {row.map((cell, j) => <td key={j} className="py-1 px-2">{cell}</td>)}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  <Button onClick={() => { toast.success('Setup concluído!'); navigate('/dashboard'); }} className="w-full gap-2">
                    <CheckCircle2 className="h-4 w-4" /> Concluir Setup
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
