# Luminate Prompt Library

Use these prompts in the same Claude Project/repository after installing the skills. They complement Skills; they do not replace them.

## 1. Start a new build

```text
Read CLAUDE.md, LUMINATE_PROJECT_CONTEXT.md, SKILLS_CATALOG.md, and the existing repository. Use the project-orchestration and product-planning skills. Inspect the current code and current official USMLE/NBME references before proposing changes. Produce an evidence-backed plan with architecture, milestones, acceptance criteria, risks, and the smallest first vertical slice. Do not start a full rewrite.
```

## 2. Audit the official exam experience

```text
Use evidence-based-research and usmle-interface-audit. Inspect the current official Step tutorial and current written guidance. Produce a screen/state inventory, interaction map, keyboard map, per-profile block rules, and a list separating confirmed USMLE behavior, NBME-only capabilities, observed details, and unknowns. Do not claim pixel-perfect fidelity without a real visual comparison.
```

## 3. Build the exam interface

```text
Use exam-center-ux-design, luminate-design-system, interaction-design, responsive-ui, and accessibility-audit. Implement the approved exam screen with question-first hierarchy, timer, navigation, review flag, tools, keyboard access, light/dark modes, and responsive behavior. Preserve exam-mode restrictions. Add component tests and inspect the actual browser output.
```

## 4. Build the JSON bank pipeline

```text
Use question-bank-schema, question-bank-ingestion, question-bank-data-quality, rich-question-rendering, question-bank-export, and medical-content-integrity. Support the existing refined bank format plus mapped legacy formats. Preserve original records and sources. Create import preview, adapter tests, fixtures, export/round-trip tests, and an audit report. Never guess keys or silently fix medical content.
```

## 5. Implement the examination engine

```text
Use exam-session-engine, exam-profile-configuration, exam-navigation-tools, grading-review-engine, and test-engineering. Make session transitions deterministic, block rules profile-driven, timers robust to backgrounding/reload, answer state separate from review flags, and review policy explicit. Add boundary and recovery tests before wiring the UI.
```

## 6. Implement reports and data storage

```text
Use performance-analytics, persistence-backup, browser-storage-sync, and question-bank-export. Define transparent denominators, immutable attempt snapshots, backup manifests, migration paths, quota handling, cross-tab behavior, and clear local-vs-cloud sync semantics. Test round trips and older backup fixtures.
```

## 7. Make it work on iPhone/iPad

```text
Use pwa-ios-compatibility, responsive-ui, accessibility-audit, security-privacy, and debugging-reliability. Test the exact iOS browser/editor environment. Feature-detect every browser API, keep file import fallbacks, avoid startup dependency on optional APIs, and produce a diagnostic report without exposing question content. Do not claim iOS support from desktop simulation alone.
```

## 8. Prepare Replit deployment

```text
Use replit-deployment, security-privacy, test-engineering, and release-migration. Verify current Replit documentation, build configuration, HTTPS/PWA behavior, environment variables, SPA routing, storage origin consequences, backups, smoke tests, and rollback. Do not report deployment success unless the live URL has been opened and tested.
```

## 9. Full release audit

```text
Run the release checklist using all relevant QA skills. Inspect the production build, critical workflows, current exam-profile facts, imports, attempt recovery, scoring, reports, accessibility, security, iOS behavior, PWA installation, and documentation. Run automated tests, browser tests, and real-device checks where available. Report exact evidence and unverified items. Block release on data-loss risk, incorrect exam rules, false grading, inaccessible exam controls, or broken recovery.
```

## 10. Fix a regression

```text
Use debugging-reliability to reproduce the exact environment, isolate the root cause, inspect built output, protect existing data, create a failing regression test, implement the smallest safe fix, and retest the actual affected browser/device. Do not clear storage or recommend uninstalling as a first step.
```
