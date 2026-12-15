# Luminate — Claude Development Kit

This is a complete, staged development kit for building **Luminate**, a reusable question-bank quiz website with a realistic **2026 USMLE-style examination interface**.

It contains persistent Claude instructions, a researched interface brief, a product specification, an architecture, a JSON contract, acceptance tests, staged build prompts, deployment guidance, your Luminate icon, and screen-layout references.

## What this kit is trying to achieve

The product has two intentionally different experiences:

1. **A simple exam-taking interface**: calm, restrained, distraction-free, and familiar to someone practising for USMLE. The question itself gets nearly all the visual attention.
2. **An advanced setup and analysis system**: powerful question-bank import, block configuration, exam controls, settings, saved attempts, item review, and detailed reports—but these controls stay outside the active exam screen or inside quiet settings menus.

The target is the **updated 2026 testing experience**, not an older 60-minute-block screenshot. The official USMLE announcement confirms an updated design, improved keyboard navigation, a settings menu, and per-image contrast. Step 1 currently uses fourteen 30-minute blocks, with no more than 20 items per block. See the researched reference file for details and sources.

## How to use these files with Claude

### Recommended: Claude Project or Claude Code

1. Create a Claude Project named **Luminate** or open a Claude Code/Replit workspace.
2. Copy the contents of `01_CLAUDE_PROJECT_INSTRUCTIONS.md` into the Project Instructions / persistent instructions area. For Claude Code, place it in the project root as `CLAUDE.md`.
3. Upload the remaining Markdown documents and the `assets/` and `examples/` files as Project Knowledge, or place them in the working project directory.
4. Start with **Prompt 0** in `07_BUILD_PROMPTS.md`.
5. Run the prompts in order. Do not ask Claude to implement the entire system in one enormous pass. The sequence deliberately separates reference inspection, architecture, exam UI, engine, importing, reporting, and release testing.

If Claude cannot upload a folder, upload the Markdown files individually and upload the individual image/SVG/CSS assets. The ZIP is only a convenient transfer copy; **the individual files are the primary Claude-uploadable deliverables**.

### If using Replit

Use Replit Agent / Claude Code in a project workspace. The preferred target is a React + TypeScript + Vite PWA deployed to HTTPS so it can be installed to an iPhone/iPad Home Screen. Keep data local-first in IndexedDB. A server account and cloud database are not required for the first version.

### Essential first step: verify the actual official interface

Before coding the exam screen, Claude must open the official Step 1 interactive testing experience in Chrome and inspect its current tutorial/item UI. The live interactive system is the visual source of truth. The written reference here distinguishes verified 2026 facts from inferred layout recommendations. Do not let Claude invent exact button locations, colors, or toolbar labels from text alone.

Official current practice experience:
- [USMLE Step 1 Sample Test Questions and interactive experience](https://www.usmle.org/exam-resources/step-1-materials/step-1-sample-test-questions)
- [New Step 1 interactive experience](https://www.starttest.com/custom/usmle/?stpf1)
- [USMLE 2026 software update](https://www.usmle.org/test-delivery-software-updates-place-step-1)

The StartTest page may ask you to select an experience before launching. If Claude cannot access the interactive screens, you should complete the tutorial yourself and provide screenshots of the normal item screen, settings, navigation/review, and lab reference panel. The template `REFERENCE_CAPTURE_TEMPLATE.md` tells Claude what to record.

## Important implementation decisions already made

- **Do not build a visual clone from memory.** Inspect the current tutorial. Match its workflow and visual hierarchy accurately, then use Luminate branding rather than presenting the app as an official USMLE/NBME product.
- **Keep the exam interface simple.** Advanced options belong in setup and settings, not in a crowded live question screen.
- **Make ZIP folder import the universal folder route.** iOS browsers cannot be assumed to provide persistent access to a whole cloud folder. A ZIP preserves folder structure and relative figure paths across Code App, Replit, Safari, and desktop browsers. Keep multi-file JSON import and desktop folder selection as alternatives. OAuth/Google Drive live sync is a later optional integration, not a fake capability.
- **Support the supplied refined JSON format as a first-class input**, including `original`, `modified`, `review`, `mapping`, source locations, case context, and assets. Preserve provenance and unresolved flags.
- **Do not silently decide answers.** Ambiguous or disputed keys must be marked ungraded/review-required, not auto-corrected by guesswork.
- **Keep historical questions and attempts intact.** Reimporting a changed source creates a new source version or a controlled update; completed attempts must retain the question snapshot shown at that time.
- **No fake USMLE score prediction.** Report raw performance and trends. Only implement an estimated scaled score if a validated, documented conversion model is supplied.
- **Local-first, offline-capable.** Store banks, media, settings, and attempts in IndexedDB; expose full backup/export and restore. PWA service-worker caching should cache app code, not claim it synchronizes private user content.

## Deliverables Claude must produce

- A fully working web app, not just a prototype or screenshot.
- A README with install/run/deploy instructions.
- A schema-normalization layer and import diagnostics.
- Real exam-session state management with correct block timing and locking rules.
- Saved attempts, resume, backup, restore, and detailed reports.
- Responsive desktop and iPhone/iPad layouts.
- Automated tests for data normalization, scoring, session transitions, imports, and persistence.
- A short validation report listing what was actually tested and anything not tested.

See `06_ACCEPTANCE_TESTS.md` for the release gate.
