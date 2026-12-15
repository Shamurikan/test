# Claude Build Prompts — Run in Order

Use these prompts in one Claude Project / Code workspace so Claude retains implementation context. Read `01_CLAUDE_PROJECT_INSTRUCTIONS.md` first. Each prompt has a stop condition and a concrete deliverable. Do not merge all phases into one mega-prompt.

---

## Prompt 0 — Research and inspect the current official interface

```text
Read all supplied Luminate project documents and inspect every file in assets/. Before coding, inspect the current official 2026 USMLE Step 1 interactive testing experience in Chrome:
https://www.starttest.com/custom/usmle/?stpf1
Use the official USMLE Step 1 exam-content and software-update pages as the factual baseline:
https://www.usmle.org/step-exams/step-1/step-1-exam-content
https://www.usmle.org/test-delivery-software-updates-place-step-1
Also note the explicitly related NBME self-assessment features documented here:
https://www.nbme.org/news/new-examinee-interface-for-nbme-self-assessments/

Record the real current tutorial UI in a reference report: screenshots if the environment permits, controls and labels, layout, keyboard behaviour, settings, image controls, navigation, block review, and any visible reference tools. Separate (A) directly verified USMLE features, (B) NBME-aligned features, and (C) your assumptions. Do not use old 60-minute-block screenshots as the current default. Do not invent a screen layout from memory.

Then write a concise requirements/design-freeze report covering the active exam screen, study screen, advanced setup, question library, import, reports, persistence, and mobile/PWA. Identify anything that cannot be verified. Do not start implementation until the reference report is complete. If you cannot access the live interactive screens, state that clearly and request the specific screenshots from REFERENCE_CAPTURE_TEMPLATE.md; still prepare the rest of the implementation plan.
```

**Deliverable:** `docs/interface-observations.md` plus a component/layout plan.

---

## Prompt 1 — Architecture and data model

```text
Using the project instructions, product specification, 2026 interface reference, and question-bank JSON contract, design the full Luminate architecture. Use React + TypeScript + Vite, IndexedDB, a ZIP importer, runtime schema validation, and a PWA unless you have a specific, justified alternative.

Define TypeScript types and Zod validators for banks, source files, questions, cases, media, exam profiles, blocks, sessions, responses, attempts, settings, and import diagnostics. Implement a canonical question normalizer that supports the supplied refined schema with original/modified/review/mapping/location/cases/assets, as well as common alternative schemas. Preserve raw records. Never auto-grade ambiguous keys or unresolved questions.

Define the exam state machine and transitions. Separate exam rules from UI components. Document timer/reload/background-tab behaviour and block sealing. Plan ZIP path safety, media resolution, file hashes/versioning, and import preview. Design a migration strategy for future schema/database changes.

Deliver architecture diagrams, types, validators, normalizer tests, and a short explanation of all design choices. Do not build the full UI yet. Run the tests and fix them.
```

**Deliverable:** data/domain modules, architecture doc, initial tests.

---

## Prompt 2 — Build the visual shell and exam screen

```text
Implement the Luminate visual system and the primary active exam screen. Use the supplied icon and wireframe SVGs as design references, but follow the actual current official-interface observations in docs/interface-observations.md for screen geometry and controls.

The exam UI must be restrained, simple, and professionally familiar: one question per screen, highly readable vignette, clearly lettered options, compact status/time, predictable navigation, and restrained settings. Do not turn the question into a dashboard card. Do not show explanations or correct-answer styling in strict exam mode. Add light/dark/system themes, text scaling, responsive desktop/tablet/iPhone layout, reduced-motion support, and clear keyboard focus.

Build components with real interactions: select/deselect an option, mark/unmark, previous/next, open/close item navigator, open settings, and open/close reference tools. Do not create inert icons. Make sure the active selection and scroll position survive settings/drawer use. Use accessible semantics and keyboard navigation. Implement a screenshot/demo page with synthetic sample items for visual QA.

Before proceeding, render at 1440x900 and 390x844. Fix text overflow, clipped controls, excessive whitespace, and accidental sticky-footer overlap. Provide screenshots and list any unverified official UI details.
```

