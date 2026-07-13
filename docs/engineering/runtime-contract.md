# Runtime Contract — Game da Felicidade

## Package Manager
- **Official**: npm (v10+)
- **Node.js**: v20 LTS (see `.nvmrc`)
- Bun lockfiles are legacy artifacts

## Development
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
npm run preview
```

## Stack
| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + TypeScript 5 + Vite 5 |
| Styling | Tailwind CSS v3 + shadcn/ui |
| State | TanStack Query + React Context |
| Backend | Lovable Cloud (Supabase) |
| Edge Functions | Deno (Supabase Edge Functions) |
| AI | Lovable AI Gateway (Gemini/GPT) |

## Deployment
Automated via Lovable platform. Edge functions auto-deploy on push.

## Environment
- `.env` is auto-managed by Lovable Cloud — never edit manually
- `.env.example` documents expected variables
- Secrets stored via Lovable Cloud secrets management
