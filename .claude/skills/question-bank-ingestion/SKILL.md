---
name: question-bank-ingestion
description: "Imports question-bank JSON and related media from files, folders, ZIPs, cloud exports, or pasted JSON; detects supported shapes, maps fields, previews interpretation, and reports errors without data loss. Use when implementing or troubleshooting bank ingestion."
---

# Question-bank ingestion

## Import pipeline
1. Accept file(s) or archive; enforce file count/size limits and reject unsafe archive paths.
2. Read a manifest if present; otherwise identify the JSON container and likely question array.
3. Detect or request explicit field mapping for question text, response options, keys, explanation, topic, case context, source, and media.
4. Parse into raw records; never discard raw source data during normalization.
5. Validate record shapes and answer-key references. Never infer a numeric answer as zero- or one-based without an explicit convention.
6. Resolve related assets using safe relative paths. Do not fetch remote URLs unless a deliberate, consented remote-import feature exists.
7. Normalize into the canonical model while preserving source locations and provenance.
8. Produce a preview with imported, supported, unsupported, held, and rejected counts plus representative questions.
9. Require explicit confirmation before committing an import or replacing a bank.
10. Commit atomically; failed imports must not leave half-written data or corrupt previous versions.

## Folder/ZIP rules
- Preserve nested folder hierarchy as bank grouping metadata.
- Defend against path traversal, duplicate paths, symlinks, oversized/decompression-bomb archives, MIME mismatches, and case-sensitive duplicate filenames.
- Provide a universal file-by-file fallback for platforms without directory APIs.
- Keep imports local by default; do not silently upload source banks.

## UX requirements
Preview field mapping and the actual normalized question sample. Provide downloadable validation errors. Allow partial import only when the user understands which records were skipped. Make unsupported items inspectable and recoverable.

## Done criteria
Fixtures cover root arrays, nested arrays, the Luminate refined format, alternative naming, media paths, malformed files, duplicate IDs, ambiguous keys, and oversized inputs.
