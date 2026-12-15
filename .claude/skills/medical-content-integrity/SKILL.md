---
name: medical-content-integrity
description: "Protects the integrity and provenance of medical educational questions, answer keys, explanations, and source references during import, display, editing, and review. Use when handling medical question content or deciding whether content may be corrected or marked quiz-ready."
---

# Medical content integrity

## Core rule
The application is a delivery and practice tool, not an authority that silently corrects medical content. Preserve imported stems, options, keys, images, explanations, and source provenance. Do not rewrite or “fix” a bank during import.

## Separation of concerns
- Source content: exactly what the author/bank provides.
- Normalized content: technical representation for rendering; must preserve meaning and source text.
- Reviewed content: explicit user/editor-approved changes with before/after, reviewer, reason, and evidence.
- App grading key: a validated key used for scoring; ambiguous keys are not auto-graded.

## Verification
When the user asks for medical review, compare the supplied source material and appropriate authoritative references. Record exact evidence and disagreements. Do not replace the source's answer without authorization. Clearly distinguish source-derived content, external verification, and model inference.

## Safety
Do not generate fake official USMLE/NBME items or imply official status. User-generated practice questions must be labeled as generated. Preserve copyright/provenance metadata and do not scrape protected question banks.

## Quiz-readiness
An item is eligible only when its response schema, key, required stimulus, and technical rendering are complete. Scientific uncertainty can be shown as a warning/review state; never hide it.
