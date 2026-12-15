# USMLE / NBME 2026 reference baseline

**Last checked:** 15 December 2026. Recheck before implementation and release.

## USMLE updated interface

USMLE stated that the updated testing software was in place for all three Step exams by May 14, 2026. Publicly described changes include an updated design, improved keyboard navigation, a settings menu, and individual image-contrast adjustment. USMLE says candidates can review items only within the current block and cannot return to earlier blocks once a block is closed.

Official source: https://www.usmle.org/test-delivery-software-updates-place-step-1

## Step 1 structure on/after May 14, 2026

The current Step 1 exam-content page states: fourteen 30-minute blocks; no more than 20 questions per block; one 8-hour testing session; minimum 55 minutes of break time; and a 5-minute optional tutorial. The total item count is no more than 280.

Official source: https://www.usmle.org/step-exams/step-1/step-1-exam-content

The official software-transition announcement provides the before/after table and effective date.

Official source: https://www.usmle.org/test-delivery-software-updates-step-2-ck-and-step-1-coming-may-2026

## Step 2 CK on/after May 7, 2026

The transition announcement states: 16 blocks, 18–20 items per block, 30 minutes per block, 9-hour exam day. Re-verify these numbers from current Step 2 CK official materials before configuring a profile.

Same official source: https://www.usmle.org/test-delivery-software-updates-step-2-ck-and-step-1-coming-may-2026

## NBME self-assessment interface (separate evidence category)

NBME's June 8, 2026 announcement describes improved navigation, searchable lab values, notes, text resizing up to 200%, image invert/contrast/zoom, dark theme, and improved highlighting. This is a documented NBME self-assessment interface feature set; do not automatically represent every item as a confirmed live USMLE feature unless separately observed in the corresponding Step tutorial.

Official source: https://www.nbme.org/news/new-examinee-interface-for-nbme-self-assessments/

## Important implementation rules

- Keep exam profiles versioned and separate by Step.
- The user's Luminate practice modes can offer additional conveniences, but label them as Luminate practice features rather than official exam behavior.
- Inspect the current interactive Step tutorial before claiming screen-level fidelity.
- Use original Luminate branding and code. Do not embed USMLE/NBME logos, protected exam screenshots, or copied proprietary assets.
- These facts may change. Store an `asOf`/`verifiedAt` date in profile metadata and revisit source pages before release.
