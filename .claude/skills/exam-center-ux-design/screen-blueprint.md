# Exam screen blueprint

## Desktop layout concept
- Top band: left exam/block label; centered/current timer and question position; right settings and tool shortcuts.
- Main content: question/vignette column with readable max width; optional media region inline; answer list beneath the stem.
- Lower action band: previous, next, mark/unmark for review, and block end/submit.
- Optional question navigator as a restrained side panel/drawer; it must not crowd the question.

## Responsive adaptation
- Tablet: tools collapse into a compact toolbar; navigation drawer becomes overlay.
- Phone: keep one-column reading; controls are touch-sized; question number/timer remain visible without consuming excessive vertical space.

## State matrix
`unanswered`, `answered`, `marked-unanswered`, `marked-answered`, `current`, `locked`, `submitted`, `review`. These are orthogonal or phase-dependent states; do not encode them as a single boolean.