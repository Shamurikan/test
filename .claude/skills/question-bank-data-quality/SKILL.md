---
name: question-bank-data-quality
description: "Validates imported question banks for completeness, duplicate IDs, broken media, ambiguous answer keys, unresolved flags, schema errors, and source traceability. Use before a bank becomes quiz-ready and when reviewing changed imports."
---

# Question-bank data quality

## Validation layers
1. **Structural:** JSON parses; schema version known; required fields present; IDs unique; types valid.
2. **Answer integrity:** each answer refers to a real option; multi-answer rules are explicit; no unmatched labels; no contradictory key representations.
3. **Content completeness:** stem not empty; required case context/media present; options nonempty and nonduplicated; expected response format supported.
4. **Media integrity:** asset exists, path safe, MIME valid, decodes, dimensions sensible, alt text present where appropriate.
5. **Traceability:** source location, provenance, original occurrence, review status, and edit history retained when available.
6. **Duplication:** detect exact duplicates, near duplicates, and same concept only as separate classifications; never silently delete records.
7. **Versioning:** compare previous import; identify changed/added/removed records and affected active/completed attempts.

## Quiz-readiness policy
Use explicit statuses such as ready, warning, held, unsupported, unresolved. Do not quiz an item with an ambiguous key, missing required stimulus, invalid response definition, or explicit not-ready flag. Warnings may remain quiz-eligible only when safe and user-configured.

## Reporting
Show total records, ready, warning, held, unsupported, and rejected counts. Every problem must link to the bank/question/source locator and provide a repair recommendation. Keep a machine-readable validation report.

## Integrity
Never auto-correct educational answers or stems during import. Technical normalization may standardize representation, but content changes require an explicit edit/review workflow with before/after audit.

## Deterministic validation

Run `python scripts/validate_bank.py <bank.json>` for core structural, key-reference, readiness, and media-reference checks. Treat it as a first-pass validator, not a substitute for JSON Schema validation or content review.
