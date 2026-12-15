# Luminate project context

## Product
Luminate is a reusable question-bank examination practice website. It should recreate the publicly documented workflow and visual hierarchy of the current USMLE/NBME examinee testing experience as a practice environment, while retaining original Luminate branding and implementation. It is not an official USMLE/NBME product and must not imply affiliation.

## Primary user experience
- The active exam screen is simple, restrained, and focused on the question.
- The home/library experience may be more feature-rich, but the actual timed examination surface should minimize distraction.
- Support timed blocks, question navigation, mark-for-review, answers, settings, notes/highlighting and image controls according to the audited profile.
- Provide practice and exam modes with distinct feedback policies.
- Support single-best-answer MCQs first, then multi-response and written/SAQ formats as imported data requires.
- Support rich question text, clinical vignettes, tables, images, audio, and case-linked subquestions.
- Generate detailed performance reports with transparent denominators and separate objective versus self-assessed results.

## Data and portability
- Accept multiple JSON schemas through adapters and mapping.
- Preserve original source content and provenance.
- Use versioned normalized schemas; validate ambiguous/missing keys and media.
- Save attempts and settings locally; provide robust backup/export/restore.
- Treat bank-folder sync and browser-attempt sync as separate capabilities.

## Platforms
Desktop web and iPhone/iPad browser/PWA are important. Do not assume every embedded iOS preview supports the same APIs as Safari/Chrome. Use capability detection and reliable fallbacks. Replit may be used for development/hosting; verify current Replit behavior.

## Engineering direction
Preferred default: React + TypeScript + Vite, IndexedDB, tested schema validation, PWA for HTTPS deployments, and a minimal backend only if real authenticated cloud sync is required. Existing repository choices override this recommendation unless a migration is justified.

## Quality standard
No fake functionality, no guessed answer grading, no silent data mutation, no unverified device claims, and no release without tests. Use official primary sources for current exam/platform rules and record dates.

## Detailed product requirements carried forward

The previous product/UX specification remains part of this skill library in `product-reference/03_PRODUCT_AND_UX_SPEC.md`; the technical design, JSON contract, acceptance tests, deployment notes, and 2026 interface reference are also retained there. Read those documents before major builds.

Additional non-negotiable behaviors:
- Home: resume active session, start a new session, compact folder/bank library, recent attempts, small progress snapshot, and concise settings/docs access. Detailed analytics stay in Reports.
- Library: mirror arbitrary folder hierarchy; search/filter/select multiple banks; show source/version/item-format/ready/unresolved counts; quiz from a bank or folder.
- Quiz setup: source folder/subfolder/topic/objective/tag/year/source/type filters; study-ready-only or separate unresolved queue; Step profiles and custom/self-paced; random/source/topic-balanced order; safe option randomization; avoid seen/incorrect/flagged/unseen; duplicate detection without erasing occurrences; extra/generated toggles.
- Exam behavior: strict versus flexible practice; timer; current-block navigation; review-before-submit; confirmation; reveal policy; pause/resume policy; optional confidence. Strict simulation must not expose controls that conflict with the selected official profile.
- Scoring: source-key exact match for SBA/true-false; configurable multi-response partial credit with exact-set default; SAQ/manual grading separate; negative marking only for explicit custom exams; equal weight unless the source specifies otherwise; disputed keys remain ungraded.
- Active exam screen: one question at a time; current block/timer/progress; full vignette and content; A–E or imported option count; mark-for-review; previous/next; compact navigator; settings; image tools; and lab reference only when enabled by profile or as an explicitly labeled Luminate practice enhancement.
- Block review: answered/unanswered/flagged distinction; review only in current block; explicit irreversible close in strict mode; submitted block is locked.
- Study mode: immediate feedback, rationales, provenance, accepted SAQ alternatives, confidence, notes, and flexible navigation.
- Reports: raw auto-graded percent, written/self-rated separately, correct/incorrect/unanswered/ungraded, time per question/block, flagged outcomes, topic/objective/type performance, confidence calibration, high-confidence errors, longitudinal trends, weak areas, unique coverage, source-version tracking, and filters. Never synthesize an official 3-digit score, percentile, or pass probability without a validated documented model.
- Settings: theme, text/line size, small readable font set, per-image contrast/invert/zoom/reset, keyboard shortcuts, lab references, highlighting preferences, timer warning, sound policy, reduced motion, privacy, backup/restore, import mapping, and duplicate/version management.
- Responsive: desktop/tablet landscape is the main simulation target; iOS/iPad must remain usable; no horizontal page overflow; answer targets are touch friendly; tools become drawer/modal on small screens; preserve scroll where appropriate; no hover-only controls.
