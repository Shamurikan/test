---
name: evidence-based-research
description: "Researches current official specifications, browser/platform capabilities, standards, and product behavior; records evidence, dates, and uncertainty. Use when Luminate depends on current USMLE/NBME, browser, iOS, PWA, security, framework, or cloud-platform facts."
---

# Evidence-based product research

## Research method
1. Translate the implementation question into claims that need verification.
2. Prefer primary sources: USMLE/NBME official guidance, W3C/WAI, MDN, browser vendor docs, Apple WebKit/Safari guidance, framework documentation, and Replit documentation.
3. Check publication/update date and applicability. Distinguish announcement dates from effective dates.
4. Verify each material claim from the source itself. Use a second authoritative source for consequential or ambiguous claims.
5. Label statements as: **officially documented**, **observed in tutorial**, **browser-dependent**, **inferred**, or **not verified**.
6. Save source URL, title, publisher, last-updated/publication date, access date, relevant excerpt/paraphrase, and the design implication.
7. Recheck volatile facts before release; do not rely on cached screenshots or old blog posts.

## Luminate requirements
- Research the current test delivery interface and applicable Step profile, rather than assuming old exam structure.
- Separate Step 1, Step 2 CK, and Step 3 rules. Do not generalize a Step 1 block profile to every exam.
- Distinguish an official exam behavior from a desirable feature for Luminate. Luminate may intentionally offer extra modes, but must label them as practice features.
- For iOS, test and document actual support for file input, directory picker, IndexedDB, service workers, standalone display, background/resume, downloads, and storage eviction. Avoid blanket claims that “PWA works on iPhone.”
- For Replit, verify current build/deploy and static hosting behavior before scripting a workflow.

## Research output
Create `research/decision-records/<topic>.md` with: question, scope, sources, verified facts, uncertainties, decision, rejected alternatives, and revisit trigger. Include an `as-of` date.

## Guardrails
Do not use search snippets as sole evidence. Do not state an exact UI detail if the actual tutorial is inaccessible. Do not reproduce copyrighted exam questions, screenshots, trademarks, or proprietary software assets. Describe the behavior and create an original implementation.
