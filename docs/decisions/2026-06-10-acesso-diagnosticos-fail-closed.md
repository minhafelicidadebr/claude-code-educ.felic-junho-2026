# Decisão · Acesso a diagnósticos — COPSOQ vazando para estudantes (fail-open corrigido)

**Data:** 2026-06-10 · **Status:** Implementado · **Origem:** ToT comitê — assento Segurança/LGPD

## Bug real encontrado

`diagnostic-access.ts` declara no cabeçalho: "COPSOQ II is OCCUPATIONAL ONLY —
never for students or families". Mas:

1. Os surveys reais do app incluem `copsoq-ii-short` e `copsoq-ii-medium`
   (diagnostics-data.ts) — **nenhum dos dois tinha regra** em SURVEY_ACCESS_RULES
   (a única regra COPSOQ era `copsoq-iii`).
2. `canAccessSurvey` falhava **aberta**: survey desconhecido → `return true`.

**Consequência: estudantes (menores) podiam abrir o COPSOQ II short/medium.**
Além da questão ética (instrumento ocupacional aplicado a menores), respostas
de estudantes misturadas à amostra contaminariam a evidência NR-1 da escola —
defensabilidade do PGR comprometida.

## Correção (ramo Evolutivo do ToT)

1. **Regras explícitas** para `copsoq-ii-short` e `copsoq-ii-medium` (idênticas
   ao copsoq-iii: liga das gestões, estudantes/famílias bloqueados).
2. **Fail-closed para a população vulnerável**: survey sem regra agora é
   bloqueado para a liga das turmas (estudante, líder estudantil, família) e
   liberado para staff — não quebra fluxos administrativos.
3. **getBlockedReason** generalizado para qualquer id `copsoq*`.

## Invariantes congelados (29 novos testes, 238 total)

- **[NORMATIVO]** nenhuma variante COPSOQ acessível por estudante/líder/família —
  incluindo variantes futuras sem regra (defesa em profundidade testada).
- **[CI]** todo survey do app (SURVEYS_DATA + COPSOQ_SURVEY) tem regra explícita —
  survey novo sem regra = CI vermelho, não fail-open silencioso. Exatamente o
  invariante que teria capturado este bug (mesmo padrão registry × quotas da IA).
- **[LGPD]** minNForAggregation ≥ 5 em todas as regras; boundaries N=4/5 e N=9/10.
- **[RBAC]** rotas /admin/* nunca ALL_AUTHED nem acessíveis a estudante/família;
  NR-1 compliance restrita a papéis ocupacionais; loop essencial do estudante
  (dashboard, checkin, missões, diagnósticos) garantido.

## Padrão consolidado (3ª ocorrência)

Mapas de autorização/catálogo com fallback permissivo são bugs latentes:
1. PROMPT_REGISTRY × PLAN_QUOTAS (dynamics pagos bloqueados)
2. SURVEY_ACCESS_RULES × SURVEYS_DATA (COPSOQ vazando para menores)
3. Catálogos de drivers divergentes (chip pendente)

Regra de engenharia adotada: **todo mapa de governança falha fechado para a
população vulnerável e tem invariante de CI exigindo cadastro completo.**
