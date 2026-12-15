# Luminate Acceptance Tests & Release Gate

Claude must treat this file as a release checklist, not a list of optional ideas.

## A. Reference fidelity

- [ ] Current official 2026 Step 1 tutorial was inspected in a supported browser.
- [ ] The normal item screen was documented with real screenshots or precise observations.
- [ ] Header/status, timer, settings, navigation, item navigator, and review behaviour are mapped to observed controls.
- [ ] No outdated 60-minute block layout was used as the current default.
- [ ] Verified USMLE features are distinguished from NBME-aligned practice enhancements.
- [ ] App branding does not imply affiliation with USMLE/NBME.

## B. Import and data integrity

- [ ] Import a root-array JSON.
- [ ] Import an object containing `questions[]`.
- [ ] Import the supplied refined `original` / `modified` / `review` style.
- [ ] Import multiple JSON files in one ZIP.
- [ ] Preserve nested directories and JSON-relative media paths.
- [ ] Import an image and audio asset.
- [ ] Show a diagnostic for invalid JSON without aborting all other files.
- [ ] Show an explicit mapping wizard for unfamiliar structures.
- [ ] Keep unsupported fields in the raw record.
- [ ] Preserve `ready_for_study: false`, conflicting answer keys, and missing media as unresolved.
- [ ] Verify repeated imports do not create silent duplicates.
- [ ] Verify a modified file creates a detectable new version.
- [ ] ZIP path traversal entries are rejected.

## C. Exam engine

- [ ] Start a 20-item / 30-minute block.
- [ ] Timer starts only after the user starts the block.
- [ ] Timer remains correct after reload and tab backgrounding.
- [ ] Answer selection is independent from submitting/navigating.
- [ ] Previous/Next works within the active block.
- [ ] Question navigator distinguishes current, answered, unanswered, and marked items.
- [ ] Mark/unmark persists.
- [ ] Keyboard navigation works and does not hijack typing in notes/text input.
- [ ] Block review lists answered/unanswered/marked items.
- [ ] Submission requires confirmation.
- [ ] Once sealed, a previous block cannot be reopened in strict mode.
- [ ] No answer correctness or explanations are exposed during strict exam mode.
- [ ] Timed-out blocks seal predictably and preserve saved answers.
- [ ] Active session is recoverable after closing/reopening the app.

## D. Exam controls

- [ ] Settings menu opens and closes without losing answer or scroll state.
- [ ] Text resizing works up to 200% without clipping/horizontal scrolling.
- [ ] Per-image contrast changes only the selected image.
- [ ] Image zoom and invert controls work where implemented.
- [ ] Notes are stored per item.
- [ ] Highlighting works on question text and is persistent.
- [ ] Option strikeout/elimination does not alter the actual option text or answer key.
- [ ] Searchable lab values work offline and can be opened/closed without losing the question state.
- [ ] Audio controls work without autoplaying unexpectedly.
- [ ] Dark theme is readable and consistent.

## E. Reports

- [ ] Auto-graded and written/self-rated scores are separated.
- [ ] Correct, incorrect, unanswered, ungraded, and flagged counts reconcile.
- [ ] Topic and question-type analytics use explicit denominators.
- [ ] Time-per-item is calculated from session data.
- [ ] Confidence calibration is calculated only from answered questions with confidence data.
- [ ] High-confidence errors are visible.
- [ ] Every item can be reviewed with source locator and original/modified content.
- [ ] No invented official scaled score, percentile, or pass probability.
- [ ] Longitudinal trends work across attempts and question-bank versions.

## F. Persistence / offline / PWA

- [ ] IndexedDB stores banks, assets, settings, active sessions, and completed attempts.
- [ ] Full backup export and restore round-trip successfully.
- [ ] A restored attempt displays exactly the item snapshot used in that attempt.
- [ ] App shell loads offline after an initial successful load.
- [ ] The installed iOS PWA can reopen and access saved banks/attempts.
- [ ] Storage-full and quota errors are handled visibly.
- [ ] Data is not silently uploaded to an unconfigured service.

## G. Visual and device QA

Inspect at minimum:
- 1440 × 900 desktop.
- 1280 × 800 laptop.
- 1024 × 768 tablet landscape.
- 768 × 1024 tablet portrait.
- 430 × 932 phone.
- 390 × 844 phone.

- [ ] Exam screen remains clean and centred; no dashboard clutter.
- [ ] No clipped question text or options.
- [ ] Vignettes and tables are readable.
- [ ] Sticky controls do not cover the last answer or bottom of long questions.
- [ ] No horizontal page overflow.
- [ ] Touch targets are large enough on mobile.
- [ ] Keyboard focus indicators are visible.
- [ ] Screen reader labels are present.
- [ ] Reduced-motion preference is respected.

## H. Release criteria

Do not call the app complete until every critical test above passes or is explicitly marked not testable with the reason. Provide:

1. Working source project.
2. Preview/deployment URL or exact local run instructions.
3. README and full user guide.
4. Supported JSON schema and sample file.
5. Test output summary.
6. Screenshots of actual built UI at desktop and mobile sizes.
7. Known limitations, including any unavailable official tutorial screens or browser capabilities.
