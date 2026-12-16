# Luminate

Question-bank exam practice in the browser: import your own JSON question banks, run timed USMLE-style blocks or self-paced study, and review detailed attempt reports. Everything stays on the device (IndexedDB).

> Luminate is an independent study tool. It is not affiliated with or endorsed by USMLE, NBME, FSMB, ECFMG or Prometric, and it never produces official scores, percentiles or pass predictions.

## Run it

```bash
npm install
npm run dev          # development server (Vite; HTML entry is web/index.html)
npm run build        # type-check + production build into dist/
npm start            # serve dist/ on http://localhost:7777 (PORT env var overrides)
npm run publish:site # build, then copy dist/ to the repo root for GitHub Pages
```

## Publishing (GitHub Pages)

The site is served from the **repo root of `main`** (Settings → Pages → Deploy from a branch). The root `index.html`, `assets/index-*`, `sw.js`, `manifest.webmanifest` and icons are generated build output. After changing the app, run `npm run publish:site` and commit the result; CI fails if the published files are stale. Live site: https://shamurikan.github.io/test/

## Use on iPhone

Open https://shamurikan.github.io/test/ in **Safari**, tap Share → Add to Home Screen. Data stays on the device: export backups from Settings regularly, because iOS can evict browser storage.

Tests:

```bash
npm test             # unit/integration tests (Vitest): importer, exam engine, scoring, backup
npm run build && npm run test:e2e   # end-to-end in Chromium against the production server
```

The e2e run writes screenshots to `test-results/screenshots/`.

## Quizzes, and adding question banks

- **Quiz mode**: a quiz gives **2 minutes per question** (editable when you create it). The answer, correct option and explanation appear **immediately** when you choose an answer, or when the 2 minutes run out (the item is then locked and counted as unanswered). Multiple-answer and written questions use *Check answer*. You move on with *Next question* and can go back to earlier questions, but not skip ahead. Quizzes appear in Reports like any attempt.
- **Question banks live on the Home page.** Add banks by uploading ZIP/JSON/folder from the device, **or** by uploading files to the repository's [`banks/`](banks/) folder on GitHub (Add file → Upload files, commit to `main`) and pressing **Load banks from GitHub** in the app. No build step is needed for that; see `banks/README.md`.

## What works in this slice

- **Import**: ZIP (keeps folder structure, resolves images/audio relative to each JSON file), multiple JSON files, folder picker where supported, drag-and-drop, paste. Supported shapes: root array, `questions[]`/`items[]`/`records[]`/`data.questions[]`/`question_bank.questions[]`, the refined `original`/`modified`/`review` records, and the canonical schema in `docs/luminate-question-bank-schema/`. Options as string arrays, `{label,text}` objects or `{A: …}` maps.
- **Safe keys**: answers are mapped only when unambiguous (exact label, exact single option text, explicit zero-based `answer_index`). Ambiguous, missing or disputed keys, `ready_for_study: false`, unsupported formats and missing media are kept and held in a per-bank review queue, never auto-graded.
- **Integrity**: raw records and originals are preserved; identical files are skipped by SHA-256; changed files become new versions; ZIP path traversal is rejected; invalid JSON fails per file without stopping the rest.
- **Exam engine** (pure, `src/domain/exam/engine.ts`): 20-item / 30-minute strict blocks, a timer that starts only on *Start block* and is derived from a stored deadline (correct after reload or a backgrounded tab), auto-seal on timeout keeping saved answers, navigation limited to the current block, review screen (answered / unanswered / marked), confirmed end, and sealed blocks that cannot be reopened. Each session stores immutable question snapshots plus a grading-policy version.
- **Exam screen**: one question at a time, lettered options, mark, strike-out (doesn't change the answer), navigator, per-item notes, per-image zoom/contrast/invert, settings menu (text size up to 200%, theme), keyboard (←/→ or P/N, A–E, M; ignored while typing). No correctness is shown in strict mode.
- **Profiles**: Step 1-style block, Step 2 CK-style block, custom timed, self-paced study (immediate feedback). Profiles are versioned data with source and verification notes.
- **Reports**: raw % with an explicit denominator (unanswered counts as wrong), correct/incorrect/unanswered/ungraded, by topic and type, marked outcomes, time per item, optional confidence calibration, item-by-item review with key, explanation, source and original version, self-assessment for written answers, CSV/JSON export, and a history across attempts.
- **Data**: full backup to a ZIP (banks, media, sessions, settings) and merging restore; storage usage and persistent-storage request; visible quota errors.
- **PWA**: manifest, icons, app-shell service worker (only on HTTPS/localhost). Offline reload after the first visit is verified.

## Not done yet / not verified

- The live official 2026 USMLE tutorial was **not** inspected for this build, so control placement follows the bundled original wireframes, not a verified match. Profile facts come from the bundled references dated 2026-12-15 and should be re-checked before release.
- Not yet built: lab-values panel, text highlighting, a field-mapping wizard for unfamiliar JSON, matching/sequencing/cloze/numeric item types (kept as "unsupported" in the review queue), topic-balanced ordering, duplicate-stem detection across banks, and portable bank-level ZIP export.
- Not tested: iOS Safari or an installed iOS PWA, real screen readers, Firefox and Safari engines. Automated checks ran only in Chromium (desktop and phone/tablet viewport emulation).

## Layout

```
src/domain/   pure logic: questions/ (types, normalize), exam/ (engine, profiles, scoring), reports/
src/data/     import pipeline, IndexedDB (Dexie), backup/restore
src/ui/       React screens and components
web/          Vite HTML entry (index.html)
public/       manifest, service worker, icons, sample bank
server.cjs    production static server with security headers
tests/        Vitest tests and the Playwright e2e runner
.claude/      Luminate specialist skills, agents and commands (from the Luminate Complete Suite)
docs/         product specification, interface reference, JSON contract, acceptance tests
```
