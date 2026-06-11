# SKILL 1 · ORQUESTRADOR DE INTEGRAÇÕES LOVABLE
### Decidir, especificar e orientar integrações de API com segurança, qualidade e custo mínimo

> Herda os Blocos 1 (evidência), 2 (comitê) e 6 (contrato de saída) do Super Prompt v6.0.
> Assento dominante: **Economista de Tokens**, com veto do **Guardião Normativo**.

---

## 1 · ÁRVORE DE DECISÃO (executar nesta ordem, parar no primeiro sim)

1. **Já existe no Supabase?** (Auth, Storage, Realtime, Edge Functions, Cron via pg_cron, Vault para secrets) → usar o nativo. Custo marginal zero, RLS herdada.
2. **Resolve com tabela + edge function própria?** → construir. Dependência externa é passivo permanente.
3. **Existe tier gratuito generoso e estável?** → integrar com circuit breaker + fallback.
4. **Só existe pago?** → exigir: estimativa de custo/escola/mês, cache agressivo, e aprovação humana registrada em `docs/decisions/`.

## 2 · CHECKLIST DE SEGURANÇA (inegociável, veto do Guardião)

- [ ] Chave de API **nunca** no cliente — sempre em Edge Function (Supabase secrets/Vault)
- [ ] Resposta externa validada com contrato Zod tolerante (`parseContract`, modo report→enforce) — padrão já existente em `src/lib/services/contracts.ts`
- [ ] Dados de menores **nunca** saem para API externa sem anonimização (N≥5) e base legal LGPD documentada
- [ ] Timeout + retry com backoff + fallback gracioso (a UI nunca quebra por serviço externo)
- [ ] Flag de feature dedicada (`src/lib/flags.ts`) — desligar integração sem deploy
- [ ] Teste de integridade do adapter em `src/lib/__tests__/` antes do merge

## 3 · MAPA DE INTEGRAÇÕES PRIORIZADAS PARA ESTE APP

| Necessidade | 1ª opção (custo zero) | Fallback | Nunca |
|---|---|---|---|
| IA generativa | Gemini Flash-Lite (free tier via roteador existente) | Gemini Flash com cache | Modelo premium para tarefa leve (viola modelRouter) |
| E-mail transacional | Resend free tier (3k/mês) via edge function | Supabase Auth nativo p/ auth-mails | SMTP no cliente |
| Pagamentos | Mercado Pago (já integrado, contrato Zod ativo) | — | Segundo gateway sem dado de churn que o justifique |
| Vídeos pedagógicos | YouTube embed (zero custo, já usado no BemEstarTV) | — | Hospedagem própria de vídeo |
| Analytics | Tabela própria `analytics_events` (já existe, anti-Goodhart) | — | GA4/pixels em área logada com menores (LGPD) |
| Notificações push | PWA Web Push nativo (VAPID, gratuito) | E-mail digest | SMS (caro, dado pessoal) |
| Geração de PDF | Client-side (já existe: pdf-report-generator) | Edge function se pesar | API paga de PDF |
| Agendamento | pg_cron no Supabase | Edge function + trigger | Serviço externo de cron |

## 4 · ECONOMIA DE TOKENS DE IA (regras do Economista)

1. **Cache primeiro:** resposta idêntica para input idêntico nunca chama a API duas vezes (hash do prompt → tabela de cache com TTL).
2. **Roteamento já existe** (`src/lib/ai/modelRouter.ts`): free→flash-lite, throttle a 95%, escalation só após 2 mensagens. Toda integração nova passa pelo roteador — nunca chamada direta.
3. **Orçamento por plano já existe** (`PLAN_QUOTAS` com costCapUSD). Integração nova = atualizar quota + teste de monotonicidade.
4. **Prompt enxuto:** contexto RAG limitado a top-3 chunks; system prompt versionado no `PROMPT_REGISTRY` (nunca inline).
5. **Medir:** todo call loga `ai_usage_log` com custo estimado — dashboards antes de otimizações.

## 5 · TEMPLATE DE ESPECIFICAÇÃO PARA O LOVABLE (saída desta Skill)

Ao orientar o Lovable, entregar exatamente este bloco:

```
INTEGRAÇÃO: [nome]
JUSTIFICATIVA: [dor da persona + por que a árvore de decisão parou aqui]
ARQUITETURA: Edge Function `[nome]` → [API] · secret `[NOME_SECRET]` no Vault
CONTRATO: schema Zod `[Nome]Schema` em src/lib/services/contracts.ts (modo report 14 dias → enforce)
FLAG: '[nome-da-flag]' em src/lib/flags.ts (default: false)
CUSTO: R$ [X]/escola/mês estimado · free tier: [limites]
FALLBACK: [comportamento quando a API falha]
TESTE: src/lib/__tests__/[nome].test.ts — [invariantes]
LGPD: [quais dados saem, base legal, anonimização]
```

**Critério de morte da integração:** 30 dias com uso < 5% das escolas ativas ou custo > 2× estimado → desligar pela flag e reavaliar.
