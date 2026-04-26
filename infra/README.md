# Infra (Bicep)

Provisions one environment of claudeMAS in a single resource group:

- ADLS Gen 2 storage account (the data lake)
- Storage account for the Function App runtime (no HNS)
- Linux Python 3.11 Function App on a Y1 (Consumption) plan
- Key Vault with RBAC authorization
- Log Analytics workspace + Application Insights
- Static Web App (Standard SKU) with `linkedBackends` to the Function App
- Role assignments:
  - Function MI → ADLS: `Storage Blob Data Reader`
  - Function MI → Key Vault: `Key Vault Secrets User`
  - Function MI → Function runtime storage: `Storage Blob Data Owner`

## What this does *not* do

- **AAD app registration.** Group IT owns it (see `docs/aad-ticket.md`). The
  client ID is passed in as a parameter; the client secret lives in Key Vault
  and is referenced via `@Microsoft.KeyVault(SecretUri=...)`.
- **`AAD_TENANT_ID` substitution into `staticwebapp.config.json`.** The deploy
  workflow does that before uploading `dist/`.
- **Custom domain / Front Door.** Pattern A starter; see `docs/upgrade-path.md`.

## Deploy

```bash
# preview
az deployment group what-if \
  -g rg-claudemas-dev \
  -f infra/main.bicep \
  -p @infra/main.parameters.example.json \
  -p aadClientId=$AAD_CLIENT_ID \
     aadClientSecretUri=$AAD_CLIENT_SECRET_URI

# create
az deployment group create \
  -g rg-claudemas-dev \
  -f infra/main.bicep \
  -p @infra/main.parameters.example.json \
  -p aadClientId=$AAD_CLIENT_ID \
     aadClientSecretUri=$AAD_CLIENT_SECRET_URI
```

CI runs the same via `.github/workflows/infra.yml` using OIDC federated
credentials (no service principal secrets).

## Bootstrap (one-time, by hand)

Bicep can't manage what doesn't exist yet. Before the first run:

1. Create the resource group: `az group create -n rg-claudemas-dev -l westeurope`.
2. Once Group IT delivers the AAD client secret, drop it into Key Vault:
   `az keyvault secret set --vault-name <kv> -n aad-client-secret -f -`.
   (After the first Bicep run creates the Key Vault.)

   In practice that means: first Bicep run with a placeholder secret URI,
   then upload the secret, then re-run Bicep so the SWA App Setting picks it
   up via the Key Vault reference.
