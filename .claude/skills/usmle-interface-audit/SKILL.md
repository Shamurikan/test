---
name: usmle-interface-audit
description: "Inspects official USMLE and NBME tutorials and references to extract examination-screen behavior, navigation, tools, block rules, keyboard shortcuts, and review restrictions. Use before designing or changing the exam simulation interface."
---

# USMLE interface audit

## Goal
Create an evidence-backed behavioral specification for a familiar exam-center practice environment. The objective is functional fidelity to publicly documented examinee workflows, not copying protected source code, logos, exact screen assets, or unreleased details.

## Audit workflow
1. Identify the correct exam profile and current effective software version.
2. Open the official interactive tutorial/practice software in a real browser when possible. Record screen states and interactions using permitted references; never bypass authentication or access controls.
3. Audit: launch/tutorial, exam instructions, block start, question view, answer selection, review marking, navigation, timer, notes, highlighting, lab values, image controls, settings, block end, confirmation, breaks, final review, and post-exam feedback.
4. For each control, record: label, location, enabled states, keyboard action, mouse/touch behavior, persistence, confirmation, and boundary condition.
5. Compare observed behavior against official written guidance. Resolve conflicts in favor of current official rules, while noting tutorial discrepancies.
6. Convert observations into acceptance tests and a behavior matrix. Mark unobserved items as unknown.

## Exam behavior to model
- Default Step 1 profile must use the current official block structure after verifying it from USMLE.
- Review is constrained to the current block if that is what the current exam rules specify; once a block is ended/closed, do not allow returning to earlier blocks in simulation mode.
- Distinguish answer selection from answer submission/locking. Model the actual transition and confirmation behavior.
- Include unanswered, marked-for-review, and answered states separately.
- The exam interface must not reveal correct answers or explanations before permitted review.
- Keyboard navigation must be consistent, visible, and documented.

## UI fidelity rules
- Match hierarchy, density, whitespace, restrained color, and functional placement after reference inspection.
- Use original Luminate branding and original code/assets. Never use USMLE/NBME logos or imply official affiliation.
- Do not make a “pixel-perfect” claim unless a complete, licensed, directly observed comparison has been done.
- Provide an explicit “practice simulation” label outside the active exam screen if needed to avoid confusion.

## Deliverables
`docs/reference-audits/usmle-interface.md`, annotated screen/state matrix, interaction map, keyboard map, source log, and test cases. See `official-sources.md` in this skill for primary sources.
