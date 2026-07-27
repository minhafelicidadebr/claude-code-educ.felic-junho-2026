# DECISIONS — log de decisões materiais (ToT enxuto)

Formato: `DEC-XXX — Escolha: [caminho]. Motivo: [segurança + valor + reversibilidade].
Alternativa descartada: [motivo objetivo].` Uma linha por decisão. Não reabrir sem
evidência nova. Critérios de pontuação em `MASTER_PLAN.md` §Formato de decisão.

---

DEC-001 — Escolha: Caminho B (fundação reutilizável) para o Claim Registry central
em `src/lib/claims/` em vez de corrigir textos pontualmente por página. Motivo:
segurança alta (fonte única evita nova regressão de claim), reversível (é dado + 1
componente, não migration), habilita as ondas seguintes (Oferta A/B dependem dele),
custo de manutenção menor que N correções dispersas. Alternativa descartada:
Caminho A (patch direto no texto de cada página) — mais rápido agora, mas não
escala para as próximas frentes que também precisam consultar status de claim
(pricing, contratar, IA) e reintroduziria o mesmo risco que a Onda 20 do histórico
do repo já mostrou (proveniência dispersa, sem registro único).

---

DEC-002 — Escolha: Caminho A (correção mínima reversível) para o achado
"COPSOQ III" vs "COPSOQ II" — corrigir só a copy pública, não renomear o
`surveyId: 'copsoq-iii'` interno usado em `copsoq-data.ts`/`diagnostic-access.ts`/
`Diagnosticos.tsx`. Motivo: segurança alta (copy errada citando fonte errada é o
risco real — resolvido), reversível, baixo custo, e renomear o identificador
interno tocaria gamificação/dashboard/diagnóstico sem ganho de defensabilidade
(é só um nome de variável, não aparece pro usuário). Alternativa descartada:
Caminho B (renomear `copsoq-iii` → `copsoq-ii` em todo o codebase) — mais
"correto" estruturalmente, mas escopo de refactor não pedido nesta frente e risco
de regressão em fluxo de gamificação/XP que não foi tocado.

---

DEC-003 — Escolha: Caminho A (correção mínima reversível) para o guard de
negação do `check-claims.ts` — janela curta (15 chars, só "não"/"nunca"
imediatamente antes do match) em vez de NLP real. Motivo: resolve os 2 casos
reais conhecidos (TRANSPARENCY_NOTE negado, comentário de código) sem
falso-negativar claims genuínos na mesma linha — provado ao vivo (janela de 30
chars + marcador "sem " tinha engolido 2 violações reais por acidente antes do
ajuste). Alternativa descartada: Caminho B (parser semântico de frase) — esforço
desproporcional a um scanner de regressão, mesmo espírito de simplicidade do
check-hex-budget.ts/check-any-budget.ts já existentes no repo.

---

DEC-004 — Escolha: Caminho A (correção mínima reversível) para o fallback do
checkout desabilitado em `Contratar.tsx` — quando `VITE_PUBLIC_SELF_SERVICE_
CHECKOUT=false`, o submit do formulário monta uma mensagem de WhatsApp
pré-preenchida (nome da escola, plano, seats) e abre o MESMO número já usado
em outros CTAs da própria página, em vez de chamar `mp-create-preference`.
Motivo: zero backend/schema novo (alto valor imediato, baixo custo), 100%
reversível (flip do flag restaura o checkout real), coerente com a filosofia
do plano ("venda consultiva" > automação prematura). Alternativa descartada:
Caminho B (tabela de leads/purchase_intent dedicada com edge function) — é
exatamente o escopo da Onda 3 ("Purchase intent segura"), que ainda não
rodou nesta execução; construir agora seria fora de sequência e dobraria o
custo desta frente sem necessidade.

---

DEC-005 — Escolha: Caminho B (fundação reutilizável) para o guard de
não-produção da Onda 2 — módulo compartilhado em
`scripts/lib/assert-non-production.ts` com allowlist EXPLÍCITA
(`NON_PRODUCTION_PROJECT_REFS`) em vez de só blocklist do ref de produção,
consumido por composição tanto por `scripts/seed-aurora/00-guard.ts` quanto
por `e2e/support/env.ts` (chama o guard genérico primeiro, mantém as
checagens específicas de cada consumidor depois — nada que já funcionava
foi substituído). Motivo: segurança alta (fail-closed real — allowlist
vazia bloqueia por padrão, ao contrário de uma blocklist que libera tudo
que não seja o único ref conhecido), reutilizável pelos dois consumidores
atuais e por qualquer script destrutivo futuro, testável isoladamente (10
testes sem precisar de rede). Alternativa descartada: Caminho A (só
reforçar o guard existente do seed com mais uma checagem inline) — não
seria reutilizável pelo E2E, que hoje confia só numa flag auto-declarada
sem nenhuma verificação cruzada contra a URL real.

