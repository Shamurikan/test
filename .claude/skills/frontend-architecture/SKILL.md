---
name: frontend-architecture
description: "Designs maintainable frontend architecture, routes, component boundaries, state ownership, service layers, and data flow for Luminate. Use before major implementation or when refactoring an existing frontend."
---

# Frontend architecture

## Architecture process
1. Inspect the actual repository and current stack before choosing patterns.
2. Map routes/pages, persistent entities, transient UI state, exam session state, and derived analytics.
3. Separate domain logic from rendering: question normalization, grading, session timing, analytics, import/export, and persistence belong in testable modules.
4. Define state ownership and update boundaries. Avoid duplicated derived state and prop drilling through large trees.
5. Define typed boundaries for imported JSON, normalized questions, attempts, settings, and export contracts.
6. Use a router and error boundaries when the application complexity justifies them.
7. Establish service interfaces for storage/import/export so IndexedDB, file APIs, or remote sync can change without rewriting the UI.
8. Document cross-tab, offline, stale-version, and concurrent-write behavior.

## Recommended default
React + TypeScript + Vite is a practical default for a rich client-side examination interface. Use a small, well-justified state solution; do not add heavyweight state/query libraries without a need. Use IndexedDB for structured local data and Cache Storage/service worker for static assets where supported.

## Boundaries
- UI components do not contain the authoritative grading logic.
- Timer logic is owned by the exam-session domain/service.
- Imported files are untrusted input; validate at the boundary.
- Reports are derived from immutable attempt snapshots.
- Design tokens are centralized.
- Environment-specific deployment code is isolated from domain logic.

## Output
Produce an architecture note, folder structure, entity relationship summary, state ownership table, and migration plan before invasive refactors.
