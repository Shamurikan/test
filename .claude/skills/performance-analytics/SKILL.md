---
name: performance-analytics
description: "Builds accurate and interpretable performance reports from immutable attempt data, including block, topic, timing, answer, confidence, and longitudinal trends. Use when designing dashboards, score summaries, weak-area analysis, or exportable reports."
---

# Performance analytics

## Data foundation
Use immutable completed-attempt snapshots with grading-policy version, question/topic taxonomy version, timestamps, timing, responses, confidence, and source bank version. Derive analytics from these facts; do not write dashboard aggregates as the source of truth.

## Metrics
- Raw count: correct, incorrect, partial, unanswered, ungraded, flagged.
- Accuracy: define denominator explicitly; separate auto-graded from self-assessed responses.
- Time: total active time, per-question distributions, and outliers; distinguish time spent from time remaining.
- Topic/category: count and score; label low-sample results as uncertain.
- Confidence calibration: accuracy by confidence category and confident errors.
- Trends: compare compatible exam profiles and policies; do not mix incomparable scales without normalization.
- Coverage: unique question IDs/version IDs attempted, not inflated by repeated attempts.

## Reporting rules
- Show denominator and sample size for every percentage.
- Clearly distinguish practice results from exam-mode results.
- A small sample is not mastery; repeat exposure can inflate score.
- Never claim an official USMLE/Step predicted score unless a validated, licensed conversion exists. Do not invent psychometric equivalence.
- Suggested weak areas must link to observed data and remain suggestions, not diagnoses of knowledge.

## Deliverables
Report schema, calculations, visual design, empty state, export format, privacy considerations, and unit tests for edge cases.
