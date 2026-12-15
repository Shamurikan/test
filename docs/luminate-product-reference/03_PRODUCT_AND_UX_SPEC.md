# Luminate Product & UX Specification

## Product promise

A powerful question-bank engine presented through a deliberately simple, exam-centred interface. Users should be able to move from selecting a folder to starting a timed block in a few clicks. During a block, the application should disappear and the questions should take centre stage.

## Information architecture

### 1. Home

Minimal entry screen:
- Continue/resume active session.
- Start a new session.
- Compact folder/bank library.
- Recent attempts and small progress snapshot.
- Quick link to settings and documentation.

Do not turn Home into a sprawling dashboard. Detailed analytics belong in Reports.

### 2. Question Banks

A folder-shaped library mirroring the user's structure:
- Course / Block / Subject / Lecture / Complete Banks (or any user-defined folder structure).
- Search, filter, select multiple banks, view bank details, inspect import warnings.
- Keep source filename, version, item count, question formats, and study-ready/unresolved counts.
- Let the user start a quiz from a whole folder or individual bank.

### 3. Quiz Setup (advanced configuration)

Group advanced controls progressively:

**Source selection**
- One or more folders/banks.
- Include/exclude subfolders.
- Topic, objective, tag, cohort/year, source, and question-format filters.
- Study-ready only / include unresolved in a separate review queue.

**Session profile**
- USMLE Step 1-style block (default: 20 items / 30 minutes).
- USMLE Step 2 CK-style profile (configurable according to current official profile).
- USMLE Step 3-style MCQ block profile; CCS is a future extension and must not be faked as normal MCQ.
- Custom block profile.
- Self-paced study.

**Question selection**
- Number of questions.
- Random order / source order / topic-balanced order.
- Randomise options where safe; do not invalidate references to option labels.
- Avoid previously seen / prioritise incorrect / flagged / unseen / due for review.
- Duplicate control (exact stem, near duplicate, or occurrence-level; never silently merge historical provenance).
- Include or exclude previously marked extracurricular/generated questions.

**Exam behaviour**
- Timer on/off.
- Strict block mode / flexible practice mode.
- Navigation allowed within current block.
- Review-before-submit on/off.
- Optional end-of-block confirmation.
- Reveal answers after each item (study mode only), after block, or after full session.
- Pause/resume policy (custom practice mode vs strict simulation). Strict simulation should not offer a visible pause button unless the selected official profile allows it.
- Confidence rating on/off; if used, it must not disrupt the exam cadence.

**Scoring**
- Source key exact-match for SBA/true-false.
- Configurable exact-set or partial-credit for multiple-response items (default exact-set).
- SAQ/manual marking separate from automatic MCQ performance.
- Negative marking optional only for custom exams; default none.
- Equal weight unless the source includes explicit marks/weights.
- Uncertain or disputed answer key = ungraded, not guessed.

### 4. Active Exam (primary screen)

This is the highest-priority view. It should visually follow the current official tutorial after Claude inspects it.

Core elements:
- Current block and timer.
- Current question / total items.
- One question per screen.
- Long vignette body and structured text.
- Options A–E or whatever the imported question contains.
- Selected option state.
- Mark for review.
- Previous / Next.
- Question navigator (compact drawer, popup, or observed official arrangement).
- Settings access.
- Image exhibit tools.
- Reference panel for lab values (if the selected exam profile includes it).
- Per-question notes/highlighting/strikethrough where supported.

Avoid:
- Progress charts while answering.
- Explanations, rationale, correct-answer indicators, high-yield labels, or topic tags in strict exam mode.
- Colorful badges or animations.
- Excessive cards or sidebars.

### 5. Block review / submission

- Display a neutral review grid/list.
- Separate answered, unanswered, and marked-for-review questions.
- Let the user jump only within the active block before submission.
- Clear final submit confirmation.
- Explain that closing the block seals it in strict mode.
- After submission, the block is locked. Review answers only in the post-block report, not by re-entering the live block.

### 6. Study / review mode

Use the same question canvas where possible, but allow:
- Immediate feedback.
- Answer explanations and source provenance.
- Accepted alternatives / model answers for SAQs.
- Confidence rating.
- Notes and self-evaluation.
- Previous/next navigation without strict block restrictions.

### 7. Reports

**Attempt report**
- Number correct / incorrect / unanswered / ungraded.
- Raw percent correct for auto-graded items; written self-assessment separated.
- Time spent per question and block.
- Marked-for-review outcomes.
- Performance by topic, lecture, learning objective, and question type.
- Confidence vs correctness calibration.
- High-confidence errors.
- Review of every item and source.

**Longitudinal report**
- Attempts over time.
- Topic trends and weak areas.
- Questions never attempted / repeatedly missed.
- Time efficiency.
- Bank coverage and source-version tracking.
- Filters for course, bank, date range, session mode, and question type.

Do not produce a synthetic USMLE 3-digit score, percentile, or pass probability unless a validated equating model with a documented source is provided. Use raw and clearly labelled derived metrics.

### 8. Settings

Keep advanced settings out of the live question unless inside a settings menu:
- Appearance: light / dark / system.
- Text size and line spacing.
- Font choice limited to a small, readable set.
- Image contrast, invert, zoom, reset per image.
- Keyboard shortcuts.
- Lab value reference preferences.
- Highlight colour/tool preferences.
- Timer warning threshold.
- Sound/audio autoplay policy.
- Reduced motion.
- Data storage and privacy.
- Backup/restore.
- Import mapping presets.
- Duplicate/version management.

## Responsive behaviour

Desktop/tablet landscape is the target exam simulation, but iPhone/iPad use must remain reliable:
- No horizontal overflow.
- Use a sticky compact header and sticky bottom navigation if needed.
- Keep answer rows large enough for touch.
- Put reference tools in a drawer or modal on smaller screens.
- Preserve scroll position when moving between items where appropriate.
- Avoid relying on hover.
- Do not hide essential controls behind hover-only menus.
- Support landscape and portrait.

## Visual styling

Use the Luminate crescent icon, but the exam screen should feel like a neutral assessment workstation rather than a branded consumer app.

Suggested palette (Claude may refine after inspecting the reference):
- Background: #F4F5F6 / #FFFFFF.
- Primary text: #20252B.
- Secondary text: #5F6872.
- Hairline borders: #D8DDE2.
- Main action/accent: muted navy-blue or restrained blue-gray, used sparingly.
- Selected answer: subtle cool tint and clear border.
- Marked state: amber indicator, not a large badge.
- Correct/incorrect colours: post-block review only.

Typography:
- System sans-serif stack for reliability.
- Question body: 16–18 px desktop baseline, generous 1.55–1.7 line height.
- Text resize up to 200% without truncation or horizontal scrolling.
- Options: same reading size as stem or slightly smaller only if needed.

Motion:
- None or nearly none in active examination mode.
- Small 100–160 ms transitions for drawers/settings in non-exam screens.
- Respect `prefers-reduced-motion`.

## Success criteria

A user familiar with the USMLE interface should be able to focus on the vignette, choose an answer, mark it, navigate, inspect an image, and finish a block without learning an entirely different interaction system. The advanced power of Luminate should be felt in setup and reports, not clutter the exam screen.
