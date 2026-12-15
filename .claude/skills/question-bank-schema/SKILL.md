---
name: question-bank-schema
description: "Designs versioned, extensible JSON schemas and normalized domain models for heterogeneous MCQ, multi-select, true/false, SAQ, essay, cloze, matching, ordering, audio, and image-based question banks. Use when defining or changing import/export contracts."
---

# Question-bank schema engineering

## Goal
Make the schema flexible without making interpretation ambiguous. Support heterogeneous source formats through explicit adapters and mappings, then normalize to one internal model.

## Required entities
- Bank manifest: id, title, version, source, subject/course, provenance, metadata.
- Question: stable id, type, stem/content blocks, choices, correct answer(s), answer policy, explanation, topic/tags, difficulty/importance if provided, media, provenance, verification status.
- Case/group: shared vignette and linked subquestions.
- Media asset: id, path/URI, MIME type, dimensions, alt text, provenance, required flag.
- Source locator: file, page, year/section/question number, URL when applicable.
- Attempt snapshot: exact normalized question version and bank version used.

## Schema requirements
- Use explicit `schema_version` and migration paths.
- Preserve original raw records alongside normalized content when fidelity matters.
- Use discriminated `type` values and type-specific validation.
- Represent single-answer and multi-answer keys distinctly.
- Avoid answer-key inference from option positions unless an explicit index convention is declared.
- Represent missing/ambiguous answers and unresolved items explicitly.
- Keep clinical content separate from display markup; support text, tables, image, audio, and structured blocks.
- Never conflate a question's educational verification status with whether it is technically importable.

## Compatibility
Define a canonical schema plus adapters for common legacy shapes. Unknown fields should be retained in `source.raw` where safe; unknown question types should be preserved as unsupported/manual-review items rather than dropped.

## Deliverables
JSON Schema, TypeScript types, migration notes, valid/invalid fixtures, and adapter mapping documentation. Use [question-bank.schema.json](question-bank.schema.json) as the canonical contract and [example-bank.json](example-bank.json) as an illustrative fixture.
