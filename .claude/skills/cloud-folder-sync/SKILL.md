---
name: cloud-folder-sync
description: "Designs safe imports and synchronization with local or cloud-synced folders, file pickers, project bundles, and optional provider APIs. Use when supporting organized lecture banks, folder refresh, file changes, or multi-device bank libraries."
---

# Cloud-folder and file synchronization

## Distinguish mechanisms
1. **Manual upload:** select JSON/images; universally useful.
2. **Directory access:** browser File System Access API where supported, with user permission and fallback.
3. **Project bundle:** deterministic script combines a folder tree into a static manifest/script for restricted previews such as some iOS code editors.
4. **Local server:** serves a read-only folder API for desktop/local network use; not required for static hosting.
5. **Cloud provider API:** authenticated integration (Drive/Dropbox/OneDrive) with explicit OAuth scopes, token storage, refresh, and sync conflicts.

Do not describe these as equivalent. A cloud drive file URL is not a local directory path.

## Safe sync workflow
- Enumerate supported files with path, size, MIME, modified time and content hash.
- Validate changed files before replacing a good cached copy.
- Keep previous valid version if parsing/validation fails; mark stale and show the error.
- Preserve relative folder hierarchy and asset references.
- Detect additions, updates, deletions, renames and conflicts explicitly.
- Never delete user banks or attempt history merely because a folder read failed.
- Make refresh user-initiated unless a reliable provider API/watch service exists.

## iOS fallback
Assume directory selection may be unavailable in an embedded WebView. Always retain multiple-file selection and ZIP/project-bundle import. Test the actual target app/browser.

## Deliverables
Provider/permission matrix, sync state machine, conflict policy, path-safety rules, retry strategy, and user-visible refresh report.
