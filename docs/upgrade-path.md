# Upgrade path: A → B (Front Door + separate SWAs)

When teams need independent release cadence, separate SLAs, or different
tech stacks per app, move from Pattern A (one SWA, subfolders) to Pattern B
(Azure Front Door in front of N independent SWAs).

## Pattern B at a glance

```
                    portal.example.com
                            │
                  ┌─── Azure Front Door ───┐
                  │   path-based routing    │
                  └─────────────────────────┘
                       │       │       │
                  /    │  /app-one/ │  /app-two/
                       ▼       ▼       ▼
                    SWA-portal  SWA-1  SWA-2
                       \        |        /
                        \─── one Function App (BYOF link to SWA-portal,
                                  or separate per app) ────────────────▶ ADLS
```

## Steps

1. **Split repos (or workspaces).** Each app becomes its own SWA with its own
   GitHub Actions deploy. Keep the portal as the "shell" with navigation.
2. **Provision N SWAs.** Add a Bicep loop or per-app module. Each SWA has its
   own AAD app registration (or share one — see below).
3. **Add Front Door.** Premium SKU recommended for WAF + private origins.
   Configure path-based routes:
   - `/` → portal SWA origin
   - `/app-one/*` → app-one SWA origin
   - `/app-two/*` → app-two SWA origin
4. **Lock down origins.** SWAs accept traffic only from Front Door (use the
   `X-Azure-FDID` header check on each SWA).
5. **Custom domain on Front Door.** TLS terminates at Front Door. Each SWA
   keeps its `*.azurestaticapps.net` hostname internally.
6. **Auth strategy** — pick one:
   - **One AAD app, one cookie.** All SWAs configured with the same AAD
     client ID and a custom domain → single sign-on across apps. Cleanest.
   - **One AAD app per SWA.** More isolation, more login bounces. Avoid.
7. **API.** Decide whether to keep one Function App for everything or one per
   app. One is fine until ownership splits.

## What not to do

- **Don't** try to use SWA's `staticwebapp.config.json` rewrites to forward to
  another SWA — external rewrites aren't supported.
- **Don't** iframe the child SWAs as a long-term plan. AAD + iframes + SameSite
  cookies is a known pain point.
- **Don't** skip Front Door and try DNS round-robin or Application Gateway as
  the entry point unless you already operate them — Front Door is the
  best-supported pairing with SWA.

## Triggers to actually do this migration

- You have ≥ 3 child apps and at least one team blocked by another's release.
- One app needs an SLA the others don't.
- One app needs private networking the others don't.
- You're hitting SWA's per-app build size or build-time limits.

Until then, Pattern A is fine.
