# claudeMAS

Starter template for an Azure Static Web Apps portal that hosts multiple child
apps under one domain, with a Python Azure Functions API reading from Azure
Data Lake Storage Gen 2.

See `CLAUDE.md` for architecture, stack, layout, and conventions. See
`docs/aad-ticket.md` for the AAD app registration request to send to Group IT.

## Quick start

```bash
npm install
npm run build:all
npm run swa:start    # browse http://localhost:4280
```

## Layout

| Path             | What                                          |
| ---------------- | --------------------------------------------- |
| `apps/portal`    | Host shell with navigation                    |
| `apps/app-one`   | Sample child app                              |
| `apps/app-two`   | Sample child app                              |
| `api`            | Python Azure Functions (ADLS Gen 2 access)    |
| `infra`          | Bicep IaC                                     |
| `swa`            | `staticwebapp.config.json` (auth + routing)   |
| `docs`           | Architecture notes + IT ticket                |
| `.claude/agents` | Specialized subagent definitions              |
