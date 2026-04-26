# claudeMAS

Multi-agent web app starter: an Azure Static Web Apps (SWA) portal that hosts
multiple child apps as subfolders, with a Python Azure Functions API for data
access against Azure Data Lake Storage Gen 2 (ADLS Gen 2).

## Architecture

**Pattern A — single SWA, child apps as subfolders.**

- One SWA resource serves the portal at `/` and child apps at `/app-one/`,
  `/app-two/`, etc.
- One AAD login covers everything (built-in SWA Easy Auth, AAD provider).
- One deployment, one domain, one auth boundary.
- Upgrade path to **Pattern B** (Azure Front Door in front of separate SWAs)
  is documented in `docs/upgrade-path.md` for when teams need independent
  deployment.

```
┌──────────────── Static Web App (one resource) ──────────────────┐
│  /            → portal (React/TS)                               │
│  /app-one/    → child app 1 (React/TS)                          │
│  /app-two/    → child app 2 (React/TS)                          │
│  /api/*       → linked Python Azure Functions (BYOF)            │
│  /.auth/*     → SWA built-in AAD                                │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
                  Python Functions ── Managed Identity ──▶ ADLS Gen 2
```

## Stack

| Layer       | Choice                                                |
| ----------- | ----------------------------------------------------- |
| Frontend    | TypeScript + React 18 + Vite 5                        |
| Styling     | Plain CSS (Tailwind deferred)                         |
| Routing     | React Router (per app)                                |
| Auth        | SWA Easy Auth + AAD; MSAL only if delegated tokens    |
| API         | Python 3.11 Azure Functions (v4 model), BYOF          |
| Data        | ADLS Gen 2 via `azure-storage-file-datalake`          |
| Identity    | Managed Identity from Function App to storage        |
| IaC         | Bicep                                                 |
| CI/CD       | GitHub Actions                                        |

## Repo layout

```
.
├── apps/
│   ├── portal/          # host shell + nav
│   ├── app-one/         # sample child app
│   └── app-two/         # sample child app
├── api/                 # Python Azure Functions
├── infra/               # Bicep modules + main
├── scripts/
│   └── assemble.mjs     # combine all 3 builds into dist/
├── swa/
│   └── staticwebapp.config.json
├── docs/
│   ├── aad-ticket.md    # IT request for AAD app registration
│   ├── architecture.md
│   └── upgrade-path.md
├── .claude/agents/      # specialized subagents
└── .github/workflows/
```

## Develop

```bash
# install everything (npm workspaces)
npm install

# run any one app on its dev server
npm run dev:portal       # http://localhost:5173
npm run dev:app-one      # http://localhost:5174
npm run dev:app-two      # http://localhost:5175

# run the full SWA locally (after `npm run build:all`)
npm run swa:start        # http://localhost:4280

# Functions API locally
cd api && func start     # http://localhost:7071
```

## Build & deploy

```bash
npm run build:all        # builds 3 apps, assembles into dist/
```

CI deploys via `.github/workflows/deploy-portal.yml` on push to `main`. The
workflow uses `skip_app_build: true` and uploads the pre-assembled `dist/`.

## Conventions

- **Per-app isolation.** Each app under `apps/*` is its own Vite build with
  `base: '/<app-name>/'`. Cross-app imports are forbidden.
- **API is the boundary.** UI never talks to ADLS directly. All data access
  goes through `/api/*`.
- **Managed Identity everywhere.** No connection strings or storage keys in
  code or config. Function App has a system-assigned MI with the
  `Storage Blob Data Reader` (or `Contributor`) role on the data lake.
- **No secrets in repo.** Local dev uses `local.settings.json` (gitignored).
  Prod uses App Settings populated by Bicep + Key Vault references.

## Agents

Specialized subagents live in `.claude/agents/`:

- `frontend-dev` — React/TS/Vite, SWA static config, MSAL flows
- `backend-api` — Python Azure Functions, request handling, Pydantic
- `data-access` — ADLS Gen 2, query patterns, schema docs
- `azure-infra` — Bicep, SWA, Function App, networking
- `reviewer` — cross-cutting PR review

Invoke with the Agent tool, e.g. `subagent_type: "frontend-dev"`.

## Pending

- AAD app registration is requested via `docs/aad-ticket.md` (Group IT owns it).
- APIM is intentionally deferred until we have multiple external API consumers.
