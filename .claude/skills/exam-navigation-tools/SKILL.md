---
name: exam-navigation-tools
description: "Implements exam-center navigation and utilities such as question palette, mark-for-review, notes, highlighting, strike-through, lab values, search, text sizing, image zoom/contrast/inversion, and keyboard shortcuts. Use when building or revising examinee tools."
---

# Exam navigation and tools

## Audit first
Implement only tools supported by the chosen exam profile or explicitly declared Luminate additions. Distinguish documented USMLE features from NBME self-assessment features and product enhancements.

## Tools
- Question navigator: answered/unanswered/flagged/current state with accessible labels.
- Mark for review: independent toggle; persists across navigation and reload.
- Notes: per-question scratch notes, with privacy-safe autosave.
- Highlight/strike-through: selection-based annotation with undo/clear and keyboard alternatives.
- Lab reference: searchable, categorized, keyboard-operable values with units and reference ranges; source and version recorded.
- Text resizing: preserve layout and controls up to configured maximum (target 200% when feasible).
- Image viewer: zoom, pan, reset, invert/contrast if supported; do not destroy original image.
- Settings: font, theme, contrast, sound, and tool preferences, separate from question content.

## Keyboard design
Create one shortcut map with no conflicting shortcuts, editable inputs protected, focus management defined, and help visible. Do not intercept browser/system shortcuts unnecessarily.

## State and persistence
Question annotations belong to the relevant attempt/question snapshot. Preferences persist at user level. Ensure undo/recovery and clear semantics.

## Verification
Test mouse, touch, keyboard, zoom, screen reader, high-contrast and reduced-motion paths. Confirm annotations do not alter original JSON/media.
