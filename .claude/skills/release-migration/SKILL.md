---
name: release-migration
description: "Plans and performs safe Luminate releases, schema migrations, import compatibility changes, backup/restore upgrades, rollback, and deprecation. Use when versioning the app, updating storage contracts, changing URLs, or removing features."
---

# Release and migration management

## Release checklist
1. Freeze scope and identify changed user-visible behavior, schema, storage, APIs, assets, and deployment settings.
2. Increment app/schema versions deliberately and document compatibility.
3. Create a backup before any destructive migration.
4. Write forward migration, validation, rollback or restore path, and legacy import support.
5. Test with real older backup fixtures and banks from previous versions.
6. Run all automated tests and production build; inspect migration errors and idempotency.
7. Test on supported browsers/devices, especially origin and PWA cache changes.
8. Release gradually if possible; retain prior build and user support instructions.

## Data migration invariants
- Never delete question banks or attempts silently.
- Old attempts remain interpretable even if current schema changes.
- Migration is idempotent or records completion atomically.
- On failure, preserve old data and provide a recovery route.
- Renaming domain/origin requires explicit backup/restore because browser storage is origin-scoped.

## Release notes
State changes, user impact, migration action, backup requirement, fixed defects, known limitations, and compatibility. Distinguish tested from untested environments.
