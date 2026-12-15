---
name: question-bank-export
description: "Exports normalized question banks, attempt data, annotations, media, and reports into versioned portable JSON/ZIP packages. Use when implementing download, data portability, archive generation, or interoperability with other question-bank systems."
---

# Question-bank export

## Export types
Separate source-bank export, normalized-bank export, reviewed-bank export, attempt report, and full workspace backup. Label each accurately; a report is not a full backup.

## Requirements
- Include schema version and manifest.
- Preserve original IDs, source locations, provenance, review status, media references, and unsupported fields.
- Keep correct answer and explanations separate from original text.
- Include a media directory with stable relative paths and asset manifest.
- Preserve case/part relationships and ordering.
- Provide deterministic, valid JSON and safe filenames.
- Validate the exported file by reopening it through the normal import pipeline.
- Support partial export only with explicit scope and counts.
- Do not leak access tokens, internal storage metadata, or unrelated user data.

## Backup exports
Include all data needed to restore banks, settings, active sessions, completed attempts, notes/annotations, and media according to the backup contract. Add an integrity digest/manifest where practical.

## Acceptance
Round-trip imported bank → export → import preserves question count, IDs, options, keys, explanation, source, images, and case order.