---

DEC-006 — Reforço de DEC-002 (não renomear `surveyId: 'copsoq-iii'` nesta
onda), com orientação adicional do founder: registrar formalmente como
dívida de compatibilidade — não "problema resolvido" — e planejar, numa
onda futura, um alias canônico (`copsoq-ii` reconhecido em paralelo ao
legado) com depreciação controlada do nome antigo, nunca uma renomeação
direta que quebre referências históricas (linhas já gravadas em
`diagnostic_results`, eventos de gamificação, URLs). Nenhuma ação de
código nesta onda — só registro de intenção pra priorização futura.

---

DEC-007 — Escolha: Caminho A (correção mínima reversível) para o P0
cross-tenant confirmado em `get_subscription_summary`/`check_feature_access`
(auditoria via skill `supabase-rls-security-definer-auditor`) — nova
migration forward-only reusando o guard `is_admin(auth.uid()) OR
school_id = get_user_school_id(auth.uid())` já estabelecido em
`20260709180000`, em vez de desenhar um mecanismo novo. Motivo: segurança
alta (fecha um vazamento real confirmado por evidência, não suspeita),
reversível (migration aditiva, `CREATE OR REPLACE` preserva assinatura),
zero risco pro único consumidor real (`useSubscription.ts` sempre passa o
próprio `school_id`), coerente com o padrão já testado/em produção no
resto do repo. Bônus no mesmo commit: removida a policy de INSERT público
irrestrito em `purchase_intents` (não tinha consumidor legítimo — a
escrita real é via edge function com `service_role`). Alternativa
descartada: Caminho B (view/RPC nova com allowlist) — reinventaria um
padrão que já existe e está testado em outro lugar do mesmo schema.
**Não aplicada em nenhum banco** (não existe staging/produção acessível
daqui) — fica PREPARED, não PROVEN, até alguém rodar `supabase db push`
contra um projeto real e validar com os testes adversariais colados no
rodapé da própria migration.

---

DEC-008 — Escolha: Caminho A (correção mínima reversível) para o passo 2
do wizard de onboarding institucional — em vez de religar o `INSERT INTO
seasons` que `SetupEscola.tsx` já tinha, ele foi **removido** e o passo
virou "criar a primeira turma". Motivo: investigação mostrou que
`seasons` é uma tabela GLOBAL da plataforma (sem coluna `school_id`) com
RLS `FOR ALL USING (is_admin(auth.uid()))` — só admin de rede pode
escrever nela. O código antigo do wizard sempre foi barrado por RLS pra
qualquer `gestor_escolar` real (silenciosamente engolido por um
`catch{}` vazio em outro trecho do mesmo arquivo); nunca funcionou em
produção, só parecia funcionar porque ninguém tinha testado com uma
conta não-admin. `class_teams`, ao contrário, já é corretamente
tenant-scoped (depois do fix de DEC-009) e é o que o gestor de fato
controla. Alternativa descartada: Caminho B (criar RPC nova
`create_school_season` pra permitir gestor criar temporada por escola) —
inventaria um conceito de "temporada por escola" que não existe no
schema (temporada é claramente uma narrativa/ciclo compartilhado da
plataforma, não um dado por tenant), fora do escopo desta onda.

---

DEC-009 — Escolha: Caminho A (correção mínima reversível) para o gap
cross-tenant encontrado em `class_teams`/`class_team_members` — as
policies `FOR ALL` originais (`20260308230301`) checavam só o papel
(`is_admin OR has_role('gestor_escolar')`), sem comparar `school_id`, o
que permitia qualquer gestor escrever turmas/vínculos de OUTRA escola
via API direta. O hardening de `20260709180000` tinha corrigido só o
`SELECT` dessas duas tabelas, deixando a escrita aberta. Fix: nova
migration substitui as duas policies `FOR ALL` por versões com `USING`
e `WITH CHECK` comparando `school_id = get_user_school_id(auth.uid())`,
mesmo padrão já usado alhures no schema. Motivo: encontrado ao religar
o passo "criar turma" do wizard — sem o fix, a integridade tenant-scoped
exigida pelo gate da Onda 4 ("operações tenant-scoped") não estaria
garantida mesmo com o cliente sempre mandando o `school_id` certo.
Alternativa descartada: confiar só na disciplina do cliente (nunca
mandar `school_id` errado) — não é uma garantia de segurança, é uma
esperança; RLS existe exatamente pra não depender disso.

---

