# Luminate Decision Log

Use this file to record durable architectural/product decisions. Each entry: date, decision, context, alternatives, consequences, migration impact, evidence, review trigger.

## Initial principles
- Current exam profile data is versioned and sourced; never hard-code all Steps to Step 1 rules.
- Original question bank data is immutable after import; normalization and reviewed edits are separate layers.
- The exam engine is deterministic and framework-independent.
- Browser IndexedDB does not equal cloud synchronization.
- iOS support is a tested capability matrix, not a blanket promise.
- Exam content screen uses behaviorally familiar patterns with original Luminate assets and branding.

## 2026-12-15 — Initial stack and first vertical slice
- **Decision:** React + TypeScript + Vite single-page app, IndexedDB via Dexie, fflate for ZIP, Vitest + Playwright. Existing Express server kept (now `server.cjs`) to serve `dist/` with CSP and a SPA fallback.
- **Context:** Repository held only a starter Express server and service worker; no prior app to preserve.
- **Alternatives:** Next.js (needs a server, unnecessary for a client-first app); plain JS (weaker typed boundaries).
- **Consequences:** Exam engine is pure and framework-independent; sessions store immutable question snapshots and `gradingPolicyVersion`.
- **Migration impact:** Dexie schema version 1; future changes must add a versioned migration.
- **Review trigger:** When cloud sync or multi-device accounts are added.

## Visual identity: Lune crescent mark (applied to Luminate)
- Mark, palette (ink/white dominant, soft lavender/moonbeam accents under 25%), and type (Instrument Serif, Inter, DM Mono) applied; fonts self-hosted via @fontsource so the offline PWA works. App name stays Luminate.
- Interface simplified: nav is Home / Reports / Settings; Home is a single column (start quiz/exam, banks). Correct/incorrect use muted green/red plus text labels.
