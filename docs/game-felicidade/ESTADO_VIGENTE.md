# Estado vigente — Game da Felicidade

Atualizado em 9/12/2026. Este é o ponto de entrada curto do estado atual.
`HANDOFF.md`, `HANDOFF_CODEX.md` e `.claude/autonomy/STATE.md` são registros
históricos: confira a data deles antes de tratar algo ali como atual.

## Git

- `main` em `9c067d4` (PR #46) no momento desta atualização.
- `feat/game-felicidade-lovable-preview` (`13c2643`) diverge do `main` desde
  `80adef3`. O conteúdo dela entra no `main` em PRs separados por risco:
  1. documentação (este PR);
  2. lógica pura da temporada e testes;
  3. demo "Sua semana";
  4. ajustes de telas existentes;
  5. conexão Supabase, Auth e AdminUsers;
  6. funções Edge de IA e migrations, reconciliadas com os PRs #43 e #44.
- Trabalho novo sai sempre de branch criada a partir do `main`.

## Produto

- Onda 1 do Dashboard da Temporada: resolvedor de etapa, hooks unificados e
  porta `SeasonDeliveryRepository` com adaptador em memória.
- `/demo/sua-semana` é demonstração com dados sintéticos, não persistência.
- Persistência, isolamento por escola (RLS, T4/T5, PA1) e homologação estão
  pendentes. A rodada de isolamento local registra runtime NOT_RUN.

## Bloqueios e decisões abertas

- Projeto Supabase de homologação (HA10) ainda não criado. Ferramentas prontas,
  runtime NOT_RUN: `HOMOLOGACAO_PASSO_A_PASSO.md`.
- Rotação da credencial do achado F-001 não confirmada
  (`docs/security/credential-exposure-findings.md`).
- Decisões HA7 (escolas) e demais itens em `ACOES_HUMANAS_PENDENTES.md`.

## Regras

- Sem migrations, seeds, deploy ou acesso a banco remoto sem autorização
  explícita da responsável pelo projeto, a cada vez.
- Propostas SQL em `docs/security/` são documento, não estado de banco.
- Nunca copiar valores de arquivos `.env` para chat, logs ou patches.
- Yale é protegido.
