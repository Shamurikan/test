---
name: accessibility-audit
description: "Audits and improves Luminate accessibility using semantic HTML, keyboard operation, focus management, screen-reader labels, contrast, zoom, reduced motion, and WCAG 2.2 principles. Use before release and whenever interactive UI is changed."
---

# Accessibility engineering

## Standard
Target WCAG 2.2 AA as a practical baseline; document exceptions and test the actual experience. Do not treat automated scans as full accessibility testing.

## Checklist
- Semantic headings, landmarks, buttons, forms, tables, and lists.
- Every control has an accessible name; icon-only buttons have explicit labels.
- Full keyboard operation with visible, unobscured focus; logical tab order; no keyboard traps.
- Dialogs manage focus on open/close and return focus to the trigger.
- Question status and correctness are not communicated by color alone.
- Text and control contrast meet WCAG requirements in both themes.
- Support 200% text zoom without loss of content or function.
- Respect reduced-motion preferences; no essential flashing or animation.
- Dynamic timer, autosave, and validation messages use restrained live-region announcements.
- Images have meaningful alt text; decorative images are hidden from assistive technology.
- Tables and lab references have proper headers and captions.
- Touch targets and spacing support motor accessibility.

## Exam-specific concerns
- Never move focus unexpectedly when the timer updates.
- Do not announce the whole question repeatedly after an answer selection.
- Provide a reliable keyboard route to select, clear, flag, and navigate questions.
- Make review state discoverable by screen readers.

## Deliverables
Manual keyboard test, screen reader test notes, automated scan result, contrast checks, and unresolved accessibility issues.
