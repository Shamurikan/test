---
name: test-engineering
description: "Designs and implements layered automated tests for Luminate domain logic, import normalization, exam sessions, grading, persistence, reports, accessibility, and deployment. Use when adding features, debugging regressions, or preparing releases."
---

# Test engineering

## Test pyramid
- Unit: schema normalizers, answer mapping, grading, timing, state transitions, analytics calculations, migrations.
- Component: question renderer, controls, navigator, theme, file mapping, modal/focus behavior.
- Integration: import → validate → select bank → run block → save → review → report → export.
- End-to-end: full browser workflows in supported browsers and mobile viewport.
- Visual: stable screenshots for critical exam screen, dark/light mode, mobile, long questions/media.
- Security: malformed JSON, unsafe HTML, oversized files, archive traversal, malformed assets.

## Critical invariants
- A source question is not silently lost or rewritten.
- Invalid/ambiguous key never auto-grades as a guessed answer.
- A completed attempt is reproducible from its snapshot and grading policy version.
- A locked block cannot be reopened in exam simulation.
- Timer never goes negative or runs twice.
- Failed import/restore/migration cannot corrupt previously valid data.
- Backup round-trip preserves bank, media, attempts, settings, and current session as documented.

## Execution
Run the smallest relevant test after each change, then the full suite before release. Use deterministic clock/random seeds. Prefer testing observable behavior over implementation details.

## Reporting
List exact commands, pass/fail counts, environment/browser versions, skipped tests, and unverified device behavior. Never claim an end-to-end test from a mocked DOM-only harness.
