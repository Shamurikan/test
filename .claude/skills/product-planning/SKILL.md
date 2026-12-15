---
name: product-planning
description: "Converts a product idea or change request into clear user stories, scope, constraints, priorities, and measurable acceptance criteria. Use when defining Luminate features, clarifying requirements, or deciding what should be built before implementation."
---

# Product planning

## Purpose
Turn the request into a buildable product brief without losing the user outcome. Use for new features, redesigns, roadmap changes, or ambiguous requests.

## Workflow
1. Read `CLAUDE.md`, `LUMINATE_PROJECT_CONTEXT.md`, current architecture, and relevant existing screens before proposing changes.
2. Identify the user, job-to-be-done, entry point, primary flow, expected result, failure states, and constraints.
3. Separate confirmed requirements, assumptions, optional ideas, and questions that genuinely block implementation. Do not ask questions already answered in project files.
4. Define functional, interaction, data, accessibility, responsive, offline, privacy, and performance requirements as applicable.
5. Prioritize using user impact, frequency, risk, implementation cost, and dependencies. State what is deliberately out of scope.
6. Write acceptance criteria that can be tested, including empty, loading, error, partial, offline, and recovery states.
7. Map each criterion to the screen/component, service, data model, and test that will prove it.

## Luminate-specific requirements
- Preserve the exam-practice purpose: familiarity with the current USMLE/NBME testing workflow is more important than decorative features.
- Keep the exam surface simple and low-distraction; place advanced configuration outside the active timed block unless the reference software exposes it during a block.
- Treat local-first use, phone/tablet compatibility, import portability, and saved attempts as product requirements, not afterthoughts.
- Keep user-provided and historical question wording/keys immutable unless the user explicitly authorizes editing. A quiz product should not silently rewrite academic content.
- Prefer a small number of coherent, testable releases over a broad feature dump.

## Deliverables
Produce: concise product brief, user-flow map, requirements matrix, non-goals, data implications, risks, dependencies, and testable acceptance criteria. Update project documentation when decisions become stable.

## Decision rule
When a feature depends on external browser, cloud-provider, platform, or exam-policy behavior, research it before promising it. If it cannot work in the target environment, propose the closest robust alternative and explain the trade-off.
