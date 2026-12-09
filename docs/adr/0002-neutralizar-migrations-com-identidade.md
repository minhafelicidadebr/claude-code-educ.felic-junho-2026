# ADR 0002 — Neutralizar migrations que semeiam identidade

Data: 9/12/2026 · Status: aceita (aprovada pela responsável)

## Contexto

As migrations `20260529181632` e `20260612184146` criavam uma conta
`admin_rede` com senha literal e seu perfil/convite. Qualquer banco novo
montado das migrations recriaria essa conta. O `CLAUDE.md` diz que migration
aplicada é imutável.

## Decisão

Exceção à imutabilidade: as duas viram no-op (a RPC de convite é mantida).
`check-env-hygiene` passa a barrar `INSERT INTO auth.users` e senha literal em
migrations.

## Consequências

Bancos existentes não mudam (o Supabase não reexecuta migration aplicada).
Bancos novos nascem sem a conta. O valor segue no histórico do Git; a troca
onde houve reuso continua necessária.
