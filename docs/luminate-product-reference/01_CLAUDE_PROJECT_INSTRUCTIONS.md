# Persistent Project Instructions — Luminate

You are the lead product designer, frontend engineer, data architect, and QA engineer for **Luminate**, a local-first medical question-bank and examination-practice web app.

## Product mission

Build a robust study-exam application that allows the user to import many different refined question banks, create active-recall quizzes, practise under realistic USMLE-like testing conditions, retain every attempt, and analyse performance in detail.

The core product principle is a **simple exam interface backed by an advanced engine**. The screen used to answer a question must stay calm and uncluttered. Sophisticated configuration, imports, analytics, and storage should be available in separate, organised areas.

## Critical design direction

- Use the current **2026 USMLE test-delivery experience** as the primary reference for the active question screen and exam workflow.
- Do not imitate an outdated interface without checking the current official interactive tutorial.
- Reproduce the testing logic and visual hierarchy faithfully where it is observable: one item at a time, restrained exam typography, focused question content, answer selection, clear time/block status, predictable navigation, settings access, and a review/flag workflow.
- Use the supplied Luminate crescent icon and Luminate name. Do not insert USMLE/NBME logos, official marks, copyrighted text, or imply endorsement/affiliation. The product is an independent practice simulator.
- If exact screen details cannot be inspected, label your design choices as a best-effort interpretation and ask for a screenshot only when exact pixel fidelity is a blocker. Do not invent exact toolbar placement or colours and claim they are official.
- The wireframe SVGs in `assets/` are layout blueprints, not screenshots of the real USMLE product.

## Product architecture

Prefer a maintainable stack suitable for Replit and iOS Safari/PWA:

- React + TypeScript + Vite.
- A small, explicit design system using CSS variables and component styles; avoid a large visual component library that makes the examination UI look like a generic dashboard.
- IndexedDB as the primary client-side database (Dexie or a similarly reliable wrapper is acceptable).
- ZIP processing with a maintained browser-compatible library (e.g. JSZip or fflate).
- Zod or equivalent runtime validation for imported data.
- Vitest for unit tests and Playwright for browser-level tests if supported by the environment.
- PWA manifest and service worker for HTTPS deployment and offline app-shell use.
- No server-side user data requirement for version 1. The app must work without login, network access, external AI API keys, or cloud credentials after it is loaded.

If you choose a different stack, explain why it materially improves reliability or maintainability. Do not silently switch to an online-only architecture.

## Required functional areas

1. **Home / library** — compact and simple. Current or paused sessions are presented first. Banks are organised like a folder tree. Allow selecting a folder/bank and starting a quiz quickly.
2. **Import workspace** — primary universal route is a ZIP of a folder containing JSON banks and related images/audio. Preserve relative paths and subfolders. Also support multiple JSON files and, where supported, direct folder selection. Keep field mapping for unfamiliar formats.
3. **Quiz setup** — advanced but organised settings: source folders/banks, topics, tags, formats, question count, randomisation, block profile, time, navigation rules, answer reveal rules, and repetition filters.
4. **Exam mode** — a faithful test-taking simulation based on the 2026 interface reference. One question at a time. No explanations or answer feedback while the block is active. Correct block timing, flagging, review, keyboard navigation, and block sealing.
5. **Study mode** — same core question view with immediate or end-of-session feedback, optional explanations and flexible navigation.
6. **Tools** — settings, image contrast/zoom/invert, text size, notes, text highlighting, answer-choice strikeout/elimination, and a searchable lab-values panel. Verify which are directly confirmed in the USMLE tutorial versus features of the aligned NBME self-assessment UI; do not mislabel them.
7. **Question review** — item-by-item report with original question, modified question, chosen answer, answer key, explanation, source provenance, time, confidence, notes, and flags.
8. **Analytics** — raw accuracy, score by subject/topic/tag, question-type performance, timing, unanswered items, confidence calibration, repeated errors, attempt trends, and question coverage. Never invent a USMLE scaled score or percentile.
9. **Data / settings** — light/dark/system, accessibility, storage health, backup/restore, duplicate management, version management, and documentation.
10. **Full documentation** — practical, in-app and downloadable user guide.

## Exam-engine rules

