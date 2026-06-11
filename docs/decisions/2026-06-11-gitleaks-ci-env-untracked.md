# Decisão · Gitleaks bloqueante no CI + .env removido do versionamento

**Data:** 2026-06-11 · **Status:** Implementado · **Origem:** ciclo v7.1, dim. 3 (segurança)

## Achado real (inspeção antes do gate)

Antes de ligar o alarme, a varredura local encontrou o que o alarme teria gritado:

1. **`.env` estava versionado no git** contendo 2 JWTs Supabase.
2. **`.gitignore` não tinha `.env`** — o `.env.example` até afirmava "ele está no
   .gitignore", promessa que o repo não cumpria.
3. `.gitleaks.toml` já existia (bem configurado), mas **sem job no CI** — alarme
   instalado, fio desligado.

**Severidade honesta:** os 2 tokens são `role: anon` — chaves públicas por design,
protegidas por RLS (modelo padrão Supabase/Lovable). Não é vazamento de credencial
privilegiada. Mas `.env` versionado é o anti-padrão que um dia recebe um
service_role key.

## Correção (ramo Evolutivo)

1. `.env*` adicionado ao `.gitignore` (arquivo local preservado — dev continua funcionando).
2. `git rm --cached .env` — fora do tracking.
3. Job `secrets` **bloqueante** no CI (gitleaks-action@v2, fetch-depth 0, config própria).
4. Allowlist cirúrgica: os **dois tokens exatos** (por fingerprint do payload, não
   o caminho `.env`) — commits futuros de `.env` continuam sendo bloqueados.

## Pendência de higiene (ação externa recomendada)

Os tokens anon permanecem no histórico do git. Por serem públicos por design, a
rotação não é urgente — mas é higiene: rotacionar no painel Supabase
(Settings → API) e remover as duas linhas da allowlist. Registrado no snapshot.

## Verificação

| Item | Estado |
|---|---|
| `.env` fora do tracking, preservado localmente | ✓ |
| `.gitignore` cobre `.env`, `.env.local`, `.env.*.local` | ✓ |
| Job gitleaks bloqueante no ci.yml | ✓ (roda no 1º PR) |
| Varredura heurística local de outros padrões de secret | limpa |

Dim. 3 permanece 4 (gate para 5 inclui reconciliar catálogos + auditoria RLS),
mas com o controle de secrets agora contínuo, não pontual.
