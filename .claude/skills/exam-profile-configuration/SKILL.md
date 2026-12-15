---
name: exam-profile-configuration
description: "Designs configurable exam profiles for USMLE Step 1, Step 2 CK, Step 3, NBME-like self-assessments, and custom question-bank practice. Use when implementing block size, timing, breaks, review restrictions, or configurable exam presets."
---

# Exam profile configuration

## Principle
Exam structure is data, not hard-coded conditionals. Store versioned profile configuration with source, effective date, and last-verified date.

## Profile fields
`profileId`, title, exam family, block count, items per block range, duration per block, total exam duration, break allocation, tutorial duration, pause policy, block review policy, lock-on-close policy, feedback policy, allowed item types, and accessibility/tool settings.

## Rules
- Verify current official parameters before shipping any USMLE preset.
- Step 1 defaults must follow current USMLE source, including the 2026 structure only while it remains current.
- Do not assume Step 2 CK or Step 3 share Step 1's block totals or rules.
- Distinguish official preset values from custom practice settings.
- User-defined practice blocks must never be presented as official exam simulation.
- Keep profile changes versioned; completed attempts retain the profile version used.

Use [exam-profile-seeds.json](exam-profile-seeds.json) as an initial, date-stamped seed. Recheck all volatile parameters before release.

## Tests
Validate schema, missing/invalid block sizes, total timing arithmetic, break allocation, block boundary locks, and profile update/migration. Include a regression fixture for each supported preset.
