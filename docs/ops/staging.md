# Estratégia de Staging — Game da Felicidade

**Status:** documentado em 2026-06-11 · **Modelo:** preview-por-branch (Lovable)

## Como funciona hoje (de fato, não aspiracional)

| Ambiente | Origem | URL | Banco |
|---|---|---|---|
| **Produção** | branch `main` | domínio publicado do Lovable | Supabase projeto principal |
| **Staging (preview)** | qualquer branch/PR | preview do Lovable por branch | mesmo projeto Supabase |
| **Local** | `npm run dev` | localhost:8080 | mesmo projeto (via `.env` local) |

O Lovable gera preview automático por branch — esse é o staging de fato.
O merge na `main` é o **único gate humano** entre staging e produção.

## Limitação conhecida (registrada, não escondida)

Preview e produção compartilham o **mesmo banco Supabase**. Isso significa:
- Teste de migração destrutiva em preview afeta produção.
- Dados de teste podem poluir métricas reais.

**Mitigações vigentes:**
1. Migrações são aditivas por convenção (nunca DROP sem decision log).
2. Features novas nascem atrás de flag (`src/lib/flags.ts`) — preview testa com
   flag ligada via localStorage sem afetar usuários.
3. RLS isola por escola — dados de teste ficam na escola de teste.

## Evolução planejada (quando houver dados reais em produção)

Criar segundo projeto Supabase (`-staging`) com migrations aplicadas via CI e
seeds sintéticos. Gate: primeira escola pagante ativa. Antes disso, o custo
(manter dois bancos sincronizados) supera o benefício.

## Checklist pré-merge (staging → produção)

- [ ] CI verde no PR (typecheck + testes + build + gitleaks)
- [ ] Smoke test no preview do Lovable (login, dashboard, check-in)
- [ ] Se houve migração: aplicada e verificada antes do merge do código que a usa
- [ ] Feature nova: flag default OFF em produção
