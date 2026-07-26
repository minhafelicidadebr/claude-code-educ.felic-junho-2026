# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)

## Qualidade

Rede de segurança do Bloco A ("Fundação de Qualidade"). Detalhes completos
em `docs/engineering/environments.md` e `docs/security/environment-policy.md`.

```sh
bun run test        # suíte unitária (Vitest) — hooks e utilitários puros
bun run test:watch  # mesma suíte em modo watch
bun run coverage    # suíte + relatório de cobertura (piso configurado em vitest.config.ts)
bun run typecheck   # tsc --build --force — comando CANÔNICO, único válido.
                     # NUNCA use `tsc --noEmit` solto: o tsconfig.json raiz
                     # só tem "files": [] + references, e sem --build o tsc
                     # não segue as referências — checa ZERO arquivos e sai
                     # com código 0 sempre. `bun run check-typecheck-gate`
                     # existe justamente para provar que este gate verifica.
bun run check-typecheck-gate # prova que o typecheck REALMENTE falha diante
                     # de erro real, em cada projeto do tsconfig
bun run lint        # ESLint (hoje informativo no CI — ver .github/workflows/ci.yml)
bun run e2e         # Playwright — 8 fluxos críticos (e2e/); a maioria exige
                     # E2E_ALLOW_WRITES=true + E2E_EMAIL/E2E_PASSWORD contra
                     # um ambiente de staging dedicado (ver environments.md)
bun run check-env   # valida variáveis obrigatórias e ausência de chave
                     # service_role exposta ao bundle do cliente
```

CI (`.github/workflows/ci.yml`) roda `typecheck` + `test` + `build` em todo
PR e push em `main`; `e2e` roda só em PRs com a label `e2e`.
