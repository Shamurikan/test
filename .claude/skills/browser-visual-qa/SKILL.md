---
name: browser-visual-qa
description: "Performs real-browser visual and interaction verification for Luminate exam screens, navigation, responsive layouts, themes, media tools, and saved-state flows. Use after significant UI work and before releases."
---

# Browser visual QA

## Test matrix
At minimum test current Chrome/Edge desktop, Safari desktop where relevant, iOS Safari, and the actual embedded environment the user uses. Include light/dark themes, narrow phone, tablet, standard laptop, and wide display.

## Capture states
- Home/dashboard and bank library
- Start/instructions and active exam question
- Long vignette and long answer options
- Table/figure/audio question
- Question navigator open, flagged and unanswered states
- Settings/tools/notes/highlighting
- Block end confirmation and locked state
- Review/analytics report
- Import mapping/invalid import/error recovery
- Empty/loading/offline/storage warning states

## Inspection
Check alignment, typography, readable width, overflow, sticky bars, safe areas, keyboard overlap, focus ring, contrast, disabled state, scroll restoration, and visual consistency. Interact with every visible control. Look for console errors, failed asset requests, and broken source links.

## Comparison
Use approved official tutorial references to compare hierarchy and behavior. Do not paste proprietary screenshots/assets into the product. Note what was observed and what remains unknown.

## Output
Provide dated screenshots, viewport/browser metadata, issue list with severity/reproduction steps, and retest status. If no browser tool is available, say that visual QA is unverified.
