# Homologação isolada: passo a passo

26/12/2026. **Nada daqui foi executado ainda.** O objetivo é ter um banco
separado, só com dados inventados, para provar que uma escola não vê os dados
da outra.

## Sua parte

### 1. Criar o projeto

- [ ] Em <https://supabase.com/dashboard>, crie um projeto novo chamado
      `game-felicidade-homologacao`. **Não** use o Lovable nem um projeto
      existente.
- [ ] Guarde a senha do banco num gerenciador de senhas. Use só letras e
      números, para a conexão não precisar de conversão.
- [ ] Anote o **project ref**: as 20 letras do endereço do projeto.
- [ ] Não importe dados reais e não copie nada da produção.

### 2. Criar o ambiente no GitHub

- [ ] No repositório, **Settings → Environments → New environment**, nome
      exato `staging`.
- [ ] Em **Deployment branches**, permita só `main`.
- [ ] Cadastre os segredos **nesse ambiente**, não no repositório:

| Segredo | Onde encontrar no projeto de homologação |
| --- | --- |
| `VITE_SUPABASE_PROJECT_ID` | o project ref |
| `VITE_SUPABASE_URL` | `https://<ref>.supabase.co` |
| `NON_PRODUCTION_PROJECT_REFS` | o project ref de novo |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | chave pública (publishable ou anon), nas configurações de API |
| `SUPABASE_SERVICE_ROLE_KEY` | chave secreta (secret ou service_role), nas configurações de API |
| `SUPABASE_DB_URL` | botão **Connect → Session pooler**, trocando o campo da senha pela senha do banco |

Nunca cole esses valores em conversa, documento ou arquivo do repositório.
Assim que os segredos existirem, a rotina diária "Billing Reconciliation"
passa a rodar de verdade contra a homologação (só leitura). Até o passo
"aplicar", ela pode falhar por falta de tabelas; não é problema de produção.

### 3. Rodar

Em **Actions → Homologação isolada → Run workflow**, um modo por vez, só
avançando se o anterior ficar verde:

- [ ] `conferir`: valida os segredos, sem conectar no banco.
- [ ] `simular`: conecta e lista o que seria criado, sem alterar.
- [ ] `aplicar`: cria as tabelas. Pede o project ref digitado.
- [ ] `testar`: cria escolas e pessoas fictícias, tenta furar o isolamento e
      remove o que criou.

O repositório é público, então os registros dessas execuções também são. Os
scripts não imprimem os segredos e só usam dados fictícios.

## O que esperar

- `aplicar` pode parar numa migration: a sintaxe foi conferida, mas o histórico
  inteiro nunca rodou num banco vazio. Pare e registre o erro; não edite a
  migration nem corrija à mão no painel.
- `testar` deve acusar falha no cenário 7 de `cross-tenant` até as funções
  serem publicadas na homologação, que é uma etapa com autorização própria.

## Pronto quando

- [ ] 90 migrations aplicadas sem erro.
- [ ] As quatro suítes verdes, incluindo o controle positivo.
- [ ] Relatório `HOMOLOGACAO_<data>.md` com o commit, o resultado de cada
      passo e os desvios.

Só depois disso entram as propostas de RLS por escola. A sequência técnica
completa está em [`PLANO_HOMOLOGACAO.md`](../engineering/PLANO_HOMOLOGACAO.md).

## Se precisar desfazer

O banco é descartável: apague o projeto de homologação no painel do Supabase,
conferindo o nome antes, e remova os segredos do ambiente `staging`.
