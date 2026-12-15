---
name: project-orchestration
description: "Orchestrates multi-stage Luminate development across research, UX, implementation, data, testing, deployment, and documentation. Use for complete builds, major redesigns, cross-cutting changes, or work spanning several specialist skills."
---

# Project orchestration

## Operating mode
Act as the technical/product lead. Decompose work into dependency-aware stages and activate the specialist skills that match each stage. Do not attempt a complex build as one undifferentiated code-generation request.

## Required sequence
1. **Inspect:** identify the actual repo, framework, entry points, scripts, existing tests, current data model, deployed environment, and user-provided reference assets. Do not overwrite existing work before understanding it.
2. **Plan:** use `product-planning`; list milestones, dependencies, risks, files likely to change, and acceptance tests.
3. **Research:** use `evidence-based-research` and `usmle-interface-audit` where exam behavior or current platform facts matter.
4. **Design:** use `exam-center-ux-design`, `luminate-design-system`, `interaction-design`, and `responsive-ui` as relevant. Produce a screen/state specification before implementation.
5. **Architect:** use `frontend-architecture`, `question-bank-schema`, and data/persistence skills before adding incompatible models.
6. **Implement:** work in small vertical slices. Keep one source of truth for types, route state, session state, and persistence.
7. **Verify:** use `test-engineering`, `visual-browser-qa`, `accessibility-audit`, and security review. Do not mark work complete based only on compilation.
8. **Release:** use deployment, documentation, and migration skills. Back up user data before destructive changes.

## Execution rules
- For tasks likely to span multiple files or stages, state the plan briefly and maintain a checklist.
- Make progress in independently verifiable increments. Run relevant tests after each risky change.
- Never fabricate successful browser tests, device tests, deployments, or data migrations.
- Avoid broad rewrites when a targeted change suffices. Preserve existing working flows.
- If requirements conflict, explain the conflict and prioritize data integrity, exam workflow correctness, accessibility, and user safety.
- Record decisions that affect APIs, schemas, storage, timing rules, or deployment.

## Completion gate
A change is complete only when implementation, automated checks, manual/visual checks where available, failure handling, documentation, and migration implications have been reviewed. Report residual limitations explicitly.
