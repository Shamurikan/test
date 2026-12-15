---
name: lab-reference-tools
description: "Implements searchable laboratory reference tables and clinical utility panels suitable for exam practice. Use when adding a lab-values panel, reference ranges, category search, units, or source-version handling."
---

# Lab-reference tools

## Data model
Store test name, aliases, category, specimen, reference interval, units, age/sex/pregnancy qualifiers if supported, source, effective date, and notes. Preserve ranges as structured values with units, not a single formatted string.

## UX
- Search by name and common abbreviation.
- Filter by category; show units and reference intervals clearly.
- Keep panel keyboard accessible and usable on mobile.
- Do not block question reading; make it a drawer/panel.
- Show source/version and a disclaimer that ranges can vary by laboratory and population.

## Integrity
Do not invent or generalize a reference interval from memory. Use a licensed/authoritative dataset with provenance and review. Clearly distinguish reference range from diagnostic cutoff and from a question-specific value.

## Tests
Search aliases, unit display, missing/unknown ranges, long values, qualifiers, keyboard operation, screen reader names, and dataset updates.
