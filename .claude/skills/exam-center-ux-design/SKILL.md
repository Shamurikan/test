---
name: exam-center-ux-design
description: "Designs a focused computer-based medical examination experience with realistic exam navigation, question layout, timing, review flags, and settings. Use when building or revising the active exam screen and its pre/post-block flows."
---

# Exam-center UX design

## Design objective
Make the active exam screen feel familiar, quiet, legible, and operationally predictable. Keep visual decoration subordinate to the question. Implement current public USMLE/NBME behavior from the audit, while keeping Luminate's implementation and identity original.

## Core screen hierarchy
1. **Exam header:** exam/profile, block identifier, progress, and remaining time. Timer must remain visually clear without dominating.
2. **Question workspace:** stable question number, stem/vignette, media, and response options. Use a constrained readable measure; do not stretch long text across ultrawide displays.
3. **Tools:** only relevant tools—highlight/strike-through, notes, lab reference, image controls, text size, contrast, and settings—available according to the audited behavior.
4. **Navigation:** previous/next and a review navigator/mark control; current, answered, unanswered, and flagged states must be distinct and not color-only.
5. **Block completion:** clear confirmation, unanswered/flagged summary, and explicit irreversible close when simulation rules require it.

## Interaction requirements
- One question is the active focus at a time.
- Preserve the selected answer when moving within a block.
- Mark-for-review is independent of answer state.
- Do not show correctness or rationales during exam mode.
- On block submission, lock the block when configured as exam simulation; prevent return if the official flow requires it.
- Provide stable keyboard controls and visible focus.
- Support clinical vignette text, tables, images, audio, and long answer options without layout breakage.

## Visual direction
- Quiet neutral background; restrained borders and typography.
- High contrast, clear separators, compact top controls, generous question reading area.
- Do not add dashboard cards, gamification, progress confetti, or promotional navigation inside the active test.
- Responsive adaptation must preserve the question first; mobile mode is a practice adaptation and should not be falsely described as an exact Prometric layout.

## Deliverables
Screen specification, component map, state matrix, responsive breakpoints, keyboard map, and acceptance tests. Refer to `screen-blueprint.md` for a proposed layout grid.

## Reference assets

Use the bundled [desktop wireframe](reference-assets/exam-screen-desktop-wireframe.svg) and [mobile wireframe](reference-assets/exam-screen-mobile-wireframe.svg) as starting layout references. They are original Luminate wireframes, not official USMLE screenshots.
