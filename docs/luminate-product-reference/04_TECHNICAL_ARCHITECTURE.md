# Luminate Technical Architecture

## Recommended stack

- React + TypeScript + Vite.
- CSS variables / component-level CSS for visual precision.
- IndexedDB through Dexie (or a reliable small wrapper).
- `fflate` or JSZip for ZIP folder import/export.
- Zod for schema validation and mapping validation.
- Vitest for data/engine tests.
- Playwright for browser-level flows where supported.
- PWA manifest and service worker for HTTPS deployment and offline app-shell caching.

Keep the app client-first and usable without an API server. A future optional cloud-sync service can be added behind a provider interface, but the app must not require it.

## Modules

```text
src/
  app/
    App.tsx
    routes.tsx
    state/
  components/
    exam/
      ExamShell.tsx
      QuestionRenderer.tsx
      AnswerOption.tsx
      ItemNavigation.tsx
      BlockTimer.tsx
      ExamSettingsMenu.tsx
      ImageTools.tsx
      NotesPanel.tsx
      LabValuesPanel.tsx
    library/
      FolderTree.tsx
      BankCard.tsx
      ImportWizard.tsx
      FieldMapper.tsx
    reports/
      AttemptReport.tsx
      PerformanceDashboard.tsx
  domain/
    questions/
      types.ts
      normalize.ts
      validators.ts
      deduplicate.ts
    exam/
      engine.ts
      transitions.ts
      timer.ts
      scoring.ts
      profiles.ts
    reports/
      analytics.ts
  data/
    db.ts
    repositories/
    importers/
      zipImporter.ts
      jsonImporter.ts
      directoryImporter.ts
    backup.ts
    migrations/
  pwa/
  styles/
    tokens.css
    base.css
    exam.css
  tests/
```

## Domain separation

The exam engine must be a pure domain layer. UI components call engine actions; they must not implement exam rules themselves.

### Important entities

- `Bank`: logical collection, metadata, version, source folder path.
- `SourceFile`: actual JSON/ZIP file, content hash, relative path.
- `QuestionOccurrence`: one question as it appeared in a specific source file/cohort/page.
- `Question`: normalized playable representation plus original raw record.
- `CaseGroup`: shared vignette/context/assets for multiple related items.
- `MediaAsset`: image/audio/file blob and relative provenance.
- `ExamProfile`: Step-style or custom block rule set.
- `Session`: immutable snapshot of selected question records and block structure.
- `Block`: ordered item IDs, timer, status, and submitted timestamp.
- `Response`: selected answer, written response, confidence, notes, highlights, strikeouts, time-on-item, flags, and submission status.
- `Attempt`: completed session and immutable question snapshots.
- `Settings`: UI and exam behaviour preferences.

## Exam state machine

Suggested session state:

```text
created
  -> ready
  -> block_active
  -> block_review
  -> block_submitting
  -> block_sealed
  -> next_block_ready
  -> ...
  -> exam_complete
```

Other paths: `abandoned`, `recovered_after_reload`, `storage_warning`, and `expired`.

Rules:
- Block timer begins when the user starts the block, not when the setup screen opens.
- Timer state must persist and recover after reload.
- Do not use only `setInterval` elapsed counters; derive remaining time from a persisted deadline plus a monotonic fallback strategy to resist tab suspension and clock drift.
- If the browser is backgrounded, strict exam time continues unless a profile explicitly defines a pause rule. If the browser crashes, recover remaining time from persisted state.
- When time reaches zero, submit/seal the block using the configured behaviour and preserve any answered items.
- Do not allow navigation into a previous sealed block in strict simulation mode.
- Allow Previous/Next and navigator jumps only inside the current active block.
- On submit, show a clear block summary before sealing.
- Handle unanswered items as incorrect in scored MCQ exam mode; include them in the denominator.
- An unanswered written-response item is reported as unanswered/ungraded according to the scoring configuration.

## Data persistence

Use IndexedDB, with separate stores or tables for:
- Banks and source manifests.
- Questions and case groups.
- Media blobs.
- Active sessions.
- Completed attempts.
- Settings.
- Import presets and diagnostics.

Use database schema versions and migrations. Save session state after meaningful actions and debounce notes/highlights safely. Avoid rewriting the whole database for every keystroke.

## File import

### Primary: ZIP archive

A ZIP archive can contain:

```text
Question Banks/
  Neuropsychiatry/
    Physiology/
      Cerebellum.json
      images/
        lesion-figure.png
    Complete Banks/
      Midterm.json
      Final.json
  Another Course/
    ...
```

Requirements:
- Preserve directory structure.
- Parse all supported JSON files.
- Resolve relative images/audio using the JSON file's location and optional asset manifest.
- Support embedded `data:` assets.
- Store assets as Blobs in IndexedDB.
- Reject path traversal entries and unsafe archive paths.
- Enforce configurable size/count limits and provide clear import diagnostics.
- Skip `__MACOSX`, `.DS_Store`, hidden files, backups/reports, and unrelated executables.
- Show a preview before import.
- Calculate SHA-256 where possible. Same hash = same file; changed hash = new version or explicitly confirmed replacement.

### Secondary: direct file/folder imports

- `multiple` JSON file input.
- `webkitdirectory` or `showDirectoryPicker` only if supported.
- Drag/drop.
- Manual paste for restricted iOS previews.

Do not rely on direct folder access as the only or primary import. ZIP is the cross-platform default.

## PWA and iOS

- Build an HTTPS-deployable PWA (Replit deployment or equivalent).
- Include `manifest.webmanifest`, 192/512 icons, apple touch icon, and service worker.
- Cache app shell, scripts, styles, and static reference assets.
- Keep question banks and user attempts in IndexedDB; do not assume the service worker synchronizes private data.
- Provide backup/export and restore.
- Show a clear storage/backup status.
- Test the installed iOS Safari PWA separately from desktop Chrome.

## Future integrations (do not block v1)

- Optional Google Drive/OneDrive/Dropbox API integrations using explicit OAuth consent.
- Optional encrypted cloud sync across devices.
- Optional server database for shared question banks.
- Optional Step 3 CCS module as a separate specialised engine.

These are phase-two features. Do not pretend that a browser can continuously watch a user's iCloud/Google Drive folder without an authenticated provider integration.
