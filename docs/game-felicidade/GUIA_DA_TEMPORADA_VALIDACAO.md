# Guia da Temporada · revisão técnica

O guia apresenta oito perspectivas e 12 etapas de uma temporada de referência. A página inicial, o dashboard e a gestão da rede levam a `/guia-da-temporada`. As ações semanais vêm do contrato 1.0.0. Os textos de missão, limites, contribuição, acompanhamento e qualidade vêm dos manuais 04–11 do ZIP. Exemplos pedagógicos criados para a tela são identificados como exemplos. A confirmação de datas, canais e disponibilidade de recursos cabe à escola.

## Verificação reproduzível

| O que conferir | Evidência |
|---|---|
| Paridade editorial de 8 × 12 e dos códigos E00–E11 | `supabase/functions/season-guide/handler.test.ts` confere o contrato do servidor com a cópia editorial versionada e verifica as 96 ações. |
| Visita, troca de perfil, explicação, recuperação de foco e modo foco | `src/pages/SeasonGuide.test.tsx` executa o percurso com respostas HTTP simuladas. |
| Autorização, saída, origem, configuração ausente e limite de tentativas | O teste do handler usa dependências sintéticas. A concorrência e os privilégios da migration pedem verificação em PostgreSQL isolado. |
| Geometria, temas e capturas | Depois de compilar com alvo local, `node scripts/review-season-guide-browser.mjs` usa Chrome headless, artefatos locais e respostas interceptadas. Os quatro PNGs ficam em `test-results/season-guide-review/`, fora do pacote distribuível. |

## Ativação futura

A entrada institucional verifica a sessão no Supabase e consulta o papel atribuído. O acesso por vínculo depende de associação organizacional aceita ou de convite utilizado e vigente para a escola e o papel atuais. A administração da rede usa o papel atribuído no servidor. Contas sem vínculo verificável recebem o formulário de visita. O mesmo material pedagógico genérico é servido em ambas as entradas.

A sessão de visitante é um token aleatório que o navegador mantém em memória. O servidor guarda somente um identificador derivado e expira o registro em 30 minutos. A saída explícita remove o registro quando o servidor confirma a requisição. Recarregar a página pede a senha novamente. O tipo de transporte evita depender de cookies de terceiros no domínio do Lovable e no domínio personalizado. O limite foi fixado inicialmente em 40 tentativas por minuto para o guia inteiro. Essa escolha evita depender de um endereço de rede declarado pelo cliente. Turmas numerosas devem preferir a entrada institucional e a operação deve observar se a cota atende à demanda.

Para ativar a visita em ambiente homologado, a migration `20261120213000_season_guide_visitor_access.sql` precisa estar aplicada e a função `season-guide` precisa estar disponível. Configure `SEASON_GUIDE_ORIGINS` com a lista de origens HTTPS exatas que vão abrir a página. A função usa a URL e as chaves internas fornecidas pelo Supabase. Configure `SEASON_GUIDE_PASSWORD_HASH` no cofre da função como `saltHex:digestHex`. Gere um salt de 16 bytes com fonte criptográfica e derive 32 bytes usando PBKDF2 SHA-256 com 600.000 iterações e a senha escolhida pela escola, codificada em UTF-8. Use hexadecimal minúsculo. A troca do verificador invalida as sessões de visita anteriores. A autorização é feita dentro da função para permitir que o formulário chegue ao servidor antes de autenticar o visitante. [Documentação de segurança de funções Supabase](https://supabase.com/docs/guides/functions/auth).

O roteiro de homologação deve conferir as origens reais, o carregamento por vínculo, expiração, desligamento do acesso externo sem configuração, privilégios das duas RPCs e comportamento da cota em chamadas paralelas. O piloto com representantes da escola deve medir se eles encontram ação, responsável e critério de entrega sem assistência. O ensaio visual e os testes sintéticos sustentam o parecer de implementação local.

## Escopo para a integração no GitHub

O projeto Lovable foi consultado em 20/11/2026. A revisão do editor `dfb647ca` estava pronta e o projeto constava como publicado. Essa revisão não tinha a rota `/guia-da-temporada` em `AppRoutes.tsx` nem o arquivo `src/pages/SeasonGuide.tsx`. O mesmo arquivo estava ausente na `main` consultada pelo GitHub.

| Área | Arquivos e mudanças a incluir na revisão |
|---|---|
| Guia | `src/pages/SeasonGuide.tsx`, `src/components/season-guide/` e `src/pages/SeasonGuide.test.tsx`. |
| Entradas | A rota em `AppRoutes.tsx`, o carregamento em `lazy-pages.ts` e os links em `Landing.tsx`, `Dashboard.tsx` e `AdminUsers.tsx`. Preserve a ordem dos hooks do dashboard. Revise apenas essas mudanças nos arquivos compartilhados. |
| Diálogo | A opção de rótulo acessível para fechar em `src/components/ui/dialog.tsx`. |
| Servidor | `supabase/functions/season-guide/`, a migration do guia e a seção `[functions.season-guide]` em `supabase/config.toml`. Preserve a configuração de destino e as demais funções da branch de publicação. |
| Evidências | Este roteiro, o super prompt, a fonte `13_Contrato_da_Temporada.json` e `scripts/review-season-guide-browser.mjs`. O teste verifica a igualdade entre a fonte editorial e a cópia servida. |

Use uma branch de revisão a partir da `main` vigente. Confirme a presença de `getFunctionsBaseUrl` e da sessão em `useSupabaseAuth`, disponíveis na revisão do editor consultada. Depois da revisão do PR e da ativação homologada no Supabase, confira na prévia do Lovable o acesso de visitante e o institucional. Abra o alerta em Segurança para identificar a ocorrência e a severidade antes de publicar. O botão **Publicar alterações** é a última etapa.
