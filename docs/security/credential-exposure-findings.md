# Exposição histórica e efeitos externos
Revisado em 29/10/2026. Este registro omite e-mails, senhas, tokens e valores reais. Inspeção de SQL não comprova o estado de nenhum banco.

## F-001 — P0: credencial/identidade real em migration histórica

- Arquivo: `supabase/migrations/20260529181632_f9e49866-eafb-4194-a78e-4361ac1a58b8.sql`.
- Natureza: bootstrap de identidade em `auth.users` com identificador pessoal, senha literal passada a hash e papel administrativo.
- Há SQL posterior em `20260709180000_onda0_security_hardening.sql` para trocar senha, banir a conta e revogar token. **Não executado nem confirmado no backend nesta sessão.** Não declarar mitigação ativa apenas pela existência da migration.
- Mesmo aplicado, esse SQL posterior não apaga a exposição no histórico nem impede reproduzir a identidade durante bootstrap.
- Responsável do projeto deve verificar validade/reutilização e rotacionar credenciais ainda válidas ou reutilizadas por canal seguro. Reescrita de histórico é decisão separada de alto impacto; não autorizada nem executada aqui.
- Cópia de revisão preparada em `supabase/.temp/onda1-sanitized-bootstrap/`: esta migration vira no-op; `20260612184146_1d3926af-459e-4ebf-8385-12527a71902a.sql` perde o seed de perfil/papel/convite, mas conserva a RPC; referências fixas de email nas migrations de hardening/verificação passam ao domínio reservado `.invalid`. Os hashes das quatro fontes ficam fixados no preparador. Cópia não aplicada e sem linhas sintéticas.
- Estado: **VERIFIED_STATIC; risco histórico aberto; remediação operacional não confirmada**. Migrations canônicas preservadas; o artefato local não encerra a exposição do histórico nem comprova estado de banco.

## F-002 — P0: cron HTTP durante bootstrap

- Arquivo: `supabase/migrations/20260609234327_sre_cron_scheduler.sql`.
- Natureza: agendamento com `pg_cron` de chamada `net.http_post`; configuração do frontend não contém esse efeito.
- A migration recebida `20260922110404_gate09_disable_sre_cron_local_default.sql` desagenda posteriormente. **Ela não prova ausência de execução entre as migrations**, e afeta o job sem condicionar ao ambiente local.
- Comentários anteriores atribuíam eliminação da janela a esse desagendamento. Essa afirmação foi corrigida na documentação; o SQL recebido foi preservado, não aplicado.
- Estado: **BLOCKED para inicialização** até comprovar controle prévio de efeitos externos e bootstrap sem dados/segredos reais.
- 26/12/2026: a migration não passa num banco novo (erro de sintaxe). Na cópia de homologação (`bun run homologacao:preparar`) ela vira no-op; a original segue inalterada.
- Procedimento e provas: [homologação local](../engineering/local-homologation-procedure.md).

## F-003 — P0: perfil e convite embutidos no bootstrap histórico

- Arquivo: `supabase/migrations/20260612184146_1d3926af-459e-4ebf-8385-12527a71902a.sql`.
- Natureza: depois das definições do trigger e da RPC, contém registros fixos de perfil/papel/estatística e atualização de um convite. A migração de hardening também menciona a identidade histórica por email.
- Na cópia preparada, esse bloco de linhas é omitido e a RPC `public.consume_invite_token` permanece. Isso não modifica a migration canônica, não remove dados de banco já aplicado e não cria substitutos sintéticos.
- Estado: **conteúdo da cópia VERIFIED_STATIC; histórico canônico/estado de banco ainda não remediados ou confirmados**.

Não reproduzir valores sensíveis em novos testes, logs, checkpoints ou relatórios. Não encerrar esses achados com base em um gate estático verde.
