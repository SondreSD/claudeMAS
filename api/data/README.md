# Data access (ADLS Gen 2)

This package owns reads against the data lake. Endpoints in `api/routes/`
call into here; nothing else does.

## Auth

`DefaultAzureCredential` everywhere. Locally that resolves to your `az login`;
in Azure it resolves to the Function App's system-assigned Managed Identity.
The MI must have **Storage Blob Data Reader** (or higher, if writes are ever
added) on the storage account.

Settings:

- `DATA_LAKE_ACCOUNT_NAME` — the storage account name (no URL, no protocol).

## Lake layout (placeholder — fill in once decided)

```
abfss://<container>@<account>.dfs.core.windows.net/
├── raw/<source>/<dataset>/<yyyy>/<mm>/<dd>/<file>
├── curated/<domain>/<dataset>/<partition>/...
└── consumer/<app>/<dataset>/...
```

API reads should target `consumer/` only.

## Adding a new dataset

1. Add a Pydantic model in `schemas/` (one file per domain).
2. Add a path helper to `paths.py` (or create one when needed).
3. Add a read function here that returns the model.
4. Document the new dataset in this README.
