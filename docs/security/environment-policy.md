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

---

## Procedimento de Rotação Emergencial de Credenciais

Aplicar **imediatamente** quando houver suspeita de vazamento (commit acidental,
fork público, screenshot, compartilhamento indevido). Referência operacional:
`p0-1-rotacao-checklist.md`.

### Ordem de execução (não pular passos)

1. **Revogar no painel Supabase**
   `Dashboard → Project → Settings → API → Reset` para `anon` e, se exposta,
   `service_role`. Copiar as novas chaves.
2. **Auditar histórico Git**
   ```bash
   git log --all --full-history -- .env
   rg -n "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9\." -g '!node_modules'
   ```
3. **Reescrever histórico** (BFG ou `git filter-repo --path .env --invert-paths`)
   e `git push --force`. Notificar colaboradores para re-clone.
4. **Atualizar Lovable Cloud → Secrets** com as novas chaves
   (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`,
   `VITE_SUPABASE_PROJECT_ID`, `SUPABASE_SERVICE_ROLE_KEY` etc.).
5. **Validar runtime**: login, RLS, edge functions, Realtime.
6. **Monitorar 24h** os logs do Supabase por uso da chave antiga.
7. **Documentar o incidente** internamente (Art. 46 LGPD — medidas técnicas).

### Prevenção contínua

- `.gitignore` bloqueia `.env`, `.env.*`, `*.pem`, `*.key`, `secrets.json`.
- `.gitleaks.toml` na raiz com regras para JWT Supabase, MP, Google API.
- Pre-commit hook recomendado:
  ```sh
  # .git/hooks/pre-commit
  #!/bin/sh
  gitleaks protect --staged -v || exit 1
  ```
- Revisão de PR: qualquer diff que toque `.env*` exige aprovação de segurança.

### Classificação do risco

| Chave             | Tipo     | Impacto se vazada                                  |
| ----------------- | -------- | -------------------------------------------------- |
| `anon` (JWT)      | Pública  | Limitado por RLS — ainda assim, rotacionar         |
| `service_role`    | Privada  | **Crítico** — bypass total de RLS, rotacionar JÁ   |
| `MP_ACCESS_TOKEN` | Privada  | Acesso a cobranças e webhooks Mercado Pago         |
| `GEMINI_API_KEY`  | Privada  | Custo + quota AI, possível abuso                   |

