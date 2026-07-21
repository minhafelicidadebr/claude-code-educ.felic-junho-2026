-- Onda 17: alinha os defaults dormentes do emissor à marca única (PR #22).
-- Não altera nenhuma linha existente — issuer_id/issuer_name são sempre
-- gravados explicitamente pela edge function issue-credential e pelo seed;
-- estes defaults só existiriam como fallback de um insert futuro incompleto,
-- e um fallback com a marca extinta seria um dado incorreto por construção.
ALTER TABLE public.verifiable_credentials
  ALTER COLUMN issuer_id SET DEFAULT 'did:web:gamedafelicidade.com.br',
  ALTER COLUMN issuer_name SET DEFAULT 'Game da Felicidade · Instituto Felicidade para Todos';
