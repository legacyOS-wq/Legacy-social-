# Production source audit — 2026-12-11

## Confirmed Railway production mapping
Project: `LEGACY SOCIAL Website Preview`
Project ID: `131ba0c2-5a39-422a-80ce-5f14364d3f6c`
Environment: `production`
Environment ID: `665d5df6-8d89-4c67-84c6-e2d1188bd7af`

Both live services currently point to the private repository `legacyOS-wq/My-legacy-`, branch `main`.

| Service | Railway service ID | Public domain | Current deploy |
|---|---|---|---|
| legacy-social-api | `7beca853-e9af-4afa-a823-313b47ca3c6e` | `legacy-social-api-production.up.railway.app` | SUCCESS |
| legacy-social-website | `782dbf3f-f469-46bd-a910-ff01b5c1448f` | `legacy-social-website-production.up.railway.app` | SUCCESS |

The current production source has been preserved in GitHub branch:
`legacyOS-wq/My-legacy-:archive/production-before-rebuild-2026-12-11`

The dedicated public project repository `legacyOS-wq/Legacy-social-` has also been preserved in:
`archive/pre-rebuild-2026-12-11`

The clean rebuild workspace in that dedicated repository is:
`rebuild/clean-foundation`

## Cutover warning
Do not change Railway source repositories, service variables, domains, database configuration, or R2 configuration until the new version has been reviewed and tested. The dedicated repository and currently deployed private repository are different codebases. Establish which one is canonical before production cutover.

## Known frontend/API configuration issue
The production website previously showed an empty `VITE_API_BASE_URL`; website requests to `/api/auth/me` and `/api/posts` were receiving HTML from the SPA fallback instead of API JSON. The confirmed API domain is `https://legacy-social-api-production.up.railway.app`. Before changing the frontend variable, verify current variable state and API CORS `CLIENT_ORIGIN`; sealed values must be treated as set and never recreated blindly. Vite environment variables are embedded at build time, so a frontend rebuild is required after a verified change.

## Data safety
Production API variables include database and R2 configuration. Values are intentionally not copied into GitHub. Preserve all current sealed Railway variables. Do not reset the PostgreSQL/Neon database, drop tables, delete R2 objects, rotate credentials, or run destructive migrations as part of the frontend rebuild.
