# Environment & Security Policy

## Variable Classification

| Variable | Type | Scope | Example |
|----------|------|-------|---------|
| `VITE_SUPABASE_URL` | Public | Frontend | `https://xxx.supabase.co` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Public | Frontend | Anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | **Private** | Edge Functions only | Never in frontend |
| `LOVABLE_API_KEY` | **Private** | Edge Functions only | Auto-provisioned |

## Rules
1. **Never** commit `.env` with real secrets
2. Frontend variables must use `VITE_` prefix
3. Private keys live in Lovable Cloud → Secrets
4. Edge functions access secrets via `Deno.env.get()`

## Environments
| Env | Purpose | Config |
|-----|---------|--------|
| Development | Local dev | `.env` (auto-managed) |
| Preview | PR previews | Lovable Cloud |
| Production | Live app | Lovable Cloud |

## LGPD Compliance
- No PII in logs without consent
- Telemetry uses anonymized IDs
- Data requests handled via `lgpd_data_requests` table
