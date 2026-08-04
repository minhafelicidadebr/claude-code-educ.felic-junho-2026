import { Shield, Download, Trash2, Eye, FileText, Lock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Link } from 'react-router-dom';
import { useSupabaseAuth } from '@/hooks/useAuth';

// Onda 3 (Plano Master Plus): os botões abaixo apontavam para handlers
// próprios desta tela — handleExportData fazia um fetch ad-hoc sem
// registro em lgpd_data_requests/audit_log (export "invisível" pro
// histórico do usuário), e handleDeleteAccount era só um toast, ZERO
// escrita no banco — a exclusão nunca era de fato solicitada, apesar do
// texto dizer que sim. Correção: os dois apontam agora para /meus-dados,
// o portal LGPD real (useLGPDPortal → RPC request_lgpd_export →
// audit_log, edge function lgpd-export-data com ownership verificado).
// Não duplicar o fluxo aqui de novo.
const Privacidade = () => {
  const { user } = useSupabaseAuth();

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
              <Button variant="outline" size="sm" asChild>
                <Link to="/meus-dados">
                  <Download className="h-4 w-4 mr-2" />
                  Exportar meus dados
                </Link>
              </Button>
              <Button variant="destructive" size="sm" asChild>
                <Link to="/meus-dados">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Solicitar exclusão da conta
                </Link>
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
