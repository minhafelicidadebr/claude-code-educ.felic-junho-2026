# Continuidade Codex — Game da Felicidade

Leia `CLAUDE.md` para stack e comandos. Para esta worktree, o checkpoint atual é
`docs/game-felicidade/HANDOFF_CODEX.md`; ele reconcilia o estado histórico de
`HANDOFF.md` e `.claude/autonomy/STATE.md` com o diff local.

Contratos da temporada: seis arquivos `00`, `01`, `02`, `03`, `12` e `13` em
`docs/game-felicidade/execucao-2026-09-18/`. Suas propostas metodológicas pendentes
não equivalem a capacidades implantadas ou decisões institucionais ratificadas.

Use Bun. Preserve mudanças recebidas. Sem commit, push, checkout, merge ou deploy
nesta execução. Não execute migrations/seeds remotos ou acesse bancos remotos.
Inicialização local depende de todas as condições do procedimento de homologação;
desagendamento posterior de cron não é isolamento prévio. Yale é protegido.

- Managed Lovable builds require a positive platform marker (generated config CLI path or sandbox project marker) and a target that is absent or explicitly production, since local/staging must never be promoted to managed production; they use the validated hosted connection (falling back to the built-in public managed connection when no .env is supplied) and release-mode client checks, while standalone runs keep the fail-closed target, mode and GAME_BUILD_TARGET guards.
- The default Lovable publish (`vite build`, production mode) has no .env, no platform marker and no generated config path, so its release target comes from the versioned `.env.production`, which may hold only the public target/URL/ref/anon-key allowlist enforced by `scripts/lib/production-env-file.ts`; Vite never loads it in dev/test/staging and `vite preview` refuses its non-local artifact.