**Deliverable:** functioning visual shell and exam question renderer.

---

## Prompt 3 — Implement the exam engine

```text
Implement the exam engine as a pure, tested domain module and connect it to the exam UI. Support:
- session creation from selected question snapshots;
- configurable block profile (default Step 1 practice: 20 items / 30 minutes);
- active block timer and recovery after reload;
- current-block navigation and item navigator;
- mark for review;
- answer selection and explicit answer submission/save;
- block review (answered/unanswered/marked);
- final confirmation and block sealing;
- no access to previous sealed blocks in strict simulation mode;
- multi-block sessions and next-block transitions;
- study mode with flexible navigation and configurable feedback timing.

Implement the timer robustly. Do not rely solely on an incrementing setInterval counter. Handle tab backgrounding, clock drift, app reload, storage failures, and timeout. Make state transitions explicit and unit-tested. Do not reveal correctness during strict exam mode. An unanswered auto-graded item counts as incorrect in the attempt report.

Run state-machine tests covering normal completion, timeout, reload recovery, accidental close, unanswered items, marked items, and previous-block locking. Fix all failures.
```

**Deliverable:** reliable exam engine plus UI integration.

---

## Prompt 4 — Build folder/JSON import and library

```text
Implement the complete question-bank import workspace. The primary universal path is ZIP folder import, preserving nested structure and relative image/audio paths. Add multi-JSON import, drag-and-drop, single-file import, and optional direct folder selection where supported. The app must still work in iOS Safari/PWA when folder-picker APIs are unavailable.

Support common question arrays and the exact refined schema described in 05_QUESTION_BANK_JSON_CONTRACT.md. Preserve original, modified, review, mapping, source locations, cohorts, case context, subparts, media assets, repeat clusters, provenance, and unresolved flags. Show an import preview with counts by type/topic/readiness, warnings, invalid records, missing assets, and duplicate/version information. Add field mapping for unknown structures.

Reject unsafe ZIP paths and unsupported files; do not execute imported content. Keep source records immutable. Changed source files should create a version or a clearly confirmed update. Completed attempts must not be rewritten when a bank is reimported.

Build the folder-tree library UI. Keep it simple and quick: browse folders, select banks, inspect errors, search, and start a quiz. Test the supplied example schema and one deliberately different schema. Include nested images and a malformed file in tests.
```

**Deliverable:** complete bank import and folder library.

---

## Prompt 5 — Advanced settings, exam tools, and question formats

```text
Implement the advanced settings and question tools without cluttering the active exam view. Use a compact settings menu and drawers/modals for tools.

Required: light/dark/system; text resize up to 200%; per-image contrast; zoom and invert; notes per item; text highlighting; option strikeout/elimination; searchable lab values; keyboard shortcut help; reduced motion; timer warning threshold; audio controls; data/storage status.

Clearly label which features are verified in the USMLE tutorial and which are NBME-aligned practice enhancements. Do not claim unsupported parity. Add an accessible lab panel and local searchable dataset; do not redistribute a copyrighted lab PDF wholesale. Use user-supplied/customisable lab-value data or an independently structured reference.

Implement renderers for SBA, multiple response, true/false, short/long answer, cloze, matching, sequencing, numeric entry, image-based and audio-based items as appropriate. If a type cannot be completed in the current phase, keep its source record, show a clear unsupported-format state, and do not silently convert it into an MCQ.

Run interaction/accessibility tests and verify that settings/tools never erase answers or change the question order.
```

**Deliverable:** settings/tools and supported question renderers.

---

## Prompt 6 — Reports and longitudinal analytics

```text
Build detailed attempt reports and longitudinal performance analytics. Every metric must have a clear denominator and exclude ungraded questions where appropriate.

Attempt reports: correct/incorrect/unanswered/ungraded, raw accuracy, time per question, time per block, flags, confidence calibration, high-confidence errors, topics, subjects, lectures/objectives, question formats, item-by-item review, original vs modified question, chosen answer, key, explanation, source locator, notes/highlights, and unresolved-source warnings.

Longitudinal reports: score trends, weak topics, repeated errors, unseen questions, question-bank coverage, time efficiency, confidence accuracy, filters by date/course/bank/version/mode/type. Keep auto-graded results separate from SAQ/manual/self-assessed results. Include source-version labels.

Never invent an official USMLE three-digit score, percentile, or pass probability. Label raw percent correct as raw performance. Do not pretend self-assessed SAQs are examiner-scored.

Add report export to JSON/CSV and full backup/restore. Test metric calculations against hand-calculated fixtures.
```

