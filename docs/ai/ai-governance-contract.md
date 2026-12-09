# AI Governance Contract

## Pipeline (mandatory for every AI call)

```
Input → Safety Check → Rate Limit → Model Select → Execute → Validate → Log
```

## Safety Levels
| Level | Behavior |
|-------|----------|
| `standard` | Normal output validation |
| `elevated` | Extra content filtering |
| `clinical_guard` | CVV redirect on risk keywords |

## Rate Limits (per plan)
| Plan | Monthly | Daily | Max Tokens |
|------|---------|-------|-----------|
| Free | 60 | 5 | 512 |
| Starter | 200 | 15 | 768 |
| Pro | 500 | 40 | 1024 |
| Rede | 2000 | 100 | 1024 |

## Model Routing
- Free → Gemini 2.5 Flash Lite (always)
- Simple tasks → Gemini 2.5 Flash
- Complex reasoning → Gemini 2.5 Pro
- Throttled (>95%) → Downgrade to Flash Lite

## Logging Requirements
Every AI call MUST log:
- `dynamic_type`, `model_used`, `response_time_ms`
- `safety_flag`, `validation_passed`
- `input_tokens`, `output_tokens`, `cost_usd`

## Fallback Protocol
1. Timeout after 45s → return cached/local result
2. Model unavailable → downgrade to lighter model
3. All models down → show registry fallback message

## Avaliação offline (sem chamar o modelo)

Toda guarda e todo validador de saída têm um teste com **entradas ou respostas
simuladas**, escritas para o teste (nunca dados de usuários reais), que roda no
CI sem custo de modelo nem rede.

| Peça | Código | Avaliação | Critério |
|------|--------|-----------|----------|
| `clinical_guard` (entrada) | `supabase/functions/_shared/crisis-guard.ts` | `crisis-guard.test.ts`: mensagens de risco e benignas no jeito que estudantes escrevem (sem acento, caixa alta, pontuação) | Recall 100% no corpus de risco; falsos positivos aceitos ficam listados no teste |
| Validação de tool calls (saída) | `supabase/functions/_shared/agent-tool-calls.ts` | `mentor-agent/agent-output.test.ts`: saídas boas e defeituosas do modelo (tool inventada, JSON truncado, enum errado, acima do teto) | Só vira efeito colateral o que passa no schema e no teto; o resto volta em `rejected` |

Regras:
1. **Saída do modelo é entrada não confiável.** Nada que o modelo devolve vira
   escrita no banco, notificação ou alerta sem passar por um validador puro e testado.
2. **Mudou a lista de frases de crise?** É decisão clínica: revisão da
   psicologia responsável, e o corpus do teste cresce junto (um caso por frase nova).
3. **Novo agente com tools** declara os schemas num arquivo próprio sem imports
   Deno (`<function>/tools.ts`), para o teste usar o mesmo schema que vai ao gateway.
4. Avaliação de **qualidade** da resposta (tom, utilidade) precisa de modelo real e
   de amostra revisada por pessoa; fica para a homologação, nunca contra produção.
