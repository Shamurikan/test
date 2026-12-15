---
name: rich-question-rendering
description: "Renders diverse question content—clinical vignettes, tables, images, charts, audio, structured text, and multi-part cases—faithfully and accessibly. Use when implementing question stems, media viewers, laboratory data, or complex stimuli."
---

# Rich question rendering

## Content model
Render ordered content blocks from the normalized schema. Support plain text/paragraphs, headings, lists, tables, inline emphasis, citations/source references, images, audio, and structured case groups. Preserve order and relationships.

## Medical-question presentation
- Preserve exact wording, units, symbols, subscripts, superscripts, Greek letters, and line breaks when present.
- Use semantic tables with headers; allow horizontal scrolling only inside the table container if needed.
- Keep clinical cases and their subquestions visibly associated.
- Do not split a shared vignette across unrelated question screens unless the exam format explicitly requires it.
- Images should remain uncropped by default; provide accessible zoom/pan and contrast/invert controls where supported.
- Audio controls need keyboard access, playback state, and clear unavailable/error states.

## Performance and security
- Lazy-load large assets outside the viewport, but ensure active-question media is ready before the user reaches it.
- Sanitize untrusted rich text; prefer structured content blocks over arbitrary HTML.
- Validate image type/size and handle broken assets without blanking the entire question.
- Keep media asset references stable in attempt snapshots.

## Tests
Fixtures must include long stems, long options, multiple tables, high-resolution scans, charts, image labels, audio, shared cases, symbols, and missing/corrupt assets. Verify desktop and mobile layouts and screen-reader interpretation.
