# 2026 USMLE / NBME Interface Reference

**Purpose:** provide a grounded design reference for Luminate’s exam screen. This document intentionally separates officially verified facts from visual recommendations and features that should be confirmed by inspecting the live tutorial.

## 1. Current software baseline

The relevant reference is the **updated 2026 USMLE test-delivery software**, not screenshots of the older software.

Official USMLE states that the update was in place for Step 3 from March 10, Step 2 CK from May 7, and Step 1 from May 14, 2026. It identifies four interface changes: an updated design, improved keyboard navigation, a settings menu, and the ability to adjust contrast on each image. The content, total item count, and overall exam length were not changed by the software transition; the exams use more, shorter blocks. [USMLE update announcement](https://www.usmle.org/test-delivery-software-updates-place-step-1)

### Step 1 practice profile (current official exam structure)

- Fourteen 30-minute blocks.
- No more than 20 items per block.
- One 8-hour testing session.
- The official Step 1 exam-content page states that the amount of break time is at least 55 minutes and describes an optional 5-minute tutorial.
- The total question count is up to 280.

Source: [USMLE Step 1 Exam Content](https://www.usmle.org/step-exams/step-1/step-1-exam-content).

Do not assume every user wants to run a full-length Step 1 mock. Make profiles configurable. For Luminate’s default single-block simulation, use **20 items / 30 minutes** (or fewer if the chosen bank has fewer questions).

### Navigation / block-locking rule

USMLE’s February 2026 transition announcement says examinees can review items only within the current block and cannot return to previous blocks once closed. Model this strictly in the USMLE-style exam mode: review within the active block, then seal it after confirmed submission. Do not apply the restriction to study mode or general custom quizzes.

Source: [USMLE software transition announcement](https://www.usmle.org/usmle-test-delivery-software-updates-coming-2026).

### Question presentation

USMLE describes the traditional main Step 1 item format as a single patient-centered vignette followed by four or more lettered response options (A, B, C, D, E), with one best answer. Some questions use graphic or pictorial material. The official question-format page also notes audio-associated items in the interactive practice experience. Unanswered items are counted as incorrect.

Sources:
- [Step 1 Formats & Questions](https://www.usmle.org/exam-resources/step-1-materials/step-1-test-question-formats)
- [Step 1 Sample Test Questions](https://www.usmle.org/exam-resources/step-1-materials/step-1-sample-test-questions)

## 2. Closely aligned NBME interface features

NBME announced in June 2026 that its Comprehensive Self-Assessment interface was updated to align more closely with the USMLE Step interface. The documented features include:

- Improved navigation for items and answer explanations.
- Searchable laboratory values.
- A notes feature.
- Text resizing up to 200%.
- Image controls: invert color, contrast, and zoom.
- A dark theme.
- Improved highlighting.

Source: [NBME — New Examinee Interface for NBME Self-Assessments, June 8, 2026](https://www.nbme.org/news/new-examinee-interface-for-nbme-self-assessments/).

**Important distinction:** these are explicit NBME self-assessment interface features in an interface designed to align with USMLE. The official USMLE 2026 update separately confirms a settings menu and per-image contrast. Do not state that every NBME feature is definitely identical in the live USMLE proctored interface unless it is visible in the current official USMLE tutorial.

Luminate may implement the full set as helpful practice tools, but the UI should distinguish “verified USMLE feature” from “NBME-aligned practice enhancement” in its internal design notes.

## 3. Current official practice references to inspect

1. [USMLE Step 1 sample test questions page](https://www.usmle.org/exam-resources/step-1-materials/step-1-sample-test-questions)
2. [New Step 1 interactive testing experience](https://www.starttest.com/custom/usmle/?stpf1)
3. [Step 1 format and question examples](https://www.usmle.org/exam-resources/step-1-materials/step-1-test-question-formats)
4. [2026 USMLE software update](https://www.usmle.org/test-delivery-software-updates-place-step-1)
5. [2026 NBME self-assessment interface announcement](https://www.nbme.org/news/new-examinee-interface-for-nbme-self-assessments/)

The new interactive experience landing page says to use Chrome for best results and offers practice options to show correct answers and enable a timer. It requires a test section to be selected before starting. It is a practice/tutorial delivery route, not a public design specification.

## 4. What the Claude agent must visually inspect

Before writing exam-screen CSS, inspect the live official Step 1 tutorial and record the actual observable state. Capture or document:

1. Start/tutorial screen and any pre-test settings.
2. A standard question screen with a long vignette and five answer options.
3. An item with a clinical image or exhibit.
4. The top status/timer area and settings menu.
5. The bottom or side navigation controls.
6. The item navigator / marked item / review state.
7. The lab-values reference or other reference tool if present.
8. Any note/highlight/strikeout controls that are actually present.
9. Block completion confirmation and review screen.
10. The appearance after text scaling and image-contrast changes.

For each element, record: exact visible label, approximate position, visual size/hierarchy, interaction, keyboard behaviour, and whether it is verified in the current tutorial. Do not infer invisible behaviours from old screenshots.

If browser access to the live experience is blocked, ask the user for screenshots using `REFERENCE_CAPTURE_TEMPLATE.md`. Continue building the rest of the app with a clearly labelled best-effort shell, but keep the final pixel-fidelity claim open until screenshots are available.

## 5. Visual description to implement

The following is the design target, synthesised from the official testing use case and aligned NBME interface characteristics. It is a blueprint, not a claim that each pixel or control matches the current official product.

### General appearance

- Neutral exam workstation presentation, not a consumer learning dashboard.
- White or very light neutral content background in light mode; dark neutral background in dark mode.
- Thin separators and compact status controls.
- No gradients, illustrations, oversized brand marks, marketing copy, floating decorations, rounded “cards” around every element, or prominent animations inside the test.
- Text must be the dominant visual element. Use a comfortable readable measure and generous line-height for long clinical vignettes.
- The Luminate logo stays in start/home/settings areas. The exam screen should use a small neutral wordmark or compact product indicator only if the real reference supports it.

### Active item layout

Use a single-item workspace:

- **Header/status strip:** exam or block label, current item / total items, remaining block time, and settings access. Use the observed official placement after tutorial inspection.
- **Question body:** vignette and the actual question stem, with proper paragraph spacing, bold emphasis where supplied, line breaks, tables, math, and figures preserved.
- **Answer list:** clearly lettered options with a large, keyboard-accessible selection target. A selected answer must be visually obvious without using color alone.
- **Item tools:** mark for review, notes, highlight, choice strikeout/elimination, and image tools only where enabled by the product’s selected practice profile and reference validation.
- **Navigation:** Previous / Next and a concise question navigator. The current item, answered items, and marked items must have distinguishable states. Do not reveal whether an answer is correct.
- **Bottom/status area:** display block-level progress and navigation in the arrangement observed in the official tutorial.

### Interaction feel

- A single click/tap on an answer selects it; it does not silently advance to the next question.
- Keyboard navigation is first-class and must be tested. Do not steal keys when the user is typing a note or using a text field.
- The timer remains readable but not visually alarming. Show a subtle warning at a configurable threshold.
- Settings and reference tools open in restrained menus/panels that do not permanently steal space from the question.
- Questions with images can open image tools without losing the selected answer or scroll position.
- In strict exam mode, no correctness colouring, explanations, or correct answer is revealed before block submission.

## 6. USMLE-like simulation is not an official test centre

Luminate can simulate the digital testing workflow and a close visual style. It cannot reproduce the physical Prometric room, secure lockdown browser, proctoring, biometric check-in, real exam security, or official psychometric scoring. Do not label a Luminate practice result as an official USMLE score. Do not claim affiliation with USMLE, FSMB, or NBME.