**Deliverable:** reports, trends, backup and restore.

---

## Prompt 7 — Polish, responsiveness, and visual fidelity

```text
Perform a focused visual refinement pass. Compare the built exam screen against the reference observations and screenshots. Keep the exam UI minimal and faithful; do not redesign it into a generic dashboard. Fix visual inconsistencies, margins, typography, scroll behaviour, sticky navigation, answer rows, icon sizing, empty/loading/error states, text resizing, dark theme, and mobile layout.

Test all supplied assets. The Luminate icon should be used as the favicon, app icon, and application mark, but not dominate the exam-taking screen. Avoid large decorative graphics and nonessential motion during an active block. Ensure the same question content looks correct in light and dark themes.

Review the real build at 1440x900, 1280x800, 1024x768, 768x1024, 430x932, and 390x844. Provide before/after screenshots and explain any compromise caused by lack of access to the official live tutorial.
```

**Deliverable:** polished responsive interface and screenshots.

---

## Prompt 8 — Adversarial QA and repair

```text
Act as a skeptical QA engineer. Do not add features. Try to break the app.

Test malformed JSON, nested ZIP folders, duplicate keys, changed source versions, missing figures, unsafe ZIP paths, a bank with 10,000 questions, a very long vignette, a 200% text zoom, missing answer keys, multiple-response keys, audio, images, browser reload during a block, tab backgrounding, system clock changes, storage quota errors, backup/restore, offline reload, iOS viewport constraints, keyboard navigation, and sealed-block restrictions.

Check that no unresolved or not-ready question is automatically graded. Check that no answer leaks during strict exam mode. Check that imported HTML/script strings cannot execute. Check that a restored attempt is identical to the original snapshot.

Fix defects, add regression tests, and produce a release QA report. Be truthful about any test that could not be run in this environment.
```

**Deliverable:** passing tests, regression fixes, QA report.

---

## Prompt 9 — Deploy as a Replit/iOS PWA

```text
Prepare the application for Replit HTTPS deployment and iPhone/iPad Home Screen installation. Ensure the Vite production build works, SPA routes resolve, manifest and icon paths are correct, service worker caches the app shell with versioned invalidation, and the PWA can reopen offline after a successful first load.

Do not claim that browser IndexedDB data is cloud-synchronised. Explain how a user exports a backup and restores it on another device. Do not make the app upload private question banks to a server by default. Test installation in Safari and the installed PWA separately if a real device is available. Include a clear `README.md`, `.env.example` only if truly needed, and deployment instructions.

Provide the final Replit deployment steps and a list of known iOS browser limitations. Do not publish unless explicitly asked.
```

**Deliverable:** production-ready app and deployment documentation.

---

## Repair prompt — when Claude changes something and breaks the app

```text
Do not redesign or add features. Reproduce the failure from the current working project, inspect browser console/runtime errors, reproduce against the actual built output (not just source files), identify the smallest root cause, add a regression test, and fix it. Preserve the existing database name, IndexedDB data, import schema, and attempt history. Do not reset user data to work around a bug. Report exactly what changed and what was tested.
```

## Final review prompt — once all phases are complete

```text
Compare the finished app against every item in 06_ACCEPTANCE_TESTS.md. Produce a signed-off checklist with PASS / FAIL / NOT TESTED and evidence for each item. Reconcile any missing functionality. If an item is not implemented, do not call the release complete; either implement it or put it in a clearly labelled deferred section. Verify the current official tutorial reference date and state which parts of the interface were visually matched versus inferred. Confirm that the production build, import/export, scoring, exam timer, block locking, storage, offline behaviour, and mobile layout have all been exercised.
```
