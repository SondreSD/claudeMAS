# Ticket: AAD App Registration for claudeMAS Portal

> Send this to Group IT / Identity team. Replace bracketed placeholders before
> submitting.

---

**Subject:** Request — Azure AD app registration for new internal portal (claudeMAS)

**Requester:** [Your name, team, cost center]
**Tenant:** [Tenant name / domain, e.g. contoso.onmicrosoft.com]
**Environment(s):** Dev, Test, Prod (please create three separate registrations
or one multi-environment registration with all redirect URIs — your standard)
**Business owner:** [Name]
**Technical owner:** [Name / DL]
**Target go-live:** [Date]

## What we're building

An internal Azure Static Web Apps (SWA) portal that hosts multiple child apps
under one domain, with a Python Azure Functions backend that reads from our
ADLS Gen 2 data lake. Authentication is handled by SWA's built-in Easy Auth
(AAD provider) so users sign in once with their corporate identity.

## What we need

A single-tenant **Azure AD App Registration** per environment, configured as
follows.

### 1. Names

| Env  | Display name                |
| ---- | --------------------------- |
| Dev  | `claudeMAS-portal-dev`      |
| Test | `claudeMAS-portal-test`     |
| Prod | `claudeMAS-portal-prod`     |

### 2. Supported account types

`Accounts in this organizational directory only (single tenant)`

### 3. Platform: Web

**Redirect URIs** (SWA Easy Auth callback path is fixed):

| Env  | URI                                                                              |
| ---- | -------------------------------------------------------------------------------- |
| Dev  | `https://[swa-dev-hostname].azurestaticapps.net/.auth/login/aad/callback`        |
| Dev  | `http://localhost:4280/.auth/login/aad/callback` (SWA CLI local emulator)        |
| Test | `https://[swa-test-hostname].azurestaticapps.net/.auth/login/aad/callback`       |
| Prod | `https://[swa-prod-hostname].azurestaticapps.net/.auth/login/aad/callback`       |
| Prod | `https://[custom-domain]/.auth/login/aad/callback` (if/when custom domain added) |

**Front-channel logout URL:** `https://[hostname]/.auth/logout/aad/callback`

**Implicit grant / hybrid flows:** **None** (SWA uses authorization code flow).

### 4. API permissions (delegated)

| API              | Permission       | Admin consent | Why                                    |
| ---------------- | ---------------- | ------------- | -------------------------------------- |
| Microsoft Graph  | `User.Read`      | Not required  | Read signed-in user's basic profile    |
| Microsoft Graph  | `openid`         | Not required  | OIDC sign-in                           |
| Microsoft Graph  | `profile`        | Not required  | OIDC profile claim                     |
| Microsoft Graph  | `email`          | Not required  | OIDC email claim                       |

We do **not** need application permissions and we do **not** call Graph for
other users. No Mail/Files/Calendar permissions.

### 5. Token configuration

- ID tokens: **enabled**
- Access tokens: not required for the portal itself
- Optional claims on ID token: `email`, `preferred_username`, `groups` (only
  if RBAC by group is required — see §7)

### 6. Client secret

Please generate **one client secret per environment**, valid for 24 months,
and deliver via your standard secrets channel. We will store secrets in Azure
Key Vault and reference them from the SWA configuration. Please tag the
secrets with their environment.

### 7. Group claim (optional, only if needed)

If we need to gate access by AD group membership, please configure the
`groups` optional claim to emit `Group ID` (not all groups — security groups
the user is assigned to). We will tell you the specific groups; until then,
group claim is **not** required.

### 8. Owners

Please add the following as owners on each registration:

- [Technical owner email]
- [Backup owner email]

## Data backend

Separately, our Python Function App will use **Managed Identity** to access
ADLS Gen 2. That access is granted via Azure RBAC roles on the storage account
(`Storage Blob Data Reader` for read-only data access) and does **not** need
an AAD app registration. We will request those role assignments through the
Azure RBAC process.

## Compliance / data handling

- Data classification: [Public / Internal / Confidential — confirm with owner]
- No PII in tokens beyond standard OIDC claims
- No external users; single tenant only

## What we'll provide back

Once the registration is created, please send us:

- Application (client) ID
- Directory (tenant) ID
- Client secret value (one-time)
- Confirmation that admin consent has been granted for the listed delegated
  permissions

We will plug these into the SWA configuration and confirm sign-in works.

## Contact

[Your name] — [email] — [Teams handle]
