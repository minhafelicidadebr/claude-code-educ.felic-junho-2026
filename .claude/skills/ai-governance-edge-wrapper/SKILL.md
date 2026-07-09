---
name: ai-governance-edge-wrapper
description: >
  Garantir que toda edge function de IA cumpra o AI Governance Contract deste repo:
  safety preflight (clinical_guard/CVV), tenant + plan + rate limit, prompt registry,
  model router (Gemini), logging obrigatório, output validation, fallback e auditabilidade.
  Use ao criar/editar qualquer function em supabase/functions que chame um LLM
  (ai-mentor, psychosocial-chat, diagnostic-chat, mentor-agent, nr1-elias-analysis,
  sentiment-analyze, *-chat, embaixadoria-ai) ou ao revisar governança de IA.
---

# AI Governance Edge Wrapper

Fonte da verdade: **`docs/ai/ai-governance-contract.md`**. Esta skill NÃO reinventa política —
ela **faz cumprir** o contrato existente em cada function. Se o contrato mudar, ele vence; atualize
a function e aponte a mudança.

## Pipeline obrigatório (toda chamada de IA)

```
Input → Safety Check → Rate Limit → Model Select → Execute → Validate → Log
```

Nenhuma etapa é opcional. Uma function que chama LLM direto (sem preflight/rate/log) está fora de conformidade.

### 1. Safety preflight
- Níveis: `standard` (validação normal) · `elevated` (filtro extra) · `clinical_guard`
  (redirect CVV em palavras-chave de risco). Funções de bem-estar/psicossocial = `clinical_guard`.
- Guarda clínica: ideação suicida/autolesão/crise → resposta fixa CVV **188** / cvv.org.br / SAMU 192,
  **sem** dicas de produtividade. Já implementado em `psychosocial-chat` — replicar padrão, não regredir.

### 2. Tenant + plan + rate limit
- Derivar `org_id`/plano do JWT do caller (nunca do body confiável).
- Limites por plano (do contrato): Free 60/mês·5/dia·512tok · Starter 200/15/768 · Pro 500/40/1024 ·
  Rede 2000/100/1024. Exceder → 429 com mensagem clara, sem executar o LLM.

### 3. Model router
- Free → Gemini 2.5 Flash Lite (sempre). Tarefa simples → Flash. Raciocínio complexo → Pro.
  Uso >95% do limite → downgrade para Flash Lite.

### 4. Execute + output validation
- Aplicar anti-alucinação (fonte obrigatória em afirmação técnica), N<5 quando houver agregação,
  e nunca vazar prompt de sistema / chave / dado de outro tenant na resposta.
- Timeout 45s.

### 5. Logging obrigatório (auditabilidade)
Toda chamada DEVE registrar: `dynamic_type`, `model_used`, `response_time_ms`, `safety_flag`,
`validation_passed`, `input_tokens`, `output_tokens`, `cost_usd`. Sem log = não auditável = não conforme.

### 6. Fallback protocol
1. Timeout 45s → resultado cacheado/local. 2. Modelo indisponível → downgrade. 3. Todos fora →
mensagem de fallback do registry. Nunca estourar erro cru pro usuário.

## Riscos estruturais deste repo (checar)

- **Não há `supabase/functions/_shared/`** — cada function tem seu `index.ts` isolado. Isso significa
  que safety/rate/log tendem a ser **duplicados ou omitidos** por function. Ao tocar qualquer AI function,
  confirme que ela implementa as 6 etapas; se estiver copiando lógica, considere propor um módulo shared
  (mudança justificada, não drive-by) em vez de divergir mais.
- `MASTER_PROMPT` embarcado em build costuma estar "in sync" com `docs/rag/*` e `docs/ai/*` — mantenha o par sincronizado.
- Chaves (`OPENAI_API_KEY`, `GOOGLE_GEMINI_API_KEY`, `MP_ACCESS_TOKEN`, service-role) só via `Deno.env`
  nas functions — nunca no bundle do cliente (nada de prefixo `VITE_`), nunca logadas.
- CORS `Access-Control-Allow-Origin: *` aparece em functions — ok para chamadas públicas anon, mas
  functions que escrevem dado sensível precisam exigir auth real, não confiar só em CORS.

## Saída

Para cada function revisada: **checklist das 6 etapas (✓/✗/N-A) · lacunas de conformidade com o
contrato · risco (P0 sem safety/rate → P2 sem campo de log) · correção mínima**. Não implemente feature
nova; só traga a function ao contrato. Cite `docs/ai/ai-governance-contract.md` como referência.
