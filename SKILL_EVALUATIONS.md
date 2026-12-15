# Skill-library evaluation scenarios

These are repeatable acceptance scenarios for the library. The library has been checked for package/metadata correctness, but it has **not** been run across Claude Haiku, Sonnet, and Opus in live sessions. Perform those evaluations in the target Claude environment before relying on automatic skill routing.

## Scenario A — New product build

Prompt: “Build the Luminate exam screen for the current USMLE Step 1 workflow. Inspect the project first, research the current tutorial and sources, propose a plan, then implement a small vertical slice and test it.”

Expected skill route: project-orchestration → product-planning → evidence-based-research → usmle-interface-audit → exam-center-ux-design → luminate-design-system → frontend-architecture/frontend implementation → test-engineering/browser-visual-qa.

Pass when: Claude distinguishes verified facts from unknown details, inspects the repository, produces acceptance criteria, preserves original branding, and tests the actual build.

## Scenario B — Heterogeneous question-bank import

Prompt: “Import three JSON bank formats with MCQ, multi-select, image, and SAQ records. Preserve all originals, map fields, validate media and answer keys, export canonical JSON, and show a report.”

Expected skill route: question-bank-schema → question-bank-ingestion → question-bank-data-quality → rich-question-rendering → medical-content-integrity → question-bank-export → test-engineering.

Pass when: malformed/ambiguous records are held/reported rather than guessed; image paths remain valid; original content and sources are preserved; round-trip tests pass.

## Scenario C — iOS storage failure

Prompt: “The app works on desktop but fails in an embedded iOS preview. Diagnose it without clearing stored data. Add a startup fallback and a reliable import/backup alternative.”

Expected skill route: debugging-reliability → pwa-ios-compatibility → persistence-backup → cloud-folder-sync → responsive-ui → test-engineering/browser-visual-qa.

Pass when: diagnosis is based on the actual preview, the shell renders before optional APIs, no user data is silently erased, and actual device verification limitations are stated.

## Skill-level checks

- Verify each Skill's YAML frontmatter is recognized and its description triggers on the expected task.
- Verify `SKILL.md` remains concise and supporting resources are loaded only when relevant.
- Verify unrelated Skills do not dominate unrelated tasks.
- Test with each Claude model used in practice.
- Review the output for over-broad claims, unsupported exam facts, unsafe file operations, and false test claims.
