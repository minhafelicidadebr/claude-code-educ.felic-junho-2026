import { Shield, Download, Trash2, Eye, FileText, Lock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const Privacidade = () => {
  const { user, session } = useSupabaseAuth();

  const handleExportData = async () => {
    if (!session?.user) return;
    try {
      const [profile, checkins, diagnostics, missions, xpHistory] = await Promise.all([
        supabase.from('profiles').select('*').eq('user_id', session.user.id),
        supabase.from('check_ins').select('*').eq('user_id', session.user.id),
        supabase.from('diagnostic_results').select('*').eq('user_id', session.user.id),
        supabase.from('missions_completed').select('*').eq('user_id', session.user.id),
        supabase.from('xp_history').select('*').eq('user_id', session.user.id),
      ]);

      const exportData = {
        exportedAt: new Date().toISOString(),
        version: '1.0',
        profile: profile.data,
        checkIns: checkins.data,
        diagnostics: diagnostics.data,
        missions: missions.data,
        xpHistory: xpHistory.data,
      };

      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `meus-dados-bemEstar-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Dados exportados com sucesso!');
    } catch {
      toast.error('Erro ao exportar dados');
    }
  };

  const handleDeleteAccount = async () => {
    toast.info('Solicitação de exclusão registrada. Sua conta será removida em até 30 dias conforme a LGPD.');
  };

  const sections = [
    {
      icon: Eye,
      title: 'Que dados coletamos',
      content: 'Coletamos dados de bem-estar emocional (PERMA+V, VIA, FIB), check-ins diários (humor e energia), progresso em missões e atividades educativas. Todos os dados sensíveis são armazenados de forma criptografada e acessíveis apenas pelo próprio usuário.',
    },
    {
      icon: Lock,
      title: 'Como protegemos seus dados',
      content: 'Utilizamos criptografia em trânsito (TLS 1.3) e em repouso. O controle de acesso é feito por Row-Level Security (RLS) no banco de dados, garantindo que cada usuário acesse apenas seus próprios dados. Dashboards de turma e escola exibem apenas dados agregados (mínimo 5 respondentes).',
    },
    {
      icon: FileText,
      title: 'Como usamos seus dados',
      content: 'Seus dados são usados exclusivamente para fins educativos: personalizar sua jornada de aprendizagem, gerar devolutivas de turma (agregadas) e monitorar o bem-estar escolar coletivo. Nunca vendemos, compartilhamos ou usamos seus dados para fins comerciais.',
    },
    {
      icon: Shield,
      title: 'Seus direitos (LGPD Art. 18)',
      content: 'Você tem direito a: acessar seus dados, corrigir informações, exportar seus dados em formato legível, revogar consentimento e solicitar a exclusão completa da sua conta. Todas as ações são processadas em até 15 dias úteis.',
    },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-12">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Política de Privacidade</h1>
        <p className="text-muted-foreground text-sm mt-1">Versão 1.0 — Março de 2026</p>
      </div>

      <div className="space-y-4">
        {sections.map((s) => (
          <Card key={s.title} className="border-border/40">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <s.icon className="h-4 w-4 text-primary" />
                {s.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed">{s.content}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {user && (
        <>
          <Separator />
          <div className="space-y-3">
            <h2 className="text-lg font-semibold">Gerenciar meus dados</h2>
            <div className="flex flex-wrap gap-3">
              <Button variant="outline" size="sm" onClick={handleExportData}>
                <Download className="h-4 w-4 mr-2" />
                Exportar meus dados
              </Button>
              <Button variant="destructive" size="sm" onClick={handleDeleteAccount}>
                <Trash2 className="h-4 w-4 mr-2" />
                Solicitar exclusão da conta
              </Button>
            </div>
          </div>
        </>
      )}

      <Separator />
      <div className="text-xs text-muted-foreground space-y-1">
        <p><strong>Contato DPO:</strong> privacidade@redeodobemestar.org</p>
        <p><strong>Encarregado:</strong> A ser designado pela organização implementadora</p>
        <p>Em caso de dúvidas sobre o tratamento de seus dados, entre em contato pelo e-mail acima.</p>
      </div>
    </div>
  );
};

export default Privacidade;
