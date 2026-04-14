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
