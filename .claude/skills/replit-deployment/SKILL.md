---
name: replit-deployment
description: "Builds, configures, deploys, and verifies Luminate in Replit or an equivalent static/full-stack hosting environment. Use when setting up the project, managing secrets, publishing HTTPS, or troubleshooting deployment."
---

# Replit deployment

## Before deployment
Inspect current Replit project/runtime behavior and documentation. Determine whether Luminate is static-only or needs authenticated cloud sync/API. Keep static quiz functionality independent of optional backend services.

## Preferred deployment shape
- React/TypeScript/Vite client build.
- Static hosting for app shell and assets when no server feature is needed.
- A minimal backend only for features that truly require it (authentication, provider sync, server-side reports, multi-device state).
- Environment variables/secrets for credentials; never commit them.
- HTTPS, correct SPA fallback, content types, cache headers, manifest/service worker scope, and stable base path.

## Release sequence
1. Run typecheck, lint, unit/integration/e2e tests, build.
2. Validate production build locally.
3. Configure Replit run/build/deploy commands and secrets.
4. Deploy to staging/preview; verify the exact public URL and PWA installability.
5. Test imports, media, browser storage, reload, offline behavior, and mobile add-to-home-screen.
6. Promote only after smoke tests; retain previous release and backup/migration path.

## Constraints
A static deploy cannot access arbitrary user disk/cloud folders. Use browser file APIs, ZIP upload, or authenticated provider APIs. A deployed PWA's IndexedDB belongs to that origin; changing domain/subdomain can make previous data appear missing. Plan migration/export before domain changes.

## Output
Deployment instructions, env var list with placeholders, health checks, rollback plan, and tested URL. Do not invent a successful deploy.
