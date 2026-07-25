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
