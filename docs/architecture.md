# Architecture

## Pattern A: single SWA, child apps as subfolders

One Azure Static Web Apps resource serves the portal at `/` and child apps at
sibling subfolders (`/app-one/`, `/app-two/`, ...). All apps share one AAD
login boundary and one deployment. Backend is a separate Python Azure
Functions app linked to the SWA via "Bring Your Own Functions" (BYOF), which
exposes the API at `/api/*`.

### Why this pattern for the starter

- **Simplest auth.** One Easy Auth + AAD config covers every page. Users see
  one login.
- **One domain, one cert, one CDN.** No CORS, no cross-site cookies.
- **One CI pipeline.** One SWA deploy uploads everything.
- **Cheap.** One SWA Standard SKU plan covers the lot.

### Costs

- Child apps live in the same repo (or as git submodules, later) and ship
  together. Independent release cadence is harder.
- A failing build for one child app blocks deploy for everyone.

When those costs start to bite, see `upgrade-path.md`.

## How the build works

Each app under `apps/*` is its own Vite project. Vite is configured with
`base: '/<app-name>/'` for child apps so generated asset URLs resolve under
the subfolder.

`scripts/assemble.mjs` runs after all builds and produces:

```
dist/
├── index.html             # portal
├── assets/                # portal assets
├── staticwebapp.config.json
├── app-one/
│   ├── index.html
│   └── assets/
└── app-two/
    ├── index.html
    └── assets/
```

The SWA deploy action uploads `dist/` with `skip_app_build: true`.

## Routing & SPA fallbacks

`swa/staticwebapp.config.json` does three things:

1. **Auth.** Requires authenticated AAD users for everything except `/.auth/*`
   and explicit assets. Anonymous users get a 302 to login.
2. **Per-app SPA fallback.** Unknown paths under `/app-one/*` rewrite to
   `/app-one/index.html`; same for `/app-two/*`. Unknown paths at the root
   rewrite to `/index.html`.
3. **API passthrough.** `/api/*` is handled by SWA's BYOF link to the linked
   Function App; no rewrite needed.

Physical files are served first, so hashed asset paths like
`/app-one/assets/main-abc123.js` are served as-is and never rewritten.

## Auth

### Sign-in (SWA Easy Auth)

Visiting any path triggers Easy Auth if the user has no `StaticWebAppsAuthCookie`.
SWA redirects to AAD with the configured client ID/secret, AAD redirects back
to `/.auth/login/aad/callback`, and SWA sets the auth cookie. The React app
calls `/.auth/me` to get the user principal.

### Calling the API

Same-origin fetches to `/api/*` carry the auth cookie automatically. SWA
injects the `x-ms-client-principal` header into the Function request — the
Python API decodes it to identify the user. No tokens to manage in the SPA.

### When you need MSAL

Only if the SPA itself needs to call a third-party API with a delegated user
token. The starter does not need this.

## Data access

The Function App runs with a **system-assigned Managed Identity**. RBAC role
assignments on the storage account (`Storage Blob Data Reader` minimum) grant
the MI the right to read ADLS Gen 2 data. The Python code uses
`DefaultAzureCredential` so the same code works locally (developer's
`az login`) and in Azure (MI).

No connection strings, no SAS tokens, no account keys.

## Networking (now vs. later)

- **Now:** public Function App + public storage with firewall allow-list to
  the Function App's outbound IPs. Simpler to stand up.
- **Later:** private endpoints on storage, VNet integration on Function App,
  Front Door for path-based routing if we move to Pattern B.