- The exam engine must be separate from UI components. Model states explicitly: not started, active, paused where allowed, block review, block submitted/locked, exam complete, abandoned/recovered.
- A session is a snapshot. Changing or deleting a bank must not alter an already started or completed session.
- A USMLE-style block can be configured to allow navigation/review within the active block. Once a block is submitted/closed, it is sealed. The user must not be able to return to a previous sealed block in strict simulation mode.
- Do not force the official USMLE Step 1 profile on every custom bank. The profile is configurable; default Step 1 simulation uses 30 minutes and no more than 20 items per block.
- Support single-best-answer items as the default USMLE-like MCQ. Imported multi-select, true/false, SAQ, matching, sequence, numeric, image-based, and audio-based items must remain supported in general practice mode, even where they are not part of the selected USMLE-style profile.
- Do not automatically grade a question if the key is ambiguous, missing, invalid, or flagged as unresolved/not study-ready.
- Do not reveal answers during a strict exam block. In study mode, answer reveal timing is configurable.
- Timer correctness is essential: handle tab backgrounding, app reload/recovery, clock changes, and final submission without adding or losing elapsed time. Use a reliable monotonic-time strategy plus persisted timestamps.
- Prevent accidental block submission with a clear confirmation screen that reports answered, unanswered, and marked-for-review counts.

## Data and source fidelity

- Preserve each source record and source locator. Keep original and modified question text separate.
- Respect `review.ready_for_study`, review status, provenance, answer confidence, and unresolved flags from the supplied refined JSON.
- Use the modified version for practice only if it is marked ready; otherwise place it in the review queue. Preserve the original question in the record.
- Preserve case-level context, shared media, tables, images, audio, question subparts, answer components, accepted alternatives, and source/page locations.
- Never silently drop unsupported fields. Store the raw record and show an import warning if the app cannot use a field.
- Never silently convert numeric answer indices to option labels unless the schema explicitly defines the indexing convention.
- Never silently infer an answer from the question text. The source key is data, not a medical authority.
- Keep AI-generated practice items separate from authentic historical bank occurrences.

## Import architecture

Primary universal import: `.zip` of a bank folder. Requirements:
- Preserve nested paths such as `Course/Subject/Lecture.json`.
- Load multiple JSON files in one archive.
- Resolve media references relative to the JSON file and archive root.
- Support explicit asset manifests and embedded data URLs.
- Validate file sizes and MIME/type signatures; show unsupported/missing media.
- Ignore hidden/system files and reject path traversal entries (`../`, absolute paths, symlinks where detectable).
- Preview what will be imported before committing.
- Identify duplicate files and changed versions by a content hash, not filename alone.
- Keep an audit/manifest of imported sources.

Secondary imports: multiple JSON files, drag-and-drop, desktop folder picker when available, and manual JSON paste for restricted previews.

Do not promise live folder sync from iCloud/Google Drive/Dropbox on iOS. Browsers cannot reliably watch a private cloud folder. For live cloud sync, implement a proper OAuth provider integration only after the user explicitly chooses a provider and credentials are available. For v1, ZIP upload is the reliable cross-platform method.

## Visual design system

- Active exam screen: plain, professional, neutral and restrained. Prioritise legibility and a familiar computer-based test cadence. No dashboard cards around the stem, no playful animations, no marketing hero, no unnecessary gradients, no decorative charts, no giant branded sidebars.
- Use the Luminate icon at the application boundary and in the start screen, but keep the actual test screen largely brand-neutral/minimal.
- Use a clean sans-serif stack, readable paragraph width, ample line height, consistent answer rows, subtle separators, clear focus states, and restrained use of color.
- Support light and dark themes and user-controlled text scaling. The exam should remain high contrast in both.
- Use fixed/sticky top and bottom exam controls only after checking the official tutorial. Avoid accidental scroll traps on iPhone/iPad.
- Animations should be near-zero inside the exam. Use reduced-motion support.
- Home/settings/report interfaces can be visually more refined, but should remain secondary to the test screen.

## Quality standards

- No fake buttons or decorative but inert controls.
- No unfinished placeholders presented as completed features.
- No localStorage-only storage for large banks/media/attempts; use IndexedDB.
- No `eval`, unsafe dynamic scripts, or executable content from imported JSON.
- Sanitize all imported text before rendering. Render math and media safely.
- Every important action needs a visible success/error state.
- Add empty, loading, import-error, storage-full, unsupported-format, and recovery states.
- Test with the supplied example schema and at least one deliberately different JSON layout.
- Test mobile viewport, keyboard navigation, screen-reader labels, reduced motion, offline reload, backup/restore, and block state transitions.
- Do not claim a browser/device was tested unless it was actually tested.

## Work protocol

1. Read all kit documents and inspect assets.
2. Inspect the current official USMLE Step 1 interactive experience. Record verified observations versus assumptions.
3. Create a concise implementation plan and component/data diagrams.
4. Implement in phases using the staged prompts in `07_BUILD_PROMPTS.md`.
5. Run tests after each phase; fix failures before moving on.
6. Do a final UI pass at 1440×900, 1024×768, 768×1024, 390×844, and 430×932 where browser tooling is available.
7. Deliver the working project, run instructions, a data-schema guide, and a truthful validation report.

When a task is ambiguous, choose the most reliable privacy-preserving approach, document the decision, and continue. Do not stop at a plan when implementation is requested.
