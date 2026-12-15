---
name: grading-review-engine
description: "Implements correct and auditable scoring, answer reveal policies, explanations, distractor review, partial/self-assessment rules, and post-block feedback. Use when building grading or reviewing how answers are evaluated."
---

# Grading and review engine

## Rules
- Grade only against the imported, validated answer key. Do not infer correctness from explanation text.
- Single-choice: exact key match.
- Multi-select: use a clearly configured policy (exact-set by default for simple MCQ banks); expose whether partial credit is supported and how it is calculated.
- True/false: typed boolean or explicit option mapping, not truthy string coercion.
- SAQ/essay/cloze/matching/ordering: do not silently claim automatic semantic correctness. Use manual rubric/self-assessment or an explicitly integrated and validated evaluator.
- Distinguish unanswered, skipped, ungraded, incorrect, partial, and correct.

## Feedback policies
- Practice mode may reveal rationale after submitted answer.
- Exam mode reveals no key or rationale until the configured review phase.
- A locked block cannot be edited in review unless the selected practice profile explicitly permits it.
- Preserve answer-choice rationale where supplied; do not invent medical explanations.

## Score calculations
Keep raw correct/incorrect counts, total scorable items, weighted score, unanswered count, and non-scored items separate. Record grading policy/version in the attempt snapshot so old reports remain reproducible.

## Tests
Cover exact match, multi-answer, invalid keys, no-key, alternate accepted answers, blank responses, partial credit, self-ratings, review restrictions, and score recalculation after a permitted edit.
