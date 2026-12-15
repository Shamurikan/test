---
name: visual-regression-design
description: "Creates and evaluates repeatable visual regression tests for Luminate screens, theme variants, viewport sizes, and long-form medical question content. Use when building screenshot-based QA or diagnosing styling regressions."
---

# Visual regression

## Baseline strategy
Capture approved baselines for: home, exam question, navigator, settings/tools, block summary, review screen, import, reports, light/dark, and responsive viewports. Keep baseline version tied to design-system version.

## Determinism
Fix viewport, device scale, fonts, timezone, test fixtures, random order, timer values, and animations. Disable nonessential motion during screenshots. Wait for fonts/media/data to be ready.

## Comparison
Use pixel diff plus human review. Set tolerances for anti-aliasing but do not mask layout shifts, missing tools, text clipping, or focus errors. Capture console/network errors with screenshots.

## Review
Classify change as intended, accidental, or unclear. Update baselines only after approval. Keep before/after artifacts and affected routes.

## Note
A mockup or rendered screenshot is not proof of functional behavior. Pair visual regression with interaction and accessibility tests.
