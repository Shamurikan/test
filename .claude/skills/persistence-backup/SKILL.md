---
name: persistence-backup
description: "Implements local persistence, IndexedDB data models, autosave, backup/restore, migrations, cross-tab consistency, and crash recovery. Use when storing question banks, attempts, settings, annotations, or when fixing data-loss issues."
---

# Persistence and backup

## Storage strategy
Use IndexedDB for structured question banks, attempts, media blobs, annotations, and migration metadata. Use Cache Storage/service workers for static app assets only. LocalStorage is a small fallback for preferences or limited state, not the primary bank database.

## Required behavior
- Save answers on meaningful transitions and debounce text/annotation edits.
- Check writes and expose storage/quota errors. Do not display “Saved” before transaction completion.
- Persist unfinished session state and recover after reload/backgrounding.
- Snapshot question content, answer key, explanation, source version, and policy in completed attempts.
- Export a versioned full backup containing required data and manifest. Provide integrity checks and an export timestamp.
- Restore with validation, preview, conflict policy, and rollback on failure.
- Run migrations transactionally; back up before destructive schema changes.
- Handle storage eviction/quota and offer export before clearing data.

## Multi-tab and cloud considerations
- Use BroadcastChannel or another safe coordination method for invalidation/locking; do not allow two tabs to mutate the same active exam silently.
- Cloud-synced JSON source banks are distinct from browser-held attempts. Do not imply file sync backs up IndexedDB.
- Define deterministic merge/conflict rules and version IDs.

## Privacy
Do not export unnecessary telemetry or secrets. Backups contain potentially sensitive study history; warn before sharing. Never erase data to fix a startup issue without consent.
