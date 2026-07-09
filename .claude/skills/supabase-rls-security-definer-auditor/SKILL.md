---
name: supabase-rls-security-definer-auditor
description: >
  Auditar segurança Supabase deste SaaS multi-tenant: RLS, policies, RPCs, SECURITY DEFINER,
  GRANT EXECUTE, auth.uid(), isolamento por organização (org_id), membership, roles (has_role /
  user_roles) e vazamento de dados entre tenants. Use ao criar/revisar migrations, funções SQL,
  policies, edge functions que leem/escrevem tabelas, ou ao investigar suspeita de leak cross-org.
---

# Supabase RLS & SECURITY DEFINER Auditor

Contexto real do repo: **70 migrations**, ~**467** referências a `auth.uid()`, **40** arquivos
com `SECURITY DEFINER`, `has_role` (~111), `user_roles` (~43), `org_id` (~38). Multi-tenant por
organização. Um erro de policy aqui = vazamento de dados psicossociais sensíveis entre empresas.

## O que auditar (checklist)

### 1. RLS ligado em TODA tabela com dado de tenant
- Toda tabela nova com `org_id`/`organization_id`/`user_id` DEVE ter `ENABLE ROW LEVEL SECURITY`.
- Tabela sem RLS + `GRANT` a `anon`/`authenticated` = leak. Sinalize imediatamente.
- Confirmar que não há `FORCE ROW LEVEL SECURITY` faltando quando o owner também deve ser filtrado.

### 2. Policies — isolamento por organização
- Toda policy `SELECT/INSERT/UPDATE/DELETE` deve ancorar em `auth.uid()` **e** no tenant do usuário.
- Padrão correto: `org_id IN (SELECT org_id FROM memberships WHERE user_id = auth.uid())`
  ou via função `is_org_member(org_id)` — **não** apenas `user_id = auth.uid()` quando o dado é da org.
- `USING` (leitura/linha visível) **e** `WITH CHECK` (escrita) devem existir e casar. `WITH CHECK`
  ausente num `INSERT`/`UPDATE` = usuário grava linha para outro tenant. Red flag clássica.
- Cuidado com policy `USING (true)` ou `TO public` — quase sempre erro.

### 3. SECURITY DEFINER — a superfície mais perigosa
- Função `SECURITY DEFINER` roda com privilégios do owner e **ignora RLS** das tabelas que acessa.
  Cada uma DEVE: (a) fixar `SET search_path = public, pg_temp` (contra hijack de search_path);
  (b) revalidar autorização internamente (`auth.uid()`, membership, role) — não confiar no caller;
  (c) ter `GRANT EXECUTE` só para os roles estritamente necessários (nunca `PUBLIC` sem motivo).
- Funções "service-only" (chamadas só por service_role/edge) NÃO devem ter `GRANT EXECUTE TO authenticated/anon`.
- Verifique se o retorno de uma DEFINER não devolve linhas de outros tenants (ela fura RLS por definição).

### 4. Roles & membership
- `has_role(...)` / `user_roles`: confirme que a checagem de admin/gestor não pode ser forjada pelo
  cliente (role deve vir do banco por `auth.uid()`, nunca de um campo enviado pelo frontend/JWT custom não verificado).
- Escalonamento: um membro comum não pode se auto-promover via `UPDATE` numa policy permissiva demais.

### 5. Edge functions tocando tabelas
- Se a function usa `SUPABASE_SERVICE_ROLE_KEY`, ela **bypassa RLS** — toda autorização vira
  responsabilidade do código. Confirme filtro explícito por `org_id`/`user_id` derivado do JWT do caller,
  nunca de parâmetro confiável do body.
- Nunca retornar o client service-role ao browser; nunca logar a service key.

## Como auditar (comandos read-only, sem tocar produção)

```sh
grep -rl "ENABLE ROW LEVEL SECURITY" supabase/migrations   # tabelas com RLS
grep -rn "SECURITY DEFINER" supabase/migrations            # revisar cada uma
grep -rn "GRANT EXECUTE" supabase/migrations               # a quem se concede
grep -rn "USING (true)\|TO public\|TO anon" supabase/migrations  # candidatos a leak
grep -rn "search_path" supabase/migrations                 # DEFINER sem search_path fixo?
```

## Saída da auditoria

Tabela por achado: **arquivo:linha · severidade (P0 leak / P1 escalonamento / P2 hardening) ·
o que fura · cenário de exploração concreto (tenant A lê dado de tenant B) · correção sugerida**.
Nunca aplique correção destrutiva; proponha migration nova forward-only. Marque claramente o que é
**confirmado** vs **suspeita a validar**. Não rode nada contra o banco remoto de produção.
