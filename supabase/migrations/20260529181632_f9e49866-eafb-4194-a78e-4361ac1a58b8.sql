-- Neutralizada em 9/12/2026 (achado F-001, docs/security/credential-exposure-findings.md).
-- A versão original criava ou redefinia uma conta administrativa com senha
-- literal. Bancos que já aplicaram esta migration não a reexecutam; bancos
-- novos (homologação, remix, reset) passam a não recriar essa conta.
-- Não restaurar o conteúdo anterior a partir do histórico do Git.
SELECT 1;