DEC-010 — Escolha: Caminho A (correção mínima reversível) para
"proteção de menores" no onboarding — em vez de inventar uma regra
jurídica (ex.: "menor de 13 exige consentimento do responsável",
específico da LGPD/ECA que este projeto não está autorizado a
codificar como afirmação legal), o produto agora só (1) pergunta uma
FAIXA etária ampla e opcional no `ConsentStep` (nunca data de
nascimento), (2) quando o estudante se declara menor, grava
`review_status: 'REVIEW_REQUIRED'` no próprio `consents` (jsonb) e um
`audit_log` (`minor_consent_review_required`) visível só a admins —
nunca bloqueia o fluxo, nunca afirma que uma regra específica foi
cumprida. A importação CSV institucional (Onda 4, seção 2) já nunca
coletou idade nenhuma — só nome/email/turma — então não precisou de
mudança. Contas criadas via CSV recebem `has_completed_onboarding =
false` por default de schema, o que já as força a passar pelo
`ConsentStep` (com a pergunta de faixa etária) no primeiro login real —
nenhum mecanismo novo foi necessário para isso, é o roteamento que já
existia em `RouteWrappers.tsx`. Alternativa descartada: bloquear ou
exigir aprovação de responsável antes de liberar a conta — seria
inventar um fluxo de consentimento parental que este produto não tem
hoje (sem cadastro de responsável legal, sem verificação de identidade),
e a orientação explícita do founder foi não inventar regra jurídica.

---

DEC-011 — Escolha: Caminho B (fundação reutilizável) para o catálogo de
planos — `plan_catalog_versions` (nunca editado, só nova versão) +
`compute_purchase_quote` como ÚNICO lugar que calcula preço, em vez de
manter o preço espalhado (achado real: 3 cópias já divergentes —
mp-create-preference, pricing-data.ts, e os CASE hardcoded de seats em
activate_subscription_from_mp/get_school_seat_usage, com números
diferentes entre si). Motivo: segurança alta (cliente nunca mais define
preço/seats — servidor sempre recalcula do catálogo), reversível
(aditivo, versão nova nunca quebra cotação antiga), fecha divergência
real medida, não hipotética. Alternativa descartada: Caminho A (só
sincronizar manualmente os 3 lugares) — resolveria hoje e voltaria a
divergir no primeiro reajuste de preço esquecido em algum dos três.

---

DEC-012 — Escolha: Caminho B (fundação reutilizável) para a segurança de
`transition_subscription_status` — a função NÃO tem `GRANT EXECUTE` pra
`authenticated`/`anon`, só é chamável de dentro de outra função
`SECURITY DEFINER` (que herda o contexto do OWNER da função, não do
caller original). RPCs administrativas (`admin_provision_pilot`,
`admin_cancel_subscription_now`, `request_subscription_cancellation`)
ganham `GRANT` próprio, com `origin` FIXO no corpo da função — nunca um
parâmetro repassado do cliente. Motivo: segurança alta — se o parâmetro
`p_origin` fosse a fonte de autorização e a função tivesse `GRANT` pra
`authenticated`, qualquer usuário logado chamaria
`transition_subscription_status(minha_sub, 'active', 'x', 'webhook')` e
se auto-promoveria de graça (a checagem de `is_admin()` só roda pro
branch `p_origin='admin'`). Nunca confiar em autodeclaração do cliente
sobre sua própria autoridade. Alternativa descartada: Caminho A
(confiar em `p_origin` + só documentar "não chame isso do cliente") —
documentação não é controle de acesso.

---

DEC-013 — Escolha: Caminho A (correção mínima reversível) para o
vocabulário de status da state machine — mantidos `trial`/`active`/
`cancelled`/`suspended` (grafia já em uso em `check_feature_access`,
`useSubscription.ts`, `AdminBilling.tsx`) em vez das sugestões do brief
(`trialing`/`canceled`, grafia americana). Adicionados 5 estados novos
aditivos (`draft`, `pending_payment`, `past_due`, `expired`, `refunded`).
Motivo: o brief pediu explicitamente "estados sugeridos, ajustando-os ao
modelo existente" — trocar a grafia quebraria 3 consumidores reais sem
ganho nenhum. Alternativa descartada: adotar a grafia do brief e migrar
os 3 consumidores — trabalho extra sem valor de segurança/produto,
puramente estético.

---

DEC-014 — Escolha: Caminho A (correção mínima reversível) para
provisionamento de piloto sem Mercado Pago — reusa a coluna
`subscriptions.contract_type` já existente (`'subscription'` por
padrão), setando `'assisted_manual'` em vez de criar uma tabela nova de
"contratos externos". Motivo: a coluna já existe, já é lida em
`get_subscription_summary`, e o único requisito real do brief era
"diferenciar contrato externo de pagamento processado pela plataforma"
— um valor de enum-like já resolve isso pra reconciliação
(`reconcile-billing.ts` usa exatamente esse valor pra não marcar
piloto assistido como "assinatura ativa sem pagamento"). Alternativa
descartada: Caminho B (tabela `assisted_contracts` própria) — mais
"correta" estruturalmente, mas nenhum caso de uso desta onda precisa de
mais do que uma flag de origem.

