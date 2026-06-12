
-- Dev sandbox school
INSERT INTO public.school_nodes (school_id, node_name, node_motto, city, state)
VALUES ('dev-sandbox', 'Dev Sandbox (Testes)', 'Ambiente de desenvolvimento — uso interno', 'Brasília', 'DF')
ON CONFLICT (school_id) DO NOTHING;

-- Open admin_rede invite token (valid 10y, any email)
INSERT INTO public.invite_tokens (token, school_id, role, invited_by, expires_at, note)
VALUES (
  'DEV-ADMIN-2026',
  'dev-sandbox',
  'admin_rede',
  '00000000-0000-0000-0000-000000000000',
  now() + interval '10 years',
  'Convite de desenvolvedor — acesso admin para QA de todos os perfis'
)
ON CONFLICT (token) DO UPDATE SET expires_at = EXCLUDED.expires_at, used_at = NULL, used_by = NULL;
