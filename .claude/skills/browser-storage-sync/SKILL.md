---
name: browser-storage-sync
description: "Coordinates multi-tab browser state, offline mutation queues, cross-device data sync, conflict resolution, and storage quota behavior. Use when expanding Luminate beyond single-device local persistence or handling cross-tab races."
---

# Browser storage and synchronization

## Separate local database from remote sync
IndexedDB is a local persistence mechanism; it does not sync devices. A real cross-device sync requires an authenticated backend/provider, versioned data, conflict resolution, and explicit user consent.

## Required data fields
Stable entity IDs, schema version, updatedAt, revision/version, device/session ID, tombstone for deletion, and sync status. Store completed attempts as append-only records where possible.

## Conflict policy
- Question banks: compare content hashes and version; preserve both versions or ask user when concurrent edits conflict.
- Completed attempts: append; never overwrite another device's attempt with a stale snapshot.
- Settings: last-write-wins only for low-risk preferences, with timestamps.
- Active exam session: do not merge concurrent active sessions silently; enforce one owner/lease or fork recovery.
- Deletions: tombstone and confirm; do not treat temporary missing files as deletion.

## Reliability
Handle offline queue, retry/backoff, idempotency keys, network interruption, auth expiry, schema upgrades, duplicate delivery, quota errors, and device clock skew. Do not expose partial sync as complete.

## Privacy
Show what will sync, where it is stored, and how to delete/export. No provider integration without explicit OAuth/user action.