---

DEC-015 — Escolha: Caminho B (fundação reutilizável) para o gate de
TypeScript, após o incidente de processo das Ondas 4-5.

**Causa raiz** (confirmada empiricamente, não suposta): o `tsconfig.json`
raiz deste repo tem `"files": []` + `references` pros projetos reais.
`tsc --noEmit` NÃO segue `references` — só `tsc --build` segue. Rodar
`bunx tsc --noEmit` na raiz portanto checa ZERO arquivos e sai com
código 0 SEMPRE, com ou sem erro no projeto. O CI nunca teve esse bug
(sempre chamou `bun run typecheck` = `tsc --build --force`); o problema
foi eu usar o comando errado nas verificações manuais e tratar "exit 0"
como prova. Isso escondeu um erro de tipo real em `SetupEscola.tsx` por
uma onda inteira.

**Correção, em 4 partes** (nenhuma sozinha seria suficiente):
1. `scripts/check-typecheck-gate.ts` — teste de sanidade DO GATE:
   injeta um erro de tipo temporário em cada projeto do tsconfig e exige
   que `bun run typecheck` o rejeite; falha se algum projeto passar. Foi
   verificado ao vivo que ele detecta a regressão exata (troquei o script
   `typecheck` de volta pra `tsc --noEmit` e o gate acusou).
2. Wired no CI, no mesmo job do typecheck — a prova roda a cada PR.
3. `tsconfig.edge.json` novo — `supabase/functions/_shared/**` não era
   coberto por NENHUM projeto (área cega descoberta ao auditar isto:
   erro de tipo ali passava em silêncio, inclusive na lógica de billing
   e de importação CSV das Ondas 4-5). Inclui um `deno-shim.d.ts` com a
   superfície mínima real do `Deno` usada, e `paths` apontando o import
   `https://esm.sh/@supabase/supabase-js@*` pro MESMO `.d.mts` que o bare
   specifier resolve (mapear pro diretório resolveria `index.d.cts` e
   criaria uma segunda identidade de tipo incompatível).
4. O próprio `check-typecheck-gate` falha se `tsconfig.json` ganhar uma
   `reference` nova sem probe correspondente — área cega nova não passa
   despercebida.

Motivo: segurança alta (um gate que não verifica é pior que não ter
gate — dá falsa confiança e foi exatamente isso que aconteceu),
reversível, barato, e o teste do gate é a única forma de garantir que a
correção não se perca numa refatoração futura de tsconfig. Alternativa
descartada: Caminho A (só trocar o comando nas minhas verificações e
documentar "use `bun run typecheck`") — foi precisamente o tipo de
salvaguarda-por-disciplina que já falhou; documentação não é gate.

---

DEC-016 — Escolha: Caminho A (correção mínima reversível) para o
Evidence-to-Action Loop (Onda 7C) — reusa `nr1_action_plans`/
`nr1_action_evidences` (já tenant-scoped desde `20260430042221`) em vez
de desenhar um domínio novo, e implementa a guarda "não concluir sem
evidência" + o histórico de transição via TRIGGER (`BEFORE`/`AFTER
UPDATE`), não via uma RPC nova que o hook precisaria passar a chamar.
Motivo: segurança alta (a guarda funciona mesmo se algo além do hook
escrever na tabela direto — RLS já permite `UPDATE` pra managers; uma
guarda só em RPC dependeria de todo write futuro lembrar de passar por
ela), zero mudança exigida em `useNR1ActionPlans.ts`/
`NR1ActionPlanBoard.tsx` (o `UPDATE` que já existia continua idêntico,
só passa a ser validado/auditado por baixo), reversível (trigger é só
mais uma migration forward-only). Estados `blocked`/`cancelled`
aditivos ao enum (`ALTER TYPE ADD VALUE`), nomeados em inglês por não
ter tradução natural pros 5 originais em português sem invadir copy —
tratados como identificador técnico, o board mapeia rótulo em
`ACTION_STATUS_META`. Alternativa descartada: Caminho B (RPC
`transition_nr1_action_status` nova, mesmo padrão de
`transition_subscription_status` da Onda 5) — correto pra billing
(onde o `origin` precisa ser fixo no código por risco de escalação de
privilégio real), mas desproporcional aqui: não há nenhum caminho onde
`p_origin` poderia ser abusado pra ganho financeiro/de acesso, e a
migração exigiria reescrever o hook e o board existentes sem ganho de
segurança adicional sobre o trigger.

---
